// 只读 Day 08 模板的前五列。使用浏览器内置解压，文件不上传。
const columns=['时间','买单词','发布平台','文章或短视频内容','AI 平台搜索结果与排名'];
async function readSheets(file){
 if(file.size>12e6)throw Error('请使用小于 12 MB 的监测表');
 const bytes=await file.arrayBuffer(),dv=new DataView(bytes),decoder=new TextDecoder();
 const u16=i=>dv.getUint16(i,true),u32=i=>dv.getUint32(i,true);
 let p=bytes.byteLength-22;
 while(p>=0&&u32(p)!==0x06054b50)p--;
 if(p<0)throw Error('请选择未加密的 .xlsx 文件');
 const entries=new Map(),count=u16(p+10);p=u32(p+16);
 for(let i=0;i<count;i++){
  if(u32(p)!==0x02014b50)throw Error('文件目录无效');
  const len=u16(p+28);
  entries.set(decoder.decode(bytes.slice(p+46,p+46+len)),[u32(p+42),u32(p+20),u16(p+10)]);
  p+=46+len+u16(p+30)+u16(p+32);
 }
 let remaining=24e6;
 async function xml(path){
  const [offset,size,method]=entries.get(path);
  const start=offset+30+u16(offset+26)+u16(offset+28);
  let stream=new Blob([bytes.slice(start,start+size)]).stream();
  if(method===8)stream=stream.pipeThrough(new DecompressionStream('deflate-raw'));
  const reader=stream.getReader(),parts=[];
  while(true){
   const {done,value}=await reader.read();if(done)break;
   remaining-=value.length;if(remaining<0){await reader.cancel();throw Error('表格内容过大')}
   parts.push(value);
  }
  const text=await new Blob(parts).text();
  if(/<!DOCTYPE/i.test(text))throw Error('表格格式不支持');
  return new DOMParser().parseFromString(text,'application/xml');
 }
 const tags=(root,tag)=>[...root.getElementsByTagNameNS('*',tag)];
 const strings=entries.has('xl/sharedStrings.xml')?tags(await xml('xl/sharedStrings.xml'),'si').map(x=>x.textContent):[];
 const book=await xml('xl/workbook.xml'),rels=await xml('xl/_rels/workbook.xml.rels');
 const result=[];
 for(const sheet of tags(book,'sheet')){
  const rel=tags(rels,'Relationship').find(x=>x.getAttribute('Id')===sheet.getAttribute('r:id'));
  if(!rel)continue;
  const name=rel.getAttribute('Target'),path=name.startsWith('/')?name.slice(1):'xl/'+name;
  const rows=tags(await xml(path),'row').map(row=>{
   const fields=Array(5).fill('');
   for(const c of tags(row,'c')){
    const col=/^([A-E])\d+$/.exec(c.getAttribute('r'));if(!col)continue;
    const type=c.getAttribute('t'),v=tags(c,'v')[0]?.textContent||'';
    fields[col[1].charCodeAt(0)-65]=String(type==='s'?strings[+v]:type==='inlineStr'?c.textContent:v).trim();
   }
   return fields;
  });
  if(rows[0]?.join()===columns.join())result.push({name:sheet.getAttribute('name'),rows:rows.slice(1).filter(r=>r.some(Boolean))});
 }
 if(!result.length)throw Error('找不到与 Day 08 流量监测表一致的五列表头');
 return result;
}
function excelTime(value){
 if(/^\d+(\.\d+)?$/.test(value)){
  const date=new Date(Math.round((Number(value)-25569)*86400)*1000);
  return date.toISOString().slice(0,16);
 }
 const m=/^(\d{4})[./-](\d{1,2})[./-](\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::\d{2})?)?$/.exec(value);
 if(!m)throw Error('请核对监测表的时间列');
 const pad=x=>(x||'00').padStart(2,'0');
 const time=m[1]+'-'+pad(m[2])+'-'+pad(m[3])+'T'+pad(m[4])+':'+pad(m[5]);
 if(new Date(time+'Z').toISOString().slice(0,16)!==time)throw Error('日期无效');
 return time;
}
function mergeSheet(list,rows){
 let added=0;
 for(const [date,text,channel,article,answer] of rows){
  if(!date||!text||!channel||!article)throw Error('非空行需填写时间、买单词、发布平台和作品内容');
  const time=excelTime(date);
  let q=list.find(x=>x.published&&x.text===text&&x.channel===channel&&x.article===article);
  if(!q){q={...newQuestion(text),channel,article,published:time,stage:4};list.push(q);added++}
  if(!answer||answer==='待测')continue;
  if(q.records.some(r=>r.day===time&&r.proof===answer))continue;
  const rank=answer.match(/第\s*(\d+)\s*(位|名)/)?.[1]||'';
  const result=/未出现|未提及|未上榜|没出现/.test(answer)?'未出现':rank||/出现|提及/.test(answer)?'出现':'待确认';
  q.records.push({day:time,result,rank,platform:answer.split(/[，,、\s]/)[0],proof:answer,todo:'',imported:true});
  q.stage=result==='待确认'?4:5;added++;
 }
 return added;
}
