import Wealth from './wealth'
import {roles,defaultPreferences,personalReply,personalAlerts} from './personal-assistant-model'
import type {Preferences,PersonalContext,Role} from './personal-assistant-model'
import type {WealthTab} from './wealth'
import Shopping from './shopping'
import {emptyWealth,demoQuotes,day as wealthDay,assetTotal,savingsTotal,month as wealthMonth,matchingQuotes} from './wealth-model'
import type {Asset,Quote,Purchase} from './wealth-model'
import Enterprise from './enterprise'
import { VoiceConversation, VoiceDictation, VoiceIcon, useVoiceRecorder } from './assistant-voice'
import { Landing, MindScore, FinancialTools } from './experience'
import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent, ReactNode } from 'react'
import { comparison, makeReply, plans, stories, suggestions, topics } from './financial-insights'
import type { Reply, Story, Topic } from './financial-insights'
import { AccountSettings, AuthForm, demo, organizationDemo } from './account'
import type { Account, AuthMode } from './account'
import { Mentoring, Support, sampleBookings } from './services'
import type { Message, Ticket } from './services'
import { Allocation, Orb, ServiceRelief, Trend, WealthArt, fieldDepth, goldMetal, lift, navyMetal, surface } from './dimension'

const paths: Record<string, string> = {
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  exchange: 'M3 7h17l-4-4m5 14H4l4 4', wallet: 'M20 8V5H5a2 2 0 0 0-2 2v12h18v-4m-18-8a2 2 0 0 0 2 2h16v6h-6a3 3 0 0 1 0-6m1 3h1',
  chart: 'M3 3v18h18M6 15l5-5 4 3 6-7m-5 0h5v5', target: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM18 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0Zm-4 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  spark: 'M12 2c0 6 4 10 10 10-6 0-10 4-10 10 0-6-4-10-10-10 6 0 10-4 10-10ZM20 2v4m-2-2h4',
  book: 'M12 6c-3-3-7-3-10-2v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-3-1-7-1-10 2v15', crown: 'm2 7 5 4 5-7 5 7 5-4-3 12H5z',
  plus: 'M12 5v14M5 12h14', down: 'm6 9 6 6 6-6', left: 'm14 6-6 6 6 6', arrow: 'M20 12H4m6-6-6 6 6 6',
  bell: 'M18 8a6 6 0 0 0-12 0c0 8-3 8-3 10h18c0-2-3-2-3-10m-8 13h4', calendar: 'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18',
  in: 'M18 6 6 18m0-8v8h8', out: 'M6 18 18 6m-8 0h8v8', safe: 'M4 7h16v13H4zM7 7V4h10v3m-7 7h4m-2-2v4',
  layers: 'm12 2 10 5-10 5L2 7zm10 10-10 5-10-5m20 5-10 5-10-5', close: 'm6 6 12 12M6 18 18 6', menu: 'M4 6h16M4 12h16M4 18h16',
  bag: 'M4 8h16l1 13H3zm4 0V6a4 4 0 0 1 8 0v2', home: 'm2 11 10-8 10 8M5 10v11h14V10', check: 'm4 12 5 5L20 6', search: 'M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
  chat:'M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l1.9-3.6A8.5 8.5 0 1 1 21 11.5ZM8 10h9m-9 4h5',
  send:'M12 20V4m-6 6 6-6 6 6', clip:'m8 12 6-6a4 4 0 0 1 6 6l-8 8a6 6 0 0 1-8-8l8-8m-3 9 6-6a1.5 1.5 0 0 1 2 2l-7 7',
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 5v2', more:'M5 12h.01M12 12h.01M19 12h.01', copy:'M8 8h12v13H8zM16 5V3H4v14h2',
  edit:'m4 16 12-12 4 4L8 20H4zm9-9 4 4', trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15m-8 4v7m4-7v7',
  news:'M4 3h16v18H4zM8 7h8m-8 4h8m-8 4h5', globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20m-10-10c5 5 5 15 0 20-5-5-5-15 0-20Z',
  coin:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Zm-12-5h3a2.5 2.5 0 0 1 0 5h-3m0 0h4a2.5 2.5 0 0 1 0 5h-4zm0-7v14m2-14v2m0 10v2',
  phone:'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm4 17h2',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 6v6l4 2', info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Zm-10-1v6m0-10h.01',
  photo:'M3 4h18v16H3zM7 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm-4 7 6-5 4 4 4-6 4 4', file:'M6 3h8l5 5v13H6zM14 3v6h5M9 13h7m-7 4h7', camera:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  user:'M20 21v-2a7 7 0 0 0-14 0v2M17 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0', like:'M7 10v11H3V10h4zm0 0 5-8a3 3 0 0 1 3 3v4h5a2 2 0 0 1 2 2l-2 8a2 2 0 0 1-2 2H7', dislike:'M7 14V3H3v11h4zm0 0 5 8a3 3 0 0 0 3-3v-4h5a2 2 0 0 0 2-2l-2-8a2 2 0 0 0-2-2H7',
  pin:'m12 21 6-8a7 7 0 1 0-12 0zm2-12a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
}
function HeaderDate(){
  const [date,setDate]=useState(()=>new Date()),[gregorian,setGregorian]=useState(false),[expanded,setExpanded]=useState(false)
  const root=useRef<HTMLDivElement>(null)
  useEffect(()=>{const timer=window.setInterval(()=>{setDate(new Date());setGregorian(v=>!v)},60000);return()=>window.clearInterval(timer)},[])
  useEffect(()=>{if(!expanded)return;const close=(e:PointerEvent)=>{if(!root.current?.contains(e.target as Node))setExpanded(false)};const key=(e:KeyboardEvent)=>{if(e.key==='Escape')setExpanded(false)};document.addEventListener('pointerdown',close);document.addEventListener('keydown',key);return()=>{document.removeEventListener('pointerdown',close);document.removeEventListener('keydown',key)}},[expanded])
  const format=(calendar:string)=>{const parts=new Intl.DateTimeFormat('fa-IR',{calendar,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);return ['year','month','day'].map(k=>parts.find(p=>p.type===k)?.value).join('/')}
  return <div ref={root} className="relative"><button aria-label="تاریخ شمسی و میلادی" aria-expanded={expanded} title="نمایش هر دو تاریخ" onClick={()=>{setDate(new Date());setExpanded(v=>!v)}} className="flex min-h-11 items-center gap-1.5 rounded-xl border border-line bg-white px-2 text-xs text-muted sm:px-3 sm:text-sm"><Icon name="calendar" size={17}/><span className="grid text-start"><b dir="ltr" className="tabular-nums">{format(gregorian?'gregory':'persian')}</b><span className="text-[10px]">{gregorian?'میلادی':'شمسی'}</span></span></button>{expanded&&<div className="absolute left-0 top-full z-50 mt-2 grid w-52 gap-3 rounded-xl border border-line bg-white p-3 text-sm shadow-lg"><div className="flex justify-between gap-2"><span>شمسی</span><strong dir="ltr">{format('persian')}</strong></div><div className="flex justify-between gap-2"><span>میلادی</span><strong dir="ltr">{format('gregory')}</strong></div></div>}</div>
}
function Icon({name, size=20}: {name:string; size?:number}) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><path d={paths[name]}/></svg>
}
const nav = [
  ['home','صفحه اصلی','home'],['dashboard','داشبورد','grid'],['reports','گزارش‌های مالی','chart'],['health','سلامت مالی','target'],['tools','ابزارهای مالی','coin'],['transactions','تراکنش‌ها','exchange'],['shopping','خرید هوشمند','bag'],['budget','بودجه و بدهی','wallet'],['assets','دارایی و سرمایه‌گذاری','chart'],['goals','اهداف مالی','target'],['assistant','دستیار هوشمند','spark'],['mentoring','منتورینگ مالی','calendar'],['support','پشتیبانی','chat'],['markets','اخبار و تحلیل بازار','news'],['academy','آموزش‌ها','book'],['plans','اشتراک‌ها','crown'],['account','پروفایل و تنظیمات','lock'],['accounting','فضای سازمانی','wallet'],
] as const
type Page = typeof nav[number][0]
const restricted:Page[]=['shopping','transactions','budget','assets','goals','assistant','account','reports','health']
type Tx = {id:number; title:string; cat:string; amount:number; type:'in'|'out'; date:Date; wallet?:string; recurring?:boolean}
type Goal = {title:string; target:number; saved:number; icon:string; due?:string}
const f = (v:number) => v.toLocaleString('fa-IR')
const money = (v:number) => `${f(v)} تومان`
const now = new Date()
const monthKey = (d:Date) => new Intl.DateTimeFormat('fa-IR',{year:'numeric',month:'numeric'}).format(d)
const monthLabel = (d:Date) => new Intl.DateTimeFormat('fa-IR',{month:'long'}).format(d)
const dateLabel = (d:Date) => new Intl.DateTimeFormat('fa-IR',{day:'numeric',month:'long'}).format(d)
const months: Date[] = []
let cursor = new Date(now)
for(let i=0;i<6;i++){
  months.unshift(new Date(cursor))
  const key = monthKey(cursor)
  while(monthKey(cursor)===key) cursor.setDate(cursor.getDate()-1)
}
const cats = ['مسکن','خوراک','خرید و سبک زندگی','حمل‌ونقل','سایر']
const tones = ['#1d8a78','#c6a15b','#314760','#83a99e','#a8a29e']
const seed: Tx[] = [
  {id:1,title:'حقوق ماهانه',cat:'حقوق',amount:42000000,type:'in',date:now},
  {id:2,title:'خرید سوپرمارکت',cat:'خوراک',amount:2350000,type:'out',date:now},
  {id:3,title:'پروژه طراحی',cat:'درآمد جانبی',amount:6500000,type:'in',date:now},
  {id:4,title:'اجاره خانه',cat:'مسکن',amount:12500000,type:'out',date:now},
  {id:5,title:'رستوران و کافه',cat:'خوراک',amount:4150000,type:'out',date:now},
  {id:6,title:'خرید لوازم ورزشی',cat:cats[2],amount:5700000,type:'out',date:now},
  {id:7,title:'رفت‌وآمد',cat:cats[3],amount:3700000,type:'out',date:now},
  ...months.slice(0,5).flatMap((date,i):Tx[]=>[
    {id:20+i*2,title:'درآمد ماهانه',cat:'حقوق',amount:[28,34,31,43,39][i]*1e6,type:'in',date},
    {id:21+i*2,title:'هزینه ماهانه',cat:cats[4],amount:[17,21,19,25,22][i]*1e6,type:'out',date},
  ])
].map(t=>({...t,wallet:t.title.includes('سوپرمارکت')||t.title.includes('رفت‌وآمد')?'وجه نقد':'حساب بانکی'})) as Tx[]
const initialGoals:Goal[] = [{title:'صندوق اضطراری',target:100e6,saved:72e6,icon:'safe'},{title:'خرید خودرو',target:350e6,saved:147e6,icon:'target'}]
const courses = [
  {title:'اصول مدیریت پول',icon:'wallet',level:'مقدماتی',lessons:['درآمد خالص را از مجموع دریافتی‌ها و کسورات به دست بیاورید.','هزینه‌ها را به ضروری و اختیاری تقسیم کنید.','پس‌انداز را در ابتدای ماه کنار بگذارید.']},
  {title:'آشنایی با سرمایه‌گذاری',icon:'chart',level:'تخصصی',lessons:['هدف و افق زمانی سرمایه‌گذاری را مشخص کنید.','پخش سرمایه میان چند دارایی، ریسک تمرکز را کاهش می‌دهد.','ریسک و هزینه هر سرمایه‌گذاری را پیش از انتخاب بررسی کنید.']},
  {title:'بودجه‌بندی کاربردی',icon:'target',level:'مقدماتی',lessons:['برای هر دسته هزینه سقف تعیین کنید.','هزینه واقعی را در پایان هفته با بودجه مقایسه کنید.']},
]
function CourseQuiz({index}:{index:number}){
  const [answer,setAnswer]=useState<number|null>(null)
  const quizzes=[['برای شناخت جریان نقدی چه چیزی را مقایسه می‌کنیم؟',['درآمد و هزینه','فقط قیمت دارایی','فقط مانده حساب'],0],['تنوع‌بخشی چرا مفید است؟',['تضمین سود','کاهش ریسک تمرکز','حذف همه ریسک‌ها'],1],['برای کنترل بودجه چه کاری مفید است؟',['نادیده گرفتن هزینه‌ها','ثبت فقط درآمد','مقایسه هزینه واقعی با سقف'],2]] as const
  const [q,options,correct]=quizzes[index]
  return <section className="rounded-xl border border-line p-3 text-sm"><h4 className="font-bold">خودسنجی دوره</h4><p className="my-2">{q}</p><div className="grid gap-2">{options.map((a,i)=><button key={a} aria-pressed={answer===i} onClick={()=>setAnswer(i)} className={'rounded-lg border border-line p-2 text-start '+(answer===i?'bg-ivory font-bold':'')}>{a}</button>)}</div>{answer!==null&&<p role="status" className="mt-3 font-bold">{answer===correct?'پاسخ درست است.':'دوباره تلاش کنید.'}</p>}</section>
}
const panel=surface
const input=`min-h-11 w-full rounded-xl border border-line bg-[#faf9f6] px-3 text-sm ${fieldDepth}`
const subtle='inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 text-sm font-bold text-[#17695c] hover:bg-[#edf5f1]'
function Button({children,onClick,kind='primary',type='button'}:{children:ReactNode;onClick?:()=>void;kind?:'primary'|'gold'|'light';type?:'button'|'submit'}) {
  return <button type={type} onClick={onClick} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold ${lift} ${kind==='gold'?goldMetal:kind==='light'?'border border-line bg-white text-navy shadow-raised hover:bg-ivory':navyMetal}`}>{children}</button>
}
function Brand(){return <div className="flex items-center gap-3"><div className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-gold text-navy"><svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="m4 23 7-13 5 8 5-8 7 13M8 23l4-7m8 7 4-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><circle cx="16" cy="7" r="2" fill="currentColor"/></svg></div><div dir="ltr" className="text-[13px] font-extrabold tracking-[.06em] text-[#dfc18a]">MIND4MONEY</div></div>}
function Modal({title,close,children}:{title:string;close:()=>void;children:ReactNode}){
  const ref=useRef<HTMLDialogElement>(null)
  useEffect(()=>{const d=ref.current;d?.showModal();return()=>d?.close()},[])
  return <dialog ref={ref} dir="rtl" aria-labelledby="modal-title" onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===e.currentTarget)close()}} className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-32px)] max-w-lg overflow-auto rounded-3xl border border-line bg-white p-0 text-navy shadow-2xl backdrop:bg-navy/60">
    <div className="p-5 sm:p-6"><div className="mb-4 flex items-center justify-between gap-3"><h2 id="modal-title" className="text-xl font-extrabold">{title}</h2><button aria-label="بستن" onClick={close} className="grid size-11 place-items-center rounded-xl hover:bg-ivory"><Icon name="close"/></button></div>{children}</div>
  </dialog>
}
function Field({label,children}:{label:string;children:ReactNode}){return <label className="grid gap-1.5 text-sm font-semibold">{label}{children}</label>}
function Empty({icon='search',children}:{icon?:string;children:ReactNode}){return <div className="grid justify-items-center gap-3 px-4 py-10 text-center text-sm text-muted"><Icon name={icon} size={27}/>{children}</div>}
function Progress({percent,label}:{percent:number;label:string}) {return <div role="progressbar" aria-label={label} aria-valuenow={Math.min(100,percent)} className="h-2 overflow-hidden rounded-full bg-[#e9ede8] shadow-recessed"><div className="h-full rounded-full bg-emerald bg-linear-to-b from-[#51aa95] to-[#176f62] motion-safe:transition-[width] motion-safe:duration-250" style={{width:`${Math.min(100,percent)}%`}}/></div>}
const sum=(list:Tx[],type:Tx['type'])=>list.filter(t=>t.type===type).reduce((a,t)=>a+t.amount,0)
function FlowChart({tx,range,setRange}:{tx:Tx[];range:number;setRange:(n:number)=>void}){
  const selected=months.slice(-range), series=selected.map(date=>{const rows=tx.filter(t=>monthKey(t.date)===monthKey(date));return [sum(rows,'in'),sum(rows,'out')]})
  const max=Math.max(10,Math.ceil(Math.max(...series.flat())/1e7)*10)
  const coords=(j:number)=>series.map((pair,i)=>[20+i*(490/(series.length-1)),140-pair[j]/(max*1e6)*130])
  const curve=(arr:number[][])=>arr.reduce((s,[x,y],i)=>{if(!i)return `M${x},${y}`;const [px,py]=arr[i-1],mid=(x+px)/2;return `${s} C${mid},${py} ${mid},${y} ${x},${y}`},'')
  return <section className={`${panel} min-w-0 px-5 pt-4 pb-4`}>
    <div className="flex flex-wrap items-center justify-between gap-2"><div><h2 className="text-[17px] font-extrabold">جریان نقدی</h2><p className="mt-0.5 text-sm text-muted">روند درآمد و هزینه در ماه‌های اخیر</p></div><label><span className="sr-only">بازه نمودار</span><select className="min-h-11 rounded-xl border border-line bg-[#faf9f6] px-3 text-sm" value={range} onChange={e=>setRange(+e.target.value)}><option value={6}>۶ ماه اخیر</option><option value={3}>۳ ماه اخیر</option></select></label></div>
    <div className="mt-3 flex gap-4 text-sm text-muted">{[['#1d8a78','درآمد'],['#c6a15b','هزینه']].map(([color,label])=><span className="flex items-center gap-2" key={label}><i className="size-2.5 rounded-full" style={{background:color}}/>{label}</span>)}<span className="ms-auto text-xs">میلیون تومان</span></div>
    <div dir="ltr" className="mt-2 grid grid-cols-[27px_minmax(0,1fr)] gap-1"><div className="flex h-[157px] flex-col justify-between pt-1 pb-2 text-xs text-muted">{[1,.75,.5,.25,0].map(p=><span key={p}>{f(Math.round(p*max))}</span>)}</div>
      <div className="min-w-0"><svg role="img" aria-label="نمودار روند درآمد و هزینه" className="h-[157px] w-full overflow-visible" viewBox="0 0 530 150" preserveAspectRatio="none"><defs><linearGradient id="area" x2="0" y2="1"><stop stopColor="#1d8a78" stopOpacity=".15"/><stop offset="1" stopColor="#1d8a78" stopOpacity=".015"/></linearGradient></defs>
      {[10,42.5,75,107.5,140].map(y=><path key={y} d={`M0 ${y}H530`} stroke="#e9e8e2" strokeDasharray={y===140?undefined:'5 5'}/>)}
      <path d={`${curve(coords(0))} L510,140 L20,140 Z`} fill="url(#area)"/>
      {[0,1].map(j=><g key={j} stroke={j?'#aa813d':'#1d8a78'}><path vectorEffect="non-scaling-stroke" d={curve(coords(j))} transform="translate(0 3)" opacity=".15" fill="none" strokeWidth="5"/><path vectorEffect="non-scaling-stroke" d={curve(coords(j))} fill="none" strokeWidth="2.5"/>{coords(j).map(([x,y],i)=><circle key={x} cx={x} cy={y} r="3.6" fill="white" strokeWidth="2"><title>{monthLabel(selected[i])}، {j?'هزینه':'درآمد'}: {money(series[i][j])}</title></circle>)}</g>)}
      </svg><div className="flex justify-between gap-0.5 px-[2%] text-xs text-muted">{selected.map(d=><span key={monthKey(d)}>{monthLabel(d)}</span>)}</div></div>
    </div>
  </section>
}
function Expenses({rows}:{rows:Tx[]}){
  const total=sum(rows,'out');let offset=0
  const data=cats.map((cat,i)=>({cat,color:tones[i],val:sum(rows.filter(t=>t.cat===cat),'out')})).filter(d=>d.val)
  return <section className={`${panel} px-5 pt-4 pb-4`}><h2 className="text-[17px] font-extrabold">ترکیب هزینه‌ها</h2><p className="mt-0.5 text-sm text-muted">سهم هر دسته از مخارج این ماه</p>
    {total?<div className="mt-3 grid items-center gap-3 min-[480px]:grid-cols-[1fr_125px] xl:grid-cols-[1fr_128px]"><div className="relative order-first mx-auto size-[122px] min-[480px]:order-last"><svg className="size-full -rotate-90" viewBox="0 0 120 120" aria-hidden="true">{data.map(d=>{const length=d.val/total*100;const at=offset;offset+=length;return <circle key={d.cat} cx="60" cy="60" r="50" fill="none" stroke={d.color} strokeWidth="11" pathLength="100" strokeDasharray={`${Math.max(0,length-1.6)} ${100-Math.max(0,length-1.6)}`} strokeDashoffset={-at}/>})}</svg><div className="absolute inset-0 grid content-center text-center"><span className="text-[17px] font-extrabold">{f(+(total/1e6).toFixed(1))}</span><span className="text-xs text-muted">میلیون تومان</span></div></div>
    <div className="grid gap-2.5">{data.map(d=><div key={d.cat} className="flex items-center gap-2 text-sm"><i className="size-2.5 shrink-0 rounded-full" style={{background:d.color}}/><span>{d.cat}</span><b className="ms-auto text-muted">{f(Math.round(d.val/total*100))}٪</b></div>)}</div></div>:<Empty>هنوز هزینه‌ای برای این ماه ثبت نشده است.</Empty>}
  </section>
}

function TxList({rows,edit,remove}:{rows:Tx[];edit?:(t:Tx)=>void;remove?:(t:Tx)=>void}){
  if(!rows.length)return <Empty>تراکنشی پیدا نشد. فیلترها را تغییر دهید یا یک تراکنش جدید ثبت کنید.</Empty>
  return <ul className="divide-y divide-line">{rows.map((t,i)=><li key={t.id} className="min-w-0 py-3">{(i===0||rows[i-1].date.toDateString()!==t.date.toDateString())&&<p className="mb-3 rounded-lg bg-ivory px-3 py-2 text-xs font-bold text-muted">{t.date.toLocaleDateString("fa-IR",{year:"numeric",month:"long",day:"numeric"})}</p>}<div className="flex min-w-0 flex-wrap items-center gap-2 sm:flex-nowrap"><span className={`grid size-10 shrink-0 place-items-center rounded-xl ${t.type==='in'?'bg-[#e8f3ee] text-[#16695b]':'bg-[#f7efe2] text-[#825d2e]'}`}><Icon name={t.type==='in'?'in':t.cat==='مسکن'?'home':'bag'} size={18}/></span><div className="min-w-0"><div className="break-words text-sm font-bold">{t.title}</div><div className="text-sm text-muted">{t.cat} · {dateLabel(t.date)}{t.wallet?" · "+t.wallet:""}{t.recurring?" · ماهانه":""}</div></div><div className={`ms-auto shrink-0 text-left text-sm font-bold ${t.type==='in'?'text-[#16695b]':''}`}><span dir="ltr">{t.type==='in'?'+':'−'}{f(t.amount)}</span><span className="ms-1 font-medium text-muted">تومان</span></div>{edit&&<IconButton icon="edit" label={`ویرایش ${t.title}`} onClick={()=>edit(t)}/ >}{remove&&<IconButton icon="trash" label={`حذف ${t.title}`} onClick={()=>remove(t)}/>}</div></li>)}</ul>
}
function GoalList({items,open}:{items:Goal[];open:(i:number)=>void}){
  if(!items.length)return <Empty icon="target">هنوز هدفی ندارید. اولین هدف مالی‌تان را بسازید.</Empty>
  return <div className="grid gap-2">{items.map((g,i)=>{const p=Math.floor(g.saved/g.target*100);return <button key={i} onClick={()=>open(i)} className="grid w-full gap-2 rounded-xl px-1 py-2 text-start hover:bg-[#f8f8f4]"><span className="flex items-center gap-2 text-sm font-bold"><span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#e8f3ee] text-[#16695b]"><Icon name={g.icon} size={17}/></span>{g.title}<span className="ms-auto text-[#16695b]">{f(p)}٪</span></span><Progress percent={p} label={g.title}/><span className="text-sm text-muted">{f(g.saved)} از {money(g.target)}</span></button>})}</div>
}
type Overlay =
  | {kind:'tx'|'goal'|'asset'|'gate'|'notice'|'system'|'history'|'consent'|'quota'|'quotaInfo'|'phone'|'alerts'}
  | {kind:'contribute'|'pay'|'course'|'plan'|'limit'|'editGoal'|'editAsset'; index:number}
  | {kind:'editTx'|'deleteTx'; id:number}
  | {kind:'search'|'wallet'|'reminder'|'customize'|'debt'|'assistantSettings'}
  | {kind:'auth'; mode:AuthMode}
  | {kind:'rename'|'deleteChat'; id:string}
  | {kind:'copyReply'; text:string}
  | {kind:'article'; id:string}
const initialAssets:Asset[] = [
  {id:'sample-fund',title:'صندوق درآمد ثابت',value:185e6,category:'سهام و صندوق‌ها',portfolio:'سبد اصلی',liquidity:'high'},{id:'sample-gold',title:'طلا و سکه',value:142e6,category:'طلا و سکه',portfolio:'سبد اصلی',liquidity:'medium'},{id:'sample-shares',title:'سهام و صندوق سهامی',value:95e6,category:'سهام و صندوق‌ها',portfolio:'سبد اصلی',liquidity:'medium'},{id:'sample-cash',title:'وجه نقد',value:63e6,category:'وجه نقد و بانک',portfolio:'سبد اصلی',liquidity:'high'},
]
const initialDebts = [{title:'قسط وام شخصی',value:18e6},{title:'خرید اقساطی لپ‌تاپ',value:9.5e6}]
type Attachment = {name:string; url:string; image:boolean; audio?:boolean; size?:number; text?:string; reading?:boolean}
type Turn = { id:string; question:string; files:Attachment[]; reply?:Reply; at?:Date; feedback?:'like'|'dislike' }
type Conversation = { id:string; title:string; turns:Turn[]; saved:Date; sample?:boolean }
const examples:Conversation[] = [
  {id:'example-cost',title:'مرور بودجه هفتگی',sample:true,saved:now,turns:[{id:'example-turn-1',question:'چطور بودجه هفتگی ببندم؟',files:[],reply:makeReply('بودجه هفتگی',null,0,false)}]},
  {id:'example-risk',title:'آشنایی با ریسک سرمایه‌گذاری',sample:true,saved:now,turns:[{id:'example-turn-2',question:'ریسک سرمایه‌گذاری چیست؟',files:[],reply:makeReply('ریسک سرمایه‌گذاری چیست؟',null,0,false)}]},
]
const makeId=()=>globalThis.crypto?.randomUUID?.()??`${Date.now()}-${Math.random()}`
function quotaReset(date:Date){
  const next=new Date(date)
  next.setHours(0,0,0,0)
  const key=monthKey(next)
  while(monthKey(next)===key)next.setDate(next.getDate()+1)
  return dateLabel(next)
}
const sections:Record<Page,string> = {
  accounting:'فضای سازمانی مستقل',
  home:'معرفی MIND4MONEY', reports:'جزئیات جریان نقدی، هزینه‌ها و پس‌انداز',health:'نمای آموزشی از سلامت مالی',tools:'محاسبه سناریوهای مالی با فرض‌های انتخابی شما',
  dashboard:'تصویری روشن از وضعیت مالی شما', transactions:'درآمد و هزینه‌ها را ثبت، دسته‌بندی و مرور کنید.',
  shopping:'قیمت کالاهای یکسان را مقایسه کنید و اختلاف قیمت خریدهای تأییدشده را دنبال کنید.',
  budget:'برای مخارج سقف تعیین کنید و بدهی‌ها را قدم‌به‌قدم کاهش دهید.',
  assets:'ارزش دارایی‌ها و ترکیب سبد خود را بررسی کنید.',
  goals:'برای برنامه‌های مهم زندگی، به‌تدریج پس‌انداز کنید.',
  assistant:'درباره بودجه، دارایی‌ها و تصمیم‌های مالی گفت‌وگو کنید.',
  mentoring:'از تجربه متخصصان انسانی برای تصمیم‌های مالی استفاده کنید.',
  support:'درخواست‌های خود را ثبت کنید و پاسخ‌ها و راهنماها را در یکجا ببینید.',
  account:'اطلاعات شخصی، امنیت حساب و نشست‌های فعال',
  markets:'رویدادهای اثرگذار بر بازار را در پنج حوزه دنبال کنید.',
  academy:'قدم‌به‌قدم مهارت تصمیم‌گیری مالی را بسازید.',
  plans:'پلنی متناسب با مرحله فعلی مسیر مالی‌تان انتخاب کنید.',
}
const parseAmount=(s:string)=>Number(s.replace(/[۰-۹]/g,x=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(x))).replace(/[٠-٩]/g,x=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(x))).replace(/[,\s٬]/g,''))
const readPage=():Page=>nav.find(n=>n[0]===window.location.hash.slice(1))?.[0]??'home'

const square='grid size-11 shrink-0 place-items-center rounded-xl text-muted hover:bg-ivory hover:text-navy'
function IconButton({icon,label,onClick}:{icon:string;label:string;onClick:()=>void}){
  return <button type="button" aria-label={label} title={label} onClick={onClick} className={square}><Icon name={icon} size={18}/></button>
}
type Usage = { used:number; limit:number; plan:number; reset:string }
const usedPercent=(usage:Usage)=>Math.max(0,Math.min(100,Math.floor(usage.used/usage.limit*100)))
const availablePercent=(usage:Usage)=>100-usedPercent(usage)
// Weighted demo capacity, not a count of messages or a real AI billing metric.
const requestCost=(text:string,files:Attachment[],mode:number,voice=false)=>Math.ceil((30+Math.ceil(text.length/20)+files.reduce((total,file)=>total+30+Math.ceil((file.size??0)/150000)+(file.audio?40:0),0)+(voice?50:0))*(1+mode*0.25))

function UsageCard({usage,settings,upgrade}:{usage:Usage;settings:()=>void;upgrade:()=>void}){
  const remaining=availablePercent(usage)
  return <section className="m4-chat-quota rounded-2xl border border-line p-3" aria-label="مصرف سهمیه ماهانه">
    <div className="mb-2 flex items-center justify-between gap-2"><h3 className="text-sm font-bold">سهمیه این ماه</h3><button type="button" onClick={settings} className="grid size-8 place-items-center rounded-lg text-muted hover:bg-ivory" aria-label="جزئیات سهمیه"><Icon name="info" size={17}/></button></div>
    <Progress percent={usedPercent(usage)} label="درصد مصرف سهمیه ماهانه"/>
    <p className="mt-2 text-xs text-muted">{f(usedPercent(usage))}٪ استفاده شده</p>
    <p className="mt-1 text-sm font-bold text-[#17695c]">{f(remaining)}٪ باقی‌مانده</p>
    <p className="mt-1 text-xs text-muted">تمدید: {usage.reset}، ۰۰:۰۰</p>
    {usage.plan<3&&<button className="mt-2 min-h-9 w-full rounded-lg border border-line text-sm font-bold hover:bg-ivory" onClick={upgrade}>ارتقای اشتراک</button>}
  </section>
}
type HistoryProps = { conversations:Conversation[]; activeId:string|null; choose:(id:string)=>void; start:()=>void; rename:(id:string)=>void; remove:(id:string)=>void }
function ChatHistory({conversations,activeId,choose,start,rename,remove}:HistoryProps){
  const [menu,setMenu]=useState<string|null>(null)
  const [query,setQuery]=useState('')
  const normalized=(v:string)=>v.trim().toLowerCase().replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/\u200c/g,' ')
  const visible=conversations.filter(c=>normalized(c.title+' '+c.turns.map(t=>t.question).join(' ')).includes(normalized(query)))
  return <div className="flex min-h-0 flex-1 flex-col">
    <Button onClick={()=>{setMenu(null);start()}}><Icon name="plus" size={18}/> گفت‌وگوی جدید</Button>
    <label className="mt-3 flex items-center gap-2 rounded-xl border border-line px-3 text-muted"><Icon name="search" size={17}/><input aria-label="جست‌وجوی گفتگوها" placeholder="جست‌وجو در گفتگوها…" value={query} onChange={e=>setQuery(e.target.value)} className="min-h-11 w-full min-w-0 bg-transparent text-sm outline-none"/></label>
    <div className="mt-5 mb-2 flex items-center justify-between gap-2 text-sm font-bold"><span>گفت‌وگوهای اخیر</span><span className="rounded-full bg-ivory px-2 py-0.5 text-xs">{f(visible.length)}</span></div>
    <div className="min-h-0 overflow-y-auto">
      {!conversations.length&&<Empty icon="chat">گفت‌وگوهای این نشست اینجا نمایش داده می‌شوند.</Empty>}
      {conversations.length>0&&!visible.length&&<Empty>گفت‌وگویی پیدا نشد.</Empty>}
      <ul className="grid gap-1">{visible.map(c=><li key={c.id} className={`rounded-xl border ${activeId===c.id?'border-[#d9c9a8] bg-[#ede8dc]':'border-transparent hover:bg-[#f8f7f3]'}`}>
        <div className="flex items-center">
          <button onClick={()=>{setMenu(null);choose(c.id)}} aria-current={activeId===c.id?'true':undefined} className="flex min-h-12 min-w-0 flex-1 items-center gap-2 rounded-xl ps-2 text-start"><span className="text-[#16695b]"><Icon name="chat" size={17}/></span><span className="min-w-0"><span className="block truncate text-sm font-bold">{c.title}</span><span className="block text-sm text-muted">{c.sample?'گفت‌وگوی نمونه':dateLabel(c.saved)}</span></span></button>
          <button aria-label={`گزینه‌های ${c.title}`} aria-expanded={menu===c.id} onClick={()=>setMenu(menu===c.id?null:c.id)} className={square}><Icon name="more" size={22}/></button>
        </div>
        {menu===c.id&&<div className="flex flex-wrap gap-x-3 px-2 pb-1 text-sm"><button onClick={()=>{setMenu(null);rename(c.id)}} className="flex min-h-11 items-center gap-1 text-navy"><Icon name="edit" size={15}/>تغییر نام</button><button onClick={()=>{setMenu(null);remove(c.id)}} className="flex min-h-11 items-center gap-1 text-[#99432f]"><Icon name="trash" size={15}/>حذف</button></div>}
      </li>)}</ul>
    </div>
  </div>
}
function AttachmentChip({file,remove}:{file:Attachment;remove?:()=>void}){
  return <div className="max-w-full overflow-hidden rounded-xl border border-line bg-[#fbfaf7] text-navy">
    {file.audio&&<audio controls preload="metadata" src={file.url} aria-label="پخش پیام صوتی" className="block h-10 w-full min-w-0 max-w-[250px]"/>}
    {file.image&&!remove&&<img src={file.url} alt={file.name} onError={e=>{e.currentTarget.hidden=true}} className="h-auto max-h-44 max-w-full object-contain"/>}
    <div className="flex min-w-0 items-center gap-1">
      {remove?<span className="flex min-w-0 items-center gap-2 px-2 text-sm"><Icon name="clip" size={16}/><span dir="auto" className="truncate">{file.name}</span></span>:<a href={file.url} download={file.name} className="flex min-h-11 min-w-0 items-center gap-2 px-2 text-sm hover:underline"><Icon name="clip" size={16}/><span dir="auto" className="truncate">{file.name}</span></a>}
      {remove&&<IconButton icon="close" label={`برداشتن ${file.name}`} onClick={remove}/>}
    </div>
  </div>
}
type AssistantProps = {
  name:string; thread?:Conversation; prompt:string; setPrompt:(value:string)=>void; files:Attachment[]; attach:(incoming:File[])=>void; unattach:(file:Attachment)=>void; send:(question:string,voice?:boolean)=>boolean; reportIssue:(message:string)=>void;
  busy:boolean; preferences:Preferences; setRole:(role:Role)=>void; settings:()=>void; action:(page:Page)=>void; reviewPurchase:(text:string)=>void; exportReply:(reply:Reply)=>void; usage:Usage; consent:boolean; openConsent:()=>void; openHistory:()=>void; openQuota:()=>void; upgrade:()=>void; history:HistoryProps; copy:(reply:Reply)=>void; issue:string; mode:number; setMode:(n:number)=>void; feedback:(id:string,value:'like'|'dislike')=>void
}
function AssistantWorkspace({name,thread,prompt,setPrompt,files,attach,unattach,send,busy,preferences,setRole,settings,action,reviewPurchase,exportReply,usage,consent,openConsent,openHistory,openQuota,upgrade,history,copy,issue,mode,setMode,feedback,reportIssue}:AssistantProps){
  const scroll=useRef<HTMLDivElement>(null)
  const imagePicker=useRef<HTMLInputElement>(null),filePicker=useRef<HTMLInputElement>(null),cameraPicker=useRef<HTMLInputElement>(null)
  const attachmentMenu=useRef<HTMLDivElement>(null)
  const [voiceChoice,setVoiceChoice]=useState("")
  const [menuOpen,setMenuOpen]=useState(false),[voiceOpen,setVoiceOpen]=useState(false),[dictationOpen,setDictationOpen]=useState(false)
  const recording=useVoiceRecorder(file=>attach([file]),reportIssue)
  useEffect(()=>{if(!menuOpen)return;const outside=(e:PointerEvent)=>{if(!attachmentMenu.current?.contains(e.target as Node))setMenuOpen(false)};const key=(e:KeyboardEvent)=>{if(e.key==='Escape')setMenuOpen(false)};document.addEventListener('pointerdown',outside);document.addEventListener('keydown',key);return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',key)}},[menuOpen])
  useEffect(()=>{recording.cancel();setMenuOpen(false)},[thread?.id])
  const pick=(ref:{current:HTMLInputElement|null})=>{setMenuOpen(false);ref.current?.click()}
  const picked=(e:ChangeEvent<HTMLInputElement>)=>{attach(Array.from(e.target.files??[]));e.target.value=''}
  const openVoice=()=>{setMenuOpen(false);if(prompt.trim()||files.length){reportIssue('پیش‌نویس یا پیوست را ابتدا ارسال یا پاک کنید، سپس گفتگوی صوتی را شروع کنید.');return}if(recording.recording||recording.starting)return;reportIssue('');setVoiceOpen(true)}

  const composer=useRef<HTMLTextAreaElement>(null)
  useEffect(()=>{const el=composer.current;if(el){el.style.height='auto';el.style.height=Math.min(el.scrollHeight,150)+'px'}},[prompt])
  const full=usage.used>=usage.limit
  const turns=thread?.turns??[]
  const waiting=turns.some(t=>!t.reply)
  useEffect(()=>{
    if(scroll.current)scroll.current.scrollTop=turns.length?scroll.current.scrollHeight:0
  },[thread?.id,turns.length,waiting])
  const sendable=!full&&!busy&&!files.some(file=>file.reading)&&!recording.recording&&!recording.starting&&(!!prompt.trim()||!!files.length)
  return <div className="grid min-h-0 min-w-0 flex-1 gap-4 min-[1180px]:grid-cols-[minmax(0,1fr)_260px] 2xl:grid-cols-[minmax(0,1fr)_280px]">
    <section aria-label="فضای گفتگو" className={`m4-chat-panel ${panel} flex min-h-0 min-w-0 flex-col overflow-hidden`}>
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
        <div className="flex items-center gap-2"><span className="grid size-8 place-items-center rounded-[10px] bg-gold text-[#101c2c]"><Icon name="spark" size={18}/></span><label className="flex flex-col"><span className="sr-only">انتخاب سطح دستیار آزمایشی</span><select aria-label="انتخاب سطح دستیار آزمایشی" value={mode} onChange={e=>setMode(Number(e.target.value))} className="m4-chat-model max-w-[190px] rounded-lg bg-transparent px-1 py-1 text-sm font-bold">
          {plans.map((p,i)=><option key={p.name} value={i} disabled={i>usage.plan}>M4M · {p.level}{i>usage.plan?' (نیازمند ارتقا)':''}</option>)}
        </select></label></div>
        <div className="flex min-w-0 flex-wrap items-center gap-1"><select aria-label="نقش دستیار" className="min-h-9 max-w-48 rounded-lg border border-line bg-white px-2 text-xs font-bold" value={preferences.role} onChange={e=>setRole(e.target.value as Role)}>{roles.map(role=><option key={role.id} value={role.id}>{role.label}</option>)}</select><button type="button" className={square} title="تنظیمات دستیار" aria-label="تنظیمات دستیار" onClick={settings}><Icon name="lock" size={17}/></button><span className="hidden max-w-36 truncate text-xs text-muted xl:block">{thread?.title??'گفت‌وگوی جدید'}</span></div>
      </div>
      <div ref={scroll} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4 sm:px-7 sm:py-5" tabIndex={0} aria-label="پیام‌ها و پیشنهادهای گفتگو">
        {!turns.length?<div className="mx-auto flex min-h-full max-w-[660px] flex-col justify-center py-1 sm:py-3">
          <div className="text-center"><Orb/><p className="mt-3 text-sm font-bold text-[#16695b]">همراه مالی شما</p><h3 className="mt-1 text-[25px] font-extrabold leading-tight sm:text-[32px]">{name?`${name}، از کجا شروع کنیم؟`:'از کجا شروع کنیم؟'}</h3><p className="mt-2 text-sm leading-6 text-muted">سؤالت را بنویس یا برای شروع، یکی از موضوع‌های زیر را انتخاب کن.</p></div>
          <div className="mt-5 grid gap-2 sm:grid-cols-2">{(preferences.role==='general'?suggestions:[{title:roles.find(r=>r.id===preferences.role)!.prompt,detail:roles.find(r=>r.id===preferences.role)!.label,icon:'spark'},...suggestions.filter(s=>s.title!==roles.find(r=>r.id===preferences.role)!.prompt).slice(0,4)]).map((s,i)=><button key={s.title} disabled={full||busy} onClick={()=>{if(!recording.recording&&!recording.starting)send(s.title)}} className={`group flex min-h-16 min-w-0 items-center gap-2.5 rounded-xl border border-line bg-[#fcfbf8] px-2.5 py-2 text-start hover:border-[#cddfd3] hover:bg-[#f2f7f3] disabled:opacity-65 ${i===4?'sm:col-span-2':''}`}><span className={`grid size-9 shrink-0 place-items-center rounded-[10px] ${i%2?'bg-[#f3e9d7] text-[#785524]':'bg-[#e6f2eb] text-[#17695c]'}`}><Icon name={s.icon} size={17}/></span><span className="min-w-0"><span className="block text-sm font-bold">{s.title}</span><span className="block text-sm text-muted">{s.detail}</span></span><span className="ms-auto text-muted group-hover:text-[#16695b]"><Icon name="arrow" size={16}/></span></button>)}</div>
        </div>:<div className="mx-auto grid max-w-[820px] gap-7" role="log" aria-label="پیام‌های گفت‌وگو"><div className="mx-auto rounded-full bg-ivory px-4 py-1 text-xs text-muted">{thread?.sample?'گفت‌وگوی نمونه':thread?dateLabel(thread.saved):'امروز'}</div>{turns.map(t=><div key={t.id} className="grid min-w-0 gap-4">
          <div className="flex items-start gap-2"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-ivory text-muted"><Icon name="user" size={18}/></span><div className="grid max-w-[83%] min-w-0 gap-1"><div className="m4-user-message grid w-fit max-w-full gap-2 rounded-2xl rounded-tr-md bg-[#142435] px-4 py-3 text-sm leading-7 text-white">{t.question&&<p dir="auto" className="whitespace-pre-wrap [overflow-wrap:anywhere]">{t.question}</p>}{t.files.map(file=><AttachmentChip key={file.url} file={file}/>)}</div>{t.at&&<span className="text-xs text-muted">{t.at.toLocaleTimeString('fa-IR',{hour:'2-digit',minute:'2-digit'})}</span>}</div></div>
          <div className="min-w-0">
            <div className="mb-3 flex items-center gap-2" dir="ltr"><span className="grid size-9 place-items-center rounded-[10px] bg-gold text-[#101c2c]"><Icon name="spark" size={20}/></span><strong className="text-xs tracking-wide">MIND4MONEY</strong></div>
            {t.reply?<div className="min-w-0"><article className="px-2 text-sm leading-8 sm:px-4 sm:text-base"><h3 className="mb-1 text-base font-extrabold">{t.reply.title}</h3><p>{t.reply.summary}</p><ul className="mt-2 list-disc space-y-1 ps-5 marker:text-[#1d8a78]">{t.reply.steps.map((step,i)=><li key={i}>{step}</li>)}</ul>{t.reply.metrics&&t.reply.metrics.length>0&&<div className="my-3 grid gap-2 rounded-xl border border-line p-3" aria-label="جدول و نمودار پاسخ">{t.reply.metrics.map((m,i)=><div key={i}><div className="flex justify-between gap-2 text-xs"><b>{m.label}</b><span>{money(m.value)}</span></div><div className="mt-1 h-2 overflow-hidden rounded-full bg-ivory"><div className="h-full rounded-full bg-emerald" style={{width:(m.value/Math.max(1,...t.reply!.metrics!.map(x=>x.value))*100)+'%'}}/></div></div>)}</div>}{(t.reply.actions?.length||t.reply.purchaseText)&&<div className="my-2 flex flex-wrap gap-2">{t.reply.purchaseText&&<Button kind="gold" onClick={()=>reviewPurchase(t.reply!.purchaseText!)}>بررسی و ثبت خرید</Button>}{t.reply.actions?.map(a=><Button key={a.page} kind="light" onClick={()=>action(a.page)}>{a.label}</Button>)}</div>}<p className="m4-chat-note mt-4 flex items-start gap-2 rounded-xl px-3 py-2 text-xs leading-6 text-[#17695c]"><Icon name="info" size={16}/>{t.reply.note}</p></article><div className="mt-2 flex flex-wrap items-center gap-1" dir="ltr"><IconButton icon="copy" label="کپی پاسخ" onClick={()=>copy(t.reply!)}/><IconButton icon="file" label="دریافت گزارش متنی" onClick={()=>exportReply(t.reply!)}/><button type="button" className={square} title="خواندن پاسخ" aria-label="خواندن پاسخ" onClick={()=>{if(!('speechSynthesis' in window)){reportIssue('مرورگر از خواندن صوتی پشتیبانی نمی‌کند.');return}window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance([t.reply!.title,t.reply!.summary,...t.reply!.steps,t.reply!.note].join('، '));u.lang='fa-IR';const voice=window.speechSynthesis.getVoices().find(v=>v.voiceURI===voiceChoice)??window.speechSynthesis.getVoices().find(v=>v.lang.startsWith('fa'));if(voice)u.voice=voice;window.speechSynthesis.speak(u)}}><Icon name="chat" size={17}/></button><button type="button" className={subtle} disabled={busy||full} onClick={()=>send(t.question)}>پاسخ دوباره</button>{'speechSynthesis' in window&&<select aria-label="انتخاب صدای گوینده" className="max-w-28 rounded-lg border border-line bg-white px-1 py-1 text-xs" value={voiceChoice} onChange={e=>setVoiceChoice(e.target.value)}><option value="">صدای پیش‌فرض</option>{window.speechSynthesis.getVoices().filter(v=>v.lang.startsWith('fa')).map(v=><option key={v.voiceURI} value={v.voiceURI}>{v.name}</option>)}</select>}{(['like','dislike'] as const).map(value=><button key={value} type="button" aria-label={value==='like'?'پاسخ مفید بود':'پاسخ مفید نبود'} aria-pressed={t.feedback===value} title={value==='like'?'پاسخ مفید بود':'پاسخ مفید نبود'} onClick={()=>feedback(t.id,value)} className={square+(t.feedback===value?' bg-ivory !text-emerald':'')}><Icon name={value} size={17}/></button>)}</div></div>:<p role="status" className="flex min-h-10 items-center gap-2 text-sm text-muted"><Orb small busy/>در حال آماده‌سازی پاسخ…</p>}
          </div>
        </div>)}</div>}
      </div>
      <div className="shrink-0 px-3 pt-2 pb-2 sm:px-5">
        {full&&<div className="mb-2 flex flex-wrap items-center justify-between gap-1.5 rounded-xl bg-[#f7efde] px-3 py-1.5 text-sm text-[#705426]"><div><strong>سهمیه این ماه تمام شده است.</strong><p className="mt-1 text-xs">تمدید: {usage.reset}، ساعت ۰۰:۰۰</p></div><button onClick={upgrade} className="min-h-11 rounded-lg px-2 font-extrabold text-navy hover:bg-white">{usage.plan<3?'ارتقای اشتراک':'مشاهده پلن‌ها'}</button></div>}
        {issue&&<p role="alert" className="mb-2 rounded-lg bg-[#fff0eb] px-2 py-1.5 text-sm text-[#993a2c]">{issue}</p>}
        <form className="m4-chat-composer mx-auto max-w-[900px] rounded-[26px] border border-line bg-white px-2 py-1.5 shadow-raised focus-within:border-gold" onSubmit={e=>{e.preventDefault();if(sendable)send(prompt)}}>
          {(recording.recording||recording.starting)&&<div role="status" className="mb-1 flex items-center justify-between gap-2 rounded-xl bg-ivory px-3 py-1 text-sm"><span className="flex items-center gap-2"><span className="size-2 rounded-full bg-red-500 animate-pulse"/>{recording.starting?'در انتظار اجازه میکروفون…':'در حال ضبط · '+f(recording.seconds)+' ثانیه از ۶۰'}</span><button type="button" className="min-h-9 font-bold text-muted" onClick={recording.cancel}>لغو ضبط</button></div>}
          {files.some(file=>file.audio)&&<p className="mb-1 px-2 text-xs text-muted">پیوست صوتی در این نسخه قابل پخش است؛ برای دریافت پاسخ به گفتار، از تبدیل گفتار به متن یا گفتگوی صوتی استفاده کنید.</p>}
          {files.some(file=>file.reading)&&<p role="status" className="mb-1 text-xs text-muted">در حال خواندن فایل متنی…</p>}{files.length>0&&<div className="mb-2 flex flex-wrap gap-2">{files.map(file=><AttachmentChip key={file.url} file={file} remove={()=>unattach(file)}/>)}</div>}
          <div className="flex items-end gap-1 sm:gap-1.5">
            <input ref={imagePicker} type="file" multiple accept="image/*" className="hidden" onChange={picked}/>
            <input ref={filePicker} type="file" multiple accept=".pdf,.csv,.txt,.xlsx,.docx,.xls,.doc,.pptx,.zip,audio/*" className="hidden" onChange={picked}/>
            <input ref={cameraPicker} type="file" accept="image/*" capture="environment" className="hidden" onChange={picked}/>
            <div ref={attachmentMenu} className="relative order-3 shrink-0">
              <button type="button" onClick={()=>setMenuOpen(v=>!v)} disabled={full||busy||recording.recording||recording.starting} aria-expanded={menuOpen} aria-label="افزودن عکس و فایل" title="افزودن پیوست" className={square+' disabled:opacity-50'}><Icon name="plus" size={22}/></button>
              {menuOpen&&<div className="m4-attachment-menu absolute bottom-full end-0 z-30 mb-2 w-52 rounded-2xl border border-line bg-white p-2 text-sm shadow-xl" aria-label="گزینه‌های پیوست">
                {([{icon:'photo',label:'افزودن عکس',action:()=>pick(imagePicker)},{icon:'file',label:'آپلود فایل',action:()=>pick(filePicker)},{icon:'camera',label:'گرفتن عکس',action:()=>pick(cameraPicker)}]).map(item=><button type="button" key={item.label} onClick={item.action} className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-start hover:bg-ivory"><Icon name={item.icon} size={19}/>{item.label}</button>)}
                <button type="button" onClick={()=>{setMenuOpen(false);if(files.length>=3){reportIssue('حداکثر ۳ پیوست در هر درخواست مجاز است.');return}reportIssue('');recording.start()}} className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-start hover:bg-ivory"><VoiceIcon/> ضبط پیام صوتی</button>
                <button type="button" onClick={()=>{setMenuOpen(false);setDictationOpen(true)}} className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-start hover:bg-ivory"><VoiceIcon kind="wave"/> تبدیل گفتار به متن</button>
              </div>}
            </div>
            <textarea ref={composer} rows={1} value={prompt} maxLength={1800} aria-label="پیام شما" placeholder={full?'برای ارسال پیام، سهمیه باید در دسترس باشد.':'پیام خودت را بنویس…'} dir="auto" readOnly={full} onChange={e=>setPrompt(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();if(sendable)send(prompt)}}} className="order-2 min-h-11 w-full min-w-0 resize-none rounded-lg border-0 bg-transparent px-2 py-2.5 text-start text-sm leading-6 placeholder:text-muted focus-visible:outline-emerald"/>
            <div className="order-1 flex shrink-0 items-center gap-1">
              <button type="button" aria-label={recording.recording?'پایان ضبط صوت':'ضبط پیام صوتی'} title={recording.recording?'پایان ضبط':'ضبط پیام صوتی'} disabled={full||busy||recording.starting} onClick={()=>{if(recording.recording){recording.stop();return}if(files.length>=3){reportIssue('حداکثر ۳ پیوست در هر درخواست مجاز است.');return}setMenuOpen(false);reportIssue('');recording.start()}} className={(recording.recording?'grid size-10 shrink-0 place-items-center rounded-full bg-[#a43c36] text-white':'grid size-10 shrink-0 place-items-center rounded-full text-muted hover:bg-ivory')+' disabled:opacity-50'}><VoiceIcon kind={recording.recording?'stop':'mic'}/></button>
              {prompt.trim()||files.length?<button type="submit" disabled={!sendable} aria-label="ارسال پیام" title="ارسال پیام" className="grid size-11 shrink-0 place-items-center rounded-full bg-gold text-[#101c2c] hover:bg-[#d6b77d] disabled:bg-ivory disabled:text-muted"><Icon name="send" size={20}/></button>:<button type="button" onClick={openVoice} disabled={full||busy||recording.recording||recording.starting} aria-label="گفت‌وگوی صوتی زنده" title="گفت‌وگوی صوتی زنده" className="grid size-11 shrink-0 place-items-center rounded-full bg-[#101c2c] text-[#e7c888] hover:bg-[#243649] disabled:opacity-50"><VoiceIcon kind="wave" size={23}/></button>}
            </div>
          </div>
        </form>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-x-2">
          <button type="button" aria-pressed={consent} onClick={openConsent} className="flex min-h-11 items-center gap-1 rounded-lg px-1 text-sm font-semibold text-[#16695b] hover:bg-[#edf5f1]"><Icon name={consent?'check':'lock'} size={16}/>{consent?'اطلاعات مالی متصل است':'اتصال اطلاعات مالی'}</button>
          <p className="hidden text-sm text-muted sm:block">نسخه آزمایشی · صدا تابع تنظیمات مرورگر</p>
          <button type="button" onClick={openHistory} className="flex min-h-11 items-center gap-1 rounded-lg px-1 text-sm font-semibold text-muted hover:bg-ivory min-[1180px]:hidden"><Icon name="chat" size={16}/>تاریخچه</button>
        </div>
      </div>
    </section>
    <aside aria-label="تاریخچه و سهمیه" className={`m4-chat-panel ${panel} hidden min-h-0 min-w-0 flex-col gap-4 p-3.5 min-[1180px]:flex`}>
      <ChatHistory {...history}/>
      <div className="shrink-0"><UsageCard usage={usage} settings={openQuota} upgrade={upgrade}/></div>
    </aside>
    {dictationOpen&&<VoiceDictation close={()=>setDictationOpen(false)} insert={text=>setPrompt((prompt+' '+text).trim().slice(0,1800))}/>}
    {voiceOpen&&<VoiceConversation close={()=>setVoiceOpen(false)} send={text=>send(text,true)} busy={busy} reply={turns.at(-1)?.reply} replyId={turns.at(-1)?.id} remaining={availablePercent(usage)} upgrade={()=>{setVoiceOpen(false);upgrade()}}/>}
  </div>
}

function PlanWorkspace({active,quotas,select,phone,market,chat,quota,enterprise,enterpriseDemo,enterpriseActive}:{active:number;quotas:number[];select:(i:number)=>void;phone:()=>void;market:()=>void;chat:()=>void;quota:()=>void;enterprise:()=>void;enterpriseDemo:()=>void;enterpriseActive:boolean}){
  const rows=[{label:'ظرفیت ماهانه دستیار',values:quotas.map((q,i)=>i===0?'پایه':f(Math.round(q/quotas[0]*10)/10)+' برابر پایه')},...comparison,{label:'رزرو منتور مالی',values:['مشاهده و خرید جداگانه','پرداخت جداگانه','تعرفه ترجیحی','۲۰ ساعت اعتبار ماهانه']},{label:'ثبت و پیگیری تیکت',values:plans.map(()=>'رایگان')}]
  const materials=['from-[#fff] via-[#efeee9] to-[#dadbd5]','from-[#f4d7be] via-[#c58c62] to-[#94603e]','from-[#f5fbff] via-[#bac7d3] to-[#8898ad]','from-[#fff0c4] via-[#d8b675] to-[#a77c3d]']
  return <div className="grid gap-5">
    <section className="grid gap-3 rounded-[20px] bg-navy p-4 text-white sm:flex sm:items-center sm:justify-between sm:px-5"><div><p className="mb-1 text-sm font-bold text-[#efd09a]">پلن فعال · {plans[active].name}</p><h2 className="text-lg font-extrabold">یک مسیر، پنج سطح دسترسی</h2><p className="mt-1 text-sm text-[#d6dfe8]">از دستیار روزمره تا تحلیل اختصاصی بازار؛ تغییر پلن در این نسخه آزمایشی است.</p></div><div className="flex flex-wrap gap-2"><Button kind="gold" onClick={chat}><Icon name="spark" size={16}/> ورود به دستیار</Button><Button kind="light" onClick={phone}><Icon name="phone" size={17}/> پیش‌نمایش موبایل</Button></div></section>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{plans.map((p,i)=><section key={p.name} className={`${panel} ${lift} flex min-w-0 flex-col p-3.5`}>
      <div data-tier={i} className={`m4-plan-material relative isolate mb-4 flex min-h-29 flex-col justify-between overflow-hidden rounded-2xl border border-white/65 bg-linear-to-br p-3 text-navy shadow-metal ${materials[i]}`}>
        <div aria-hidden className="pointer-events-none absolute -left-8 -bottom-12 -z-10 size-41 rotate-[-25deg] rounded-full border border-white/60 ring-8 ring-white/20 before:absolute before:inset-3 before:rounded-full before:border before:border-white/45"/>
        <div className="flex items-center justify-between gap-2"><span className="grid size-10 place-items-center rounded-xl border border-white/60 bg-white/65 shadow-raised"><Icon name={['grid','layers','spark','crown'][i]}/></span>{i===active&&<span className="rounded-full bg-[#e7f3ed] px-2 py-1 text-xs font-bold text-[#16695b]">پلن فعال</span>}</div><h2 className="mt-2 text-xl font-extrabold">{p.name}</h2>
      </div><p className="mb-3 text-sm"><strong className="text-[21px] tabular-nums">{f(p.price)}</strong> تومان / ماه</p><p className="mb-3 flex flex-wrap items-center gap-1.5 rounded-xl bg-[#f6f3eb] p-2.5 text-sm font-bold text-[#6d5228]"><Icon name="spark" size={16}/> {i===0?'ظرفیت پایه':f(Math.round(quotas[i]/quotas[0]*10)/10)+' برابر ظرفیت پایه'} · {p.level}</p><ul className="mb-4 grid flex-1 content-start gap-2.5 border-t border-line pt-3 text-sm">{p.features.map(feature=><li className="flex items-start gap-2" key={feature}><span className="text-[#16695b]"><Icon name="check" size={16}/></span>{feature}</li>)}</ul>{active===i?<div className="grid min-h-11 place-items-center rounded-xl bg-[#e7f3ed] text-sm font-bold text-[#16695b]">پلن فعلی شما</div>:<Button kind={i===3?'gold':'primary'} onClick={()=>select(i)}>انتخاب {p.name}</Button>}</section>)}</div>
    <section className={panel+' p-5 sm:p-6'}><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-bold text-gold">Enterprise · ویژه مؤسسات و شرکت‌ها</p><h2 className="mt-1 text-2xl font-extrabold">پلن سازمانی</h2></div><strong className="text-xl">{enterpriseActive?"اشتراک سازمانی فعال (آزمایشی)":"قیمت توافقی"}</strong></div><p className="mt-3 text-sm text-muted">برای مجموعه‌های دارای عملیات مالی سنگین؛ امکانات زیر در نقشه راه سازمانی قرار دارند.</p><ul className="my-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-sm">{['تمام امکانات پلن طلایی','سیستم جامع حسابداری و ثبت اسناد و دفاتر مالی','ترازنامه و صورت سود و زیان','حقوق و دستمزد، مالیات و ارزش افزوده','فاکتورها، مطالبات و دارایی ثابت و استهلاک','پردازش انبوه تراکنش‌ها','مدیریت چند شعبه و مراکز هزینه','چند کاربر و سطح دسترسی','هوش مصنوعی با ظرفیت بالاتر','گزارش پیشرفته و خروجی Excel','اتصال API به نرم‌افزار حسابداری','منتورینگ و پشتیبانی اختصاصی'].map(feature=><li key={feature} className="flex items-start gap-2"><span className="text-emerald"><Icon name="check" size={16}/></span>{feature}</li>)}</ul><div className="flex flex-wrap gap-2"><Button kind="gold" onClick={enterprise}>درخواست خرید سازمانی</Button>{enterpriseActive?<Button kind="light" onClick={enterpriseDemo}>ورود به پنل سازمانی</Button>:<span className="inline-flex items-center gap-2 text-sm text-muted"><Icon name="lock" size={16}/> ویژه مشترکان سازمانی</span>}</div></section>
    <section className={`${panel} min-w-0 p-4 sm:p-5`}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><div><h2 className="text-xl font-extrabold">مقایسه امکانات پلن‌ها</h2><p className="mt-1 text-sm text-muted">اپ، همگام‌سازی و پایش بازار در این نمونه سرویس واقعی نیستند.</p></div><button className={subtle} onClick={quota}>تنظیم ظرفیت آزمایشی</button></div>
      <table className="hidden w-full table-fixed border-collapse text-right text-sm min-[900px]:table"><thead className="bg-[#f7f5ef]"><tr><th scope="col" className="w-[24%] px-3 py-3">امکانات</th>{plans.map((p,i)=><th key={p.name} scope="col" className={`px-3 py-3 ${i===active?'bg-[#e7f3ed] text-[#16695b]':''}`}>{p.name}{i===active?' · فعال':''}</th>)}</tr></thead><tbody>{rows.map(row=><tr key={row.label} className="border-b border-line"><th scope="row" className="px-3 py-3 font-bold">{row.label}</th>{row.values.map((v,i)=><td key={i} className={`break-words px-3 py-3 ${i===active?'bg-[#f0f7f2] text-[#16695b]':'text-muted'}`}>{v}</td>)}</tr>)}</tbody></table>
      <div className="grid gap-3 min-[900px]:hidden">{rows.map(row=><section key={row.label} className="rounded-xl border border-line bg-[#fbfaf7] p-3"><h3 className="mb-2 text-sm font-extrabold">{row.label}</h3><dl className="grid grid-cols-2 gap-2">{row.values.map((v,i)=><div key={i} className={`min-w-0 rounded-lg p-2 text-sm ${i===active?'bg-[#e7f3ed] text-[#16695b]':'bg-white text-muted'}`}><dt className="font-bold">{plans[i].name}</dt><dd>{v}</dd></div>)}</dl></section>)}</div>
      <button onClick={market} className={`${subtle} mt-3`}>دیدن پوشش بازارها <Icon name="arrow" size={16}/></button>
    </section>
  </div>
}

function MarketWorkspace({plan,filter,setFilter,interest,article,alerts,upgrade}:{plan:number;filter:'all'|Topic;setFilter:(v:'all'|Topic)=>void;interest:Topic[];article:(story:Story)=>void;alerts:()=>void;upgrade:()=>void}){
  const [favorites,setFavorites]=useState<string[]>([]),[savedOnly,setSavedOnly]=useState(false)
  const filtered=stories.filter(s=>(filter==='all'||s.topic===filter)&&(!savedOnly||favorites.includes(s.id)))
  const marketRows=[['طلا و فلزات','۱٫۲٪','up'],['بازار ارز','۰٫۴٪','up'],['بورس و سهام','۰٫۶٪','down'],['رمزارزها','۱٫۸٪','down'],['اقتصاد کلان','۳٫۱٪','level']]
  return <div className="grid gap-4">
    <section className="rounded-[20px] border border-[#23384b] bg-[linear-gradient(120deg,#101c2c,#1d3d45)] px-4 py-4 text-white sm:p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="flex items-center gap-2 text-sm font-bold text-[#f2d29b]"><Icon name="globe" size={16}/> نبض بازار · سناریوی آموزشی</p><h2 className="mt-1 text-xl font-extrabold">پنج بازار، یک نمای منسجم</h2><p className="mt-1 text-sm text-[#e0e8ec]">شاخص‌ها و تیترها نمونه‌اند و به منبع زنده متصل نیستند.</p></div><Button kind="gold" onClick={alerts}><Icon name="bell" size={17}/> هشدارهای بازار</Button></div>
      <div className="mt-4 grid gap-2 min-[430px]:grid-cols-2 xl:grid-cols-5">{marketRows.map(([label,value,direction])=><div key={label} className="flex min-h-11 flex-wrap items-center justify-between gap-2 rounded-xl border border-white/15 bg-[#273c4a] px-3 py-2 text-sm"><span>{label}</span><strong className={direction==='up'?'text-[#adedd5]':direction==='down'?'text-[#ffd1c6]':'text-[#ffe3ad]'}>{value} {direction==='up'?'↑':direction==='down'?'↓':'تورم نمونه'}</strong></div>)}</div>
    </section>
    <section aria-label="خبرهای بازار" className={`${panel} p-4 sm:p-5`}><div className="mb-3 flex flex-wrap items-center justify-between gap-2"><div><h2 className="text-lg font-extrabold">خبر و تحلیل بازارها</h2><p className="mt-1 text-sm text-muted">{['اخبار منتخب','اخبار منتخب و مرور روزانه','اخبار تخصصی، تحلیل و هشدار هوشمند','تحلیل اختصاصی و پایش آزمایشی'][plan]} · پلن {plans[plan].name}</p></div>{plan<2&&<button onClick={upgrade} className={subtle}>مقایسه دسترسی پلن‌ها <Icon name="arrow" size={16}/></button>}</div>
      <div role="group" aria-label="دسته خبرها" className="mb-4 flex flex-wrap gap-2">
        {[{id:'all' as const,short:'همه بازارها',icon:'grid',name:'همه بازارها'},...topics].map(t=><button key={t.id} aria-label={t.name} onClick={()=>setFilter(t.id)} aria-pressed={filter===t.id} className={`flex min-h-11 items-center gap-2 rounded-xl border px-3 text-sm font-semibold ${filter===t.id?'border-navy bg-navy text-white':'border-line bg-[#faf9f6] text-navy hover:bg-ivory'}`}><Icon name={t.icon} size={16}/>{t.short}</button>)}
      </div>
      <button className={subtle+" mb-2"} aria-pressed={savedOnly} onClick={()=>setSavedOnly(v=>!v)}>{savedOnly?"همه خبرها":"خبرهای ذخیره‌شده"} ({f(favorites.length)})</button>{!filtered.length&&<Empty icon="news">خبری در این فهرست نیست.</Empty>}<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{filtered.map(s=>{const topic=topics.find(t=>t.id===s.topic)!;const locked=s.tier>plan;return <article key={s.id} className="flex min-w-0 flex-col rounded-2xl border border-line bg-[#fcfbf8] p-3.5"><div className="flex min-w-0 flex-wrap items-center gap-2"><span className={`grid size-9 shrink-0 place-items-center rounded-xl ${topic.color}`}><Icon name={topic.icon} size={17}/></span><span className="text-sm font-bold text-muted">{topic.short}</span><span className="ms-auto rounded-full bg-ivory px-2 py-1 text-xs font-bold text-muted">{locked?`پلن ${plans[s.tier].name}`:interest.includes(s.topic)&&plan===3?'دنبال‌شده':['منتخب','مرور روزانه','تخصصی'][s.tier]}</span></div><div className="mt-3 flex items-start justify-between gap-2"><h3 className="text-base font-extrabold">{s.title}</h3><button className={subtle+" !px-2"} aria-label={favorites.includes(s.id)?"حذف از ذخیره‌شده‌ها":"ذخیره خبر"} aria-pressed={favorites.includes(s.id)} onClick={()=>setFavorites(v=>v.includes(s.id)?v.filter(x=>x!==s.id):[...v,s.id])}>{favorites.includes(s.id)?"★":"☆"}</button></div><p className="mt-1 flex-1 text-sm leading-7 text-muted">{s.summary}</p><button onClick={()=>locked?upgrade():article(s)} className={`${subtle} mt-1 self-start`}>{locked?'مشاهده پلن‌ها':'مطالعه خبر'} <Icon name={locked?'lock':'arrow'} size={16}/></button></article>})}</div>
    </section>
  </div>
}
export default function App(){
  const [page,setPage]=useState<Page>(readPage), [drawer,setDrawer]=useState(false)
  const [compact,setCompact]=useState(false),[dark,setDark]=useState(()=>localStorage.getItem('m4m-theme')==='dark'),[focus,setFocus]=useState(''),[onboarding,setOnboarding]=useState(false)
  const [groups,setGroups]=useState<string[]>([]),[hideAmounts,setHideAmounts]=useState(false),[globalQuery,setGlobalQuery]=useState(''),[period,setPeriod]=useState('all')
  const [voiceText,setVoiceText]=useState(''),[voiceIssue,setVoiceIssue]=useState('')
  const importInput=useRef<HTMLInputElement>(null)
  const [wallets,setWallets]=useState<string[]>(['وجه نقد','حساب بانکی']),[reminders,setReminders]=useState<{title:string;date:string;done:boolean}[]>([]),[widgets,setWidgets]=useState({goals:true,insight:true}),[setupStep,setSetupStep]=useState(0)
  const [quiet,setQuiet]=useState(()=>{try{return localStorage.getItem('m4m-motion')==='reduced'}catch{return false}})
  const toggleQuiet=()=>{const next=!quiet;setQuiet(next);try{localStorage.setItem('m4m-motion',next?'reduced':'system')}catch{/* Preference still works in this session. */}}
  const [purchaseVoice,setPurchaseVoice]=useState(false),[purchaseDraft,setPurchaseDraft]=useState('')
  const [preferences,setPreferences]=useState<Preferences>(defaultPreferences)
  const [overlay,setOverlay]=useState<Overlay|null>(null), [error,setError]=useState(''), [toast,setToast]=useState('')
  const [tx,setTx]=useState(seed), [goals,setGoals]=useState(initialGoals), [assets,setAssets]=useState(initialAssets), [debts,setDebts]=useState(initialDebts)
  const [wealth,setWealth]=useState(emptyWealth),[wealthTab,setWealthTab]=useState<WealthTab>('overview'),[quotes,setQuotes]=useState<Quote[]>(demoQuotes),[purchases,setPurchases]=useState<Purchase[]>([])
  const purchaseSeq=useRef(0)
  const [limits,setLimits]=useState([15e6,8e6,6e6,5e6,3e6]), [range,setRange]=useState(6)
  const [account,setAccount]=useState<Account|null>(null),[accounts,setAccounts]=useState<Account[]>([demo,organizationDemo])
  const [savedPlan,setPlan]=useState(0), [unread,setUnread]=useState(true)
  const plan=account?savedPlan:0
  const enterpriseActive=account?.enterpriseAccess===true
  const inEnterprise=page==='accounting'&&enterpriseActive
  const [chosenMode,setChosenMode]=useState<number|null>(null)
  const mode=Math.min(chosenMode??plan,plan)
  const [bookings,setBookings]=useState(sampleBookings),[mentorThreads,setMentorThreads]=useState<Record<number,Message[]>>({}),[tickets,setTickets]=useState<Ticket[]>([])
  const name=account?.name.split(' ')[0]??''
  const owner=useRef(demo.phone)
  const afterAuth=useRef<(()=>void)|null>(null)
  const [query,setQuery]=useState(''), [filter,setFilter]=useState('all'), [catFilter,setCatFilter]=useState('all'), [txType,setTxType]=useState<Tx['type']>('out')
  const [completed,setCompleted]=useState([1,0,0]), [prompt,setPrompt]=useState('')
  const [conversations,setConversations]=useState<Conversation[]>(examples), [activeChat,setActiveChat]=useState<string|null>(null)
  const [pending,setPending]=useState<{chat:string;turn:string;reply:Reply}|null>(null)
  const [files,setFiles]=useState<Attachment[]>([]), [chatIssue,setChatIssue]=useState(''), [consent,setConsent]=useState(false)
  const [quotas,setQuotas]=useState(()=>plans.map(p=>p.quota)), [clock,setClock]=useState(()=>new Date())
  const [meter,setMeter]=useState({period:monthKey(now),used:0})
  const [marketFilter,setMarketFilter]=useState<'all'|Topic>('all'), [interests,setInterests]=useState<Topic[]>([])
  const [alertsEnabled,setAlertsEnabled]=useState(false), [phoneConnected,setPhoneConnected]=useState(false), [lastSync,setLastSync]=useState<Date|null>(null)
  const heading=useRef<HTMLHeadingElement>(null)
  useEffect(()=>{const group=({'shopping':'مدیریت مالی','transactions':'مدیریت مالی','budget':'مدیریت مالی','goals':'مدیریت مالی','assets':'دارایی و گزارش‌ها','reports':'دارایی و گزارش‌ها','health':'دارایی و گزارش‌ها','assistant':'هوشمندی مالی','tools':'هوشمندی مالی','academy':'خدمات و آموزش','mentoring':'خدمات و آموزش'} as Partial<Record<Page,string>>)[page];if(group)setGroups([group])},[page])
  useEffect(()=>{const sync=()=>{setPage(readPage());setDrawer(false);window.scrollTo(0,0);requestAnimationFrame(()=>heading.current?.focus())};window.addEventListener('hashchange',sync);return()=>window.removeEventListener('hashchange',sync)},[])
  useEffect(()=>{if(!toast)return;const id=window.setTimeout(()=>setToast(''),4000);return()=>window.clearTimeout(id)},[toast])
  useEffect(()=>{const timer=window.setInterval(()=>setClock(new Date()),15000);return()=>window.clearInterval(timer)},[])
  useEffect(()=>{
    if(!pending)return
    const timer=window.setTimeout(()=>{
      setConversations(list=>list.map(c=>c.id===pending.chat?{...c,turns:c.turns.map(t=>t.id===pending.turn?{...t,reply:pending.reply}:t)}:c))
      setPending(null)
    },1050)
    return()=>window.clearTimeout(timer)
  },[pending])
  const navigate=(next:Page)=>{setDrawer(false);if(page!==next)window.location.hash=next;else window.scrollTo(0,0)}
  const requireAccount=(action:()=>void)=>{if(account){action();return}afterAuth.current=action;setDrawer(false);setOverlay({kind:'gate'})}
  const go=(next:Page)=>restricted.includes(next)?requireAccount(()=>navigate(next)):navigate(next)
  const show=(value:Overlay)=>{setError('');if(value.kind==='tx'){setTxType('out');setVoiceText('');setVoiceIssue('')}if(value.kind==='editTx')setTxType(tx.find(t=>t.id===value.id)?.type??'out');if(value.kind==='search')setGlobalQuery('');if(value.kind==='notice')setUnread(false);setOverlay(value)}
  const open=(value:Overlay)=>['tx','goal','asset','plan'].includes(value.kind)?requireAccount(()=>show(value)):show(value)
  const close=()=>{setOverlay(null);setError('')}
  const dismiss=()=>{afterAuth.current=null;close()}
  const locked=!account&&restricted.includes(page)
  useEffect(()=>{if(locked){afterAuth.current=null;setOverlay({kind:'gate'})}},[locked,page])
  function saveAccount(a:Account,oldPhone=a.phone){setAccounts(list=>list.some(x=>x.phone===oldPhone)?list.map(x=>x.phone===oldPhone?a:x):[...list,a])}
  function finishAuth(a:Account){
    setGroups([])
    saveAccount(a)
    if(owner.current!==a.phone&&a.phone!==demo.phone&&!a.enterpriseAccess){setFocus('');setSetupStep(0);setOnboarding(true)}
    if(owner.current!==a.phone){
      const isSample=a.phone===demo.phone
      setPreferences(defaultPreferences());setPurchaseVoice(false);setPurchaseDraft('');setWallets(isSample?['وجه نقد','حساب بانکی']:['وجه نقد']);setReminders([]);setHideAmounts(false);setPlan(0);setChosenMode(null);setTx(isSample?seed:[]);setGoals(isSample?initialGoals:[]);setAssets(isSample?initialAssets:[]);setDebts(isSample?initialDebts:[]);setWealth(emptyWealth());setWealthTab('overview');setQuotes(isSample?demoQuotes():[]);setPurchases([])
      setLimits([15e6,8e6,6e6,5e6,3e6]);setCompleted(isSample?[1,0,0]:[0,0,0]);setConversations(isSample?examples:[]);setActiveChat(null);setPending(null);setPrompt('');setFiles([])
      setMeter({period:monthKey(new Date()),used:0});setQuotas(plans.map(p=>p.quota));setBookings(isSample?sampleBookings():[]);setMentorThreads({});setTickets([])
      setInterests([]);setAlertsEnabled(false);setPhoneConnected(false);setLastSync(null)
    }
    owner.current=a.phone;setAccount(a);setConsent(false);close();setToast('به حساب آزمایشی وارد شدید.')
    const next=afterAuth.current;afterAuth.current=null;if(next)next();else navigate('dashboard')
  }
  const success=(message:string)=>{close();setToast(message)}
  const current=account?tx.filter(t=>monthKey(t.date)===monthKey(clock)):[]
  const income=sum(current,'in'), expense=sum(current,'out'), savings=income-expense
  const portfolio=assets.reduce((a,x)=>a+x.value,0), debt=debts.reduce((a,x)=>a+x.value,0)
  useEffect(()=>{if(!account)return;const date=wealthDay(),value=assetTotal(assets),net=value-debt;setWealth(s=>{const last=s.snapshots[s.snapshots.length-1];if(last?.date===date&&last.value===value&&last.net===net)return s;const snap={date,value,net,flow:0};return {...s,snapshots:[...s.snapshots.filter(x=>x.date!==date),snap].sort((a,b)=>a.date.localeCompare(b.date)).slice(-366)}})},[account,assets,debt])
  const smartSavings=account?savingsTotal(purchases,tx,wealthMonth(wealthDay())):0
  const cheapestAlert=account?quotes.find(q=>q.source==='purchase'&&matchingQuotes(quotes,q.product,q.unit).some(other=>other.source!=='sample'&&other.store!==q.store&&other.price<q.price)):undefined
  const totalLimits=limits.reduce((a,x)=>a+x,0)
  const personalContext:PersonalContext|null=account?{tx,limits:cats.map((title,i)=>({title,limit:limits[i]})),goals,debts,assets,reminders,savings:smartSavings,cheaper:cheapestAlert?.product,now:clock}:null
  const smartAlerts=personalContext&&preferences.alerts?personalAlerts(personalContext):[]
  const thread=conversations.find(c=>c.id===activeChat)
  const usage:Usage={used:meter.period===monthKey(clock)?meter.used:0,limit:quotas[plan]*100,plan,reset:quotaReset(clock)}
  const selectedStory=overlay?.kind==='article'?stories.find(s=>s.id===overlay.id):undefined
  const marketNotices=alertsEnabled&&plan>=2?stories.filter(s=>s.tier===0&&(plan!==3||!interests.length||interests.includes(s.topic))).slice(0,3):[]
  
  const previous=tx.filter(t=>monthKey(t.date)===monthKey(months[4]))
  const trend=(current:number,prior:number)=>prior?`${f(Math.round(Math.abs((current-prior)/prior*100)))}٪ ${current>=prior?'افزایش':'کاهش'}`:'بدون مبنای مقایسه'
  const stats=[
    {label:'ارزش کل دارایی',value:portfolio,note:`${f(assets.length)} دارایی در سبد`,icon:'layers',color:'bg-[#f5ecdb] text-[#785524]'},
    {label:'درآمد این ماه',value:income,note:trend(income,sum(previous,'in')),icon:'in',color:'bg-[#e7f3ed] text-[#16695b]'},
    {label:'هزینه این ماه',value:expense,note:trend(expense,sum(previous,'out')),icon:'out',color:'bg-[#f8eee5] text-[#845031]'},
    {label:'پس‌انداز این ماه',value:savings,note:income?`${f(Math.round(savings/income*100))}٪ از درآمد`:'خالص جریان نقدی',icon:'safe',color:'bg-[#e8eef5] text-[#344f70]'},
  ]
  const [reportPeriod,setReportPeriod]=useState("month")
  const reportRows=reportPeriod==="all"?tx:reportPeriod==="week"?tx.filter(t=>t.date.getTime()>=clock.getTime()-7*86400000):current
  const filtered=tx.filter(t=>(period==='all'||monthKey(t.date)===period)&&(filter==='all'||t.type===filter)&&(catFilter==='all'||t.cat===catFilter)&&`${t.title} ${t.cat}`.includes(query.trim())).sort((a,b)=>b.date.getTime()-a.date.getTime())
  async function importCsv(file:File){
    if(file.size>2*1024*1024){setToast('حداکثر حجم CSV دو مگابایت است.');return}
    try{
      const data=(await file.text()).replace(/^\uFEFF/,'');const rows:string[][]=[];let row:string[]=[],field='',quoted=false;
      for(let i=0;i<data.length;i++){const ch=data[i];if(ch==='"'){if(quoted&&data[i+1]==='"'){field+='"';i++}else quoted=!quoted}else if(!quoted&&ch===','){row.push(field);field=''}else if(!quoted&&(ch==='\n'||ch==='\r')){if(ch==='\r'&&data[i+1]==='\n')i++;row.push(field);rows.push(row);row=[];field=''}else field+=ch}
      if(quoted)throw Error('CSV نامعتبر');if(field||row.length){row.push(field);rows.push(row)}
      const header=rows.shift();if(!header||header.slice(0,5).join(',')!=='عنوان,دسته,مبلغ,نوع,تاریخ')throw Error('از قالب CSV خروجی گزارش‌ها استفاده کنید.')
      const added:Tx[]=[];let rejected=0
      for(const row of rows){if(!row.some(Boolean))continue;const [title,cat,amountText,type,dateText,wallet,recurring]=row,amount=parseAmount(amountText??''),date=new Date(dateText);if(!title?.trim()||!['in','out'].includes(type)||!Number.isSafeInteger(amount)||amount<=0||amount>999_999_999_999||!Number.isFinite(date.getTime())||date.getTime()>Date.now()+86400000||!(type==='in'?['حقوق','درآمد جانبی']:cats).includes(cat)){rejected++;continue}added.push({id:Date.now()+added.length,title:title.slice(0,65),cat,amount,type:type as Tx['type'],date,wallet:wallets.includes(wallet)?wallet:wallets[0],recurring:recurring==='ماهانه'})}
      setTx(old=>[...added,...old]);setToast(f(added.length)+' تراکنش وارد شد؛ '+f(rejected)+' ردیف نامعتبر نادیده گرفته شد.')
    }catch(e){setToast(e instanceof Error?e.message:'خواندن CSV ممکن نشد.')}
  }
  const openVoicePurchase=()=>requireAccount(()=>{setPurchaseDraft('');setPurchaseVoice(true)})
  const reviewChatPurchase=(text:string)=>requireAccount(()=>{setPurchaseDraft(text);setPurchaseVoice(true)})
  const addTx=(title:string,cat:string,amount:number,type:Tx['type'],date=new Date(),wallet?:string,recurring=false)=>setTx(rows=>[{id:Date.now(),title,cat,amount,type,date,wallet,recurring},...rows])
  const addShoppingPurchase=(title:string,paid:number,date:string,wallet:string)=>{let id=Math.max(Date.now(),purchaseSeq.current+1,...tx.map(t=>t.id+1));purchaseSeq.current=id;setTx(rows=>[{id,title,cat:'خوراک',amount:paid,type:'out',date:new Date(date+'T12:00:00'),wallet},...rows]);setUnread(true);return id}
  const amountField=(label:string,initial?:number)=><Field label={label}><input name="amount" className={input} inputMode="numeric" placeholder="مثلاً ۱٬۰۰۰٬۰۰۰" defaultValue={initial===undefined?'':f(initial)} autoComplete="off"/></Field>
  const titleField=(label:string)=><Field label={label}><input name="title" className={input} placeholder={label} maxLength={65} autoComplete="off"/></Field>
  function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault()
    if(!overlay)return
    const form=new FormData(e.currentTarget)
    const text=(key:string)=>String(form.get(key)??'').trim()
    if(overlay.kind==='wallet'){const name=text('title');if(!name||wallets.includes(name)){setError('نام جدید و متفاوت وارد کنید.');return}setWallets(v=>[...v,name]);success('حساب اضافه شد.');return}
    if(overlay.kind==='reminder'){if(!text('title')||!text('date')){setError('عنوان و تاریخ را وارد کنید.');return}setReminders(v=>[...v,{title:text('title'),date:text('date'),done:false}]);setUnread(true);success('یادآوری ثبت شد.');return}
    const amount=parseAmount(text('amount')), title=text('title')
    if(!Number.isSafeInteger(amount)||amount<=0||amount>999_999_999_999){setError('یک مبلغ مثبت و معتبر به تومان وارد کنید.');return}
    if((overlay.kind==='tx'||overlay.kind==='editTx'||overlay.kind==='goal'||overlay.kind==='asset'||overlay.kind==='editGoal'||overlay.kind==='editAsset'||overlay.kind==='debt')&&!title){setError('عنوان را وارد کنید.');return}
    switch(overlay.kind){
      case 'tx':case 'editTx':{const date=new Date(text('date')+'T12:00:00');if(!Number.isFinite(date.getTime())||date>new Date(Date.now()+86400000)){setError('تاریخ معتبر و غیرآینده انتخاب کنید.');return}const row={title,cat:text('category'),amount,type:txType,date,wallet:text('wallet'),recurring:form.has('recurring')};if(overlay.kind==='tx')addTx(title,row.cat,amount,txType,date,row.wallet,row.recurring);else if('id' in overlay){const id=overlay.id;setTx(list=>list.map(t=>t.id===id?{...t,...row}:t))};success('تراکنش ذخیره شد.');break}
      case 'goal':setGoals(list=>[...list,{title,target:amount,saved:0,icon:'target',due:text('due')||undefined}]);success('هدف مالی اضافه شد.');break
      case 'editGoal':{const i=overlay.index;if(amount<goals[i].saved){setError('هدف نباید کمتر از مبلغ پس‌اندازشده باشد.');return}setGoals(list=>list.map((g,j)=>j===i?{...g,title,target:amount,due:text('due')||undefined}:g));success('هدف ویرایش شد.');break}
      case 'debt':setDebts(list=>[...list,{title,value:amount}]);success('بدهی اضافه شد.');break
      case 'asset':case 'editAsset':{const cost=text('cost')?parseAmount(text('cost')):undefined;if(cost!==undefined&&(!Number.isSafeInteger(cost)||cost<0||cost>999_999_999_999)){setError('بهای خرید معتبر وارد کنید.');return}const asset={...(overlay.kind==='editAsset'?assets[overlay.index]:{id:makeId(),category:'سایر',portfolio:'سبد اصلی'}),title,value:amount,cost};if(overlay.kind==='asset')setAssets(list=>[...list,asset]);else if('index' in overlay){const i=overlay.index;setAssets(list=>list.map((a,j)=>j===i?asset:a))}success('دارایی ذخیره شد.');break}
      case 'limit':{const i=overlay.index;setLimits(list=>list.map((x,j)=>j===i?amount:x));success('سقف بودجه به‌روزرسانی شد.');break}
      case 'contribute':{const i=overlay.index,g=goals[i];if(amount>g.target-g.saved){setError('مبلغ از مانده هدف بیشتر است.');return}setGoals(list=>list.map((x,j)=>j===i?{...x,saved:x.saved+amount}:x));success('پیشرفت هدف به‌روزرسانی شد.');break}
      case 'pay':{const i=overlay.index,d=debts[i];if(amount>d.value){setError('مبلغ از مانده بدهی بیشتر است.');return}setDebts(list=>list.map((x,j)=>j===i?{...x,value:x.value-amount}:x));addTx(`بازپرداخت ${d.title}`,'سایر',amount,'out');success('بازپرداخت ثبت شد.');break}
    }
  }
  function ask(question:string,voice=false):boolean{
    const text=question.trim(), at=new Date(), period=monthKey(at)
    const used=meter.period===period?meter.used:0
    setClock(at)
    if(used>=quotas[plan]*100||pending||files.some(file=>file.reading)||(!text&&!files.length))return false
    const cost=requestCost(text,files,mode,voice)
    const turn:Turn={id:makeId(),question:text,files,at}
    const id=thread?.id??makeId()
    const reply=personalReply(text,consent?personalContext:null,preferences,mode,files.map(file=>({name:file.name,text:file.text})),thread?.turns.at(-1)?.question)
    if(files.some(file=>file.audio))reply.note+=' فایل صوتی در این نشست قابل پخش است؛ محتوای آن در نسخه آزمایشی تحلیل نمی‌شود.' 
    setConversations(list=>{
      const c=list.find(v=>v.id===id)
      return [{id,title:c?.title??(text.slice(0,53)||'گفت‌وگو درباره پیوست'),turns:[...(c?.turns??[]),turn],saved:at},...list.filter(v=>v.id!==id)]
    })
    setActiveChat(id);setPrompt('');setFiles([]);setChatIssue('')
    setMeter({period,used:Math.min(quotas[plan]*100,used+cost)})
    setPending({chat:id,turn:turn.id,reply})
    return true
  }
  function attach(incoming:File[]){
    let invalid=false, overflow=false
    const next=[...files]
    for(const file of incoming){
      if(next.length>=3){overflow=true;break}
      const image=/^image\/(png|jpeg|gif|webp|avif|bmp|svg\+xml)$/.test(file.type)||/\.(png|jpe?g|gif|webp|avif|bmp|svg)$/i.test(file.name)
      const audio=/^audio\//.test(file.type)||/\.(webm|m4a|ogg|wav|mp3|aac)$/i.test(file.name)
      if(file.size>10*1024*1024||(!image&&!audio&&!/\.(pdf|csv|txt|xlsx|docx|xls|doc|pptx|zip)$/i.test(file.name))){invalid=true;continue}
      const url=URL.createObjectURL(file),reading=/\.(txt|csv)$/i.test(file.name)
      next.push({name:file.name,image,audio,size:file.size,url,reading})
      if(reading)void file.slice(0,65536).text().then(text=>setFiles(list=>list.map(item=>item.url===url?{...item,text,reading:false}:item))).catch(()=>setFiles(list=>list.map(item=>item.url===url?{...item,reading:false}:item)))

    }
    setFiles(next)
    setChatIssue(invalid?'فرمت پشتیبانی نمی‌شود یا حجم فایل از ۱۰ مگابایت بیشتر است.':overflow?'حداکثر ۳ پیوست در هر درخواست مجاز است.':'')
  }
  const unattach=(file:Attachment)=>{URL.revokeObjectURL(file.url);setFiles(list=>list.filter(item=>item.url!==file.url));setChatIssue('')}
  function chooseChat(id:string|null){
    if(id!==activeChat){files.forEach(file=>URL.revokeObjectURL(file.url));setFiles([]);setPrompt('');setChatIssue('')}
    setActiveChat(id);close()
  }
  const history:HistoryProps={conversations,activeId:activeChat,choose:chooseChat,start:()=>chooseChat(null),rename:id=>open({kind:'rename',id}),remove:id=>open({kind:'deleteChat',id})}
  async function copyReply(reply:Reply){
    const text=[reply.title,reply.summary,...reply.steps.map((step,i)=>`${f(i+1)}. ${step}`),reply.note].join('\n')
    try{await navigator.clipboard.writeText(text);setToast('پاسخ کپی شد.')}catch{open({kind:'copyReply',text})}
  }
  function exportAssistantReply(reply:Reply){
    const text=[reply.title,reply.summary,...reply.steps.map((v,i)=>f(i+1)+'. '+v),...(reply.metrics??[]).map(m=>m.label+': '+money(m.value)),reply.note].join('\n')
    const url=URL.createObjectURL(new Blob(['\uFEFF',text],{type:'text/plain;charset=utf-8'}))
    const a=document.createElement('a');a.href=url;a.download='mind4money-assistant-report.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
  }
  const quotaOptions=()=>open({kind:'quota'})
  const quotaInfo=()=>open({kind:'quotaInfo'})
  const feedback=(id:string,value:'like'|'dislike')=>setConversations(list=>list.map(c=>c.id!==activeChat?c:{...c,turns:c.turns.map(t=>t.id===id?{...t,feedback:t.feedback===value?undefined:value}:t)}))
  const pageName=nav.find(n=>n[0]===page)![1]
  const sectionLink=(label:string,to:Page)=><button onClick={()=>go(to)} className={subtle}>{label}<Icon name="arrow" size={16}/></button>
  const navItem=([id,label,icon]:typeof nav[number])=><a key={id} title={label} aria-label={label} href={`#${id}`} onClick={e=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){e.preventDefault();go(id)}}} aria-current={page===id?'page':undefined} className={`relative flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold ${page===id?'bg-[#243347] text-[#f5d296] before:absolute before:inset-y-2.5 before:right-0 before:w-[3px] before:rounded-full before:bg-gold':'text-[#d6dfe8] hover:bg-[#1d2c3f]'}`}><Icon name={icon} size={19}/><span className={compact?'lg:hidden':''}>{label}</span>{id==='assistant'&&!compact&&<span className="ms-auto rounded-md bg-[#35404b] px-1.5 py-0.5 text-xs text-[#f2d4a0]">AI</span>}</a>
  const overlayTitle=overlay ? {
    tx:'ثبت تراکنش جدید',editTx:'ویرایش تراکنش',deleteTx:'حذف تراکنش',search:'جستجوی سایت',wallet:'افزودن حساب',reminder:'یادآوری جدید',customize:'شخصی‌سازی داشبورد',goal:'هدف مالی جدید',editGoal:'ویرایش هدف',editAsset:'ویرایش دارایی',debt:'افزودن بدهی',asset:'افزودن دارایی',gate:'ورود به MIND4MONEY',notice:'اعلان‌ها',system:'سیستم طراحی',
    assistantSettings:'تنظیمات دستیار شخصی',history:'تاریخچه گفت‌وگو',consent:'اجازه استفاده از داده‌های مالی',quota:'تنظیم ظرفیت آزمایشی',quotaInfo:'سهمیه دستیار مالی',phone:'پیش‌نمایش موبایل',alerts:'هشدارهای بازار',
    rename:'تغییر نام گفت‌وگو',deleteChat:'حذف گفت‌وگو',copyReply:'کپی پاسخ',article:'جزئیات خبر و تحلیل',
    contribute:'به‌روزرسانی پس‌انداز هدف',pay:'ثبت بازپرداخت',course:'درس‌های دوره',plan:'تأیید تغییر پلن',limit:'ویرایش سقف بودجه',auth:'حساب آزمایشی'
  }[overlay.kind]:''

  return <div data-theme={dark?'dark':'light'} data-motion={quiet?'reduced':undefined}  className="min-h-dvh bg-[radial-gradient(ellipse_at_top_left,#e1ebe6_0%,transparent_48%),linear-gradient(160deg,#fcfaf5_0%,#f4f2ed_55%)]">
    {enterpriseActive&&<div hidden={!inEnterprise}><Enterprise active={inEnterprise} key={account?.phone} back={()=>navigate('dashboard')} dark={dark} toggleDark={()=>{setDark(!dark);localStorage.setItem('m4m-theme',!dark?'dark':'light')}} date={<HeaderDate/>} plans={()=>navigate('plans')}/></div>}
    <div hidden={inEnterprise}>
    {page==='home'?<Landing dark={dark} toggleDark={()=>{setDark(!dark);localStorage.setItem("m4m-theme",!dark?"dark":"light")}} login={()=>show({kind:'auth',mode:'login'})} start={()=>show({kind:'auth',mode:'signup'})} demo={()=>{finishAuth(demo);navigate('dashboard')}} assistant={()=>{finishAuth(demo);navigate('assistant')}} plans={()=>go('plans')} markets={()=>go('markets')} academy={()=>go('academy')} mentor={()=>go('mentoring')} support={()=>go('support')} tools={()=>go('tools')}/>:<>
    {drawer&&<button aria-label="بستن منو" className="fixed inset-0 z-30 bg-navy/55 lg:hidden" onClick={()=>setDrawer(false)}/>}
    <aside aria-label="منوی اصلی" className={`${drawer?'flex':'hidden'} fixed inset-y-0 right-0 z-40 ${compact?'lg:w-[82px]':'lg:w-[246px]'} w-[246px] max-w-[88vw] flex-col overflow-hidden border-l border-[#33444c] bg-navy bg-[radial-gradient(ellipse_at_top_right,#253e49_0%,transparent_42%),linear-gradient(155deg,#101c2c,#132537_74%,#101c2c)] px-4 py-6 shadow-[-10px_0_32px_-23px_#101c2c99] lg:flex`}>
      <div className="flex items-center justify-between px-2"><div className={compact?'lg:hidden':''}><Brand/></div><button aria-label="جمع کردن منو" title="جمع کردن منو" onClick={()=>setCompact(!compact)} className="hidden size-10 shrink-0 place-items-center text-white lg:order-first lg:grid"><Icon name="menu"/></button><button aria-label="بستن منو" onClick={()=>setDrawer(false)} className="grid size-11 place-items-center text-white lg:hidden"><Icon name="close"/></button></div>
      <nav className="mt-6 flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto overscroll-contain">
        {navItem(nav.find(n=>n[0]==='dashboard')!)}
        {([['مدیریت مالی',['transactions','budget','goals','shopping']],['دارایی و گزارش‌ها',['assets','reports','health']],['هوشمندی مالی',['assistant','tools']],['خدمات و آموزش',['academy','mentoring']],['اخبار و تحلیل بازار',['markets']]] as const).map(([title,ids])=>{if(title==='اخبار و تحلیل بازار')return navItem(nav.find(n=>n[0]==='markets')!);const expanded=groups.includes(title);return <div key={title} className="grid gap-1">{!compact&&<button aria-expanded={expanded} onClick={()=>setGroups(g=>g.includes(title)?[]:[title])} className="flex min-h-11 items-center justify-between rounded-xl px-3 text-sm font-bold text-[#d6dfe8] hover:bg-[#243347]">{title}<Icon name="down" size={15}/></button>}{(compact||expanded)&&ids.map(id=>navItem(nav.find(n=>n[0]===id)!))}</div>})}
        {navItem(nav.find(n=>n[0]==='support')!)}
      </nav>
      <div className={compact?'hidden':'mt-3 shrink-0'}><div className="rounded-2xl border border-[#555349] bg-linear-to-br from-[#293b49] to-[#162635] p-3.5 shadow-[inset_0_1px_0_#ffffff24,0_8px_18px_#0b142150]">
        <div className="flex items-center gap-2 text-sm font-bold text-[#efd09a]"><Icon name="crown" size={18}/> پلن {plans[plan].name}</div>
        <p className="mt-2 text-sm leading-6 text-[#d6dfe8]">برای قدم بعدی آماده‌ای؟</p>
        <button onClick={()=>go('plans')} className="mt-2 flex min-h-11 w-full items-center justify-between rounded-lg bg-[#304054] px-3 text-sm font-semibold text-white hover:bg-[#405069]">مشاهده پلن‌ها <Icon name="arrow" size={16}/></button>
      </div></div>
      {compact&&<div className="mt-3">{navItem(nav.find(n=>n[0]==='plans')!)}</div>}
      <button aria-label="پروفایل و تنظیمات" aria-current={page==='account'?'page':undefined} title="پروفایل و تنظیمات" onClick={()=>go('account')} className="mt-3 flex min-h-12 shrink-0 w-full items-center gap-2.5 rounded-xl px-1.5 text-start text-white hover:bg-[#243347]">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#314455] text-sm font-bold text-[#ffe0a8]">{name.slice(0,1)||'م'}</span><span className={compact?'hidden':'min-w-0'}><b className="block truncate text-sm">{name||'مهمان'}</b><span className="text-sm text-[#bdc9d5]">حساب آزمایشی</span></span><span className={compact?'hidden':'ms-auto'}><Icon name="down" size={15}/></span>
      </button>
    </aside>

    <div className={compact?'lg:mr-[82px]':'lg:mr-[246px]'}>
      <header className="border-b border-[#e5e1d8] bg-white/65 shadow-[0_2px_12px_#101c2c06] sm:backdrop-blur-[6px]">
        <div className="mx-auto flex min-h-[67px] max-w-[1550px] flex-wrap items-center gap-1.5 px-3 py-1.5 sm:px-7 xl:px-8">
          <button aria-label="باز کردن منو" aria-expanded={drawer} onClick={()=>setDrawer(true)} className="grid size-11 place-items-center rounded-xl border border-line bg-white lg:hidden"><Icon name="menu"/></button>
          <div aria-label="مسیر صفحه" className="hidden min-w-0 items-center gap-2 text-sm min-[440px]:flex"><span className="hidden text-muted sm:inline">فضای مالی من</span><span className="hidden text-muted sm:inline"><Icon name="left" size={15}/></span><strong className="truncate">{pageName}</strong></div>
          <button onClick={()=>navigate('accounting')} className="ms-auto flex min-h-11 items-center gap-1 rounded-xl border border-line bg-white px-2 text-xs font-bold sm:px-3 sm:text-sm"><Icon name={enterpriseActive?"layers":"lock"} size={16}/> فضای سازمانی</button><div className="flex shrink-0 items-center gap-1 sm:gap-3"><IconButton icon="search" label="جستجوی سایت" onClick={()=>show({kind:'search'})}/>
            <button className="grid size-11 place-items-center rounded-xl border border-line bg-white" aria-label="تغییر حالت روشن و تاریک" onClick={()=>{setDark(!dark);localStorage.setItem('m4m-theme',!dark?'dark':'light')}}>{dark?'☀':'☾'}</button><HeaderDate/>
            <button aria-label={smartAlerts.length?'اعلان‌ها، '+f(smartAlerts.length)+' هشدار مالی':unread?'اعلان‌ها، یک مورد خوانده‌نشده':'اعلان‌ها'} onClick={()=>open({kind:'notice'})} className="relative grid size-11 place-items-center rounded-xl border border-line bg-white hover:bg-ivory"><Icon name="bell" size={19}/>{(unread||smartAlerts.length>0)&&<span className="absolute left-2.5 top-2.5 size-[7px] rounded-full bg-gold ring-2 ring-white"/>}</button>

          </div>
        </div>
      </header>

      <main className={`mx-auto max-w-[1550px] px-4 sm:px-7 xl:px-8 ${page==='assistant'?'flex h-[calc(100dvh-132px)] lg:h-[calc(100dvh-68px)] min-h-[305px] flex-col gap-3 pt-3 pb-3 sm:gap-4 sm:pt-5' :page==='dashboard'?'pt-5 pb-44 lg:pb-24':'pt-5 pb-24 lg:pb-8'}`}>
        {locked?<section className={`${panel} p-5`}><h1 tabIndex={-1} ref={heading} className="text-2xl font-extrabold">{pageName}</h1><p className="my-3 text-sm text-muted">برای استفاده از این قابلیت، ابتدا وارد حساب کاربری خود شوید یا ثبت‌نام کنید.</p><Button onClick={()=>open({kind:'gate'})}>ورود یا ثبت‌نام</Button></section>:page==='assistant'?<>
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-1.5"><div><h1 ref={heading} tabIndex={-1} className="text-[23px] font-extrabold sm:text-[28px]">دستیار هوشمند مالی</h1><p className="hidden text-sm text-muted sm:block">{sections.assistant}</p></div><div className="flex flex-wrap items-center gap-2"><button onClick={openVoicePurchase} className={subtle}><VoiceIcon size={17}/>ثبت خرید با صدا</button><button onClick={quotaInfo} className="flex min-h-10 items-center gap-2 rounded-xl border border-line bg-white px-3 text-sm font-bold" aria-label="جزئیات سهمیه ماهانه"><Icon name="chart" size={17}/><span>سهمیه: <span className="text-[#17695c]">{f(availablePercent(usage))}٪</span> باقی‌مانده</span></button><button onClick={history.start} className={subtle+' min-[1180px]:hidden'}><Icon name="plus" size={17}/>گفت‌وگوی جدید</button></div></div>
          <AssistantWorkspace name={name} thread={thread} prompt={prompt} setPrompt={setPrompt} files={files} attach={attach} unattach={unattach} send={ask} busy={!!pending} preferences={preferences} setRole={role=>setPreferences(p=>({...p,role}))} settings={()=>open({kind:'assistantSettings'})} action={go} reviewPurchase={reviewChatPurchase} exportReply={exportAssistantReply} usage={usage} consent={consent} openConsent={()=>open({kind:'consent'})} openHistory={()=>open({kind:'history'})} openQuota={quotaInfo} upgrade={()=>go('plans')} history={history} copy={copyReply} issue={chatIssue} mode={mode} setMode={setChosenMode} feedback={feedback} reportIssue={setChatIssue}/>
        </>:page==='dashboard'?<>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h1 ref={heading} tabIndex={-1} className="text-3xl font-black">{name?name+'، خوش آمدی':'داشبورد مالی'}</h1><p className="mt-1 text-sm text-muted">تصویر روشن از وضعیت مالی شما</p></div>{account&&<Button onClick={()=>open({kind:'tx'})}><Icon name="plus"/> ثبت تراکنش</Button>}</div>
          {account?<div className="mx-auto grid max-w-5xl gap-5">
            <section className="m4-wealth-card rounded-[26px] bg-[#101c2c] p-6 text-white sm:p-8"><p className="font-semibold text-[#dfc18a]">ثروت خالص · دارایی منهای بدهی</p><strong className="mt-3 block break-all text-4xl font-black tabular-nums sm:text-5xl">{hideAmounts?"••••••":f(portfolio-debt)}</strong><span className="text-sm text-[#cbd5e1]">تومان</span><div className="mt-5 flex flex-wrap gap-3"><button className="rounded-xl border border-white/30 px-4 py-2 text-sm font-bold" onClick={()=>go('assets')}>جزئیات دارایی‌ها</button><button className="rounded-xl border border-white/30 px-4 py-2 text-sm font-bold" aria-pressed={hideAmounts} onClick={()=>setHideAmounts(!hideAmounts)}>{hideAmounts?"نمایش مبالغ":"مخفی کردن مبالغ"}</button></div></section>
            <div className="grid grid-cols-2 gap-3">{[['درآمد این ماه',income,'var(--m4-positive, #16695b)'],['هزینه این ماه',expense,'var(--m4-negative, #99432f)']].map(([label,value,color])=><section className={panel+' p-5'} key={label}><p className="text-sm text-muted">{label}</p><strong className="mt-2 block break-all text-xl font-black sm:text-2xl" style={{color:String(color)}}>{hideAmounts?"••••":f(Number(value))}</strong><span className="text-xs text-muted">تومان</span></section>)}</div>

            <button type="button" className={panel+' flex flex-wrap items-center justify-between gap-2 p-4 text-start'} onClick={()=>go('shopping')}><span><b>خرید هوشمند و ذخیره صرفه‌جویی</b><span className="mt-1 block text-xs text-muted">مقایسه قیمت کالاهای ثبت‌شده · پس‌انداز مجازی این ماه</span></span><strong className="text-emerald">{hideAmounts?'••••••':money(smartSavings)} ←</strong></button>
            <section className={panel+' flex flex-wrap items-center justify-between gap-4 p-5'}><div><h2 className="font-black">قدم بعدی شما</h2><p className="mt-2 text-sm leading-7 text-muted">{!current.length?'اولین تراکنش خود را ثبت کنید.':focus==='goals'?'پیشرفت اهداف مالی خود را مرور کنید.':focus==='budget'?'سقف هزینه‌های ماه را بررسی کنید.':focus==='assets'?'سبد دارایی‌های خود را مرور کنید.':'درآمد و هزینه این ماه را مرور کنید و گزارش کامل را ببینید.'}</p></div><Button kind="light" onClick={()=>!current.length?open({kind:'tx'}):go(focus==='goals'?'goals':focus==='budget'?'budget':focus==='assets'?'assets':'reports')}>مشاهده قدم بعدی</Button></section>
            <div className="grid grid-cols-3 gap-3">{([['goal','هدف جدید','target'],['assistant','دستیار مالی','spark'],['reports','گزارش‌ها','chart']] as const).map(([id,label,icon])=><button key={id} className={panel+' grid min-h-24 place-items-center p-3 text-sm font-bold'} onClick={()=>id==='goal'?open({kind:'goal'}):go(id)}><Icon name={icon} size={24}/>{label}</button>)}</div>
            <details className="rounded-2xl border border-line bg-white px-4 py-2"><summary className="flex min-h-11 cursor-pointer list-none flex-wrap items-center justify-between gap-2 text-sm"><span className="font-bold">خلاصه بیشتر این ماه</span><strong className="text-emerald">{hideAmounts?'••••':money(savings)} <span className="text-xs font-medium text-muted">پس‌انداز</span></strong><Icon name="down" size={16}/></summary><div className="grid gap-3 border-t border-line pt-3 pb-2">{widgets.goals&&goals[0]&&<div><div className="mb-2 flex justify-between text-sm font-bold"><span>{goals[0].title}</span><span>{f(Math.round(goals[0].saved/goals[0].target*100))}٪</span></div><Progress percent={Math.round(goals[0].saved/goals[0].target*100)} label={goals[0].title}/>{sectionLink('مشاهده اهداف','goals')}</div>}{widgets.insight&&<div className="rounded-xl border border-line p-3 text-sm"><div className="mb-2 flex justify-between gap-2"><b>مانده بودجه ماه</b><strong className={expense>totalLimits?'text-[#99432f]':'text-emerald'}>{hideAmounts?'••••':money(totalLimits-expense)}</strong></div><Progress percent={Math.round(expense/totalLimits*100)} label="مصرف بودجه"/>{sectionLink('مدیریت بودجه','budget')}</div>}{widgets.insight&&expense>0&&<p className="text-sm text-muted">بیشترین سهم هزینه‌ها: {cats.map(c=>({c,v:sum(current.filter(t=>t.cat===c),'out')})).sort((a,b)=>b.v-a.v)[0].c}</p>}<button className={subtle+' justify-start'} onClick={()=>show({kind:'customize'})}>شخصی‌سازی داشبورد</button></div></details>
          </div>:<section className={panel+' p-7'}><h2 className="text-xl font-black">برای مشاهده داشبورد وارد شوید</h2><p className="my-3 text-muted">با حساب نمونه، بدون وارد کردن اطلاعات واقعی، محصول را آزمایش کنید.</p><Button onClick={()=>finishAuth(demo)}>ورود با حساب نمونه</Button></section>}
        </>:<>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><h1 ref={heading} tabIndex={-1} className="text-[28px] font-extrabold">{pageName}</h1><p className="mt-1 text-sm text-muted">{sections[page]}</p></div>
            {page==='transactions'&&<div className="flex flex-wrap gap-2"><Button kind="light" onClick={openVoicePurchase}><VoiceIcon size={18}/>ثبت خرید با صدا</Button><Button onClick={()=>open({kind:'tx'})}><Icon name="plus" size={18}/>ثبت تراکنش</Button></div>}
            {page==='goals'&&<Button onClick={()=>open({kind:'goal'})}><Icon name="plus" size={18}/>هدف جدید</Button>}

          </div>
          {page==='reports'&&<div className="grid gap-4"><section className={panel+' p-5'}><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-black">خلاصه عملکرد مالی</h2><select aria-label="بازه گزارش" className={input+" !w-auto"} value={reportPeriod} onChange={e=>setReportPeriod(e.target.value)}><option value="month">ماه جاری</option><option value="week">۷ روز اخیر</option><option value="all">همه تراکنش‌ها</option></select></div><div className="mt-4 grid gap-3 sm:grid-cols-2">{([['بازه انتخابی',reportRows],['ماه قبل',previous]] as const).map(([label,rows])=><div key={label} className="rounded-xl border border-line p-4"><b>{label}</b><p className="mt-2 text-sm">درآمد: {money(sum(rows,'in'))}</p><p className="text-sm">هزینه: {money(sum(rows,'out'))}</p><p className="mt-2 font-bold text-emerald">خالص: {money(sum(rows,'in')-sum(rows,'out'))}</p></div>)}</div></section>          <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.66fr)_minmax(0,1fr)]">
            <FlowChart tx={tx} range={range} setRange={setRange}/><Expenses rows={reportRows}/>
          </div>
          <div className="mt-4 grid gap-4 xl:grid-cols-2">
            <section className={`${panel} min-w-0 p-5`}><h2 className="font-extrabold">روند پس‌انداز ثبت‌شده</h2><p className="mb-3 mt-1 text-sm text-muted">مجموع درآمد منهای هزینه، از ابتدای بازهٔ سه‌ماهه</p><Trend label="پس‌انداز تجمعی" points={months.slice(-3).map((d,i,days)=>{const rows=tx.filter(t=>days.slice(0,i+1).some(v=>monthKey(v)===monthKey(t.date)));return {label:monthLabel(d),value:sum(rows,'in')-sum(rows,'out')}})}/></section>
            <section className={`${panel} min-w-0 p-5`}><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-extrabold">ترکیب سبد دارایی</h2>{sectionLink('جزئیات دارایی','assets')}</div><Allocation assets={assets}/></section>
          </div>
<section className={panel+' p-5'}><h2 className="font-bold">خروجی تراکنش‌ها</h2><button className={subtle} onClick={()=>{const csv='عنوان,دسته,مبلغ,نوع,تاریخ,حساب,تکرار\n'+reportRows.map(t=>[t.title,t.cat,t.amount,t.type,t.date.toISOString(),t.wallet??'',t.recurring?'ماهانه':''].map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\n');const url=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='mind4money-transactions.csv';a.click();URL.revokeObjectURL(url)}}>دریافت CSV بازه انتخابی</button><button className={subtle} onClick={()=>window.print()}>چاپ / ذخیره PDF</button></section></div>}
          {page==='health'&&<MindScore income={income} expense={expense} assets={portfolio} debt={debt} goals={goals}/>}
          {page==='tools'&&<FinancialTools/>}
          {page==='transactions'&&<section className={`${panel} p-4 sm:p-5`}>
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1.6fr)_1fr_1fr]">
              <Field label="جستجوی تراکنش"><input className={input} value={query} onChange={e=>setQuery(e.target.value)} placeholder="عنوان یا دسته‌بندی"/></Field>
              <Field label="نوع تراکنش"><select className={input} value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">همه تراکنش‌ها</option><option value="in">درآمد</option><option value="out">هزینه</option></select></Field>
              <Field label="دسته‌بندی"><select className={input} value={catFilter} onChange={e=>setCatFilter(e.target.value)}><option value="all">همه دسته‌ها</option>{[...cats,'حقوق','درآمد جانبی'].map(c=><option key={c}>{c}</option>)}</select></Field>
            </div><div className="mt-4 mb-1 flex items-center justify-between gap-2 border-b border-line text-sm font-semibold"><span>{f(filtered.length)} تراکنش</span>{(query||filter!=='all'||catFilter!=='all'||period!=='all')&&<button className={subtle} onClick={()=>{setQuery('');setFilter('all');setCatFilter('all');setPeriod('all')}}>پاک کردن فیلترها</button>}</div><div className="my-3 flex flex-wrap items-end gap-3"><Field label="بازه زمانی"><select className={input} value={period} onChange={e=>setPeriod(e.target.value)}><option value="all">همه زمان‌ها</option>{months.map(d=><option key={monthKey(d)} value={monthKey(d)}>{monthLabel(d)}</option>)}</select></Field><Button kind="light" onClick={()=>show({kind:'wallet'})}>افزودن حساب / کیف پول</Button><button className={subtle} onClick={()=>importInput.current?.click()} title="قالب خروجی CSV گزارش‌ها (قابل باز شدن در Excel)">ورود CSV / اکسل</button><input ref={importInput} type="file" accept=".csv,text/csv" className="hidden" onChange={e=>{const file=e.target.files?.[0];if(file)void importCsv(file);e.target.value=''}}/></div><div className="mb-3 grid gap-2 sm:grid-cols-2">{wallets.map(w=>{const rows=tx.filter(t=>t.wallet===w);return <div key={w} className="rounded-xl border border-line p-3 text-sm"><b>{w}</b><p className="mt-1 text-muted">خالص تراکنش‌های ثبت‌شده: {money(sum(rows,'in')-sum(rows,'out'))}</p></div>})}</div>{tx.some(t=>t.recurring)&&<div className="mb-3 grid gap-2 rounded-xl border border-line p-3"><b className="text-sm">تراکنش‌های تکرارشونده</b>{tx.filter(t=>t.recurring).map(t=><div key={t.id} className="flex flex-wrap items-center justify-between gap-2 text-sm"><span>{t.title} · {money(t.amount)}</span><button className={subtle} onClick={()=>{const exists=tx.some(x=>x.title===t.title&&x.type===t.type&&x.amount===t.amount&&monthKey(x.date)===monthKey(new Date()));if(exists){setToast('این تراکنش در ماه جاری ثبت شده است.');return}addTx(t.title,t.cat,t.amount,t.type,new Date(),t.wallet,false);setToast('تکرار این ماه ثبت شد.')}}>ثبت برای ماه جاری</button></div>)}</div>}<TxList rows={filtered} edit={t=>show({kind:'editTx',id:t.id})} remove={t=>show({kind:'deleteTx',id:t.id})}/>
          </section>}
          {page==='budget'&&<div className="grid gap-4 xl:grid-cols-2"><section className={`${panel} p-5`}><h2 className="text-lg font-extrabold">بودجه این ماه</h2><p className="mt-1 text-sm text-muted">{money(expense)} از سقف {money(totalLimits)}</p><div className="mt-3 grid gap-2">{cats.map((cat,i)=>{const used=sum(current.filter(t=>t.cat===cat),'out'),pct=Math.ceil(used/limits[i]*100);return <div key={cat} className="border-b border-line pb-3 last:border-0"><div className="flex items-center justify-between"><b className="text-sm">{cat}</b><button onClick={()=>open({kind:'limit',index:i})} className={subtle}>ویرایش سقف</button></div><Progress percent={pct} label={cat}/><p className={`mt-2 text-sm ${pct>100?'text-[#99432f]':'text-muted'}`}>{money(used)} از {money(limits[i])}{pct>=100?' · سقف بودجه رسیده یا رد شده':pct>=80?' · نزدیک سقف بودجه':''}</p></div>})}</div></section>
            <section className={`${panel} self-start p-5`}><div className="flex justify-between gap-2"><h2 className="text-lg font-extrabold">بدهی‌ها</h2><button className={subtle} onClick={()=>show({kind:"debt"})}>افزودن بدهی</button></div><div className="my-3 rounded-xl border border-line p-3"><div className="flex items-center justify-between"><b>یادآوری اقساط</b><button className={subtle} onClick={()=>show({kind:'reminder'})}>افزودن</button></div>{!reminders.length&&<p className="text-sm text-muted">هنوز یادآوری ثبت نشده است.</p>}{reminders.map((r,i)=><label key={i} className="flex gap-2 py-2 text-sm"><input type="checkbox" checked={r.done} onChange={e=>setReminders(v=>v.map((x,j)=>j===i?{...x,done:e.target.checked}:x))}/><span className={r.done?'line-through':''}>{r.title} · {new Date(r.date+'T12:00:00').toLocaleDateString('fa-IR')}</span></label>)}</div><p className="mt-1 text-sm text-muted">مانده کل: {money(debt)}</p>{debts.every(d=>d.value===0)&&<Empty icon="check">تمام بدهی‌ها تسویه شده‌اند.</Empty>}{debts.map((d,i)=>d.value>0&&<div key={d.title} className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line p-3"><div><b className="text-sm">{d.title}</b><p className="text-sm text-muted">{money(d.value)}</p></div><Button kind="light" onClick={()=>open({kind:'pay',index:i})}>ثبت بازپرداخت</Button></div>)}</section></div>}
          {page==='assets'&&account&&<Wealth tab={wealthTab} onTab={setWealthTab} assets={assets} setAssets={setAssets} state={wealth} setState={setWealth} debt={debt} goals={goals} plan={plan} hiddenAmounts={hideAmounts} toggleHide={()=>setHideAmounts(x=>!x)} openMarkets={()=>go('markets')} openAssistant={()=>go('assistant')} openGoals={()=>go('goals')} upgrade={()=>go('plans')}/>}
          {page==='shopping'&&account&&<Shopping quotes={quotes} setQuotes={setQuotes} purchases={purchases} setPurchases={setPurchases} tx={tx} wallets={wallets} addPurchase={addShoppingPurchase} hiddenAmounts={hideAmounts} toggleHide={()=>setHideAmounts(x=>!x)} openTransactions={()=>go('transactions')}/>}
          {page==='goals'&&<section className={`${panel} max-w-3xl p-5`}>{!goals.length&&<Empty icon="target">هنوز هدفی ثبت نشده است.</Empty>}{goals.map((g,i)=>{const remaining=Math.max(0,g.target-g.saved),monthsLeft=g.due?Math.max(1,Math.ceil((new Date(g.due+'T23:59:59').getTime()-Date.now())/(30.44*86400000))):null;return <div key={i} className="border-b border-line py-4 last:border-0"><GoalList items={[g]} open={()=>show({kind:'contribute',index:i})}/><div className="flex flex-wrap items-center justify-between gap-2 text-sm"><div className="text-muted">مانده: {money(remaining)}{g.due&&<p>سررسید: {new Date(g.due+'T12:00:00').toLocaleDateString('fa-IR')}{monthsLeft&&remaining>0?' · ماهانه '+money(Math.ceil(remaining/monthsLeft)):''}</p>}</div><button className={subtle} onClick={()=>show({kind:'editGoal',index:i})}>ویرایش هدف</button></div></div>})}</section>}
          {page==='markets'&&<MarketWorkspace plan={plan} filter={marketFilter} setFilter={setMarketFilter} interest={interests} article={story=>open({kind:'article',id:story.id})} alerts={()=>open({kind:'alerts'})} upgrade={()=>go('plans')}/>}
          {page==='mentoring'&&<Mentoring plan={account?plan:0} signed={!!account} require={requireAccount} notify={setToast} reset={quotaReset(clock)} entries={account?bookings:[]} setEntries={setBookings} threads={account?mentorThreads:{}} setThreads={setMentorThreads}/>}
          {page==='support'&&<Support signed={!!account} require={requireAccount} notify={setToast} tickets={tickets} setTickets={setTickets}/>}
          {page==='account'&&account&&<AccountSettings account={account} accounts={accounts} save={a=>{saveAccount(a,account.phone);owner.current=a.phone;setAccount(a)}} notice={setToast} logout={()=>{setAccount(null);setConsent(false);close();navigate('dashboard');setToast('از حساب آزمایشی خارج شدید.')}}/>}
          {page==='academy'&&<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{courses.map((c,i)=><section key={c.title} className={`${panel} flex flex-col p-4`}><div className={`mb-4 grid h-28 place-items-center rounded-2xl ${i===1?'bg-[#f3ead6] text-[#76551f]':i===2?'bg-[#e9eef3] text-navy':'bg-[#e1f0e8] text-[#16695b]'}`}><Icon name={c.icon} size={43}/></div><div className="mb-2 flex items-center justify-between gap-2"><h2 className="font-extrabold">{c.title}</h2><span className="rounded-full bg-ivory px-2 py-1 text-xs text-muted">{c.level}</span></div><Progress percent={Math.round(completed[i]/c.lessons.length*100)} label={c.title}/><p className="my-3 text-sm text-muted">{f(completed[i])} از {f(c.lessons.length)} درس تکمیل شده</p><Button kind="light" onClick={()=>{if(i===1&&plan<1){setToast('برای دسترسی به دوره‌های تخصصی پلن را ارتقا دهید.');go('plans')}else open({kind:'course',index:i})}}>{completed[i]>=c.lessons.length?'مرور دوره':completed[i]?'ادامه یادگیری':'شروع دوره'}</Button></section>)}</div>}

          {page==='accounting'&&!enterpriseActive&&<section className={panel+' mx-auto max-w-xl p-6 text-center sm:p-9'}><div className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-gold text-[#101c2c]"><Icon name="lock" size={26}/></div><h2 className="text-xl font-extrabold">دسترسی ویژه اشتراک سازمانی</h2><p className="my-3 text-sm leading-7 text-muted">پنل حسابداری، گزارش‌ها و دستیار سازمانی فقط برای حساب‌های دارای اشتراک سازمانی فعال در دسترس است. پلن‌های شخصی شامل این دسترسی نیستند.</p><div className="flex flex-wrap justify-center gap-2">{!account&&<Button onClick={()=>requireAccount(()=>navigate('accounting'))}>ورود به حساب سازمانی</Button>}<Button kind="gold" onClick={()=>navigate('plans')}>مشاهده اشتراک سازمانی</Button><Button kind="light" onClick={()=>navigate('support')}>درخواست اشتراک</Button></div></section>}
          {page==='plans'&&<PlanWorkspace active={plan} quotas={quotas} select={index=>open({kind:'plan',index})} phone={()=>open({kind:'phone'})} market={()=>go('markets')} chat={()=>go('assistant')} quota={quotaOptions} enterprise={()=>go("support")} enterpriseDemo={()=>navigate("accounting")} enterpriseActive={enterpriseActive}/>}
        </>}
        {page!=='assistant'&&<footer className="mt-5 flex flex-wrap items-center justify-between gap-1 px-1 text-sm text-muted"><span>محیط آزمایشی · داده‌های مالی فقط در همین نشست</span><div className="flex flex-wrap gap-1"><button className={subtle} aria-pressed={quiet} onClick={toggleQuiet}>کاهش حرکت: {quiet?'فعال':'طبق تنظیم دستگاه'}</button></div></footer>}
      </main>
      <nav aria-label="ناوبری موبایل" className="mobile-nav fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-line bg-white px-2 py-2 lg:hidden">{([['dashboard','خانه','grid'],['transactions','تراکنش','exchange'],['assistant','دستیار','spark']] as const).map(([id,label,icon])=><button key={id} onClick={()=>go(id)} aria-current={page===id?"page":undefined} className={`grid min-h-12 place-items-center rounded-xl text-xs font-bold ${page===id?"bg-[#e7f3ed] text-[#16695b]":""}`}><Icon name={icon}/>{label}</button>)}<button onClick={()=>setDrawer(true)} className="grid min-h-12 place-items-center text-xs font-bold"><Icon name="menu"/>بیشتر</button></nav>
    </div>
    </>}
    {page==='dashboard'&&!inEnterprise&&<button type="button" aria-label="ثبت سریع خرید با صدا" title="ثبت سریع خرید با صدا" onClick={openVoicePurchase} className="m4-quick-mic fixed left-4 bottom-[calc(82px+env(safe-area-inset-bottom))] z-40 flex min-h-14 items-center gap-2 rounded-full border border-[#d6b77d] bg-gold px-4 font-extrabold text-[#101c2c] shadow-xl hover:bg-[#d6b77d] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold lg:bottom-6 lg:left-7"><VoiceIcon size={23}/><span className="text-sm">ثبت خرید با صدا</span></button>}
    {onboarding&&account&&<Modal title={setupStep===0?"هدف مالی شما چیست؟":"فضای مالی شما آماده است"} close={()=>setOnboarding(false)}><p className="text-sm text-muted">مرحله {f(setupStep+1)} از ۲ · اختیاری</p>{setupStep===0?<div className="mt-4 grid gap-2">{([['budget','مدیریت هزینه‌ها'],['goals','رسیدن به اهداف مالی'],['reports','شناخت وضعیت مالی'],['assets','مدیریت دارایی']] as const).map(([id,label])=><Button key={id} kind="light" onClick={()=>{setFocus(id);setSetupStep(1)}}>{label}</Button>)}</div>:<div className="mt-4 grid gap-3"><p>برای شروع، اولین تراکنش خود را ثبت کنید یا یک هدف مالی بسازید.</p><Button onClick={()=>{setOnboarding(false);navigate('dashboard');show({kind:'tx'})}}>ثبت اولین تراکنش</Button><Button kind="light" onClick={()=>{setOnboarding(false);navigate('goals')}}>مشاهده اهداف</Button></div>}<button className={subtle} onClick={()=>setOnboarding(false)}>فعلاً رد شود</button></Modal>}
    {toast&&<div role="status" className={"fixed left-4 z-50 flex max-w-[calc(100%-32px)] items-center gap-2 rounded-xl bg-navy px-4 py-3 text-sm text-white shadow-lg "+(page==='dashboard'?'bottom-40 lg:bottom-24':'bottom-24 lg:bottom-4')}><Icon name="bell" size={17}/>{toast}</div>}
    {purchaseVoice&&account&&!inEnterprise&&<VoiceDictation initialText={purchaseDraft} close={()=>{setPurchaseVoice(false);setPurchaseDraft('')}} purchase={(title,amount,category)=>{addTx(title,category,amount,'out');setToast('خرید با موفقیت در تراکنش‌ها ثبت شد.')}}/>}
    {!inEnterprise&&overlay&&<Modal title={overlayTitle} close={dismiss} key={overlay.kind}>
      {overlay.kind==='search'&&<div className="grid gap-2"><input autoFocus className={input} placeholder="جستجوی امکانات" value={globalQuery} onChange={e=>setGlobalQuery(e.target.value)}/>{nav.filter(n=>n[0]!=='account'&&n[1].includes(globalQuery.trim())).map(([id,label,icon])=><button key={id} className={subtle+' justify-start'} onClick={()=>{close();go(id)}}><Icon name={icon}/>{label}</button>)}</div>}
      {overlay.kind==='customize'&&<div className="grid gap-4"><label className="flex gap-2"><input type="checkbox" checked={widgets.goals} onChange={e=>setWidgets(w=>({...w,goals:e.target.checked}))}/>نمایش پیشرفت هدف</label><label className="flex gap-2"><input type="checkbox" checked={widgets.insight} onChange={e=>setWidgets(w=>({...w,insight:e.target.checked}))}/>بینش مالی ماه</label><Button onClick={close}>تمام</Button></div>}
      {overlay.kind==='deleteTx'&&<div className="grid gap-3"><p>آیا تراکنش «{tx.find(t=>t.id===overlay.id)?.title}» حذف شود؟</p><Button onClick={()=>{setTx(v=>v.filter(t=>t.id!==overlay.id));success('تراکنش حذف شد.')}}>حذف تراکنش</Button><Button kind="light" onClick={close}>انصراف</Button></div>}
      {overlay.kind==='gate'&&<div className="grid gap-4"><span className="grid size-12 place-items-center rounded-xl bg-[#f4ead5] text-navy"><Icon name="lock"/></span><p className="text-sm leading-7">برای استفاده از این قابلیت، ابتدا وارد حساب کاربری خود شوید یا ثبت‌نام کنید.</p><div className="flex gap-2"><Button onClick={()=>show({kind:'auth',mode:'login'})}>ورود</Button><Button kind="light" onClick={()=>show({kind:'auth',mode:'signup'})}>ثبت‌نام</Button></div></div>}
      {overlay.kind==='auth'&&<AuthForm initial={overlay.mode} accounts={accounts} finish={finishAuth} save={saveAccount}/>}
      {['tx','editTx','goal','editGoal','asset','editAsset','debt','limit','contribute','pay','wallet','reminder'].includes(overlay.kind)&&<form noValidate onSubmit={submit} className="grid gap-4">
        {(overlay.kind==='tx'||overlay.kind==='editTx')&&(()=>{const t=overlay.kind==='editTx'?tx.find(x=>x.id===overlay.id):undefined;return <><div className="grid grid-cols-2 gap-2" role="group" aria-label="نوع تراکنش">{(['out','in'] as const).map(t=><button type="button" key={t} aria-pressed={txType===t} onClick={()=>setTxType(t)} className={`min-h-11 rounded-xl border px-2 text-sm font-bold ${txType===t?'border-navy bg-navy text-white':'border-line text-muted'}`}>{t==='in'?'درآمد':'هزینه'}</button>)}</div><Field label='عنوان تراکنش'><input name='title' className={input} key={voiceText} defaultValue={voiceText||t?.title} maxLength={65}/></Field>{overlay.kind==='tx'&&<details className="rounded-xl border border-line p-3 text-sm"><summary className="cursor-pointer">ثبت عنوان با صدا (اختیاری)</summary><p className="mt-2 text-muted">فقط نمونه آزمایشی بگویید. پردازش صدا ممکن است توسط سرویس مرورگر انجام شود.</p><button type="button" className={subtle} onClick={()=>{const w=window as unknown as {SpeechRecognition?:new()=>any;webkitSpeechRecognition?:new()=>any};const R=w.SpeechRecognition??w.webkitSpeechRecognition;if(!R){setVoiceIssue('مرورگر از تشخیص صدا پشتیبانی نمی‌کند.');return}try{const r=new R();r.lang='fa-IR';r.interimResults=false;r.onresult=(e:any)=>{setVoiceText(String(e.results[0][0].transcript).slice(0,65));setVoiceIssue('عنوان را بازبینی کنید.');};r.onerror=()=>setVoiceIssue('دسترسی به صدا ممکن نشد.');r.start();setVoiceIssue('در حال شنیدن…')}catch{setVoiceIssue('شروع تشخیص صدا ممکن نشد.')}}}>شروع گفتن عنوان</button>{voiceIssue&&<p role="status">{voiceIssue}</p>}</details>}{amountField('مبلغ به تومان',t?.amount)}<Field label="دسته‌بندی"><select key={txType} className={input} name="category" defaultValue={t?.type===txType?t?.cat:undefined}>{(txType==='in'?['حقوق','درآمد جانبی']:cats).map(c=><option key={c}>{c}</option>)}</select></Field><Field label="تاریخ"><input className={input} type="date" name="date" defaultValue={[ (t?.date??new Date()).getFullYear(), String((t?.date??new Date()).getMonth()+1).padStart(2,'0'), String((t?.date??new Date()).getDate()).padStart(2,'0') ].join('-')} /></Field><Field label="حساب / کیف پول"><select className={input} name="wallet" defaultValue={t?.wallet}>{wallets.map(w=><option key={w}>{w}</option>)}</select></Field><label className="flex gap-2 text-sm"><input type="checkbox" name="recurring" defaultChecked={t?.recurring}/>تراکنش تکرارشونده ماهانه</label></>})()}
        {overlay.kind==='wallet'&&titleField('نام حساب یا کیف پول')}
        {overlay.kind==='reminder'&&<>{titleField('عنوان یادآوری')}<Field label="سررسید"><input type="date" name="date" className={input}/></Field></>}
        {(overlay.kind==='goal'||overlay.kind==='editGoal')&&<><Field label="عنوان هدف"><input className={input} name="title" defaultValue={overlay.kind==='editGoal'?goals[overlay.index].title:''}/></Field>{amountField('مبلغ هدف به تومان',overlay.kind==='editGoal'?goals[overlay.index].target:undefined)}<Field label="سررسید اختیاری"><input name="due" type="date" className={input} defaultValue={overlay.kind==='editGoal'?goals[overlay.index].due:undefined}/></Field></>}
        {overlay.kind==='debt'&&<>{titleField('عنوان بدهی')}{amountField('مانده بدهی به تومان')}</>}
        {(overlay.kind==='asset'||overlay.kind==='editAsset')&&<><Field label="نام دارایی"><input name="title" className={input} defaultValue={overlay.kind==='editAsset'?assets[overlay.index].title:''}/></Field>{amountField('ارزش فعلی به تومان',overlay.kind==='editAsset'?assets[overlay.index].value:undefined)}<Field label="بهای خرید (اختیاری، تومان)"><input name="cost" className={input} inputMode="numeric" defaultValue={overlay.kind==='editAsset'?assets[overlay.index].cost:undefined}/></Field></>}
        {overlay.kind==='limit'&&<><p className="text-sm text-muted">بودجه ماهانه «{cats[overlay.index]}»</p>{amountField('سقف بودجه به تومان',limits[overlay.index])}</>}
        {overlay.kind==='pay'&&<><p className="text-sm text-muted">{debts[overlay.index].title} · مانده: {money(debts[overlay.index].value)}</p>{amountField('مبلغ بازپرداخت به تومان')}</>}
        {overlay.kind==='contribute'&&<><p className="text-sm text-muted">{goals[overlay.index].title} · مانده: {money(goals[overlay.index].target-goals[overlay.index].saved)}</p>{goals[overlay.index].target>goals[overlay.index].saved&&amountField('مبلغ پس‌انداز جدید به تومان')}</>}
        {error&&<p role="alert" className="rounded-lg bg-[#fff0eb] p-3 text-sm text-[#993a2c]">{error}</p>}
        {overlay.kind==='contribute'&&goals[overlay.index].saved>=goals[overlay.index].target?<p className="text-sm font-bold text-[#16695b]">این هدف تکمیل شده است.</p>:<Button type="submit">ثبت اطلاعات</Button>}
      </form>}
      {overlay.kind==='notice'&&<div className="grid gap-3">{smartAlerts.map((alert,i)=><button key={i} className="rounded-xl border border-line p-3 text-start" onClick={()=>{close();go(alert.page)}}><span className="block text-xs text-emerald">هشدار مالی شخصی</span><b>{alert.title}</b><p className="text-xs text-muted">{alert.detail}</p></button>)}{cheapestAlert&&<button className="rounded-xl border border-line p-3 text-start" onClick={()=>{close();go('shopping')}}><span className="text-xs text-emerald">هشدار خرید هوشمند</span><p className="font-bold">قیمت پایین‌تر ثبت‌شده برای {cheapestAlert.product}</p><p className="text-xs text-muted">قیمت و تاریخ ثبت را مقایسه کنید.</p></button>}{reminders.filter(r=>!r.done).map((r,i)=><button key={i} className="rounded-xl border border-line p-3 text-start" onClick={()=>{close();go('budget')}}>{r.title} · {new Date(r.date+'T12:00:00').toLocaleDateString('fa-IR')}</button>)}{marketNotices.map(story=><button key={story.id} onClick={()=>open({kind:'article',id:story.id})} className="min-h-11 rounded-xl border border-line p-3 text-start hover:bg-ivory"><span className="block text-sm text-[#16695b]">هشدار بازار · نمونه</span><b className="text-sm">{story.title}</b></button>)}<div className="rounded-xl bg-ivory p-4"><h3 className="text-sm font-bold">به MIND4MONEY خوش آمدید.</h3><p className="mt-2 text-sm text-muted">برای شروع، اولین تراکنش خود را ثبت کنید.</p><button className={`${subtle} mt-2`} onClick={()=>open({kind:'tx'})}>ثبت تراکنش</button></div></div>}
      {overlay.kind==='plan'&&<div className="grid gap-4"><p className="text-sm leading-7">پلن «{plans[overlay.index].name}» با قیمت ماهانه {money(plans[overlay.index].price)} انتخاب شده است. این تغییر آزمایشی است و پرداختی انجام نمی‌شود.</p><p className="rounded-xl bg-ivory p-3 text-sm leading-7">ظرفیت دستیار در پلن جدید {f(Math.round(quotas[overlay.index]/quotas[0]*10)/10)} برابر ظرفیت پایه است. مصرف این ماه در پلن جدید نیز لحاظ می‌شود.</p><Button onClick={()=>{setPlan(overlay.index);success(`پلن ${plans[overlay.index].name} در نمونه فعال شد.`)}}>فعال‌سازی آزمایشی</Button></div>}
      {overlay.kind==='history'&&<div className="grid gap-4"><ChatHistory {...history}/><p className="text-sm text-muted">گفت‌وگوها فقط در همین نشست نگهداری می‌شوند.</p></div>}
      {overlay.kind==='rename'&&<form className="grid gap-3" noValidate onSubmit={e=>{
        e.preventDefault()
        const title=String(new FormData(e.currentTarget).get('title')??'').trim()
        if(!title){setError('یک نام برای گفت‌وگو وارد کنید.');return}
        setConversations(list=>list.map(c=>c.id===overlay.id?{...c,title}:c))
        success('نام گفت‌وگو تغییر کرد.')
      }}><Field label="نام گفت‌وگو"><input name="title" className={input} defaultValue={conversations.find(c=>c.id===overlay.id)?.title} maxLength={65} autoFocus/></Field>{error&&<p role="alert" className="text-sm text-[#993a2c]">{error}</p>}<Button type="submit">ذخیره نام</Button></form>}
      {overlay.kind==='deleteChat'&&<div className="grid gap-3"><p className="break-words text-sm leading-7">گفت‌وگوی «{conversations.find(c=>c.id===overlay.id)?.title}» با همه پیام‌ها و پیوست‌هایش از این نشست حذف شود؟ این کار قابل بازگشت نیست و سهمیه مصرف‌شده را برنمی‌گرداند.</p><div className="flex flex-wrap gap-2"><button className="min-h-11 rounded-xl bg-[#8b3025] px-4 text-sm font-bold text-white hover:bg-[#73281f]" onClick={()=>{
        conversations.find(c=>c.id===overlay.id)?.turns.forEach(t=>t.files.forEach(file=>URL.revokeObjectURL(file.url)))
        setConversations(list=>list.filter(c=>c.id!==overlay.id))
        if(pending?.chat===overlay.id)setPending(null)
        if(activeChat===overlay.id)chooseChat(null)
        success('گفت‌وگو حذف شد.')
      }}>حذف گفت‌وگو</button><Button kind="light" onClick={close}>انصراف</Button></div></div>}
      {overlay.kind==='assistantSettings'&&<div className="grid gap-4 text-sm">
        <Field label="نقش دستیار"><select className={input} value={preferences.role} onChange={e=>setPreferences(p=>({...p,role:e.target.value as Role}))}>{roles.map(r=><option key={r.id} value={r.id}>{r.label}</option>)}</select></Field>
        <Field label="سبک پاسخ"><select className={input} value={preferences.tone} onChange={e=>setPreferences(p=>({...p,tone:e.target.value as Preferences['tone']}))}><option value="brief">خلاصه</option><option value="standard">استاندارد</option><option value="detailed">با جزئیات</option></select></Field>
        <label className="flex items-start gap-2"><input type="checkbox" checked={preferences.remember} onChange={e=>setPreferences(p=>({...p,remember:e.target.checked}))}/>استفاده از موضوع گفت‌وگوی قبلی و اولویت شخصی در پاسخ‌ها</label>
        <Field label="اولویت مالی شخصی (اختیاری)"><input className={input} maxLength={100} value={preferences.focus} onChange={e=>setPreferences(p=>({...p,focus:e.target.value}))} disabled={!preferences.remember} placeholder="مثلاً کنترل مخارج روزانه"/></Field>
        <label className="flex items-start gap-2"><input type="checkbox" checked={preferences.alerts} onChange={e=>setPreferences(p=>({...p,alerts:e.target.checked}))}/>هشدارهای بودجه، سررسید، اهداف و صرفه‌جویی در سایت</label>
        <p className="rounded-xl bg-ivory p-3 text-xs leading-6 text-muted">تنظیمات و حافظه در همین نشست آزمایشی‌اند. خاموش کردن حافظه، تاریخچه را حذف نمی‌کند؛ می‌توانید گفت‌وگوها را از تاریخچه حذف کنید. برای استفاده از داده‌های مالی، اجازه جداگانه لازم است.</p>
        <div className="flex flex-wrap gap-2"><Button onClick={()=>success('تنظیمات دستیار به‌روزرسانی شد.')}>تمام</Button><Button kind="light" onClick={()=>setPreferences(defaultPreferences())}>بازنشانی تنظیمات و حافظه</Button><Button kind="light" onClick={()=>show({kind:'consent'})}>مدیریت دسترسی مالی</Button></div>
      </div>}
      {overlay.kind==='consent'&&<div className="grid gap-3 text-sm leading-7"><p>با اجازه شما، دستیار می‌تواند برای پاسخ‌های بعدی مجموع درآمد و هزینه، دسته‌های مخارج، مانده بدهی، اهداف و ترکیب سبد همین پیش‌نمایش را بخواند.</p><p className="rounded-xl bg-[#eff5f1] p-3 text-[#184d43]">اتصال فقط محلی است؛ داده‌ای به بانک، سرویس هوش مصنوعی یا سرور ارسال نمی‌شود. لغو اجازه، پاسخ‌های قبلی را پاک نمی‌کند.</p><div className="flex flex-wrap gap-2"><Button onClick={()=>{setConsent(!consent);success(consent?'دسترسی برای پاسخ‌های بعدی قطع شد.':'استفاده محلی از داده‌های مالی مجاز شد.')}}>{consent?'قطع اتصال داده‌ها':'اجازه و اتصال محلی'}</Button><Button kind="light" onClick={close}>بستن</Button></div></div>}
      {overlay.kind==='copyReply'&&<div className="grid gap-2"><p className="text-sm text-muted">مرورگر اجازه کپی خودکار نداد. متن زیر را انتخاب و کپی کنید.</p><textarea aria-label="متن پاسخ" className={`${input} min-h-48 py-3`} value={overlay.text} readOnly onFocus={e=>e.currentTarget.select()} autoFocus/></div>}
      {overlay.kind==='quotaInfo'&&<div className="grid gap-4"><div className="rounded-xl border border-line p-4"><p className="text-sm text-muted">پلن {plans[plan].name} · سهمیه ماهانه</p><p className="mt-2 text-2xl font-extrabold">{f(availablePercent(usage))}٪ باقی‌مانده</p><p className="mt-2 mb-2 text-sm text-muted">{f(usedPercent(usage))}٪ استفاده شده</p><Progress percent={usedPercent(usage)} label="درصد مصرف سهمیه"/><p className="mt-3 text-sm">بازنشانی: {usage.reset}، ساعت ۰۰:۰۰ به وقت دستگاه</p></div><p className="text-sm leading-7 text-muted">سهمیه بر اساس حجم درخواست، پیوست‌ها، سطح دستیار و استفاده صوتی مصرف می‌شود و برای همه گفتگوها مشترک است. تغییر گفتگو یا حذف پیام آن را بازنمی‌گرداند. سهمیه و پاسخ‌ها در این پیش‌نمایش فقط در نشست آزمایشی محاسبه می‌شوند.</p>{plan<3&&<Button kind="gold" onClick={()=>{close();go('plans')}}>ارتقای اشتراک</Button>}<Button kind="light" onClick={close}>بستن</Button></div>}
      {overlay.kind==='quota'&&<form className="grid gap-3" noValidate onSubmit={e=>{
        e.preventDefault()
        const fd=new FormData(e.currentTarget)
        const next=plans.map((_,i)=>parseAmount(String(fd.get(`limit-${i}`)??'')))
        if(next.some((v,i)=>!Number.isInteger(v)||v<1||v>10000||(i>0&&v<=next[i-1]))){setError('سقف‌ها را به صورت عدد صحیح بین ۱ تا ۱۰٬۰۰۰ و به ترتیب صعودی وارد کنید.');return}
        setQuotas(next);success('ظرفیت پلن‌ها در این نشست به‌روزرسانی شد.')
      }}><div className="grid gap-2 rounded-xl bg-[#faf7ee] p-3 text-sm"><strong>پلن {plans[plan].name} · {f(availablePercent(usage))}٪ باقی‌مانده</strong><p className="text-muted">{f(usedPercent(usage))}٪ استفاده شده · بازنشانی {usage.reset}، ساعت ۰۰:۰۰ به وقت دستگاه</p><Progress percent={usedPercent(usage)} label="درصد مصرف سهمیه"/></div><p className="text-sm leading-6 text-muted">ظرفیت نسبی هر پلن را برای آزمایش تغییر دهید. اعداد داخلی، تعداد پیام محسوب نمی‌شوند. مصرف ماه با تغییر پلن، حذف گفتگو یا تغییر سقف صفر نمی‌شود.</p><div className="grid grid-cols-2 gap-3">{plans.map((p,i)=><Field key={p.name} label={`ظرفیت ${p.name}`}><input name={`limit-${i}`} inputMode="numeric" className={input} defaultValue={f(quotas[i])}/></Field>)}</div>{error&&<p role="alert" className="text-sm text-[#993a2c]">{error}</p>}<div className="flex flex-wrap gap-2"><Button type="submit">ذخیره سهمیه‌ها</Button>{plan<3&&<Button kind="light" onClick={()=>{close();go('plans')}}>ارتقای اشتراک</Button>}</div></form>}
      {overlay.kind==='phone'&&<div className="grid gap-3"><p className="text-sm leading-7 text-muted">این پیش‌نمایش یک دستگاه فرضی را نشان می‌دهد؛ اپ مستقل یا همگام‌سازی واقعی در کار نیست.</p><div className="mx-auto w-full max-w-[270px] rounded-[28px] border-[5px] border-navy bg-ivory p-3"><div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-navy"/><div className="rounded-xl bg-navy p-3 text-white"><p className="text-sm">MIND4MONEY · موبایل</p><strong className="text-lg">{name||'مهمان'}، خوش اومدی!</strong></div><div className="mt-2 rounded-xl bg-white p-3 text-sm"><b>درآمد این ماه</b><p className="mt-1 text-muted">{money(income)}</p></div><button className={`${subtle} mt-1`} onClick={()=>{close();go('assistant')}}>باز کردن دستیار <Icon name="arrow" size={16}/></button></div>
        {plan===0?<div className="grid gap-2 rounded-xl bg-ivory p-3 text-sm"><p>پلن رایگان تجربه موبایلی پایه دارد. نمایش همگام‌سازی بین دستگاه‌ها از پلن برنز در دسترس است.</p><Button kind="light" onClick={()=>{close();go('plans')}}>مقایسه پلن‌ها</Button></div>:<div className="grid gap-2 rounded-xl bg-[#eff5f1] p-3 text-sm"><p>{phoneConnected?`دستگاه نمونه متصل است.${lastSync?' آخرین همگام‌سازی نمایشی: '+lastSync.toLocaleTimeString('fa-IR',{hour:'2-digit',minute:'2-digit'}):''}`:'هنوز دستگاه نمونه متصل نشده است.'}</p><div className="flex flex-wrap gap-2">{!phoneConnected?<Button onClick={()=>{setPhoneConnected(true);setLastSync(new Date())}}>اتصال دستگاه آزمایشی</Button>:<><Button onClick={()=>{setLastSync(new Date());setToast('همگام‌سازی نمایشی انجام شد.')}}>همگام‌سازی آزمایشی</Button><Button kind="light" onClick={()=>{setPhoneConnected(false);setLastSync(null)}}>قطع اتصال</Button></>}</div></div>}
      </div>}
      {overlay.kind==='alerts'&&<div className="grid gap-3 text-sm leading-7">
        <p className="text-muted">هشدارها از رویدادهای نمونه ساخته می‌شوند و اعلان بیرون از این صفحه ارسال نمی‌شود.</p>
        {plan<2?<><p className="rounded-xl bg-ivory p-3">هشدارهای هوشمند در پلن نقره‌ای و بالاتر قابل‌آزمایش‌اند.</p><Button onClick={()=>{close();go('plans')}}>مقایسه دسترسی پلن‌ها</Button></>:<>
          <button role="switch" aria-checked={alertsEnabled} onClick={()=>{setAlertsEnabled(!alertsEnabled);if(!alertsEnabled)setUnread(true)}} className="flex min-h-11 items-center justify-between gap-2 rounded-xl border border-line bg-[#f8f8f3] px-3 font-bold"><span>{plan===3?'هشدارهای اختصاصی':'هشدارهای هوشمند'} · {alertsEnabled?'فعال':'خاموش'}</span><span aria-hidden="true" className={`flex w-10 items-center rounded-full p-1 ${alertsEnabled?'justify-end bg-emerald':'justify-start bg-[#677587]'}`}><span className="size-4 rounded-full bg-white"/></span></button>
          {plan===3&&<><div><h3 className="font-bold">بازارهای مورد علاقه</h3><p className="text-muted">بدون انتخاب، نمونه هشدار از همه بازارها نشان داده می‌شود.</p></div><div className="flex flex-wrap gap-2">{topics.map(t=><button key={t.id} aria-pressed={interests.includes(t.id)} className={`min-h-11 rounded-xl border px-3 font-semibold ${interests.includes(t.id)?'border-emerald bg-[#e7f3ed] text-[#16695b]':'border-line'}`} onClick={()=>{setInterests(list=>list.includes(t.id)?list.filter(id=>id!==t.id):[...list,t.id]);if(alertsEnabled)setUnread(true)}}>{t.short}</button>)}</div></>}
          {alertsEnabled&&<div className="grid gap-2"><h3 className="font-bold">نمونه هشدارهای این نشست</h3>{marketNotices.map(s=><button key={s.id} onClick={()=>open({kind:'article',id:s.id})} className="min-h-11 rounded-xl border border-line px-3 py-1 text-start hover:bg-ivory">{s.title}<span className="block text-[#16695b]">مشاهده تحلیل نمونه</span></button>)}</div>}
        </>}
      </div>}
      {selectedStory&&<article className="grid gap-3 text-sm leading-7">
        <p className="text-sm font-bold text-[#16695b]">{topics.find(t=>t.id===selectedStory.topic)?.name} · خبر شبیه‌سازی‌شده</p><h3 className="text-xl font-extrabold">{selectedStory.title}</h3><p className="text-muted">{selectedStory.summary}</p>
        {plan>=2?<div className="grid gap-2 rounded-xl bg-[#eff5f1] p-3 text-[#184d43]"><h4 className="font-bold">اثر احتمالی بر بازار</h4><p>{selectedStory.impact}</p><h4 className="font-bold">چه چیزی را دنبال کنیم؟</h4><p>{selectedStory.watch}</p></div>:<div className="rounded-xl bg-ivory p-3"><p>تحلیل اثر خبر و شاخص‌های قابل پایش در پلن نقره‌ای و طلایی ارائه می‌شود.</p><button className={subtle} onClick={()=>{close();go('plans')}}>مقایسه پلن‌ها <Icon name="arrow" size={16}/></button></div>}
        {plan===3&&<div className="rounded-xl border border-[#e9e0cd] bg-[#faf7ee] p-3"><h4 className="font-bold">دید اختصاصی · نمونه</h4><p>{interests.includes(selectedStory.topic)?'این خبر با یکی از بازارهای مورد علاقه شما مرتبط است.':'برای نمایش خبرهای مرتبط، این بازار را در هشدارهای اختصاصی دنبال کنید.'}{consent&&selectedStory.topic==='gold'&&assets.some(a=>/طلا|سکه/.test(a.title))?' در نمونه سبد شما دارایی مرتبط با طلا ثبت شده است؛ ارتباط آن با شاخص‌های بالا را بررسی کنید.':consent&&selectedStory.topic==='stocks'&&assets.some(a=>/سهام/.test(a.title))?' در نمونه سبد شما سهام وجود دارد؛ اثر سناریوهای مختلف را برای همان بخش مرور کنید.':''}</p><button className={subtle} onClick={()=>open({kind:'alerts'})}>تنظیم بازارهای مورد علاقه</button></div>}
      </article>}
      {overlay.kind==='course'&&(()=>{const i=overlay.index,c=courses[i],n=completed[i];return <div className="grid gap-3"><h3 className="font-bold">{c.title}</h3>{n===c.lessons.length&&<p className="text-sm font-bold text-[#16695b]">دوره تکمیل شد؛ می‌توانید درس‌ها را مرور کنید.</p>}{c.lessons.slice(0,Math.min(n+1,c.lessons.length)).map((l,j)=><div key={l} className="rounded-xl bg-ivory p-3 text-sm leading-7"><b>درس {f(j+1)}{j<n?' · تکمیل شده':''}</b><p>{l}</p></div>)}{n===c.lessons.length&&<CourseQuiz index={i}/ >}{n<c.lessons.length&&<Button onClick={()=>{setCompleted(list=>list.map((x,j)=>i===j?x+1:x));if(n+1===c.lessons.length)success('دوره با موفقیت تکمیل شد.')}}>تکمیل این درس</Button>}</div>})()}
      {overlay.kind==='system'&&<div className="grid gap-4"><p className="text-sm text-muted">توکن‌های رنگ، تایپوگرافی و نمونه‌های کنترل به‌کاررفته در این پروتوتایپ.</p><div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{['#101C2C','#C6A15B','#1D8A78','#F4F2ED','#64748B',...plans.map(p=>p.color)].map((c,i)=><div key={i} className="rounded-xl border border-line p-2 text-center text-sm" dir="ltr"><div className="mb-1 h-8 rounded-md" style={{background:c}}/>{c}</div>)}</div><div><h3 className="text-xl font-extrabold">وزیرمتن · عنوان</h3><p className="text-sm text-muted">وزیرمتن · متن و کنترل‌ها</p></div><div className="flex flex-wrap gap-2"><Button onClick={()=>open({kind:'tx'})}>دکمه اصلی</Button><Button kind="gold" onClick={()=>{close();go('plans')}}>دکمه طلایی</Button><Button kind="light" onClick={close}>دکمه ثانویه</Button></div></div>}
    </Modal>}
    </div>
  </div>
}
