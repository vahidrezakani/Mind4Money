import {useEffect,useRef,useState} from 'react'
import type {ReactNode} from 'react'
import type {Reply} from './financial-insights'
import {parseVoicePurchase} from './wealth-model'

type SpeechResult = {isFinal:boolean;0:{transcript:string}}
type Recognition = {
  lang:string; continuous:boolean; interimResults:boolean;
  onresult:((event:{resultIndex:number;results:ArrayLike<SpeechResult>})=>void)|null;
  onerror:((event:{error:string})=>void)|null; onend:(()=>void)|null;
  start:()=>void; stop:()=>void; abort:()=>void
}
type RecognitionConstructor = new()=>Recognition
const recognizer=()=>{const w=window as Window & {SpeechRecognition?:RecognitionConstructor;webkitSpeechRecognition?:RecognitionConstructor};return w.SpeechRecognition||w.webkitSpeechRecognition}
export function VoiceIcon({kind='mic',size=20}:{kind?:'mic'|'wave'|'stop'|'volume'|'close';size?:number}){
 const paths={mic:'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM5 11v1a7 7 0 0 0 14 0v-1M12 19v3m-4 0h8',wave:'M3 10v4m4-8v12m5-15v18m5-15v12m4-8v4',stop:'M7 7h10v10H7z',volume:'M3 9v6h4l5 4V5L7 9H3Zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',close:'m6 6 12 12M6 18 18 6'}
 return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={paths[kind]}/></svg>
}

// Audio clips remain in this browser session; releasing every stream turns the mic off.
export function useVoiceRecorder(onRecorded:(file:File)=>void,onError:(message:string)=>void){
 const [recording,setRecording]=useState(false),[starting,setStarting]=useState(false),[seconds,setSeconds]=useState(0)
 const stream=useRef<MediaStream|null>(null),recorder=useRef<MediaRecorder|null>(null)
 const generation=useRef(0),timer=useRef<number|undefined>(undefined),startTime=useRef(0)
 const callbacks=useRef({onRecorded,onError});callbacks.current={onRecorded,onError}
 const release=()=>{window.clearInterval(timer.current);stream.current?.getTracks().forEach(t=>t.stop());stream.current=null;recorder.current=null}
 const cancel=()=>{generation.current++;if(recorder.current?.state==='recording')recorder.current.stop();release();setRecording(false);setStarting(false);setSeconds(0)}
 const stop=()=>{if(recorder.current?.state==='recording')recorder.current.stop()}
 useEffect(()=>()=>{generation.current++;if(recorder.current?.state==='recording')recorder.current.stop();release()},[])
 async function start(){
  if(starting||recording)return
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){callbacks.current.onError('ضبط صدا در این مرورگر پشتیبانی نمی‌شود.');return}
  const id=++generation.current;setStarting(true);setSeconds(0)
  try{
   const media=await navigator.mediaDevices.getUserMedia({audio:true})
   if(id!==generation.current){media.getTracks().forEach(t=>t.stop());return}
   stream.current=media
   const r=new MediaRecorder(media);recorder.current=r
   const chunks:Blob[]=[]
   r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
   r.onerror=()=>{if(id===generation.current){cancel();callbacks.current.onError('ضبط صدا ناموفق بود. دوباره امتحان کنید.')}}
   r.onstop=()=>{
    if(id!==generation.current)return
    release();setRecording(false);setStarting(false);setSeconds(0)
    const type=r.mimeType||chunks[0]?.type||'audio/webm',blob=new Blob(chunks,{type})
    if(!blob.size){callbacks.current.onError('صدایی ضبط نشد.');return}
    const ext=type.includes('mp4')?'m4a':type.includes('ogg')?'ogg':type.includes('wav')?'wav':'webm'
    callbacks.current.onRecorded(new File([blob],'پیام صوتی.'+ext,{type}))
   }
   r.start();startTime.current=Date.now();setRecording(true);setStarting(false)
   timer.current=window.setInterval(()=>{const n=Math.floor((Date.now()-startTime.current)/1000);setSeconds(n);if(n>=60)stop()},250)
  }catch{if(id===generation.current){release();setRecording(false);setStarting(false);callbacks.current.onError('اجازه دسترسی به میکروفون داده نشد یا دستگاه در دسترس نیست.')}}
 }
 return {recording,starting,seconds,start,stop,cancel}
}
const fa=(n:number)=>n.toLocaleString('fa-IR')
const replyText=(r:Reply)=>[r.title,r.summary,...r.steps,r.note].join('؛ ')
export function VoiceConversation({close,send,busy,reply,replyId,remaining,upgrade,icon}:{close:()=>void;send:(text:string)=>boolean;busy:boolean;reply?:Reply;replyId?:string;remaining:number;upgrade:()=>void;icon?:ReactNode}){
 const dialog=useRef<HTMLDialogElement>(null)
 const instance=useRef<Recognition|null>(null),active=useRef(false),mounted=useRef(true),awaiting=useRef(false),lastReply=useRef(replyId),heard=useRef(''),speechError=useRef(false)
 const [phase,setPhase]=useState<'ready'|'listen'|'think'|'speak'|'paused'>('ready')
 const [error,setError]=useState(''),[transcript,setTranscript]=useState(''),[answer,setAnswer]=useState('')
 const latest=useRef({send,busy,remaining});latest.current={send,busy,remaining}
 const listenRef=useRef<()=>void>(()=>{})
 const recognitionAvailable=!!recognizer(),ttsAvailable='speechSynthesis' in window
 function pause(){active.current=false;awaiting.current=false;instance.current?.abort();instance.current=null;if(ttsAvailable)window.speechSynthesis.cancel();setPhase('paused')}
 function finish(){pause();close()}
 function listen(){
  if(!active.current||!mounted.current)return
  if(latest.current.remaining<=0){pause();setError('سهمیه دستیار تمام شده است.');return}
  if(latest.current.busy){pause();setError('ابتدا منتظر پایان پاسخ قبلی بمانید.');return}
  const R=recognizer()
  if(!R){pause();setError('تشخیص گفتار در این مرورگر در دسترس نیست. از Chrome یا Edge به‌روز استفاده کنید.');return}
  setError('');setTranscript('');heard.current='';speechError.current=false
  const r=new R();instance.current=r;r.lang='fa-IR';r.continuous=false;r.interimResults=true
  r.onresult=e=>{
   if(instance.current!==r||!active.current)return
   let text='',final=''
   for(let i=0;i<e.results.length;i++){text+=e.results[i][0].transcript+' ';if(e.results[i].isFinal)final+=e.results[i][0].transcript+' '}
   setTranscript(text.trim());if(final.trim())heard.current=final.trim()
  }
  r.onerror=e=>{if(instance.current!==r||!active.current)return;speechError.current=true;active.current=false;setPhase('paused');setError(e.error==='not-allowed'||e.error==='service-not-allowed'?'دسترسی به میکروفون یا سرویس تشخیص گفتار مجاز نیست.':e.error==='no-speech'?'صدایی تشخیص داده نشد؛ برای ادامه دوباره شروع کنید.':'سرویس تشخیص گفتار در دسترس نیست. ارتباط اینترنت و تنظیمات مرورگر را بررسی کنید.')}
  r.onend=()=>{
   if(instance.current!==r||!mounted.current)return
   instance.current=null;if(!active.current||speechError.current)return
   const text=heard.current.trim().slice(0,1800)
   if(!text){pause();setError('صدایی تشخیص داده نشد. دوباره امتحان کنید.');return}
   setTranscript(text)
   if(latest.current.send(text)){awaiting.current=true;setPhase('think')}else{pause();setError('درخواست ارسال نشد. سهمیه یا پاسخ در حال پردازش را بررسی کنید.')}
  }
  try{r.start();setPhase('listen')}catch{pause();setError('فعال کردن میکروفون ممکن نشد.')}
 }
 listenRef.current=listen
 useEffect(()=>{mounted.current=true;dialog.current?.showModal();return()=>{mounted.current=false;active.current=false;instance.current?.abort();if('speechSynthesis' in window)window.speechSynthesis.cancel()}},[])
 useEffect(()=>{
  if(!awaiting.current||!reply||!replyId||replyId===lastReply.current||busy)return
  awaiting.current=false;lastReply.current=replyId
  const text=replyText(reply);setAnswer(text)
  if(!active.current)return
  if(!ttsAvailable){pause();setError('خواندن صوتی در این مرورگر در دسترس نیست. پاسخ متنی نمایش داده شد.');return}
  const synth=window.speechSynthesis
  const voices=synth.getVoices(),voice=voices.find(v=>v.lang.toLowerCase().startsWith('fa'))
  if(!voice){pause();setError('صدای فارسی روی این دستگاه در دسترس نیست. پاسخ متنی نمایش داده شد. یک صدای فارسی در تنظیمات دستگاه فعال کنید.');return}
  const utterance=new SpeechSynthesisUtterance(text);utterance.lang='fa-IR';utterance.voice=voice;utterance.rate=0.93
  utterance.onend=()=>{if(mounted.current&&active.current)listenRef.current()}
  utterance.onerror=()=>{if(mounted.current&&active.current){pause();setError('پخش صوتی ممکن نشد. پاسخ متنی در دسترس است.')}}
  setPhase('speak');synth.speak(utterance)
 },[reply,replyId,busy])
 const live=phase==='listen'||phase==='think'||phase==='speak'
 return <dialog ref={dialog} dir="rtl" onCancel={e=>{e.preventDefault();finish()}} aria-label="گفت‌وگوی صوتی زنده" className="m4-voice-dialog fixed inset-0 m-auto w-[calc(100%-24px)] max-w-lg max-h-[92dvh] overflow-auto rounded-[30px] border border-line bg-white p-0 text-navy shadow-2xl backdrop:bg-[#101c2c]/65">
  <div className="grid gap-5 p-5 text-center sm:p-7"><div className="flex items-center justify-between"><div className="flex items-center gap-2 text-sm font-bold">{icon}<span>دستیار صوتی MIND4MONEY</span></div><button aria-label="بستن گفتگو صوتی" onClick={finish} className="grid size-10 place-items-center rounded-full hover:bg-ivory"><VoiceIcon kind="close"/></button></div>
  <div className={'m4-voice-orb mx-auto mt-3 grid size-32 place-items-center rounded-full '+(live?'m4-voice-active':'')}><VoiceIcon kind="wave" size={54}/></div>
  <div><h2 className="text-xl font-extrabold">{phase==='listen'?'دارم گوش می‌دهم…':phase==='think'?'در حال آماده‌سازی پاسخ…':phase==='speak'?'در حال صحبت…':phase==='paused'?'گفتگو متوقف است':'آماده گفتگوی صوتی هستید؟'}</h2><p className="mt-1 text-sm text-muted">{fa(remaining)}٪ سهمیه باقی‌مانده · نسخه آزمایشی</p></div>
  {transcript&&<div className="rounded-2xl bg-ivory p-3 text-start text-sm leading-7"><strong className="block text-xs text-muted">شما</strong>{transcript}</div>}
  {answer&&<p className="max-h-44 overflow-y-auto rounded-xl border border-line p-3 text-start text-sm leading-7">{answer}</p>}
  {error&&<p role="alert" className="rounded-xl bg-[#f7efde] p-3 text-sm text-[#705426]">{error}</p>}
  {!live&&<p className="text-xs leading-6 text-muted">با شروع، مرورگر برای تشخیص گفتار فارسی ممکن است صدا را به سرویس تشخیص گفتار خود ارسال کند. پاسخ‌های این نسخه شبیه‌سازی‌شده‌اند؛ اطلاعات واقعی مالی را به زبان نیاورید.</p>}
  {!recognitionAvailable&&<p className="text-sm text-muted">این مرورگر از تشخیص گفتار پشتیبانی نمی‌کند.</p>}
  <div className="flex flex-wrap items-center justify-center gap-2">
   {live?<button className="flex min-h-12 items-center gap-2 rounded-full bg-[#101c2c] px-5 font-bold text-white" onClick={pause}><VoiceIcon kind="stop"/> توقف</button>:remaining<=0?<button className="min-h-12 rounded-full bg-gold px-6 font-bold text-[#101c2c]" onClick={upgrade}>ارتقای اشتراک</button>:<button className="flex min-h-12 items-center gap-2 rounded-full bg-gold px-6 font-bold text-[#101c2c] disabled:opacity-50" disabled={!recognitionAvailable||busy} onClick={()=>{active.current=true;listen()}}><VoiceIcon/> {phase==='paused'?'ادامه گفتگو':'شروع گفتگو'}</button>}
   <button onClick={finish} className="min-h-12 rounded-full border border-line px-5 font-bold">پایان گفتگو</button>
  </div></div>
 </dialog>
}

export function VoiceDictation({close,insert,purchase,initialText=''}:{close:()=>void;initialText?:string;insert?:(text:string)=>void;purchase?:(title:string,amount:number,category:string)=>void}){
 const dialog=useRef<HTMLDialogElement>(null),instance=useRef<Recognition|null>(null)
 const [listening,setListening]=useState(false),[text,setText]=useState(initialText),[error,setError]=useState('')
 const available=!!recognizer()
 const proposal=purchase?parseVoicePurchase(text):undefined
 useEffect(()=>{dialog.current?.showModal();return()=>{const r=instance.current;instance.current=null;r?.abort()}},[])
 function stop(){const r=instance.current;if(r)r.stop()}
 function cancel(){const r=instance.current;instance.current=null;r?.abort();close()}
 function start(){
  const R=recognizer();if(!R)return
  setError('');setText('')
  const r=new R();instance.current=r;r.lang='fa-IR';r.continuous=false;r.interimResults=true
  r.onresult=e=>{if(instance.current!==r)return;setText(Array.from(e.results).map(v=>v[0].transcript).join(' ').trim().slice(0,1800))}
  r.onerror=e=>{if(instance.current!==r)return;setError(e.error==='not-allowed'?'اجازه میکروفون داده نشد.':'تشخیص گفتار ممکن نشد. دوباره امتحان کنید.')}
  r.onend=()=>{if(instance.current===r){instance.current=null;setListening(false)}}
  try{r.start();setListening(true)}catch{instance.current=null;setError('فعال کردن میکروفون ممکن نشد.')}
 }
 return <dialog ref={dialog} dir="rtl" aria-label={purchase?"ثبت خرید با صدا":"تبدیل گفتار به متن"} onCancel={e=>{e.preventDefault();cancel()}} className="m4-voice-dialog fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-24px)] max-w-md overflow-auto rounded-3xl border border-line bg-white p-5 text-navy backdrop:bg-[#101c2c]/65"><h2 className="mb-3 text-xl font-extrabold">{purchase?"ثبت خرید با صدا":"تبدیل گفتار به متن"}</h2><p className="mb-4 text-sm leading-7 text-muted">مرورگر ممکن است صدا را برای تشخیص گفتار فارسی به سرویس خودش ارسال کند. اطلاعات مالی واقعی وارد نکنید. {purchase?"مثلاً بگویید: چیپس خریدم دویست و پنجاه هزار تومان.":"متن پس از تأیید شما وارد کادر پیام می‌شود."}</p><textarea value={text} onChange={e=>setText(e.target.value)} readOnly={listening} maxLength={1800} placeholder={purchase?"چیپس خریدم ۲۵۰ هزار تومان":"متن گفتار اینجا نمایش داده می‌شود…"} aria-label="متن گفتار" className="mb-3 min-h-28 w-full rounded-xl border border-line bg-ivory p-3 text-sm"/>{error&&<p role="alert" className="mb-3 text-sm text-[#993a2c]">{error}</p>}{!available&&<p className="mb-3 text-sm text-muted">مرورگر شما از تشخیص گفتار پشتیبانی نمی‌کند؛ می‌توانید متن را تایپ کنید.</p>}{purchase&&!listening&&text.trim()&&<div aria-live="polite" className="mb-3 rounded-xl border border-line bg-ivory p-3 text-sm">{proposal?.error?<p className="text-muted">{proposal.error}</p>:<><p className="font-bold">{proposal?.title}</p><p className="my-1 text-lg font-extrabold">{proposal?.amount?.toLocaleString("fa-IR")} تومان</p><p className="text-muted">هزینه · {proposal?.category} · امروز</p><p className="mt-1 text-xs text-muted">در صورت نیاز متن را اصلاح کنید و سپس ثبت کنید.</p></>}</div>}<div className="flex flex-wrap gap-2"><button type="button" disabled={!available} onClick={listening?stop:start} className="flex min-h-11 items-center gap-2 rounded-xl bg-gold px-3 font-bold text-[#101c2c] disabled:opacity-50"><VoiceIcon kind={listening?'stop':'mic'}/>{listening?'پایان صحبت':'شروع صحبت'}</button><button type="button" disabled={listening||!text.trim()||(!!purchase&&!proposal?.amount)} onClick={()=>{if(purchase){if(!proposal?.title||!proposal.amount||!proposal.category)return;purchase(proposal.title,proposal.amount,proposal.category)}else insert?.(text.trim());cancel()}} className="min-h-11 rounded-xl bg-[#101c2c] px-3 text-white disabled:opacity-50">{purchase?"تأیید و ثبت خرید":"افزودن به پیام"}</button><button type="button" onClick={cancel} className="min-h-11 rounded-xl border border-line px-3">انصراف</button></div></dialog>
}
