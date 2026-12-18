(()=>{
 const query=s=>document.querySelector(s);
 const mode=new URLSearchParams(location.search).get('jl'),presenter=window.vcPresenter;
 if(mode==='cur'||mode==='next')return;
 const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const num=n=>String(n).padStart(2,'0');
 const fmt=n=>num(Math.floor(n/60))+':'+num(n%60);
 const dialog=id=>{const d=document.createElement('dialog');d.className='vc';d.id=id;document.body.append(d);return d};
 const screen=dialog('vc-screen');
 const show=html=>{
  if(!html){screen.close();screen.innerHTML='';return}
  screen.innerHTML=html;if(!screen.open)screen.showModal();
 };
 if(mode==='aud'){
  addEventListener('message',e=>{
   if(e.source===opener&&e.origin===location.origin&&e.data?.type==='vc-screen')show(e.data.html);
  });
  return
 }
 const panel=dialog('vc-panel');
 let key=sessionStorage.getItem('vc-teacher-'+(window.VC?.demo?'demo':'live'))||'',snap,idx=0,tab='qr',offset=0,detail,view='',busy=false;
 const btn=(action,title,cls='')=>`<button data-v="${action}" class="${cls}">${title}</button>`;
 const task=()=>snap.tasks[idx];
 const header=()=>`<div class="vrow vbar"><h3><b>DAY 09</b>　${window.VC?.demo?"彩排":"课堂"}</h3>${snap?['qr','practice','wall','reward'].map((t,i)=>`<button data-v="${t}" aria-pressed="${tab===t}">${['扫码入场','随堂练习','全班作业','结业领取'][i]}</button>`).join(''):''}${btn('close','关闭 ×')}</div>`;
 const layout=html=>{panel.innerHTML=header()+html+'<p id="verror" role="alert"></p>'};
 const error=t=>{const el=query('#verror');if(el)el.textContent=t};
 const timer=()=>snap.room.times?.[idx]||{seconds:180,end:0};
 const seconds=()=>timer().end?Math.max(0,Math.ceil((timer().end-Date.now()-offset)/1000)):timer().seconds;
 const active=()=>snap.room.open[idx];
 const count=i=>snap.students.filter(s=>s.done.includes(i)).length;
 const progress=()=>`已提交 ${count(idx)} / ${snap.students.length}　·　求助 ${snap.students.filter(s=>s.help===idx).length}`;
 const lock=()=>btn('lock',active()?'已解锁 · 点击锁定':'已锁定 · 点击解锁',active()?'':'vgold');
 const qr=()=>`<div class="vhero"><h2>扫码进入学员端</h2>${SimpleQR.renderToSVG(snap.qr||snap.url,{pad:4})}<b>${esc(snap.url)}</b><p>${snap.pin?'手动进入请填入场码　<b>'+esc(snap.pin)+'</b>':'使用手机或电脑，填写学号和姓名'}</p></div>`;
 const answer=w=>`<div class="vwork">${esc(w.body)}${w.image?`<img src="${esc(w.image)}" alt="学员截图">`:''}</div>`;
 const exercise=()=>`<div class="vhero"><b>练习 ${num(idx+1)}　/　${active()?'已开放':'已锁定'}</b><h2>${task()[1]}</h2><p>${task()[2]}</p><div class="vclock">${fmt(seconds())}</div></div>`;
 function emit(html){
  const win=presenter?.audience();
  if(win&&!win.closed)win.postMessage({type:'vc-screen',html},location.origin==='null'?'*':location.origin);
  else if(!presenter)show(html)
 }
 function project(kind){
  view=kind;
  if(!kind){emit('');return}
  if(presenter&&(!presenter.audience()||presenter.audience().closed)){view='';error('请先在演讲者模式点击「开始放映」');return}
  const content=kind==='qr'?qr():kind==='practice'?exercise():`<h2>课堂点评　·　${task()[1]}</h2>${answer(detail.work[idx])}`;
  emit(content+(presenter?'':btn('hide','返回控场')));
 }
 const cast=(kind,label)=>btn(view?'hide':'show-'+kind,view?'结束投屏':label);
 function draw(){
  const {students,room}=snap;
  let content='';
  if(tab==='qr')content=qr()+`<div class="vrow"><span>已入场 ${students.length} 人</span>${cast('qr','投屏二维码')}</div>`;
  if(tab==='practice')content=`<div class="vrow"><select id="vselect" aria-label="当前练习">${snap.tasks.map(([name],i)=>`<option value="${i}" ${i===idx?'selected':''}>${num(i+1)}　${name}</option>`).join('')}</select>${lock()}</div>
    <div class="vhero"><h2>${task()[1]}</h2><p>${task()[2]}</p></div>
    <div class="vtime">${btn('minus','−1 分钟')}<div class="vclock" id="vleft">${fmt(seconds())}</div>${btn('plus','+1 分钟')}${btn('run',timer().end&&seconds()?'暂停':'开始计时','vgold')}${btn('reset','重置')}</div>
    <div class="vrow"><b>${progress()}</b>${cast('practice','投屏练习')}${btn('wall','查看全班作业')}</div>`;
  if(tab==='wall'){
   const nav=snap.tasks.map(([name],i)=>`<button data-v="pick-${i}" aria-pressed="${i===idx}" class="${room.open[i]?'available':''}">${num(i+1)}　${name}<small>${room.open[i]?'开放':'锁定'}　${count(i)} / ${students.length}</small></button>`).join('');
   const list=students.map(s=>`<button data-v="person-${s.no}" class="${s.help!=null?'asking':''}"><strong>${s.no}　${esc(s.name)}</strong><b>${s.help!=null?'求助 · '+snap.tasks[s.help][0]:s.done.includes(idx)?'已提交':'待提交'}</b><span>${snap.now-s.seen>18000?'暂离':'正在看'} · ${snap.tasks[s.stage][0]}</span><span>累计 ${s.done.length} / 10</span></button>`).join('');
   content=`<div class="vnav">${nav}</div><div class="vrow"><h3>${task()[0]}　${progress()}</h3>${lock()}${btn('csv','导出 CSV')}</div><div class="vlist">${list||'等待学员扫码入场'}</div>`
  }
  if(tab==='person'){
   const w=detail.work[idx];
   content=`<div class="vrow"><h3>${esc(detail.name)} 的作业</h3>${btn('wall','返回全班')}${w?cast('person','匿名投屏点评'):''}</div><div class="vnav">${snap.tasks.map(([n],i)=>`<button data-v="work-${i}" aria-pressed="${idx===i}">${detail.work[i]?'✓':'·'} ${n}</button>`).join('')}</div>${w?answer(w):'<p>本环节暂未提交</p>'}`
  }
  if(tab==='reward')content=`<div class="vhero"><img src="media/objects/crew.png" alt=""><h2>领取专属 AI 产研团队和项目档案</h2><p>已交齐十份作业　${students.filter(s=>s.done.length===10).length} / ${students.length} 人</p>${btn('final',room.final?'已开放 · 暂停领取':'向交齐作业的同学开放','vgold')}</div>`;
  layout(content+`<div class="vrow"><span class="vdim">上次同步　${new Date().toLocaleTimeString()}</span>${btn('refresh','手动刷新')}</div>`)
 }
 async function api(op,d={}){
  if(window.VC)return VC.call("teacher/"+op,key,d);
  const r=await fetch('/api/teacher/'+op,{method:'POST',headers:{'Content-Type':'application/json','X-Class-Key':key},body:JSON.stringify(d)});
  const data=await r.json();if(!r.ok)throw Error(data.error);return data
 }
 async function sync(op='status',d={}){
  snap=await api(op,d);offset=snap.now-Date.now();sessionStorage.setItem('vc-teacher-'+(window.VC?.demo?'demo':'live'),key);
  if(tab==='person')detail.work=(await api('detail',{no:detail.no})).work;
  draw();if(view==='practice')project(view)
 }
 async function guard(fn){
  if(busy)return;busy=true;
  panel.setAttribute('aria-busy','true');
  const nodes=panel.querySelectorAll('button:not([data-v=close]),select');
  nodes.forEach(n=>n.disabled=true);
  const wait=setTimeout(()=>{if(panel.open)error('同步中…')},250);
  try{await fn();if(query('#verror')?.textContent==='同步中…')error('')}
  catch(e){error(e.message||'无法连接课堂服务')}
  finally{clearTimeout(wait);nodes.forEach(n=>n.disabled=false);panel.removeAttribute('aria-busy');busy=false}
 }
 window.classroomOpen=({index,tab:from}={})=>{
  if(!panel.open)panel.showModal();
  const page=presenter?.page()||Number(document.querySelector('.slide.on')?.id.slice(1));
  idx=index??({9:0,10:1,11:2,12:3,14:4,15:5,18:6,19:6,20:7,21:7,22:8,23:8,24:9}[page]??snap?.room.current??0);
  tab=from==='reward'?'reward':from==='class'?'wall':index!=null?'practice':page<=8?'qr':'wall';
  if(location.protocol==='file:'){layout('<h2>当前为离线放映</h2><p>双击上课包里的「启动课堂.command」，在自动打开的老师端使用双端联动。</p>');return}
  layout(`<form id="vlogin" class="vhero"><h2>进入课堂控制台</h2><label>讲师口令　<input id="vpass" type="password" required autocomplete="off"></label><p>${window.VC?'请输入线上课堂的讲师口令':'口令显示在启动课堂的终端窗口中'}</p><button class="vgold">进入课堂</button></form>`);
  query('#vlogin').onsubmit=e=>{e.preventDefault();key=query('#vpass').value.trim();guard(()=>sync())};
  if(key)guard(()=>sync());else query('#vpass').focus()
 };
 async function csv(){
  const rows=[['学号','姓名',...snap.tasks.map(x=>x[0])]];
  for(const s of snap.students){
   const {work}=await api('detail',{no:s.no,brief:true});
   rows.push([s.no,s.name,...snap.tasks.map((_,i)=>work[i]?(work[i].body+(work[i].image?' [含截图]':'')):'未交')])
  }
  const cell=v=>'"'+(/^[\s]*[=+@-]/.test(v)?"'":'')+v.replaceAll('"','""')+'"';
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='Day09-课堂作业.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000)
 }
 const change=t=>{project('');tab=t;draw()};
 panel.onchange=e=>{if(e.target.id==='vselect'){idx=+e.target.value;change('practice')}};
 panel.onclick=e=>{if(e.target.closest('[data-v=close]'))return panel.close();if(e.target.closest('[data-v]'))guard(async()=>{
  const a=e.target.closest('[data-v]')?.dataset.v;if(!a)return;
  const [op,val]=a.split('-');

  if(op==='show'||a==='hide'){project(val||'');if(view||a==='hide')draw();return}
  if(a==='refresh')return sync();
  if(op==='pick'||op==='work'){idx=+val;return change(tab)}
  if(op==='person'){
   const s=snap.students.find(s=>s.no===val);
   detail={...s,...await api('detail',{no:val})};if(s.help!=null)idx=s.help;
   return change('person')
  }
  if(a==='csv')return csv();
  if(a==='lock'||a==='final')return sync('lock',{i:idx,final:a==='final',open:a==='final'?!snap.room.final:!active()});
  if(['plus','minus','run','reset'].includes(a)){
   const running=timer().end&&seconds()>0;
   const left=a==='reset'?180:Math.max(0,Math.min(6000,seconds()+(a==='plus'?60:a==='minus'?-60:0)));
   return sync('time',{i:idx,seconds:a==='run'&&!left?180:left,run:a==='run'?!running:a!=='reset'&&!!running&&left>0})
  }
  change(a)
 })};
 screen.onclick=e=>{if(e.target.closest('[data-v]'))screen.close()};
 screen.onclose=()=>{if(view){view='';draw()}};
 panel.onclose=()=>project('');
 query('#vc-open').onclick=()=>window.classroomOpen();
 addEventListener('keydown',e=>{
  if(e.key.toLowerCase()==='h'&&!e.metaKey&&!e.ctrlKey&&!e.target.closest('input,select,textarea')){if(panel.open)panel.close();else window.classroomOpen()}
 });
 addEventListener('message',e=>{if(e.source===query('#f-cur')?.contentWindow&&e.data?.type==='vc-open')window.classroomOpen(e.data)});
 setInterval(()=>{
  if(!snap||!panel.open)return;
  const el=query('#vleft');
  if(el){el.textContent=fmt(seconds());if(!seconds())query('[data-v=run]').textContent='开始计时'}
  if(view==='practice')project('practice')
 },500);
})();
