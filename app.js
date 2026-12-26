const $=id=>document.getElementById(id);
let currentImage=null,currentVideo=null,deferredInstall=null;
const trimSlash=s=>{while(s.endsWith('/'))s=s.slice(0,-1);return s;};
const NOVA_IMAGE_API='https://nova-ai-image-api.khedriazam60.workers.dev';
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e;$('installBtn').hidden=false;});
$('installBtn').addEventListener('click',async()=>{if(!deferredInstall)return;deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;$('installBtn').hidden=true;});
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
$('spaceUrl').value=localStorage.getItem('nova_space_url')||NOVA_IMAGE_API;
$('videoSpaceUrl').value=localStorage.getItem('nova_video_space_url')||'https://openking-wan2-video-generation.hf.space';
$('editApiUrl').value=localStorage.getItem('nova_edit_api_url')||NOVA_IMAGE_API;
$('swapApiUrl').value=localStorage.getItem('nova_swap_api_url')||'';
$('editServiceUrl').value=localStorage.getItem('nova_edit_service_url')||'';
$('swapServiceUrl').value=localStorage.getItem('nova_swap_service_url')||'';
$('swapApiUrl').value=localStorage.getItem('nova_swap_api_url')||'';
function setStatus(m,err=false){$('status').textContent=m;$('status').style.color=err?'#fda4af':'';}
function setVideoStatus(m,err=false){$('videoStatus').textContent=m;$('videoStatus').style.color=err?'#fda4af':'';}
function parseSSE(t){for(const ev of t.split(/\r?\n\r?\n/)){const l=ev.split(/\r?\n/).find(x=>x.startsWith('data:'));if(!l)continue;try{const p=JSON.parse(l.slice(5).trim());if(Array.isArray(p)&&p.length)return p;}catch{}}return null;}
function mediaUrl(x,space){if(!x)return null;if(typeof x==='string')return x.startsWith('http')?x:space+(x.startsWith('/')?x:'/file='+x);if(x.url)return x.url.startsWith('http')?x.url:space+x.url;if(x.path)return space+'/gradio_api/file='+x.path;return null;}
async function callGradio(space,apiName,values){const s=await fetch(space+'/gradio_api/call/'+apiName,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({data:values})});if(!s.ok)throw Error('پاسخ موتور: '+s.status);const j=await s.json();if(!j.event_id)throw Error('درخواست پذیرفته نشد.');const r=await fetch(space+'/gradio_api/call/'+apiName+'/'+j.event_id);if(!r.ok)throw Error('دریافت نتیجه ناموفق بود.');const d=parseSSE(await r.text());if(!d)throw Error('خروجی از موتور دریافت نشد.');return d;}
$('saveSettings').addEventListener('click',()=>{let v=trimSlash($('spaceUrl').value.trim());if(v&&!v.startsWith('https://'))return setStatus('آدرس باید با https:// شروع شود.',true);localStorage.setItem('nova_space_url',v);setStatus(v?'آدرس موتور تصویر ذخیره شد.':'آدرس موتور تصویر پاک شد.');});
$('saveVideoSettings').addEventListener('click',()=>{let v=trimSlash($('videoSpaceUrl').value.trim());if(v&&!v.startsWith('https://'))return setVideoStatus('آدرس باید با https:// شروع شود.',true);localStorage.setItem('nova_video_space_url',v);setVideoStatus(v?'آدرس موتور ویدئو ذخیره شد.':'آدرس موتور ویدئو پاک شد.');});
function saveOptionalApi(inputId,key,statusId,label){const v=trimSlash($(inputId).value.trim());if(v&&!v.startsWith('https://')){$(statusId).textContent='آدرس API باید با https:// شروع شود.';return;}localStorage.setItem(key,v);$(statusId).textContent=v?'آدرس '+label+' ذخیره شد. توجه: ذخیره آدرس به‌تنهایی اتصال API را فعال نمی‌کند.':'آدرس موتور پاک شد.';}
$('saveEditApi').addEventListener('click',()=>saveOptionalApi('editApiUrl','nova_edit_api_url','editStatus','ویرایش'));
$('saveSwapApi').addEventListener('click',()=>saveOptionalApi('swapApiUrl','nova_swap_api_url','swapStatus','تعویض چهره'));
function validHttps(inputId,statusId){const v=trimSlash($(inputId).value.trim());if(!v)return null;if(!/^https:\/\//i.test(v)){$(statusId).textContent='لینک باید با https:// شروع شود.';return false;}return v;}
function saveServiceUrl(inputId,key,statusId,label){const v=validHttps(inputId,statusId);if(v===false)return;localStorage.setItem(key,v||'');$(statusId).textContent=v?'لینک سرویس '+label+' ذخیره شد.':'لینک سرویس پاک شد.';}
function openServiceUrl(inputId,statusId){const v=validHttps(inputId,statusId);if(v===false)return;if(!v){$(statusId).textContent='ابتدا لینک سرویس را وارد کن.';return;}window.open(v,'_blank','noopener,noreferrer');}
$('saveEditService').addEventListener('click',()=>saveServiceUrl('editServiceUrl','nova_edit_service_url','editStatus','ویرایش تصویر'));
$('openEditService').addEventListener('click',()=>openServiceUrl('editServiceUrl','editStatus'));
$('saveSwapService').addEventListener('click',()=>saveServiceUrl('swapServiceUrl','nova_swap_service_url','swapStatus','تعویض چهره'));
$('openSwapService').addEventListener('click',()=>openServiceUrl('swapServiceUrl','swapStatus'));
$('openImageService').addEventListener('click',()=>openServiceUrl('spaceUrl','status'));
$('openVideoService').addEventListener('click',()=>openServiceUrl('videoSpaceUrl','videoStatus'));

$('generateBtn').addEventListener('click',async()=>{const prompt=$('prompt').value.trim(),space=trimSlash($('spaceUrl').value.trim());if(!prompt)return setStatus('ابتدا توضیحات تصویر را بنویس.',true);if(!space)return setStatus('ابتدا آدرس موتور تصویر را در تنظیمات وارد کن.',true);$('generateBtn').disabled=true;$('resultTag').textContent='در حال ساخت';setStatus('درخواست به موتور رایگان NOVA ارسال شد...');try{let url;if(space===NOVA_IMAGE_API){const response=await fetch(space+'/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt:prompt+'; style: '+$('style').value})});if(!response.ok){let detail='HTTP '+response.status;try{const e=await response.json();detail=e.detail||e.error||detail;}catch{}throw Error(detail);}const blob=await response.blob();url=URL.createObjectURL(blob);}else{const n=Number($('size').value),data=await callGradio(space,'generate',[prompt,$('style').value,n,n,2,-1]);url=mediaUrl(data[0],space);}if(!url)throw Error('فرمت تصویر برگشتی شناخته نشد.');currentImage=url;$('preview').innerHTML='';const img=document.createElement('img');img.src=url;img.alt=prompt;$('preview').appendChild(img);$('downloadBtn').disabled=false;$('saveBtn').disabled=false;$('resultTag').textContent='آماده';setStatus('تصویر ساخته شد.');}catch(e){$('resultTag').textContent='خطا';setStatus('تولید تصویر انجام نشد: '+e.message,true);}finally{$('generateBtn').disabled=false;}});
$('downloadBtn').addEventListener('click',async()=>{if(!currentImage)return;try{const r=await fetch(currentImage),b=await r.blob(),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='nova-'+Date.now()+'.png';a.click();URL.revokeObjectURL(u);}catch{window.open(currentImage,'_blank');}});
function loadGallery(){const g=$('gallery');g.innerHTML='';const items=JSON.parse(localStorage.getItem('nova_gallery')||'[]');if(!items.length){g.innerHTML='<p class="gallery-empty">تصاویر ذخیره‌شده روی همین دستگاه نمایش داده می‌شوند.</p>';return;}items.forEach(src=>{const img=document.createElement('img');img.src=src;img.alt='NOVA AI saved image';g.appendChild(img);});}
$('saveBtn').addEventListener('click',async()=>{if(!currentImage)return;try{const r=await fetch(currentImage),b=await r.blob(),reader=new FileReader();reader.onload=()=>{const items=JSON.parse(localStorage.getItem('nova_gallery')||'[]');items.unshift(reader.result);localStorage.setItem('nova_gallery',JSON.stringify(items.slice(0,12)));loadGallery();setStatus('تصویر در گالری همین دستگاه ذخیره شد.');};reader.readAsDataURL(b);}catch{setStatus('ذخیره تصویر ناموفق بود. ابتدا آن را دانلود کن.',true);}});
$('clearGallery').addEventListener('click',()=>{if(confirm('تمام تصاویر ذخیره‌شده از این دستگاه پاک شوند؟')){localStorage.removeItem('nova_gallery');loadGallery();}});loadGallery();
$('generateVideoBtn').addEventListener('click',async()=>{
 const prompt=$('videoPrompt').value.trim(),space=trimSlash($('videoSpaceUrl').value.trim()),token=$('hfVideoToken')?.value.trim()||'';
 if(!prompt)return setVideoStatus('ابتدا توضیحات ویدئو را بنویس.',true);
 if(!space||!space.startsWith('https://'))return setVideoStatus('آدرس Space معتبر نیست.',true);
 if(!token.startsWith('hf_'))return setVideoStatus('برای این Space توکن Hugging Face لازم است. آن را در تنظیمات ویدئو وارد کن.',true);
 $('generateVideoBtn').disabled=true;$('videoTag').textContent='در صف تولید';setVideoStatus('در حال اتصال امن به موتور Wan 2.2...');
 try{
  const {Client}=await import('https://cdn.jsdelivr.net/npm/@gradio/client/+esm');
  const spaceName=space.includes('openking-wan2-video-generation')?'OpenKing/wan2-video-generation':space.replace(/^https:\/\//,'').replace(/\.hf\.space\/?$/,'');
  const client=await Client.connect(spaceName,{token});
  const api=await client.view_api();
  const endpoints=api.named_endpoints||{};
  const apiName=Object.keys(endpoints).find(k=>/generate_video|predict/i.test(k));
  if(!apiName)throw Error('تابع تولید ویدئو در API این Space پیدا نشد.');
  const result=await client.predict(apiName,[prompt,null,1280,704,73,25,5,-1]);
  const raw=result.data?.[0];
  const file=typeof raw==='string'?raw:(raw?.url||raw?.path||raw?.video?.url||raw?.video?.path);
  if(!file)throw Error('موتور پاسخ داد اما فایل ویدئو در خروجی پیدا نشد.');
  const url=file.startsWith('http')?file:space+'/gradio_api/file='+file.replace(/^\//,'');
  currentVideo=url;$('videoPreview').innerHTML='';
  const video=document.createElement('video');video.src=url;video.controls=true;video.playsInline=true;$('videoPreview').appendChild(video);
  $('downloadVideoBtn').disabled=false;$('videoTag').textContent='آماده';setVideoStatus('ویدئو ساخته شد و در پنل نتیجه نمایش داده شد.');
 }catch(e){$('videoTag').textContent='خطا';setVideoStatus('تولید ویدئو انجام نشد: '+(e.message||String(e)),true);}
 finally{$('generateVideoBtn').disabled=false;}
});
$('downloadVideoBtn').addEventListener('click',async()=>{if(!currentVideo)return;try{const r=await fetch(currentVideo),b=await r.blob(),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='nova-video-'+Date.now()+'.mp4';a.click();URL.revokeObjectURL(u);}catch{window.open(currentVideo,'_blank');}});

document.querySelectorAll('.tool-nav-btn').forEach(btn=>btn.addEventListener('click',()=>{
 document.querySelectorAll('.tool-nav-btn').forEach(b=>b.classList.remove('active'));
 btn.classList.add('active');
 const target=$(btn.dataset.target); if(target) target.scrollIntoView({behavior:'smooth',block:'start'});
}));
function previewLocalFile(inputId,previewId){
 const input=$(inputId),preview=$(previewId); if(!input||!preview)return;
 input.addEventListener('change',()=>{
  const file=input.files&&input.files[0]; if(!file)return;
  if(!file.type.startsWith('image/'))return;
  const url=URL.createObjectURL(file); preview.innerHTML='';
  const img=document.createElement('img');img.src=url;img.alt='Image preview';preview.appendChild(img);
 });
}
previewLocalFile('editImageFile','editPreview');
previewLocalFile('swapSourceFile','swapPreview');
$('editRunBtn')?.addEventListener('click',async()=>{
 const file=$('editImageFile').files[0],prompt=$('editPrompt').value.trim();
 if(!file){$('editStatus').textContent='ابتدا تصویر اصلی را انتخاب کن.';return;}
 if(!prompt){$('editStatus').textContent='توضیح تغییرات را بنویس.';return;}
 const endpoint=trimSlash(($('novaEditUrl')?.value||$('editApiUrl').value||NOVA_IMAGE_API).trim());
 $('editApiUrl').value=endpoint;
 if(!endpoint.startsWith('https://')){$('editStatus').textContent='آدرس API معتبر نیست.';return;}
 $('editRunBtn').disabled=true;$('editStatus').textContent='در حال ویرایش تصویر با موتور NOVA...';
 try{
  const bitmap=await createImageBitmap(file);
  const scale=Math.min(1,448/Math.max(bitmap.width,bitmap.height));
  const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
  canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
  const imageBlob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',0.92));
  if(!imageBlob)throw Error('آماده‌سازی تصویر ناموفق بود.');
  const form=new FormData();form.append('image',imageBlob,'nova-input.jpg');form.append('prompt',prompt);form.append('strength',$('editStrength').value);
  const probeResponse=await fetch(endpoint+'/debug-edit',{method:'POST',body:form,mode:'cors',credentials:'omit'});if(!probeResponse.ok){const probeText=await probeResponse.text();throw Error('آزمون ارسال تصویر ناموفق بود (HTTP '+probeResponse.status+'): '+probeText.slice(0,240));}const probeData=await probeResponse.json();if(!probeData.ok)throw Error('فایل به موتور نرسید: '+(probeData.detail||probeData.stage||'خطای نامشخص'));$('editStatus').textContent='تصویر به موتور رسید؛ در حال اجرای هوش مصنوعی...';\n  const response=await fetch(endpoint+'/edit',{method:'POST',body:form,mode:'cors',credentials:'omit'});
  if(!response.ok){let msg='HTTP '+response.status;try{const e=await response.json();msg=e.detail||e.error||msg;}catch{}throw Error(msg);}
  const blob=await response.blob();if(!blob.type.startsWith('image/')){const detail=await blob.text().catch(()=> '');throw Error('پاسخ موتور تصویر نیست: '+detail.slice(0,240));}
  const resultUrl=URL.createObjectURL(blob);currentImage=resultUrl;
  $('editPreview').innerHTML='';const img=document.createElement('img');img.src=resultUrl;img.alt=prompt;$('editPreview').appendChild(img);
  $('editStatus').textContent='ویرایش انجام شد. تصویر خروجی در همین پنل نمایش داده شد.';
 }catch(e){$('editStatus').textContent='ویرایش انجام نشد: '+e.message;}
 finally{$('editRunBtn').disabled=false;}
});
$('swapRunBtn')?.addEventListener('click',async()=>{
 const reference=$('swapSourceFile').files[0],target=$('swapTargetFile').files[0];
 if(!reference||!target){$('swapStatus').textContent='هر دو تصویر مرجع و مقصد را انتخاب کن.';return;}
 if(!reference.type.startsWith('image/')||!target.type.startsWith('image/')){$('swapStatus').textContent='فقط فایل تصویری انتخاب کن.';return;}
 if(!confirm('تأیید می‌کنی که اجازه استفاده از هر دو تصویر را داری و افراد حاضر در تصاویر رضایت داده‌اند؟'))return;
 $('swapRunBtn').disabled=true;$('swapStatus').textContent='در حال اتصال عمومی به موتور Hugging Face بدون توکن...';
 try{
  const {Client,handle_file}=await import('https://cdn.jsdelivr.net/npm/@gradio/client/+esm');
  const hfToken=$('hfSwapToken')?.value.trim()||'';
  if(hfToken&&!hfToken.startsWith('hf_'))throw Error('توکن Hugging Face باید با hf_ شروع شود.');
  const app=await Client.connect('tonyassi/face-swap',hfToken?{token:hfToken}:{});
  $('swapStatus').textContent='اتصال برقرار شد؛ موتور در حال پردازش تصاویر است. این مرحله ممکن است کمی طول بکشد...';
  const result=await app.predict('/swap_faces',[await handle_file(reference),await handle_file(target)]);
  const output=result.data?.[0];
  const candidates=[];
  const walk=v=>{if(!v)return;if(Array.isArray(v)){v.forEach(walk);return;}if(typeof v==='string'){if(v.startsWith('http')||v.startsWith('/'))candidates.push(v);return;}if(typeof v==='object'){if(v.url)candidates.push(v.url);if(v.path)candidates.push(v.path);if(v.image)walk(v.image);if(v.value)walk(v.value);}};
  walk(output);
  const resultUrl=candidates.find(v=>v.startsWith('http'))||candidates[0];
  if(!resultUrl)throw Error('موتور پاسخ داد اما فایل نتیجه تصویر پیدا نشد.');
  const finalUrl=resultUrl.startsWith('/')?'https://tonyassi-face-swap.hf.space'+resultUrl:resultUrl;
  $('swapPreview').innerHTML='';const img=document.createElement('img');img.src=finalUrl;img.alt='NOVA face swap result';$('swapPreview').appendChild(img);
  $('preview').innerHTML='';const mainImg=document.createElement('img');mainImg.src=finalUrl;mainImg.alt='NOVA face swap result';$('preview').appendChild(mainImg);
  currentImage=finalUrl;$('downloadBtn').disabled=false;$('saveBtn').disabled=false;$('resultTag').textContent='تعویض چهره آماده';
  $('swapStatus').textContent='تعویض چهره انجام شد. نتیجه در پنل تعویض چهره و پنل اصلی نمایش داده شد.';
  $('preview').scrollIntoView({behavior:'smooth',block:'center'});
 }catch(e){$('swapStatus').textContent='تعویض چهره انجام نشد: '+(e.message||String(e))+' . اگر Space خوابیده یا شلوغ باشد، بعداً دوباره امتحان کن.';}
 finally{$('swapRunBtn').disabled=false;}
});

function diagnosticCard(name,status,detail){return '<div class="diagnostic-item"><b>'+name+'</b><span>'+status+'</span><small>'+detail+'</small></div>';}
async function probe(url,path){
 if(!url||!/^https:\/\//i.test(url))return {status:'تنظیم نشده',detail:'آدرس معتبر وارد نشده است.'};
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
 try{const response=await fetch(trimSlash(url)+path,{method:'GET',cache:'no-store',signal:controller.signal});return response.ok?{status:'پاسخ‌گو',detail:'HTTP '+response.status+'، پاسخ سرویس دریافت شد.'}:{status:'پاسخ خطا',detail:'HTTP '+response.status};}
 catch(e){return {status:'قابل تأیید نیست',detail:e.name==='AbortError'?'مهلت پاسخ تمام شد.':(e.message||'خطای شبکه یا محدودیت CORS')};}
 finally{clearTimeout(timer);}
}
$('runDiagnostics')?.addEventListener('click',async()=>{
 const btn=$('runDiagnostics');btn.disabled=true;$('diagnosticSummary').textContent='در حال بررسی چهار موتور و گالری...';
 const imageUrl=$('spaceUrl').value.trim(),editUrl=$('editApiUrl').value.trim()||NOVA_IMAGE_API,swapUrl='https://tonyassi-face-swap.hf.space',videoUrl=$('videoSpaceUrl').value.trim();
 const checks=await Promise.all([probe(imageUrl,imageUrl.includes('workers.dev')?'/health':'/config'),probe(editUrl,'/openapi.json'),probe(swapUrl,'/config'),probe(videoUrl,'/config')]);
 const names=['تولید تصویر','ویرایش تصویر','تعویض چهره','تولید ویدئو'];
 const cards=checks.map((r,i)=>diagnosticCard(names[i],r.status,r.detail));
 try{const items=JSON.parse(localStorage.getItem('nova_gallery')||'[]');cards.push(diagnosticCard('گالری محلی','آماده',items.length+' تصویر ذخیره‌شده در این مرورگر'));}
 catch(e){cards.push(diagnosticCard('گالری محلی','نیازمند بررسی','داده‌های گالری قابل خواندن نیستند.'));}
 $('diagnosticResults').innerHTML=cards.join('');
 const ok=checks.filter(x=>x.status==='پاسخ‌گو').length;
 $('diagnosticSummary').textContent='آزمون اولیه تمام شد: '+ok+' از ۴ سرویس پاسخ HTTP دادند. «قابل تأیید نیست» لزوماً به معنی خاموش بودن سرویس نیست و ممکن است محدودیت CORS باشد.';
 btn.disabled=false;
});
$('saveAllSettings')?.addEventListener('click',()=>{
 const entries=[['nova_space_url','spaceUrl'],['nova_video_space_url','videoSpaceUrl'],['nova_edit_api_url','editApiUrl'],['nova_swap_api_url','swapApiUrl'],['nova_edit_service_url','editServiceUrl'],['nova_swap_service_url','swapServiceUrl']];
 for(const pair of entries){const value=$(pair[1])?.value.trim()||'';if(value&&!/^https:\/\//i.test(value)){$('diagnosticSummary').textContent='ذخیره نشد: همه آدرس‌ها باید با https:// شروع شوند.';return;}}
 for(const pair of entries)localStorage.setItem(pair[0],trimSlash($(pair[1])?.value.trim()||''));
 $('diagnosticSummary').textContent='تنظیمات آدرس‌ها روی همین مرورگر ذخیره شد. توکن‌ها عمداً ذخیره نمی‌شوند.';
});

/* Unified single-panel controller */
document.body.classList.add('nova-clean');
const NOVA_POLICY=Object.freeze({budget:'free',routing:'hybrid',image:'cloudflare-workers-ai',edit:'cloudflare-workers-ai',swap:'huggingface-space',video:'huggingface-space'});
localStorage.setItem('nova_budget_mode',NOVA_POLICY.budget);localStorage.setItem('nova_routing_mode',NOVA_POLICY.routing);
const modeEl=$('novaMode'),modeFields=()=>{
 const m=modeEl.value;
 const routeNames={image:'موتور تصویر Workers AI',edit:'موتور ویرایش Workers AI',swap:'موتور تخصصی Face Swap در Hugging Face',video:'موتور ویدئوی Wan در Hugging Face'};
 $('novaOutputTag').textContent=routeNames[m]||'موتور خودکار';
 $('novaUploadOne').hidden=!(m==='edit'||m==='swap');
 $('novaUploadTwo').hidden=m!=='swap';
 $('novaStyleWrap').hidden=m!=='image';
 $('novaDurationWrap').hidden=m!=='video';
 $('novaStrengthWrap').hidden=m!=='edit';
 $('novaFileOne').required=m==='edit'||m==='swap';$('novaFileTwo').required=m==='swap';
 $('novaPrompt').placeholder=m==='image'?'توصیف تصویری که می‌خواهی بسازم...':m==='edit'?'چه تغییری روی تصویر انجام بدهم؟':m==='swap'?'تعویض چهره با حفظ طبیعی بودن تصویر':'صحنه و حرکت ویدئو را توصیف کن...';
};
modeEl.addEventListener('change',modeFields);modeFields();
function copyFile(from,to){const dt=new DataTransfer();if(from.files[0])dt.items.add(from.files[0]);to.files=dt.files;}
$('novaSaveSettings').addEventListener('click',()=>{
 $('spaceUrl').value=$('novaImageUrl').value.trim()||NOVA_IMAGE_API;
 $('editApiUrl').value=$('novaEditUrl').value.trim()||NOVA_IMAGE_API;
 $('videoSpaceUrl').value=$('novaVideoUrl').value.trim()||'https://openking-wan2-video-generation.hf.space';
 localStorage.setItem('nova_space_url',$('spaceUrl').value);
 localStorage.setItem('nova_edit_api_url',$('editApiUrl').value);
 localStorage.setItem('nova_video_space_url',$('videoSpaceUrl').value);
 $('novaStatus').textContent='تنظیمات Free + Hybrid ذخیره شد. توکن‌ها برای امنیت ذخیره نمی‌شوند.';
});
$('novaImageUrl').value=localStorage.getItem('nova_space_url')||NOVA_IMAGE_API;
$('novaEditUrl').value=localStorage.getItem('nova_edit_api_url')||NOVA_IMAGE_API;
$('novaVideoUrl').value=localStorage.getItem('nova_video_space_url')||'https://openking-wan2-video-generation.hf.space';
$('novaDownload').addEventListener('click',()=>{const media=$('novaOutput').querySelector('img,video');if(!media)return;const a=document.createElement('a');a.href=media.currentSrc||media.src;a.download=modeEl.value==='video'?'nova-video.mp4':'nova-image.png';a.target='_blank';a.click();});
$('novaSave').addEventListener('click',()=>{const img=$('novaOutput').querySelector('img');if(!img)return;const items=JSON.parse(localStorage.getItem('nova_gallery')||'[]');items.unshift(img.src);localStorage.setItem('nova_gallery',JSON.stringify(items.slice(0,12)));$('novaStatus').textContent='تصویر در گالری این دستگاه ذخیره شد.';renderNovaGallery();});
function renderNovaGallery(){const items=JSON.parse(localStorage.getItem('nova_gallery')||'[]');$('novaGallery').innerHTML=items.length?items.map(src=>'<img src="'+src+'" alt="saved" style="width:76px;height:76px;object-fit:cover;border-radius:9px;margin:5px">').join(''):'<small>هنوز تصویری ذخیره نشده است.</small>';}renderNovaGallery();
$('novaRun').addEventListener('click',async()=>{
 const m=modeEl.value,p=$('novaPrompt').value.trim();
 if(!p){$('novaStatus').textContent='ابتدا توضیحات را بنویس.';return;}
 if((m==='edit'||m==='swap')&&!$('novaFileOne').files[0]){$('novaStatus').textContent='تصویر ورودی را انتخاب کن.';return;}
 if(m==='swap'&&!$('novaFileTwo').files[0]){$('novaStatus').textContent='تصویر مقصد را انتخاب کن.';return;}
 $('novaRun').disabled=true;$('novaStatus').textContent='در حال اجرا...';$('novaOutputTag').textContent='در حال پردازش';
 try{
  $('novaOutput').innerHTML='<div class="empty-art"><span>⌛</span><b>در حال پردازش...</b></div>';
  if(m==='image'){
   $('prompt').value=p;$('style').value=$('novaStyle').value;$('spaceUrl').value=$('novaImageUrl').value.trim()||NOVA_IMAGE_API;
   $('generateBtn').click();
   await waitForLegacy('status',()=>!$('generateBtn').disabled,180000);
   const img=$('preview').querySelector('img');if(!img)throw Error($('status').textContent);
   $('novaOutput').replaceChildren(img.cloneNode(true));$('novaDownload').disabled=false;$('novaSave').disabled=false;
  }else if(m==='edit'){
   copyFile($('novaFileOne'),$('editImageFile'));$('editPrompt').value=p;$('editStrength').value=$('novaStrength').value;$('editStatus').textContent='تصویر به بخش ویرایش منتقل شد؛ در حال شروع موتور...';
   $('editRunBtn').click();await waitForLegacy('editStatus',()=>!$('editRunBtn').disabled,180000);
   const img=$('editPreview').querySelector('img');if(!img)throw Error($('editStatus').textContent);
   $('novaOutput').replaceChildren(img.cloneNode(true));$('novaDownload').disabled=false;$('novaSave').disabled=false;
  }else if(m==='swap'){
   copyFile($('novaFileOne'),$('swapSourceFile'));copyFile($('novaFileTwo'),$('swapTargetFile'));$('hfSwapToken').value=$('novaSwapToken').value;
   $('swapRunBtn').click();await waitForLegacy('swapStatus',()=>!$('swapRunBtn').disabled,240000);
   const img=$('swapPreview').querySelector('img');if(!img)throw Error($('swapStatus').textContent);
   $('novaOutput').replaceChildren(img.cloneNode(true));$('novaDownload').disabled=false;$('novaSave').disabled=false;
  }else{
   $('videoPrompt').value=p;$('videoDuration').value=$('novaDuration').value;$('hfVideoToken').value=$('novaVideoToken').value;$('videoSpaceUrl').value=$('novaVideoUrl').value.trim()||'https://openking-wan2-video-generation.hf.space';
   $('generateVideoBtn').click();await waitForLegacy('videoStatus',()=>!$('generateVideoBtn').disabled,600000);
   const video=$('videoPreview').querySelector('video');if(!video)throw Error($('videoStatus').textContent);
   $('novaOutput').replaceChildren(video.cloneNode(true));$('novaDownload').disabled=false;$('novaSave').disabled=true;
  }
  $('novaOutputTag').textContent='آماده';$('novaStatus').textContent='عملیات با موفقیت انجام شد.';
 }catch(e){$('novaOutputTag').textContent='خطا';$('novaStatus').textContent=e.message||String(e);}
 finally{$('novaRun').disabled=false;}
});
function waitForLegacy(id,done,limit){return new Promise((resolve,reject)=>{const start=Date.now();const tick=()=>{if(done())return resolve();if(Date.now()-start>limit)return reject(Error('زمان انتظار تمام شد.'));setTimeout(tick,400);};tick();});}
