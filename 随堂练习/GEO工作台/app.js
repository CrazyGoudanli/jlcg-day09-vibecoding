'use strict';
const $=s=>document.querySelector(s);
const roles=['总管','挖词','写稿','改写','盯盘'];
const verbs=['确认选题','整理买单词','完成初稿','核对发布','复测排名'];
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const now=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,16);
const newQuestion=text=>({text,stage:0,published:'',source:'',article:'',channel:'',url:'',records:[]});
const seed=m=>{
 if(m==='own')return {name:'我的记录',questions:[]};
 const questions=['下周优先做哪些主题？','新用户最常问什么？','如何比较不同方案？','第一次使用要准备什么？','常见问题怎么解决？','如何选择合适的服务？','第一次使用有哪些步骤？','有哪些容易忽略的细节？'].map(newQuestion);
 questions.forEach((q,i)=>{
  q.stage=Math.min(i,5);
  if(i<3)return;
  q.article=['短视频《开始前的准备清单》','文章《常见问题解答》','短视频《选择前先问这三件事》','文章《新手操作指南》','文章《容易忽略的五个细节》'][i-3];
  q.channel=['抖音','公众号','抖音','头条号','搜狐号'][i-3];
  if(i<4)return;
  q.published='2026-12-16T10:0'+i;
  if(i===4)return;
  for(const [j,rank] of [[3,1],[4,2],[0,0]][i-5].entries())q.records.push({day:'2026-12-'+(j?'23':'16')+'T10:0'+i,platform:'豆包',rank:rank?String(rank):'',result:rank?'出现':'未出现',proof:rank?'模拟回答第 '+rank+' 位提及':'模拟回答中未提及',todo:''});
 });
 return {name:'课堂样例',questions};
};
let mode,db,locked,timer;
const key=()=> 'geo.board.v2.'+mode;
function say(t){
 if($('#modal').open){$('#warn').hidden=false;$('#warn').textContent=t;return}
 $('output').textContent=t;$('output').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('output').hidden=true,3000);
}
function restore(data){
 const str=s=>typeof s==='string',date=s=>str(s)&&/^\d{4}-\d\d-\d\d(T\d\d:\d\d)?$/.test(s);
 if(!str(data.name)||!Array.isArray(data.questions))throw Error();
 for(const q of data.questions){
  if(!['text','source','article','channel','url'].every(k=>str(q[k]))||!q.text.trim()||q.url&&!/^https?:\/\//i.test(q.url)||!Array.isArray(q.records))throw Error();
  for(const r of q.records){
   if(!date(r.day)||!str(r.platform)||!str(r.proof)||!str(r.todo)||!['出现','未出现','待确认'].includes(r.result)||r.rank&&!/^\d+$/.test(r.rank))throw Error();
  }
  if(q.stage===undefined){
   q.stage=q.records.length?5:q.url?4:q.article?3:0;
   q.published=q.stage>=4?(q.records[0]?.day||'时间未知'):'';
  }
  if(!Number.isInteger(q.stage)||q.stage<0||q.stage>5||(q.stage>=4&&q.published!=='时间未知'&&!date(q.published)))throw Error();
 }
 return data;
}
function openStore(m){
 mode=m;try{localStorage.setItem('geo.board.mode',mode)}catch{}
 locked=false;$('#notice').hidden=true;db=seed(m);
 try{
  const raw=localStorage.getItem(key())??(m==='own'?localStorage.getItem('geo.local.v1.own'):null);
  if(raw)db=restore(JSON.parse(raw));
 }catch{locked=true;$('#notice').hidden=false;$('#notice').textContent='本机记录无法读取，暂时只作演示，不覆盖旧数据。'}
 $('#search').value='';$('#platform').value='';render();
}
function save(msg){
 render();
 try{if(locked)throw Error();localStorage.setItem(key(),JSON.stringify(db));say(msg)}
 catch{$('#notice').hidden=false;$('#notice').textContent='未写入浏览器。请先导出备份，关闭或切换会丢失本次改动。'}
}
const published=()=>db.questions.filter(q=>q.published);
const option=(name,value=name)=>`<option value="${esc(value)}">${esc(name)}</option>`;
function render(){
 for(const id of ['demo','own'])$('#'+id).setAttribute('aria-pressed',mode===id);
 $('#reset').hidden=mode!=='demo';
 $('#hint').textContent=(mode==='demo'?'课堂模拟数据':'我的记录')+'　·　本机保存，换设备前请导出备份。发布和 AI 搜索需自行操作。';
 const active=db.questions.filter(q=>q.stage<5);
 $('#summary').textContent=active.length+' 项进行中';
 $('#lanes').innerHTML=roles.map((role,i)=>{
  const tasks=active.filter(q=>q.stage===i);
  return `<article class="lane"><h3><i style="background-position:${i%3*50}% ${i>2?100:0}%"></i>${role}<span>${tasks.length}</span></h3>${tasks.map(q=>`<button class="card" data-id="${db.questions.indexOf(q)}"><b>${esc(q.text)}</b><span>${esc(q.channel||['待分派','整理中','撰稿中','待确认平台','待复测'][i])}</span><strong>${verbs[i]}</strong></button>`).join('')||'<p class="empty">暂无任务</p>'}</article>`
 }).join('');
 const current=$('#platform').value,channels=[...new Set(published().map(q=>q.channel))].filter(Boolean);
 $('#platform').innerHTML=option('全部平台','')+channels.map(s=>option(s)).join('');
 if(channels.includes(current))$('#platform').value=current;
 report();
}
const label=r=>!r?'待测':r.imported?r.proof:r.platform+' · '+(r.rank?'第 '+r.rank+' 位':r.result);
function report(){
 const search=$('#search').value.trim().toLowerCase(),platform=$('#platform').value;
 const rows=published().filter(q=>(!platform||q.channel===platform)&&(q.text+q.article).toLowerCase().includes(search));
 const time=q=>latest(q.records)?.day||q.published;
 rows.sort((a,b)=>time(b).localeCompare(time(a)));
 const counts=geoTotals(rows);
 $('#stats').innerHTML=Object.entries({'作品':rows.length,...counts}).filter(([k,v])=>k!=='待确认'||v).map(([k,v])=>`<span>${k}<b>${v}</b></span>`).join('');
 $('tbody').innerHTML=rows.map(q=>{
  const r=latest(q.records),trend=q.records.filter(x=>x.platform===r?.platform).sort((a,b)=>a.day.localeCompare(b.day)).slice(-4);
  return `<tr data-id="${db.questions.indexOf(q)}"><td>${esc(time(q).replace('T',' '))}</td><td><button>${esc(q.text)}</button></td><td>${esc(q.channel)}</td><td><p>${esc(q.article)}</p></td><td><em data-state="${geoStatus(q.records)}">${esc(label(r))}</em>${trend.length>1?'<span class="trend">'+trend.map(x=>x.rank?'第 '+esc(x.rank)+' 位':esc(x.result)).join(' → ')+'</span>':''}</td></tr>`
 }).join('');
 $('#empty').hidden=rows.length>0;$('#empty').textContent=published().length?'没有符合条件的作品':'在「改写」确认已发布，或导入昨天的 Excel 表格。';
}
const modal=$('#modal'),form=$('#edit');
const field=(k,title,v='',attrs='')=>`<label>${title}<input name="${k}" value="${esc(v)}" ${attrs}></label>`;
const area=(k,title,v='')=>`<label>${title}<textarea name="${k}" rows="3">${esc(v)}</textarea></label>`;
function openForm(title,html,submit){
 $('#title').textContent=title;
 form.innerHTML=html+'<div id="warn" role="alert" hidden></div>';
 form.onsubmit=e=>{
  e.preventDefault();
  const values=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]));
  submit(values,e.submitter?.value);
 };
 modal.showModal();
}
$('#close').onclick=()=>modal.close();
function edit(q){
 const isNew=!q;if(!q)q=newQuestion('');
 if(q.published)return measure(q);
 const i=q.stage;
 const button=i===3?'已发布，交给盯盘':'交给'+roles[i+1];
 openForm(isNew?'新建任务':roles[i]+' · '+verbs[i],
  field('text','任务主题 / 买单词',q.text,'required')+
  (isNew?'<label>交给谁<select name="stage">'+roles.slice(0,4).map((r,j)=>option(r,j)).join('')+'</select></label>':'')+
  area('source','任务说明 / 事实出处',q.source)+area('article','文章或短视频内容',q.article)+
  '<div class="pair">'+field('channel','发布平台',q.channel)+field('url','原文地址（选填）',q.url,'type="url" pattern="https?://.+"')+'</div>'+
  (i===3?field('published','发布时间',now(),'type="datetime-local"')+'<p>请先在平台实际发布，再登记到作品表。</p>':'')+
  '<div class="submit"><button value="keep">'+(isNew?'创建任务':'保存草稿')+'</button>'+(isNew?'':'<button class="primary" value="next">'+button+'</button>')+'</div>',
  (v,action)=>{
   if(!v.text)return say('请写明任务主题');
   if(action==='next'&&i>=2&&!v.article)return say('请先填写内容');
   if(action==='next'&&i===3&&(!v.channel||!v.published))return say('请填写平台和发布时间');
   const stage=isNew?Number(v.stage):i+Number(action==='next');
   Object.assign(q,v,{stage,published:stage===4?v.published:''});
   if(isNew)db.questions.unshift(q);
   if(stage===4){$('#search').value='';$('#platform').value=''}
   modal.close();save(isNew?'任务已创建':action==='next'?'已交给'+roles[stage]:'已保存');
  });
}
function measure(q){
 const history=q.records.slice().reverse().sort((a,b)=>b.day.localeCompare(a.day));
 openForm('登记复测',`<b>${esc(q.text)}</b><p>${esc(q.channel)}　·　${esc(q.article)} ${q.url?'<a href="'+esc(q.url)+'" target="_blank" rel="noopener noreferrer">打开原文 ↗</a>':''}</p>
 <p>登记时间　${esc(q.published.replace('T',' '))}</p>
 <details><summary>历次复测（${history.length}）与稿件出处</summary><p>${esc(q.source)}</p>${history.map(r=>`<p>${esc(r.day.replace('T',' '))}　${esc(label(r))}<br>${esc(r.imported?'':r.proof)} ${esc(r.todo)}</p>`).join('')}</details>
 <div class="pair">${field('platform','AI 平台',latest(q.records)?.platform||'豆包','required')}${field('day','复测时间',now(),'type="datetime-local" required')}</div>
 <div class="pair"><label>搜索结果<select required name="result"><option value="">请选择</option><option>出现</option><option>未出现</option></select></label>${field('rank','排名（选填）','','type="number" min="1" step="1"')}</div>
 ${area('proof','原始回答或证据（必填）')}${field('todo','下次行动（选填）')}
 <div class="submit">${q.stage===5?'<button type="button" id="recheck">交给盯盘复测</button>':''}<button class="primary">保存复测</button></div>`,
 v=>{
  if(!v.platform||!v.proof)return say('请填写 AI 平台和原始回答或证据');
  if(v.result==='未出现')v.rank='';
  q.records.push(v);q.stage=5;modal.close();save('复测已记录');
 });
 form.elements.result.onchange=()=>form.elements.rank.disabled=form.elements.result.value==='未出现';
 if($('#recheck'))$('#recheck').onclick=()=>{q.stage=4;modal.close();save('已交给盯盘')};
}
for(const id of ['demo','own'])$('#'+id).onclick=()=>{if(mode!==id)openStore(id)};
$('#add').onclick=()=>edit();
$('#search').oninput=report;$('#platform').onchange=report;
for(const sel of ['#lanes','tbody'])$(sel).onclick=e=>{const row=e.target.closest('[data-id]');if(row)edit(db.questions[+row.dataset.id])};
$('#reset').onclick=()=>{if(mode==='demo'&&confirm('仅重置课堂样例？当前样例中的新增内容也会清除。')){db=seed(mode);$('#search').value='';$('#platform').value='';save('样例已恢复')}};
function download(str,ext){
 const a=document.createElement('a');a.download=db.name+'-GEO.'+ext;
 a.href=URL.createObjectURL(new Blob([str],{type:'text/plain;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000);
}
$('#backup').onclick=()=>download(JSON.stringify(db,null,2),'json');
$('#load').onclick=()=>$('#file').click();
$('#file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;e.target.value='';
 const original=db;
 try{
  const data=restore(JSON.parse(await file.text()));
  if(original!==db||!confirm('用备份替换当前「'+(mode==='demo'?'课堂样例':'我的记录')+'」中的全部任务和作品？'))return;
  db=data;locked=false;$('#notice').hidden=true;$('#search').value='';$('#platform').value='';save('已恢复备份');
 }catch{say('备份格式无效')}
};
$('#export').onclick=()=>{
 const rows=[columns];
 for(const q of published())for(const r of q.records.length?q.records:[null])rows.push([(r?.day||q.published).replace('T',' '),q.text,q.channel,q.article,label(r)]);
 const cell=s=>'"'+(/^[\s]*[=+@-]/.test(s)?"'":'')+s.replaceAll('"','""')+'"';
 download('\uFEFF'+rows.map(row=>row.map(cell).join(',')).join('\r\n'),'csv');
};
$('#import').onclick=()=>{
 let sheets=[];
 openForm('导入流量监测表',`<p>选择 Day 08 的 .xlsx 文件。导入到「${mode==='demo'?'课堂样例':'我的记录'}」，仅在本机读取。</p>
 <input type="file" aria-label="监测表" id="excel" accept=".xlsx">
 <label>工作表<select id="sheets"></select></label>
 <p>相同买单词、发布平台和作品内容合并为一件作品。相同时间和结果只记一次。</p>
 <button class="primary" disabled id="merge">合并到已发布作品</button>`,()=>{
  const sheet=sheets[$('#sheets').value];if(!sheet?.rows.length)return say('这张表没有记录');
  const list=structuredClone(db.questions);
  try{
   const n=mergeSheet(list,sheet.rows);
   db.questions=list;$('#search').value='';$('#platform').value='';
   modal.close();save(n?'已合并，重复记录已跳过':'没有新增记录');
  }catch(e){say(e.message)}
 });
 const pick=$('#excel'),select=$('#sheets'),merge=$('#merge');
 select.onchange=()=>merge.disabled=!sheets[select.value]?.rows.length;
 pick.onchange=async()=>{
  const file=pick.files[0];merge.disabled=true;select.innerHTML='';$('#warn').hidden=true;
  if(!file)return;
  try{
   const result=await readSheets(file);
   if(!pick.isConnected||pick.files[0]!==file)return;
   sheets=result;
   select.innerHTML=sheets.map((s,i)=>option(s.name+' · '+s.rows.length+' 条',i)).join('');
   select.value=Math.max(0,sheets.findIndex(s=>s.name==='我的记录'&&s.rows.length));select.onchange();
  }catch(e){if(pick.isConnected)say(/^[\u4e00-\u9fff]/.test(e.message)?e.message:'读取失败，请用新版 Chrome 打开 Day 08 的 .xlsx 文件')}
 };
};
let initial='demo';
try{if(localStorage.getItem('geo.board.mode')==='own')initial='own'}catch{}
openStore(initial);
