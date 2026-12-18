// Publishable API key only. Classroom permissions are enforced by vc09_call.
(()=>{
 const demo=new URLSearchParams(location.search).get('demo')==='1',room=demo?'demo':'live';
 const params=new URLSearchParams(location.hash.slice(1));
 const prefix='day09-vc-'+room+'-';
 const store={getItem:k=>localStorage.getItem(prefix+k),setItem:(k,v)=>localStorage.setItem(prefix+k,v),removeItem:k=>localStorage.removeItem(prefix+k)};
 async function call(op,k,d={}){
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),20000);
  try{
  const res=await fetch('https://hlqlvhaoushvhwgytudp.supabase.co/rest/v1/rpc/vc09_call',{method:'POST',signal:controller.signal,
   headers:{'Content-Type':'application/json',apikey:'sb_publishable_UyXE9KKbUQkqEStgO-mduQ_PlxqnjLl'},body:JSON.stringify({r:room,op,k:k||'',d})});
  const data=await res.json();
  if(!res.ok)throw Error(data.code==='P0001'?data.message:'云端课堂暂未连接，请稍后重试');
  if(data.pin){
   const url=new URL('student.html',location.href);
   if(demo)url.search='?demo=1';
   data.url=url.href;data.qr=data.url+'#pin='+data.pin
  }
  return data
  }catch(e){if(e.name==='AbortError'||e instanceof TypeError)throw Error('网络连接不稳，请刷新确认后再试');throw e}finally{clearTimeout(timeout)}
 }
 window.VC={demo,store,call,pin:params.get('pin')||''};
 if(demo){
  document.title='【彩排】'+document.title;
  const tag=document.createElement('span');tag.textContent='彩排';
  tag.style='position:fixed;z-index:999;top:0;right:0;padding:2px 8px;border-radius:0 0 0 8px;background:#ffd333;color:black;font:bold 12px system-ui;pointer-events:none';document.body.append(tag)
 }
})();
