(()=>{
 const query=s=>document.querySelector(s);
 const mode=new URLSearchParams(location.search).get('jl'),presenter=window.vcPresenter;
 const VC_PASS_HASH='ea61a04ad4f9efbc88479348bb8cbe7923f33a9bf78abb3f87c341f249574100';
 const VC_PASS_KEY='vc-teacher-pass-v2';
 const VC_URL_KEY='vc-student-url-override-v1';
 function vcSha256(s){const b=new TextEncoder().encode(String(s));const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];const H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];const len=(((b.length+9+63)>>6)<<6),buf=new Uint8Array(len);buf.set(b);buf[b.length]=0x80;const v=new DataView(buf.buffer);v.setUint32(len-8,Math.floor((b.length*8)/0x100000000),false);v.setUint32(len-4,(b.length*8)>>>0,false);const w=new Uint32Array(64);for(let i=0;i<len;i+=64){for(let j=0;j<16;j++)w[j]=v.getUint32(i+j*4,false);for(let j=16;j<64;j++){const s0=((w[j-15]>>>7)|(w[j-15]<<25))^((w[j-15]>>>18)|(w[j-15]<<14))^(w[j-15]>>>3);const s1=((w[j-2]>>>17)|(w[j-2]<<15))^((w[j-2]>>>19)|(w[j-2]<<13))^(w[j-2]>>>10);w[j]=(w[j-16]+s0+w[j-7]+s1)>>>0}let[a,c,d,e,f,g,h,k]=H;for(let j=0;j<64;j++){const S1=((f>>>6)|(f<<26))^((f>>>11)|(f<<21))^((f>>>25)|(f<<7));const ch=(f&g)^(~f&h);const t1=(k+S1+ch+K[j]+w[j])>>>0;const S0=((a>>>2)|(a<<30))^((a>>>13)|(a<<19))^((a>>>22)|(a<<10));const maj=(a&c)^(a&d)^(c&d);const t2=(S0+maj)>>>0;k=h;h=g;g=f;f=(e+t1)>>>0;e=d;d=c;c=a;a=(t1+t2)>>>0}H[0]=(H[0]+a)>>>0;H[1]=(H[1]+c)>>>0;H[2]=(H[2]+d)>>>0;H[3]=(H[3]+e)>>>0;H[4]=(H[4]+f)>>>0;H[5]=(H[5]+g)>>>0;H[6]=(H[6]+h)>>>0;H[7]=(H[7]+k)>>>0}return H.map(x=>x.toString(16).padStart(8,'0')).join('')}
 const readSavedKey=()=>{try{const k=localStorage.getItem(VC_PASS_KEY)||'';return k&&vcSha256(k)===VC_PASS_HASH?k:''}catch{return ''}};
 window.vcGetLessons=()=>{
  if(window.__vcLessons)return window.__vcLessons;
  try{if(window.parent!==window&&window.parent?.__vcLessons)return(window.__vcLessons=window.parent.__vcLessons)}catch{}
  const k=readSavedKey();
  if(!k)return null;
  const sealed=typeof VC_SEALED_LESSONS==='string'?VC_SEALED_LESSONS:query('#f-cur')?.contentWindow?.VC_SEALED_LESSONS;
  if(typeof sealed!=='string')return null;
  try{
   const bin=Uint8Array.from(atob(sealed),c=>c.charCodeAt(0)),out=new Uint8Array(bin.length);
   for(let blk=0;blk<bin.length;blk+=32){
    const hex=vcSha256('vc09:'+k+':'+(blk>>5));
    for(let j=0;j<32&&blk+j<bin.length;j++)out[blk+j]=bin[blk+j]^parseInt(hex.slice(j*2,j*2+2),16);
   }
   return(window.__vcLessons=JSON.parse(new TextDecoder().decode(out)));
  }catch{return null}
 };
 if(mode==='cur'||mode==='next')return;
 const HW=4,SIX=6;
 const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const num=n=>String(n).padStart(2,'0');
 const fmt=n=>num(Math.floor(n/60))+':'+num(n%60);
 const nowClock=()=>{const d=new Date();return `${num(d.getHours())}:${num(d.getMinutes())}:${num(d.getSeconds())}`};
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
 const readUrlOverride=()=>{try{return (localStorage.getItem(VC_URL_KEY)||'').trim()}catch{return ''}};
 const saveUrlOverride=v=>{try{if(v)localStorage.setItem(VC_URL_KEY,v);else localStorage.removeItem(VC_URL_KEY)}catch{}};
 let key=readSavedKey(),snap,idx=0,tab='wall',offset=0,detail,view='',busy=false,isOffline=false,lastSync=nowClock();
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

 const btn=(action,title,cls='')=>`<button type="button" data-v="${action}" class="${cls}">${title}</button>`;
 const pill=query('#vc-open');
 const scope=()=>idx<SIX?'六步工程法':'项目交接';
 const online=()=>snap.students.filter(s=>snap.now-s.seen<18000).length;
 const doneHw=s=>s.done.filter(i=>i<HW).length;
 const studentUrl=()=>readUrlOverride()||snap?.url||new URL('student.html'+(window.VC?.demo?'?demo=1':''),location.href).href;
 function badge(offline=false){
  isOffline=offline;
  if(!pill)return;
  pill.title='打开学员实战监控与解锁台（快捷键 H）';
  pill.innerHTML=`<i></i><span>学员实战台</span><small>${offline?'重连中':snap?online()+'/'+snap.students.length+' 在线':'扫码监控'}</small>`;
  pill.classList.toggle('connected',!!snap&&!offline);
 }
 const pageMap={8:0,9:1,10:2,11:3,13:4,14:5,16:6,17:6};
 const curPage=()=>presenter?.page()||Number(document.querySelector('.slide.on')?.id.slice(1))||1;
 const task=()=>snap?.tasks[idx]||window.vcTasks?.[idx]||query('#f-cur')?.contentWindow.vcTasks?.[idx];
 const steps=[
  ['用自己的话讲一遍想法','先说你遇到的麻烦，想到哪里就说到哪里。','让 AI 追问，直到双方理解一致','谁会用？什么时候用？最想解决哪件事？','用一句话确认方向','我要帮谁，在什么情况下，完成什么事。'],
  ['把使用过程讲给 AI','从打开项目到得到结果，按顺序说一遍。','划清第一版的范围','留下必须做的功能，列出这次先不做的事。','逐条核对需求','删掉 AI 自作主张加上的功能。'],
  ['把确认过的需求交给 AI','让它给出可行的做法，并解释各自的限制。','问清运行和维护方式','在哪里打开？数据放在哪儿？以后谁来改？','选一个自己能用的方案','用自己的话讲清它怎么运行，为什么选它。'],
  ['拆成一项项能验收的任务','让 AI 按确认过的方案列出开发清单。','排好先后顺序','优先做能走通主要流程的功能。','写下第一项怎么验','点哪里、做什么、应该看到什么结果？'],
  ['选定清单上的第一项','让 AI 先搭目录、再每次只做当前一项。','在自己的电脑上打开项目','自己点一次，确认结果和计划一致。','逐项验证后再往下走','本环节免交作业，解锁后学员直接复制提示词。'],
  ['按需求走一遍正常流程','让 AI 给出自查和端到端联调清单。','试一次异常输入','留空、重复点击，看看会发生什么。','对照最初需求核对状态','本环节免交作业，解锁后学员直接复制提示词。'],
  ['完整阅读当前项目','让 AI 自动检查代码、目录、配置文件和已有说明。','生成 docs/ 六份文档','补齐 README、PROJECT_CONTEXT、ARCHITECTURE、ROADMAP、CHANGELOG、TODO。','核对待确认事项','禁止凭空猜测，不确定处统一标为「待确认」并提醒人工补充。'],
  ['新开对话先读 docs/','读取全部六份项目文档，对齐背景、结构与待办。','先听 AI 总结理解','说明已完成内容、待开发内容，以及文档与代码不一致之处。','确认后再发需求','要求 AI 不要立即修改代码，等你确认后再动手。'],
  ['本轮开发验收完成','确认新功能或修改已经在本地亲自验证通过。','自动同步三份核心记录','更新 CHANGELOG.md、PROJECT_CONTEXT.md 和 TODO.md。','保持最小文档改动','保持文档与代码同步，除非必要不改其他文档。'],
  ['只读分析已有项目','阅读目录、核心代码、配置、依赖、README 与 Git 信息。','补齐 docs/ 六份文档','只根据代码和项目事实整理，不凭空编造历史。','区分推测与待补充','让 AI 单独汇报整体理解、推测内容和需人工补充之处。']
 ];
 const clockArt='<span class="vc-time-art" aria-hidden="true"></span>';

 const modeLabel=()=>isOffline?'🟡 连接中断，重连中':window.VC?'🟢 云端实时联机':'🟢 局域网实时联机';
 const header=()=>`<div class="vrow vbar">
  <div class="vtitle"><h3><b>DAY 09</b> · ${window.VC?.demo?'彩排实战台':'学员实战台'}</h3><span class="vmode ${isOffline?'local':''}">${modeLabel()}</span></div>
  ${snap?`<div class="vtabs">${[
    ['wall','全班与解锁'],
    ['practice','随堂练习'],
    ['qr','📱 扫码二维码'],
    ['settings','⚙️ 联机设置']
  ].map(([t,label])=>`<button type="button" data-v="${t}" aria-pressed="${tab===t||(tab==='person'&&t==='wall')}">${label}</button>`).join('')}</div>`:''}
  <button type="button" data-v="close" aria-label="关闭" title="关闭（Esc）">×</button>
 </div>`;

 function suggestBar(){
  if(!snap||tab!=='wall')return '';
  const pg=curPage();
  if(pg>=16&&pg<=18){
   const nextHand=(idx>=SIX&&idx<10&&!snap.room.open[idx])?idx:[6,7,8,9].find(k=>!snap.room.open[k]);
   if(nextHand!=null){
    const name=snap.tasks[nextHand]?.[0]||'';
    return `<div class="vsuggest"><span>✨ 项目交接提示词（免交作业）：一键解锁「${num(nextHand+1)} · ${esc(name)}」</span>${btn('quick-'+nextHand,'立即解锁提示词 →','vgold')}</div>`;
   }
   return '';
  }
  const mapped=pageMap[pg];
  if(mapped!=null&&!snap.room.open[mapped]){
   const name=snap.tasks[mapped]?.[0]||'';
   const free=mapped>=HW;
   return `<div class="vsuggest"><span>✨ 当前在第 ${pg} 页${free?'（免交作业）':''}：一键解锁「${num(mapped+1)} · ${esc(name)}」${free?'提示词':''}</span>${btn('quick-'+mapped,free?'立即解锁提示词 →':'立即解锁本环节 →','vgold')}</div>`;
  }
  if(pg>=19&&!snap.room.final){
   return `<div class="vsuggest"><span>🎁 已讲到结业收尾：一键开启「结业领取 · 四人 AI 产研团队」</span>${btn('final','立即开启结业领取 →','vgold')}</div>`;
  }
  return '';
 }

 const layout=html=>{
  panel.dataset.tab=tab;
  panel.innerHTML=header()+suggestBar()+`<div class="vstage">${html}</div><p id="verror" role="alert"></p>`;
 };
 const error=t=>{const el=query('#verror');if(el)el.textContent=t};
 const flash=t=>{error(t);clearTimeout(flash._t);flash._t=setTimeout(()=>{const el=query('#verror');if(el&&el.textContent===t)el.textContent=''},2600)};
 const timer=()=>snap?.room.times?.[idx]||{seconds:180,end:0};
 const seconds=()=>timer().end?Math.max(0,Math.ceil((timer().end-Date.now()-offset)/1000)):timer().seconds;
 const active=()=>snap?.room.open[idx];
 const count=i=>snap.students.filter(s=>s.done.includes(i)).length;
 const progress=()=>idx<HW?`已提交 ${count(idx)} / ${snap.students.length}　·　求助 ${snap.students.filter(s=>s.help===idx).length}`:'免交作业　·　解锁后学员可直接复制提示词';
 const lock=()=>btn('lock',idx<HW?(active()?'🔓 已开放 · 点击锁定':'🔒 解锁本关'):(active()?'🔓 已解锁提示词 · 点击锁定':'🔒 解锁本节提示词'),active()?'':'vgold');

 const qr=(forScreen=false)=>{
  const url=studentUrl();
  return `<div class="vqr">
   <div class="vqr-card">${SimpleQR.renderToSVG(url,{pad:3})}<span>微信 / 手机浏览器扫码进入</span></div>
   <section class="vqr-info">
    <h2>扫码进入 <em>Vibe Coding 实战台</em></h2>
    <div class="vqr-steps">
     <div><b>01</b><span>选择自己的名字，输入学员密码即可进入实战台</span></div>
     <div><b>02</b><span>完成前四步随堂作业即可结业，开发、验收与交接提示词随堂解锁直接复制</span></div>
     <div><b>03</b><span>结业开启领取，一键获得 <em>项目档案与四人 AI 产研团队</em></span></div>
    </div>
    ${snap?.pin?`<div class="vpin">学员课堂密码：<b>${esc(snap.pin)}</b></div>`:''}
    <div class="vurl">${esc(url)}</div>
    ${forScreen?'':`<div class="vqr-actions">
     ${btn('open-student','在本机新标签页打开学员端体验 ↗','vgold')}
     ${btn('copy-url','复制学员端链接')}
     ${cast('qr','投屏二维码')}
    </div>`}
   </section>
  </div>`;
 };

 const answer=(w,anonymous=false)=>{
  const file=VCFiles.unpack(idx,w.body);
  const bar=file&&!anonymous?`<div class="vfile"><strong>${esc(file.name)}</strong>${btn('download','下载附件')}</div>`:'';
  return `<div class="vwork">${bar}${esc(file?.text??w.body)}${w.image?`<img src="${esc(w.image)}" alt="学员截图">`:''}</div>`;
 };
 function brief(){
  const [name,out,ask,hint]=task(),lines=steps[idx];
  const label=idx<HW?`${scope()}　 /　课堂作业 ${num(idx+1)}　·　${name}`:`${scope()}　 /　提示词 ${num(idx<SIX?idx+1:idx-SIX+1)}　·　${name}（免交作业）`;
  return `<section class="vbrief"><b>${label}</b><h2>${ask}</h2>
  ${[0,2,4].map(n=>`<div class="vline"><b>${num(n/2+1)}</b><div><strong>${lines[n]}</strong><p>${lines[n+1]}</p></div></div>`).join('')}
  <div class="vout"><b>${idx<HW?'本次提交':'本节提示词'}　${out}</b><p>${hint}</p></div></section>`
 }
 const exercise=()=>`<div class="vsplit">${brief()}<aside>${clockArt}${idx<HW?`<div class="vclock">${fmt(seconds())}</div><b>${active()?'已开放提交':'本关已锁定'}</b>`:`<b>${active()?'已开放复制':'提示词待解锁'}</b>`}<p>${progress()}</p></aside></div>`;
 function emit(html){
  const win=presenter?.audience();
  if(win&&!win.closed)win.postMessage({type:'vc-screen',html},location.origin==='null'?'*':location.origin);
  else if(!presenter)show(html)
 }
 function project(kind){
  view=kind;
  if(!kind){emit('');return}
  if(presenter&&(!presenter.audience()||presenter.audience().closed)){view='';error('请先在演讲者模式点击「开始放映」');return}
  const content=kind==='qr'?qr(true):kind==='practice'?exercise():`<h2>课堂点评　·　${task()[1]}</h2>${answer(detail.work[idx],true)}`;
  emit(content+(presenter?'':btn('hide','返回控场')));
 }
 const cast=(kind,label)=>btn(view?'hide':'show-'+kind,view?'结束投屏':label);

 function personTabs(){
  return `<div class="vmodules"><button type="button" data-v="work-0" aria-pressed="true">前四步必交作业（01–04）</button></div><div class="vnav" style="--cols:${HW}">${snap.tasks.slice(0,HW).map(([name],i)=>`<button type="button" data-v="work-${i}" aria-pressed="${idx===i}">${num(i+1)}　${name}<small>${detail.work[i]?'已交 ✓':'未交'}</small></button>`).join('')}</div>`
 }

 function monitorView(){
  const students=snap.students,room=snap.room;
  const total=students.length,on=online();
  const helpCount=students.filter(s=>s.help!=null).length;
  const finishCount=students.filter(s=>doneHw(s)===HW).length;
  const left=`<aside class="vleft">
   <div class="vsec"><strong>① 六步工程法（前四步收作业）</strong><span>01–06</span></div>
   <div class="vunlock-list">
    ${snap.tasks.slice(0,SIX).map(([name],i)=>{
     const open=Boolean(room.open[i]),free=i>=HW;
     return `<div class="vunlock-row ${open?'open':''}">
      <b>${num(i+1)} · ${esc(name)}</b>
      <small>${free?(open?'免交 · 可复制':'免交作业'):`已交 ${count(i)}/${total}`}</small>
      <button type="button" class="vtoggle" data-v="toggle-${i}">${open?'🔓 已开放':'🔒 解锁'}</button>
     </div>`;
    }).join('')}
   </div>
   <div class="vsec" style="margin-top:4px"><strong>② 项目交接（免交 · 解锁复制）</strong><span>07–10</span></div>
   <div class="vchips">
    ${snap.tasks.slice(SIX,10).map(([name],k)=>{
     const i=k+SIX,open=Boolean(room.open[i]);
     return `<button type="button" class="vchip ${open?'open':''}" data-v="toggle-${i}">
      <span>${open?'🔓 ':'🔒 '}${num(i+1)} ${esc(name)}</span><small>${open?'可复制':'待解锁'}</small>
     </button>`;
    }).join('')}
   </div>
   <div class="vegg-card">
    <strong><span>🎁 结业领取 · 四人 AI 团队</span><small>已交齐 ${finishCount}/${total}</small></strong>
    <button type="button" class="vegg-btn ${room.final?'active':''}" data-v="final">${room.final?'🎉 已开放领取（点击收回）':'🎁 开启领取：全班领专属团队'}</button>
   </div>
  </aside>`;

  const cards=students.map(s=>{
   const isOn=snap.now-s.seen<18000;
   const asking=s.help!=null;
   const stageName=snap.tasks[asking?s.help:s.stage]?.[0]||'实战台';
   return `<button type="button" class="vstu-card ${asking?'asking':''}" data-v="person-${esc(s.no)}">
    <div class="vstu-top"><strong>#${esc(s.no)} · ${esc(s.name)}</strong><small>看作业 / 投屏 →</small></div>
    <div class="vstu-stage">
     <span class="vstage-live ${asking?'help':isOn?'':'off'}"><i></i>${asking?'🆘 求助：'+esc(stageName):(isOn?'👁️ 位于：':'暂离 · ')+esc(stageName)}</span>
     <span class="vdots" title="已完成 ${doneHw(s)}/${HW} 份必交作业">${snap.tasks.slice(0,HW).map((_,i)=>`<i class="${s.done.includes(i)?'done':''} ${s.help===i?'need':''}"></i>`).join('')}</span>
    </div>
   </button>`;
  }).join('');

  const right=`<section class="vright">
   <div class="vmon-top">
    <div class="vpills">
     <span class="vpill">在线 <b>${on}</b> 人</span>
     <span class="vpill">已入场 <b>${total}</b> 人</span>
     <span class="vpill ${helpCount?'urgent':''}">求助 <b>${helpCount}</b> 人</span>
     <span class="vpill">已交齐 <b>${finishCount}</b> 人</span>
    </div>
    <div class="vmon-acts">
     ${btn('csv','导出 CSV')}
     ${btn('qr','📱 亮出扫码二维码','vgold')}
    </div>
   </div>
   ${total?`<div class="vlist">${cards}</div>`:`<div class="vempty">
    <p>还没有同学扫码入场</p>
    <span>点击右上角「📱 亮出扫码二维码」让同学扫码，选择自己的名字并输入课堂口令。</span>
    ${btn('qr','📱 亮出学员扫码二维码','vgold')}
   </div>`}
  </section>`;

  return `<div class="vbody">${left}${right}</div>`;
 }

 function settingsView(){
  const modeDesc=window.VC
   ? (isOffline
      ? '🟡 云端连接暂时中断，请检查网络后点击右下角「手动刷新」重连。'
      : `🟢 Supabase 云端跨网直连已就绪（当前房间：${window.VC.demo?'彩排 demo':'正式课 live'}，全班手机微信扫码实时同步）`)
   : `🟢 本地课堂实时服务已连接（学员扫码地址：${snap?.url||''}）`;
  return `<div class="vsettings">
   <div class="vset-card">
    <h4>01 · 当前课堂联机通道</h4>
    <p>${esc(modeDesc)}</p>
   </div>
   <div class="vset-card">
    <h4>02 · 自定义大屏二维码指向的线上学员端网址（可选）</h4>
    <p>留空则自动使用当前线上学员端地址；若需固定指向指定链接，可在下方填写并保存：</p>
    <div class="vset-row">
     <input type="text" id="vc-inp-url" value="${esc(readUrlOverride())}" placeholder="例如：https://crazygoudanli.github.io/jlcg-day09-vibecoding/student.html（留空自动识别）">
     ${btn('save-url','保存网址','vgold')}
    </div>
   </div>
   <div class="vset-card">
    <h4>03 · 课堂数据管理与课前重置</h4>
    <p>正式开课前或彩排结束后，可先导出作业留档，再一键清空已入场学员记录并把全部关卡与提示词恢复为锁定状态。</p>
    <div class="vset-acts">
     ${btn('csv','📥 导出全班作业 CSV')}
     ${btn('reset-room','🗑️ 清空学员数据并重置全部关卡锁','vdanger')}
    </div>
   </div>
  </div>`;
 }

 function draw(){
  const {students}=snap;
  const prevUrl=document.getElementById('vc-inp-url')?.value;
  let content='';
  if(tab==='wall')content=monitorView();
  if(tab==='qr')content=qr(false);
  if(tab==='practice')content=`<div class="vsplit">${brief()}<aside>
    <select id="vselect" aria-label="当前练习">${snap.tasks.map(([name],i)=>`<option value="${i}" ${i===idx?'selected':''}>${num(i+1)}　${name}${i>=HW?'（免交）':''}</option>`).join('')}</select>
    ${clockArt}
    ${idx<HW?`<div class="vclock" id="vleft">${fmt(seconds())}</div>
    <div class="vpair">${btn('minus','−1 分钟')}${btn('plus','+1 分钟')}</div>
    ${lock()}<div class="vpair">${btn('run',timer().end&&seconds()?'暂停':'开始计时',active()?'vgold':'')}${btn('reset','重置')}</div>`:
    `${lock()}${btn('copy-prompt','📋 复制本节提示词')}`}
    ${cast('practice','投屏练习')}${btn('wall','查看全班与解锁 →','vlink')}<small>${progress()}</small></aside></div>`;
  if(tab==='person'){
   if(idx>=HW)idx=0;
   const w=detail.work[idx];
   const doneCnt=Object.keys(detail.work||{}).filter(k=>+k<HW).length;
   content=`<div class="vreview-banner">
     <div><h2>#${esc(detail.no)} · ${esc(detail.name)}</h2><p>已完成 ${doneCnt} / ${HW} 份随堂作业${detail.help!=null?'　｜　🆘 当前求助：'+esc(snap.tasks[detail.help]?.[0]||''):''}</p></div>
     <div class="vmon-acts">${w?cast('person','匿名投屏点评'):''}${btn('wall','← 返回全班列表')}</div>
    </div>${personTabs()}${w?answer(w):'<p class="vno-work">本环节暂未提交</p>'}`;
  }
  if(tab==='settings')content=settingsView();
  const top=panel.scrollTop;
  layout(content+`<div class="vrow vfoot"><span id="vsync">${online()} / ${students.length} 在线　·　上次同步 ${esc(lastSync)}</span>${btn('refresh','↻ 手动刷新')}</div>`);
  if(prevUrl!=null&&document.getElementById('vc-inp-url'))document.getElementById('vc-inp-url').value=prevUrl;
  panel.scrollTop=top
 }
 async function api(op,d={}){
  if(window.VC)return VC.call("teacher/"+op,key,d);
  const r=await fetch('/api/teacher/'+op,{method:'POST',headers:{'Content-Type':'application/json','X-Class-Key':key},body:JSON.stringify(d)});
  const data=await r.json();if(!r.ok)throw Error(data.error);return data
 }
 async function sync(op='status',d={}){
  version++;snap=await api(op,d);if(snap.lessons)window.__vcLessons=snap.lessons;lastSync=nowClock();badge(false);offset=snap.now-Date.now();try{localStorage.setItem(VC_PASS_KEY,key)}catch{}
  if(tab==='person'&&detail){
   if(snap.students.some(s=>s.no===detail.no))detail.work=(await api('detail',{no:detail.no})).work;
   else{detail=null;tab='wall'}
  }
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
  const page=curPage();
  idx=index??(pageMap[page]??snap?.room.current??0);
  tab=from==='qr'?'qr':from==='settings'?'settings':from==='class'||from==='reward'?'wall':index!=null?'practice':'wall';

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
  const hwTasks=snap.tasks.slice(0,HW);
  const rows=[['学号','姓名',...hwTasks.map(x=>x[0])]];
  for(const s of snap.students){
   const {work}=await api('detail',{no:s.no,brief:true});
   rows.push([s.no,s.name,...hwTasks.map((_,i)=>work[i]?(VCFiles.content(i,work[i].body)+(work[i].image?' [含截图]':'')):'未交')])
  }
  const cell=v=>'"'+(/^[\s]*[=+@-]/.test(v)?"'":'')+v.replaceAll('"','""')+'"';
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='Day09-VibeCoding-课堂作业.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000)
 }
 const change=t=>{project('');if(tab!==t)panel.scrollTop=0;tab=t;draw()};
 panel.onchange=e=>{if(e.target.id==='vselect'){idx=+e.target.value;change('practice')}};
 panel.onclick=e=>{
  if(e.target.closest('[data-v=close]'))return panel.close();
  const target=e.target.closest('[data-v]');
  if(!target)return;
  const a=target.dataset.v;
  if(a==='download'){
   const file=VCFiles.unpack(idx,detail.work[idx]?.body);
   if(file)VCFiles.download(file);
   return
  }
  if(a==='copy-prompt'){
   const item=window.vcGetLessons?.()?.[idx]?.[0];
   if(!item){flash('请先同步课堂数据后再复制');return}
   navigator.clipboard?.writeText(item[1]).then(()=>flash(`已复制「${item[0]}」提示词`)).catch(()=>flash('复制失败，请检查剪贴板权限'));
   return
  }
  if(a==='open-student'){window.open(studentUrl(),'_blank','noopener');return}
  if(a==='copy-url'){
   const txt=studentUrl()+(snap?.pin?`\n学员课堂密码：${snap.pin}`:'');
   navigator.clipboard?.writeText(txt).then(()=>flash('学员端链接与密码已复制！')).catch(()=>flash('请手动复制上方链接'));
   return
  }
  if(a==='save-url'){
   const val=(document.getElementById('vc-inp-url')?.value||'').trim();
   saveUrlOverride(val);
   flash(val?'已保存自定义学员端网址':'已恢复自动识别线上学员端网址');
   return
  }
  guard(async()=>{
   const [op,val]=a.split('-');
   if(op==='show'||a==='hide'){project(val||'');if(view||a==='hide')draw();return}
   if(a==='refresh')return sync();
   if(op==='pick'||op==='work'){idx=+val;return change(tab)}
   if(op==='toggle'||op==='quick'){
    const t=+val;
    idx=t;
    const nextOpen=op==='quick'?true:!snap.room.open[t];
    return sync('lock',{i:t,final:false,open:nextOpen});
   }
   if(op==='person'){
    const s=snap.students.find(s=>s.no===val);
    detail={...s,...await api('detail',{no:val})};
    idx=s.help!=null&&s.help<HW?s.help:Math.min(idx,HW-1);
    return change('person')
   }
   if(a==='csv')return csv();
   if(a==='reset-room'){
    if(!confirm('确定清空当前课堂全部学员数据，并将全部关卡、提示词和结业领取恢复为锁定状态吗？此操作不可撤销。'))return;
    await sync('reset',{});
    flash('已清空学员数据并重置全部关卡锁');
    return
   }
   if(a==='lock'||a==='final')return sync('lock',{i:idx,final:a==='final',open:a==='final'?!snap.room.final:!active()});
   if(['plus','minus','run','reset'].includes(a)){
    const running=timer().end&&seconds()>0;
    const left=a==='reset'?180:Math.max(0,Math.min(6000,seconds()+(a==='plus'?60:a==='minus'?-60:0)));
    return sync('time',{i:idx,seconds:a==='run'&&!left?180:left,run:a==='run'?!running:a!=='reset'&&!!running&&left>0})
   }
   change(a)
  })
 };
 screen.onclick=e=>{if(e.target.closest('[data-v]'))screen.close()};
 screen.onclose=()=>{if(view){view='';draw()}};
 panel.onclose=()=>project('');
 if(pill)pill.onclick=()=>window.classroomOpen({tab:'class'});
 let version=0,polling=false;
 const signature=s=>JSON.stringify([s.room,s.students.map(p=>[p.no,p.name,p.stage,p.help,p.done,s.now-p.seen<18000])]);
 async function refresh(){
  if(!key||busy||polling||document.hidden&&!panel.open||location.protocol==='file:')return;
  polling=true;
  const v=version;
  try{
   const fresh=await api('status');
   if(v!==version||busy)return;
   if(fresh.lessons)window.__vcLessons=fresh.lessons;
   const changed=!snap||signature(snap)!==signature(fresh);
   if(panel.open&&query('#vlogin'))return;
   snap=fresh;lastSync=nowClock();offset=snap.now-Date.now();badge(false);
   if(panel.open&&changed&&tab!=='person'&&tab!=='settings'){
    if(tab==='practice'&&document.activeElement?.id==='vselect'){
     query('.vsplit aside small').textContent=progress()
    }else draw()
   }
   const status=query('#vsync');if(status)status.textContent=online()+' / '+snap.students.length+' 在线　·　上次同步 '+lastSync;
  }catch{
   if(v!==version)return;
   badge(true);
   if(query('#vsync'))query('#vsync').textContent='网络中断，正在重连';
  }finally{polling=false}
 }
 badge();refresh();setInterval(refresh,4500);
 addEventListener('keydown',e=>{
  if(!gate.hidden)return;
  if(e.key.toLowerCase()==='h'&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.target.closest('input,select,textarea')){
   e.preventDefault();
   if(panel.open)panel.close();else window.classroomOpen({tab:'class'});
  }
 });
 addEventListener('message',e=>{if(e.source===query('#f-cur')?.contentWindow&&e.data?.type==='vc-open')window.classroomOpen(e.data)});
 setInterval(()=>{
  if(!snap||!panel.open)return;
  const el=query('#vleft');
  if(el){el.textContent=fmt(seconds());if(!seconds())query('[data-v=run]').textContent='开始计时'}
  if(view==='practice'){const win=presenter?.audience();if(win?.closed)project('');else project('practice')}
 },500);
})();
