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
 const VC_PASS_HASH='ea61a04ad4f9efbc88479348bb8cbe7923f33a9bf78abb3f87c341f249574100';
 const VC_PASS_KEY='vc-teacher-pass-v2';
 function vcSha256(s){const b=new TextEncoder().encode(String(s));const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];const H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];const len=(((b.length+9+63)>>6)<<6),buf=new Uint8Array(len);buf.set(b);buf[b.length]=0x80;const v=new DataView(buf.buffer);v.setUint32(len-8,Math.floor((b.length*8)/0x100000000),false);v.setUint32(len-4,(b.length*8)>>>0,false);const w=new Uint32Array(64);for(let i=0;i<len;i+=64){for(let j=0;j<16;j++)w[j]=v.getUint32(i+j*4,false);for(let j=16;j<64;j++){const s0=((w[j-15]>>>7)|(w[j-15]<<25))^((w[j-15]>>>18)|(w[j-15]<<14))^(w[j-15]>>>3);const s1=((w[j-2]>>>17)|(w[j-2]<<15))^((w[j-2]>>>19)|(w[j-2]<<13))^(w[j-2]>>>10);w[j]=(w[j-16]+s0+w[j-7]+s1)>>>0}let[a,c,d,e,f,g,h,k]=H;for(let j=0;j<64;j++){const S1=((f>>>6)|(f<<26))^((f>>>11)|(f<<21))^((f>>>25)|(f<<7));const ch=(f&g)^(~f&h);const t1=(k+S1+ch+K[j]+w[j])>>>0;const S0=((a>>>2)|(a<<30))^((a>>>13)|(a<<19))^((a>>>22)|(a<<10));const maj=(a&c)^(a&d)^(c&d);const t2=(S0+maj)>>>0;k=h;h=g;g=f;f=(e+t1)>>>0;e=d;d=c;c=a;a=(t1+t2)>>>0}H[0]=(H[0]+a)>>>0;H[1]=(H[1]+c)>>>0;H[2]=(H[2]+d)>>>0;H[3]=(H[3]+e)>>>0;H[4]=(H[4]+f)>>>0;H[5]=(H[5]+g)>>>0;H[6]=(H[6]+h)>>>0;H[7]=(H[7]+k)>>>0}return H.map(x=>x.toString(16).padStart(8,'0')).join('')}
 const readSavedKey=()=>{try{const k=localStorage.getItem(VC_PASS_KEY)||'';return k&&vcSha256(k)===VC_PASS_HASH?k:''}catch{return ''}};
 let key=readSavedKey(),snap,idx=0,tab='qr',offset=0,detail,view='',busy=false;
 const gate=document.createElement('div');
 gate.id='vc-teacher-gate';
 gate.hidden=!!key;
 gate.innerHTML=`<div class="gate-card">
  <div class="gate-brand"><img src="media/brand/qieman-logo.png" alt="且曼学院 AI"><span class="gate-tag">DAY 09 · 老师端</span></div>
  <h2>进入 Vibe Coding 课件</h2>
  <p>请输入老师密码以进入课件并开启课堂控场权限。</p>
  <form id="vc-gate-form" autocomplete="off"><input id="vc-gate-pass" type="password" placeholder="请输入老师密码" required><button type="submit">进入课件 →</button></form>
  <div class="gate-err" id="vc-gate-err"></div>
  <div class="gate-foot"><a href="student.html${window.VC?.demo?'?demo=1':''}">我是学员，进入学员实战台 →</a></div>
 </div>`;
 document.body.append(gate);
 ['wheel','touchstart','touchend','click'].forEach(ev=>gate.addEventListener(ev,e=>e.stopPropagation()));
 addEventListener('keydown',e=>{if(!gate.hidden)e.stopPropagation()},true);
 gate.querySelector('#vc-gate-form').onsubmit=async e=>{
  e.preventDefault();
  const inp=gate.querySelector('#vc-gate-pass'),errEl=gate.querySelector('#vc-gate-err'),val=inp.value.trim();
  errEl.textContent='';
  if(vcSha256(val)!==VC_PASS_HASH){errEl.textContent='老师密码错误，请重试';inp.select();return}
  key=val;
  try{localStorage.setItem(VC_PASS_KEY,key)}catch{}
  inp.value='';gate.hidden=true;
  if(location.protocol!=='file:')refresh();
 };
 if(!gate.hidden)setTimeout(()=>gate.querySelector('#vc-gate-pass')?.focus(),50);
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
  ['在 docs/ 建好六份文档','先核对项目目录、实际代码和验收记录。','让 AI 对照实际项目建档','写明怎么启动、已经做完什么、还有哪些待办。','检查能否接手','一个新人照着文档能把项目跑起来吗？'],
  ['在原项目新开对话','先别改代码，让 AI 读取交接资料。','请 AI 复述项目','核对当前版本、约定和下一步任务。','纠正不一致的地方','文档与运行结果冲突时，先核对再开工。'],
  ['在副本里加一键补稿','只给最新复测未出现的作品派单。','连点两次再刷新','总管只有一条对应待办，原文、记录和统计都不变。','验收后更新三份文档','写清版本变化、派单规则和剩余待办，一起提交。'],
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
 const qr=()=>`<div class="vqr"><div>${SimpleQR.renderToSVG(snap.qr||snap.url,{pad:4})}</div><section><b>DAY 09　 /　 VIBE CODING</b><h2>扫码进入学员实战台</h2><p>填写学号、姓名与学员密码，跟随老师完成十份作业。</p><p>结业时，领取你的项目档案和四人 AI 团队。</p>${snap.pin?`<div class="vpin">学员课堂密码　<b>${esc(snap.pin)}</b></div>`:''}<small>${esc(snap.url)}</small></section></div>`;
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
  version++;snap=await api(op,d);badge();offset=snap.now-Date.now();try{localStorage.setItem(VC_PASS_KEY,key)}catch{}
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
  idx=index??({10:0,11:1,12:2,13:3,15:4,16:5,19:6,20:7,21:7,22:8,23:9}[page]??snap?.room.current??0);
  tab=from==='qr'?'qr':from==='reward'?'reward':from==='class'?'wall':index!=null?'practice':page<=9?'qr':'wall';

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
