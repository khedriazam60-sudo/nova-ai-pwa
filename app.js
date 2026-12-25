const $=id=>document.getElementById(id);let currentImage=null,deferredInstall=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e;$('installBtn').hidden=false;});
$('installBtn').addEventListener('click',async()=>{if(!deferredInstall)return;deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;$('installBtn').hidden=true;});
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
$('spaceUrl').value=localStorage.getItem('nova_space_url')||'';
$('saveSettings').addEventListener('click',()=>{const v=$('spaceUrl').value.trim().replace(/\/+$/,'');if(v&&!/^https:\/\/.+\.hf\.space$/.test(v)){setStatus('آدرس باید شبیه https://username-name.hf.space باشد.',true);return;}localStorage.setItem('nova_space_url',v);setStatus(v?'آدرس موتور ذخیره شد.':'آدرس موتور پاک شد.');});
function setStatus(m,err=false){$('status').textContent=m;$('status').style.color=err?'#fda4af':'';}
function parseSSE(t){for(const ev of t.split(/\r?\n\r?\n/)){const l=ev.split(/\r?\n/).find(x=>x.startsWith('data:'));if(!l)continue;try{const p=JSON.parse(l.slice(5).trim());if(Array.isArray(p)&&p.length)return p;}catch{}}return null;}
async function generate(space,values){const s=await fetch(space+'/gradio_api/call/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({data:values})});if(!s.ok)throw Error('Space response '+s.status+'. Check that the Space is public and running.');const j=await s.json();if(!j.event_id)throw Error('Generation job was not accepted.');const r=await fetch(space+'/gradio_api/call/generate/'+j.event_id);if(!r.ok)throw Error('Result response '+r.status);const d=parseSSE(await r.text());if(!d)throw Error('No image returned. Check Gradio endpoint and model logs.');return d;}
function imageUrl(x,space){if(!x)return null;if(typeof x==='string')return x.startsWith('http')?x:space+'/file='+x;if(x.url)return x.url.startsWith('http')?x.url:space+x.url;if(x.path)return space+'/gradio_api/file='+x.path;return null;}
$('generateBtn').addEventListener('click',async()=>{const prompt=$('prompt').value.trim(),space=$('spaceUrl').value.trim().replace(/\/+$/,'');if(!prompt)return setStatus('ابتدا توضیحات تصویر را بنویس.',true);if(!space)return setStatus('ابتدا آدرس Hugging Face Space را در تنظیمات وارد کن.',true);$('generateBtn').disabled=true;$('resultTag').textContent='در حال ساخت';setStatus('درخواست ارسال شد. ممکن است موتور رایگان در صف انتظار باشد...');try{const n=Number($('size').value),data=await generate(space,[prompt,$('style').value,n,n,2,-1]),url=imageUrl(data[0],space);if(!url)throw Error('فرمت تصویر برگشتی شناخته نشد.');currentImage=url;$('preview').innerHTML='';const img=document.createElement('img');img.src=url;img.alt=prompt;$('preview').appendChild(img);$('downloadBtn').disabled=false;$('saveBtn').disabled=false;$('resultTag').textContent='آماده';setStatus('تصویر ساخته شد. می‌توانی آن را دانلود یا ذخیره کنی.');}catch(e){$('resultTag').textContent='خطا';setStatus('تولید تصویر انجام نشد: '+e.message,true);}finally{$('generateBtn').disabled=false;}});
$('downloadBtn').addEventListener('click',async()=>{if(!currentImage)return;try{const r=await fetch(currentImage),b=await r.blob(),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='nova-'+Date.now()+'.png';a.click();URL.revokeObjectURL(u);}catch{window.open(currentImage,'_blank');}});
function loadGallery(){const g=$('gallery');g.innerHTML='';const items=JSON.parse(localStorage.getItem('nova_gallery')||'[]');if(!items.length){g.innerHTML='<p class="gallery-empty">تصاویر ذخیره‌شده روی همین دستگاه نمایش داده می‌شوند.</p>';return;}items.forEach(src=>{const img=document.createElement('img');img.src=src;img.alt='NOVA AI saved image';g.appendChild(img);});}
$('saveBtn').addEventListener('click',async()=>{if(!currentImage)return;try{const r=await fetch(currentImage),b=await r.blob(),reader=new FileReader();reader.onload=()=>{const a=JSON.parse(localStorage.getItem('nova_gallery')||'[]');a.unshift(reader.result);localStorage.setItem('nova_gallery',JSON.stringify(a.slice(0,12)));loadGallery();setStatus('تصویر در گالری همین دستگاه ذخیره شد.');};reader.readAsDataURL(b);}catch{setStatus('ذخیره تصویر ناموفق بود. ابتدا آن را دانلود کن.',true);}});
$('clearGallery').addEventListener('click',()=>{if(confirm('تمام تصاویر ذخیره‌شده از این دستگاه پاک شوند؟')){localStorage.removeItem('nova_gallery');loadGallery();}});loadGallery();

// Video generation: separate Hugging Face ZeroGPU Space using the same Gradio queue API.
let currentVideo=null;
$('videoSpaceUrl').value=localStorage.getItem('nova_video_space_url')||'';
$('saveVideoSettings').addEventListener('click',()=>{
  const v=$('videoSpaceUrl').value.trim().replace(/\\/+$/,'');
  if(v&&!/^https:\\/\\/.+\\.hf\\.space$/.test(v)){setVideoStatus('آدرس باید شبیه https://username-nova-video.hf.space باشد.',true);return;}
  localStorage.setItem('nova_video_space_url',v);setVideoStatus(v?'آدرس موتور ویدئو ذخیره شد.':'آدرس موتور ویدئو پاک شد.');
});
function setVideoStatus(m,err=false){$('videoStatus').textContent=m;$('videoStatus').style.color=err?'#fda4af':'';}
function mediaUrl(x,space){
  if(!x)return null;
  if(typeof x==='string')return x.startsWith('http')?x:space+(x.startsWith('/')?x:'/file='+x);
  if(x.url)return x.url.startsWith('http')?x.url:space+x.url;
  if(x.path)return space+'/gradio_api/file='+x.path;
  return null;
}
$('generateVideoBtn').addEventListener('click',async()=>{
  const prompt=$('videoPrompt').value.trim(),space=$('videoSpaceUrl').value.trim().replace(/\\/+$/,'');
  if(!prompt)return setVideoStatus('ابتدا توضیحات ویدئو را بنویس.',true);
  if(!space)return setVideoStatus('ابتدا آدرس موتور ویدئو را در تنظیمات وارد کن.',true);
  $('generateVideoBtn').disabled=true;$('videoTag').textContent='در صف تولید';setVideoStatus('درخواست ویدئو ارسال شد. تولید ویدئو ممکن است چند دقیقه طول بکشد...');
  try{
    const s=await fetch(space+'/gradio_api/call/generate_video',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({data:[prompt, Number($('videoDuration').value), -1]})});
    if(!s.ok)throw Error('Space response '+s.status+'. مطمئن شو موتور عمومی و روشن است.');
    const j=await s.json();if(!j.event_id)throw Error('درخواست ویدئو پذیرفته نشد.');
    const r=await fetch(space+'/gradio_api/call/generate_video/'+j.event_id);
    if(!r.ok)throw Error('دریافت نتیجه با خطا روبه‌رو شد.');
    const d=parseSSE(await r.text());if(!d)throw Error('ویدئویی از موتور دریافت نشد.');
    const url=mediaUrl(d[0],space);if(!url)throw Error('فرمت خروجی ویدئو شناخته نشد.');
    currentVideo=url;$('videoPreview').innerHTML='';
    const video=document.createElement('video');video.src=url;video.controls=true;video.playsInline=true;$('videoPreview').appendChild(video);
    $('downloadVideoBtn').disabled=false;$('videoTag').textContent='آماده';setVideoStatus('ویدئو ساخته شد. می‌توانی آن را دانلود کنی.');
  }catch(e){$('videoTag').textContent='خطا';setVideoStatus('تولید ویدئو انجام نشد: '+e.message,true);}
  finally{$('generateVideoBtn').disabled=false;}
});
$('downloadVideoBtn').addEventListener('click',async()=>{
  if(!currentVideo)return;
  try{const r=await fetch(currentVideo),b=await r.blob(),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='nova-video-'+Date.now()+'.mp4';a.click();URL.revokeObjectURL(u);}
  catch{window.open(currentVideo,'_blank');}
});
