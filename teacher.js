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
  if(screen.open&&screen.querySelector('.vsplit')&&html.includes('class="vsplit"')){
   const tmp=document.createElement('template');tmp.innerHTML=html;
   screen.querySelector('aside').replaceWith(tmp.content.querySelector('aside'));return
  }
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
 const pill=query('#vc-open');
 const scope=()=>idx<6?'六步工程法':'交接与迭代';
 const online=()=>snap.students.filter(s=>snap.now-s.seen<18000).length;
 function badge(offline=false){
  pill.innerHTML=`<i></i>学员实战台 <small>${offline?'重连中':snap?online()+'/'+snap.students.length+' 在线':'扫码入场'}</small>`;
  pill.classList.toggle('connected',!!snap&&!offline);
 }
 const task=()=>snap?.tasks[idx]||window.vcTasks?.[idx]||query('#f-cur')?.contentWindow.vcTasks?.[idx];
 const steps=[
  ['用自己的话讲一遍想法','先说你遇到的麻烦，想到哪里就说到哪里。','让 AI 追问，直到双方理解一致','谁会用？什么时候用？最想解决哪件事？','用一句话确认方向','我要帮谁，在什么情况下，完成什么事。'],
  ['把使用过程讲给 AI','从打开项目到得到结果，按顺序说一遍。','划清第一版的范围','留下必须做的功能，列出这次先不做的事。','逐条核对需求','删掉 AI 自作主张加上的功能。'],
  ['把确认过的需求交给 AI','让它给出可行的做法，并解释各自的限制。','问清运行和维护方式','在哪里打开？数据放在哪儿？以后谁来改？','选一个自己能用的方案','用自己的话讲清它怎么运行，为什么选它。'],
  ['拆成一项项能验收的任务','让 AI 按确认过的方案列出开发清单。','排好先后顺序','优先做能走通主要流程的功能。','写下第一项怎么验','点哪里、做什么、应该看到什么结果？'],
  ['选定清单上的第一项','让 AI 只做这一项，完成后先停下来。','在自己的电脑上打开项目','自己点一次，确认结果和计划一致。','留下运行截图','截取实际运行画面，避开密钥和客户信息。'],
  ['按需求走一遍正常流程','记下操作和实际结果。','试一次异常输入','留空、重复点击，看看会发生什么。','整理验收结果','把通过项和待修问题分开，修好后再试。'],
  ['选择交接方式','小项目用一页交接，长期维护可拆成六份文档。','让 AI 对照实际项目建档','写明怎么启动、已经做完什么、还有哪些待办。','检查能否接手','一个新人照着文档能把项目跑起来吗？'],
  ['在原项目新开对话','先别改代码，让 AI 读取交接资料。','请 AI 复述项目','核对当前版本、约定和下一步任务。','纠正不一致的地方','文档与运行结果冲突时，先核对再开工。'],
  ['在副本里只改一处','先备份，讲清这次要改什么、保留什么。','实际验证改动','测试新功能，再跑一遍原有流程。','验收后更新文档','写清改动、验证结果和下一步待办。'],
  ['打开缺少文档的老项目','没有现成项目可以下载练习副本。','请 AI 先读代码再补档','核对实际启动方式和已有功能。','把推测和事实分开','找不到依据的内容标成待确认。']
 ];
 const clockArt='<span class="vc-time-art" aria-hidden="true"></span>';
 const header=()=>`<div class="vrow vbar"><h3><b>DAY 09</b>　${window.VC?.demo?'彩排':'学员实战台'}</h3>${snap?['qr','practice','wall','reward'].map((t,i)=>`<button data-v="${t}" aria-pressed="${tab===t||tab==='person'&&t==='wall'}">${['扫码入场','随堂练习','全班作业','结业领取'][i]}</button>`).join(''):''}<button data-v="close" aria-label="关闭">×</button></div>`;
 const layout=html=>{panel.dataset.tab=tab;panel.innerHTML=header()+html+'<p id="verror" role="alert"></p>'};
 const error=t=>{const el=query('#verror');if(el)el.textContent=t};
 const timer=()=>snap?.room.times?.[idx]||{seconds:180,end:0};
 const seconds=()=>timer().end?Math.max(0,Math.ceil((timer().end-Date.now()-offset)/1000)):timer().seconds;
 const active=()=>snap?.room.open[idx];
 const count=i=>snap.students.filter(s=>s.done.includes(i)).length;
 const progress=()=>`已提交 ${count(idx)} / ${snap.students.length}　·　求助 ${snap.students.filter(s=>s.help===idx).length}`;
 const lock=()=>btn('lock',active()?'已解锁 · 点击锁定':'解锁本关',active()?'':'vgold');
 const qr=()=>`<div class="vqr"><div>${SimpleQR.renderToSVG(snap.qr||snap.url,{pad:4})}</div><section><b>DAY 09　 /　 VIBE CODING</b><h2>扫码进入学员实战台</h2><p>填写学号和姓名，跟随老师完成十份作业。</p><p>结业时，领取你的项目档案和四人 AI 团队。</p>${snap.pin?`<div class="vpin">电脑入场码　<b>${esc(snap.pin)}</b></div>`:''}<small>${esc(snap.url)}</small></section></div>`;
 const answer=w=>`<div class="vwork">${esc(w.body)}${w.image?`<img src="${esc(w.image)}" alt="学员截图">`:''}</div>`;
 function brief(){
  const [name,out,ask,hint]=task(),lines=steps[idx];
  return `<section class="vbrief"><b>${scope()}　 /　课堂作业 ${num(idx+1)}　·　${name}</b><h2>${ask}</h2>
  ${[0,2,4].map(n=>`<div class="vline"><b>${num(n/2+1)}</b><div><strong>${lines[n]}</strong><p>${lines[n+1]}</p></div></div>`).join('')}
  <div class="vout"><b>本次提交　${out}</b><p>${hint}</p></div></section>`
 }
 const exercise=()=>`<div class="vsplit">${brief()}<aside>${clockArt}<div class="vclock">${fmt(seconds())}</div><b>${active()?'已开放提交':'本关已锁定'}</b><p>${progress()}</p></aside></div>`;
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
 function tabs(person=false){
  const range=idx<6?[0,6]:[6,10];
  return `<div class="vmodules">${[0,6].map((m,j)=>`<button data-v="${person?'work':'pick'}-${m}" aria-pressed="${range[0]===m}">${['六步工程法','交接与迭代'][j]}</button>`).join('')}</div><div class="vnav" style="--cols:${range[1]-range[0]}">${snap.tasks.map(([name],i)=>i>=range[0]&&i<range[1]?`<button data-v="${person?'work':'pick'}-${i}" aria-pressed="${idx===i}">${num(i+1)}　${name}<small>${person?detail.work[i]?'已交':'未交':(snap.room.open[i]?'开放':'锁定')+' · '+count(i)+' / '+snap.students.length}</small></button>`:'').join('')}</div>`
 }
 function wall(){
  const students=snap.students;
  const list=students.map(s=>`<button data-v="person-${s.no}" class="${s.help!=null?'asking':''}"><strong>${esc(s.no)}　${esc(s.name)}</strong><b class="${s.help!=null?'':s.done.includes(idx)?'submitted':'waiting'}">${s.help!=null?'求助 · '+snap.tasks[s.help][0]:s.done.includes(idx)?'已提交':'待提交'}</b><span>${snap.now-s.seen>18000?'暂离':'正在看'} · ${snap.tasks[s.stage][0]}</span><span class="vdots" aria-label="已交 ${s.done.length} 份">${snap.tasks.map((_,i)=>`<i class="${s.done.includes(i)?'done':''} ${s.help===i?'need':''}"></i>`).join('')}</span></button>`).join('');
  return tabs()+`<div class="vrow vstats"><h3>${task()[0]}　<b>${progress()}</b></h3>${lock()}${btn('csv','导出 CSV')}</div><div class="vlist">${list||'<div class="vempty">还没有学员入场　'+btn('qr','展示入场码')+'</div>'}</div>`
 }
 function draw(){
  const {students,room}=snap;
  let content='';
  if(tab==='qr')content=qr()+`<div class="vrow"><b>已入场 ${students.length} 人　·　在线 ${online()} 人</b>${cast('qr','投屏二维码')}</div>`;
  if(tab==='practice')content=`<div class="vsplit">${brief()}<aside>
    <select id="vselect" aria-label="当前练习">${snap.tasks.map(([name],i)=>`<option value="${i}" ${i===idx?'selected':''}>${num(i+1)}　${name}</option>`).join('')}</select>
    ${clockArt}<div class="vclock" id="vleft">${fmt(seconds())}</div>
    <div class="vpair">${btn('minus','−1 分钟')}${btn('plus','+1 分钟')}</div>
    ${lock()}<div class="vpair">${btn('run',timer().end&&seconds()?'暂停':'开始计时',active()?'vgold':'')}${btn('reset','重置')}</div>
    ${cast('practice','投屏练习')}${btn('wall','学员提交实况 →','vlink')}<small>${progress()}</small></aside></div>`;
  if(tab==='wall')content=wall();
  if(tab==='person'){
   const w=detail.work[idx];
   content=`<div class="vrow"><h3>${esc(detail.name)} 的作业</h3>${btn('wall','返回全班')}${w?cast('person','匿名投屏点评'):''}</div>${tabs(true)}${w?answer(w):'<p>本环节暂未提交</p>'}`
  }
  if(tab==='reward')content=`<div class="vhero"><img src="media/objects/crew.png" alt=""><h2>领取专属 AI 产研团队和项目档案</h2><p>已交齐十份作业　${students.filter(s=>s.done.length===10).length} / ${students.length} 人</p>${btn('final',room.final?'已开放 · 暂停领取':'向交齐作业的同学开放','vgold')}</div>`;
  const top=panel.scrollTop;
  layout(content+`<div class="vrow vfoot"><span id="vsync">${online()} / ${students.length} 在线　·　自动同步中</span>${btn('refresh','刷新')}</div>`);
  panel.scrollTop=top
 }
 async function api(op,d={}){
  if(window.VC)return VC.call("teacher/"+op,key,d);
  const r=await fetch('/api/teacher/'+op,{method:'POST',headers:{'Content-Type':'application/json','X-Class-Key':key},body:JSON.stringify(d)});
  const data=await r.json();if(!r.ok)throw Error(data.error);return data
 }
 async function sync(op='status',d={}){
  version++;snap=await api(op,d);badge();offset=snap.now-Date.now();sessionStorage.setItem('vc-teacher-'+(window.VC?.demo?'demo':'live'),key);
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
  if(!panel.open)panel.showModal();panel.scrollTop=0;
  const page=presenter?.page()||Number(document.querySelector('.slide.on')?.id.slice(1));
  idx=index??({9:0,10:1,11:2,12:3,14:4,15:5,18:6,19:6,20:7,21:7,22:8,23:8,24:9}[page]??snap?.room.current??0);
  tab=from==='qr'?'qr':from==='reward'?'reward':from==='class'?'wall':index!=null?'practice':page<=8?'qr':'wall';

  if(location.protocol==='file:'){layout('<h2>离线放映</h2><p>使用双端课堂，请打开 <a href="https://crazygoudanli.github.io/jlcg-day09-vibecoding/presenter.html" target="_blank" rel="noopener">线上讲师端 ↗</a></p>');return}
  if(snap){draw();refresh();return}
  const practice=tab==='practice'&&task();
  const form=`<form id="vlogin" class="vhero">${practice?clockArt+'<div class="vclock">03:00</div>':'<img src="media/objects/discover.png" alt=""><h2>学员实战台</h2>'}
   <label for="vpass">输入讲师口令以控场</label><input id="vpass" type="password" placeholder="讲师口令" required autocomplete="off"><button class="vgold">进入课堂 →</button></form>`;
  layout(practice?'<div class="vsplit">'+brief()+form+'</div>':form);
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
 const change=t=>{project('');if(tab!==t)panel.scrollTop=0;tab=t;draw()};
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
 pill.onclick=()=>window.classroomOpen(snap?{tab:'class'}:{tab:'qr'});
 let version=0,polling=false;
 // Update the count even with the panel closed. Keep names off the projection.
 const signature=s=>JSON.stringify([s.room,s.students.map(p=>[p.no,p.name,p.stage,p.help,p.done,s.now-p.seen<18000])]);
 async function refresh(){
  if(!key||busy||polling||document.hidden&&!panel.open||location.protocol==='file:')return;
  polling=true;
  const v=version;
  try{
   const fresh=await api('status');
   if(v!==version||busy)return;
   const changed=!snap||signature(snap)!==signature(fresh);
   if(panel.open&&query('#vlogin'))return;

   snap=fresh;offset=snap.now-Date.now();badge();
   if(panel.open&&changed&&tab!=='person'){
    if(tab==='practice'&&document.activeElement?.id==='vselect'){
     query('.vsplit aside small').textContent=progress()
    }else draw()
   }
   const status=query('#vsync');if(status)status.textContent=online()+' / '+snap.students.length+' 在线　·　自动同步中';
  }catch{
   if(v!==version)return;
   badge(true);
   if(query('#vsync'))query('#vsync').textContent='网络中断，正在重连';
  }finally{polling=false}
 }
 badge();refresh();setInterval(refresh,3500);
 addEventListener('keydown',e=>{
  if(e.key.toLowerCase()==='h'&&!e.metaKey&&!e.ctrlKey&&!e.target.closest('input,select,textarea')){if(panel.open)panel.close();else window.classroomOpen()}
 });
 addEventListener('message',e=>{if(e.source===query('#f-cur')?.contentWindow&&e.data?.type==='vc-open')window.classroomOpen(e.data)});
 setInterval(()=>{
  if(!snap||!panel.open)return;
  const el=query('#vleft');
  if(el){el.textContent=fmt(seconds());if(!seconds())query('[data-v=run]').textContent='开始计时'}
  if(view==='practice'){const win=presenter?.audience();if(win?.closed)project('');else project('practice')}
 },500);
})();
