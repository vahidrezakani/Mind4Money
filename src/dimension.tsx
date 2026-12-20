import { useId, useState } from 'react'

export const surface='m4-surface rounded-[21px] border border-[#e6e2d9] bg-white bg-linear-to-b from-white to-[#fcfbf8] shadow-raised'
export const fieldDepth='shadow-recessed focus:border-emerald'
export const goldMetal='m4-gold-button bg-gold bg-linear-to-br from-[#f6dfaa] via-gold to-[#bb9250] text-navy shadow-metal hover:from-[#fae9c4]'
export const navyMetal='m4-navy-button bg-navy bg-linear-to-b from-[#263c51] to-navy text-white shadow-[inset_0_1px_0_#ffffff32,0_4px_9px_#101c2c26] hover:from-[#31495f]'
export const lift='motion-safe:transition-[translate,box-shadow] motion-safe:duration-200 motion-safe:pointer-fine:hover:-translate-y-0.5'
const fmt=(n:number)=>n.toLocaleString('fa-IR')
const tone=['#1D8A78','#C6A15B','#101C2C','#64748B','#779d92','#a9854e']

export function WealthArt(){
  const g=useId()
  return <svg aria-hidden="true" viewBox="0 0 590 310" preserveAspectRatio="xMidYMid meet" className="pointer-events-none absolute inset-y-0 left-0 h-full w-[53%] max-sm:w-[72%] max-sm:opacity-40">
    <defs>
      <radialGradient id={`${g}glow`}><stop stopColor="#42ae90" stopOpacity=".33"/><stop offset="1" stopColor="#1D8A78" stopOpacity="0"/></radialGradient>
      <linearGradient id={`${g}gold`} x2=".87" y2=".95"><stop stopColor="#fff0be"/><stop offset=".27" stopColor="#e7c384"/><stop offset=".53" stopColor="#C6A15B"/><stop offset="1" stopColor="#745025"/></linearGradient>
      <linearGradient id={`${g}side`} x2="1" y2="1"><stop stopColor="#a7763a"/><stop offset=".46" stopColor="#563b20"/><stop offset="1" stopColor="#bd9150"/></linearGradient>
      <linearGradient id={`${g}glass`} x2=".95" y2="1"><stop stopColor="#99e9cf" stopOpacity=".75"/><stop offset=".53" stopColor="#1D8A78" stopOpacity=".8"/><stop offset="1" stopColor="#102e30"/></linearGradient>
      <linearGradient id={`${g}base`} x2="1" y2="1"><stop stopColor="#274958"/><stop offset="1" stopColor="#101C2C"/></linearGradient>
      <pattern id={`${g}dots`} width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#afcfc7" opacity=".23"/></pattern>
    </defs>
    <ellipse cx="276" cy="158" rx="268" ry="154" fill={`url(#${g}glow)`}/>
    <path d="M10 23H510V251H10z" fill={`url(#${g}dots)`} opacity=".57"/>
    <g fill="none" stroke="#C6A15B" opacity=".34"><ellipse cx="283" cy="190" rx="249" ry="77" transform="rotate(-15 283 190)"/><ellipse cx="283" cy="190" rx="224" ry="63" transform="rotate(-15 283 190)"/><path d="M80 237h403M112 258h321"/></g>
    <g className="motion-safe:sm:animate-orbit-float">
      <path d="m122 218 147-53 161 53v14l-149 54-159-55z" fill="#112335" stroke="#697766"/>
      <path d="m122 218 147-53 161 53-149 55z" fill={`url(#${g}base)`} stroke="#ac9160"/>
      <path d="m148 217 121-42 135 44-124 44z" fill="none" stroke="#7ba79b" opacity=".38"/>
      {[{x:165,y:223,h:59,glass:true},{x:218,y:227,h:101,glass:false},{x:272,y:230,h:139,glass:true},{x:329,y:230,h:183,glass:false}].map(({x,y,h,glass})=><g key={x} strokeLinejoin="round" stroke={glass?'#84c7b3':'#edcf93'} strokeWidth="1">
        <path d={`M${x} ${y-h}l39 12v${h}l-39 -12z`} fill={`url(#${g}${glass?'glass':'gold'})`}/>
        <path d={`M${x+39} ${y-h+12}l24 -11v${h}l-24 11z`} fill={`url(#${g}${glass?'base':'side'})`}/>
        <path d={`M${x} ${y-h}l24 -11 39 12 -24 11z`} fill={glass?'#a2ddcd':'#f9dfaa'}/>
        <path d={`M${x+6} ${y-h+11}v${h-19}`} fill="none" stroke="#fff0c2" opacity=".4"/>
      </g>)}
      <path d="m103 147 52-21 49 5 54-43 46 4 81-65m-19 1 20-2-4 19" fill="none" stroke="#f1d399" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      {[ [103,147],[204,131],[304,92] ].map(([x,y])=><circle key={x} cx={x} cy={y} r="3" fill="#fae2a6"/>)}
    </g>
    <path d="M452 100v18m-9-9h18M102 61v12m-6-6h12M489 178v10m-5-5h10" fill="none" stroke="#e5bf7b" strokeLinecap="round"/>
  </svg>
}

export function Orb({small=false,busy=false}:{small?:boolean;busy?:boolean}){
  const id=useId()
  return <svg aria-hidden="true" viewBox="0 0 110 110" className={`shrink-0 ${small?'size-10':'mx-auto size-[88px] sm:size-[104px]'} ${busy?'motion-safe:animate-orb-busy':''}`}>
    <defs><radialGradient id={`${id}body`} cx=".34" cy=".25" r=".76"><stop stopColor="#d5f9ea"/><stop offset=".22" stopColor="#63bcaa"/><stop offset=".52" stopColor="#1D8A78"/><stop offset=".82" stopColor="#183c45"/><stop offset="1" stopColor="#101C2C"/></radialGradient><linearGradient id={`${id}ring`} x2="1" y2="1"><stop stopColor="#fbe5af"/><stop offset=".5" stopColor="#C6A15B"/><stop offset="1" stopColor="#805f32"/></linearGradient></defs>
    <circle cx="55" cy="55" r="51" fill="#dcebe5"/><ellipse cx="53" cy="55" rx="51" ry="20" transform="rotate(-30 55 55)" fill="none" stroke={`url(#${id}ring)`} strokeWidth="2"/>
    <circle cx="55" cy="55" r="37" fill={`url(#${id}body)`} stroke="#81b7a8"/>
    <path d="M29 49a28 28 0 0 1 22-20m22 48a28 28 0 0 0 8-13" fill="none" stroke="#dcfff2" strokeWidth="2.5" strokeLinecap="round" opacity=".55"/>
    <path d="M55 37c2 11 6 16 17 18-11 3-15 7-17 18-3-11-7-15-18-18 11-2 15-7 18-18Z" fill="#fff1c8"/>
    <path d="M99 34C114 64 20 100 9 80" fill="none" stroke={`url(#${id}ring)`} strokeWidth="2.8"/><circle cx="94" cy="31" r="3.5" fill="#C6A15B"/>
  </svg>
}

export function ServiceRelief({support=false}:{support?:boolean}){
  const id=useId()
  const shape=support?'M26 27q0-8 8-8h44q8 0 8 8v26q0 8-8 8H51L32 72l4-11h-2q-8 0-8-8Z':'M53 16 87 40 53 64 19 40Z'
  return <svg aria-hidden="true" viewBox="0 0 108 88" className="pointer-events-none size-full">
    <defs><linearGradient id={id} x2="1" y2="1"><stop stopColor="#fff0c4"/><stop offset=".45" stopColor="#C6A15B"/><stop offset="1" stopColor="#876334"/></linearGradient></defs>
    <ellipse cx="56" cy="69" rx="46" ry="13" fill="#101c2c" opacity=".28"/>
    <path d={shape} transform="translate(0 8)" fill="#705027" stroke="#e8c482"/>
    <path d={shape} fill={`url(#${id})`} stroke="#f3d49b"/>
    {support?<path d="M42 39h28m-28 9h19" stroke="#101c2c" strokeWidth="3" strokeLinecap="round"/>:<path d="m42 41 8 8 16-17" fill="none" stroke="#101c2c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>}
  </svg>
}

export function Allocation({assets}:{assets:{title:string;value:number}[]}){
  const [selected,setSelected]=useState<number|null>(null)
  const total=assets.reduce((sum,a)=>sum+a.value,0)
  if(!total)return <p className="rounded-xl bg-ivory p-4 text-sm text-muted">برای دیدن ترکیب سبد، یک دارایی اضافه کنید.</p>
  let offset=0
  const segments=assets.map((a,i)=>{const share=a.value/total*100, at=offset;offset+=share;return {...a,share,at,color:tone[i%tone.length]}})
  const active=selected===null?undefined:segments[selected]
  return <div className="grid items-center gap-4 sm:grid-cols-[minmax(0,1fr)_170px]">
    <div className="relative order-first mx-auto size-[164px] sm:order-last">
      <svg aria-hidden="true" viewBox="0 0 160 160" className="absolute inset-0 size-full">
        <circle cx="80" cy="84" r="61" fill="none" stroke="#d7d4c9" strokeWidth="17"/>
        {segments.map((s,i)=><g key={i} transform="rotate(-90 80 78)"><circle cx="80" cy="78" r="61" pathLength="100" fill="none" stroke={s.color} strokeWidth={i===selected?19:15} strokeDasharray={`${Math.max(0,s.share-.85)} ${100-Math.max(0,s.share-.85)}`} strokeDashoffset={-s.at}/><circle cx="80" cy="78" r="65" pathLength="100" fill="none" stroke="#fff" strokeOpacity=".32" strokeWidth="2" strokeDasharray={`${Math.max(0,s.share-.85)} ${100-Math.max(0,s.share-.85)}`} strokeDashoffset={-s.at}/></g>)}
      </svg>
      <div className="absolute inset-[26px] grid content-center text-center"><b className="text-xl tabular-nums">{active?`${fmt(+active.share.toFixed(1))}٪`:fmt(+(total/1e6).toFixed(2))}</b><span className="text-sm text-muted">{active?'سهم از سبد':'میلیون تومان'}</span></div>
    </div>
    <div className="grid min-w-0 gap-1">{segments.map((s,i)=><button key={i} aria-pressed={selected===i} onClick={()=>setSelected(selected===i?null:i)} className={`flex min-h-11 min-w-0 items-center gap-2 rounded-xl border px-2 text-start text-sm ${selected===i?'border-[#85b4a6] bg-[#e9f4ef]':'border-transparent hover:bg-ivory'}`}><i aria-hidden className="size-3 shrink-0 rounded-full shadow-metal" style={{backgroundColor:s.color}}/><span className="min-w-0 flex-1 break-words font-semibold">{s.title}</span><strong className="shrink-0 text-muted">{fmt(+s.share.toFixed(1))}٪</strong></button>)}
    {active&&<p role="status" className="px-2 text-sm font-bold">{active.title}: {fmt(active.value)} تومان</p>}</div>
  </div>
}

export function Trend({points,label}:{points:{label:string;value:number}[];label:string}){
  const [selected,setSelected]=useState<number|null>(null)
  const id=useId()
  const min=Math.min(...points.map(p=>p.value),0),max=Math.max(...points.map(p=>p.value),1)
  const coords=points.map((p,i)=>[16+i*328/Math.max(points.length-1,1),106-(p.value-min)/(max-min)*88])
  const line=coords.map(([x,y],i)=>`${i?'L':'M'}${x},${y}`).join(' ')
  const active=points[selected??points.length-1]
  return <div><svg aria-hidden="true" className="h-[116px] w-full" viewBox="0 0 360 116" preserveAspectRatio="none">
    <defs><linearGradient id={id} x2="0" y2="1"><stop stopColor="#1D8A78" stopOpacity=".27"/><stop offset="1" stopColor="#1D8A78" stopOpacity=".01"/></linearGradient></defs>
    {[18,40,62,84,106].map(y=><path key={y} d={`M16 ${y}H344`} stroke="#e6e2d9" strokeDasharray="3 4"/>)}
    <path d={`${line} L344 106H16Z`} fill={`url(#${id})`}/><path d={line} transform="translate(0 3)" stroke="#143838" strokeOpacity=".13" fill="none" strokeWidth="4"/><path d={line} stroke="#1D8A78" fill="none" strokeWidth="2.5" vectorEffect="non-scaling-stroke"/>
    {coords.map(([x,y],i)=><circle key={i} cx={x} cy={y} r={active===points[i]?5:3} fill={active===points[i]?'#C6A15B':'#fff'} stroke="#16695b" strokeWidth="1.6"/>)}
    </svg><div dir="ltr" className="grid grid-flow-col auto-cols-fr gap-0.5">{points.map((p,i)=><button key={i} type="button" aria-pressed={p===active} onClick={()=>setSelected(i)} className={`min-h-11 min-w-0 rounded-lg px-0 text-xs leading-tight ${p===active?'bg-[#e8f2ec] font-extrabold text-[#16695b]':'text-muted hover:bg-ivory'}`}>{p.label}</button>)}</div>
    <p className="mt-2 text-sm text-muted" aria-live="polite">{label} در {active.label}: <strong className="text-navy">{fmt(active.value)} تومان</strong></p></div>
}
