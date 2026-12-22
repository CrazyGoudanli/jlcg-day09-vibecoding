// Keep Markdown in the classroom's existing 40,000-character text field.
// The end marker protects trailing whitespace from the server's trim().
window.VCFiles=(()=>{
 const required=i=>[1,2,3].includes(i);
 const start='VC09-MD/1\n',end='\n.';
 const validName=name=>/^[^/\\\x00-\x1f\x7f]{1,170}\.(md|markdown)$/i.test(name);
 function unpack(i,body){
  if(!required(i)||!body?.startsWith(start)||!body.endsWith(end))return null;
  const split=body.indexOf('\n',start.length),name=body.slice(start.length,split);
  if(!validName(name))return null;
  return {name,text:body.slice(split+1,-end.length)}
 }
 async function read(file){
  if(!validName(file.name))throw Error('请选择 .md 或 .markdown 文件，文件名请控制在 170 字以内。');
  const tooLarge='文档超过 39,800 字，请精简后再上传。';
  if(file.size>39800*4)throw Error(tooLarge);
  const bytes=await file.arrayBuffer();
  let text;
  try{text=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes)}
  catch{throw Error('请将文档保存为 UTF-8 编码的 Markdown 文件。')}
  if(!text.trim())throw Error('文档是空的，请检查后重新选择。');
  if(/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(text))throw Error('请上传 Markdown 纯文本文档。');
  if([...text].length>39800)throw Error(tooLarge);
  return start+file.name+'\n'+text+end
 }
 function download({name,text}){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([text],{type:'text/markdown;charset=utf-8'}));
  a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 return {required,read,unpack,download,content:(i,body)=>unpack(i,body)?.text??body}
})();
