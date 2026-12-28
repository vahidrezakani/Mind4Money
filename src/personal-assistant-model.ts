import {makeReply} from './financial-insights.ts'
import type {Reply,Snapshot} from './financial-insights.ts'
import {parsePurchaseText,parseVoicePurchase,numeric,amountOK} from './wealth-model.ts'

export const roles=[
 {id:'general',label:'دستیار عمومی',prompt:'تحلیل وضعیت مالی من'},
 {id:'finance',label:'مدیر مالی شخصی',prompt:'گزارش ماهانه و عادت‌های هزینه'},
 {id:'investment',label:'تحلیلگر سرمایه‌گذاری',prompt:'تحلیل سبد سرمایه‌گذاری'},
 {id:'shopping',label:'دستیار خرید',prompt:'گزارش خرید هوشمند و صرفه‌جویی'},
 {id:'planning',label:'برنامه‌ریز مالی',prompt:'برنامه اهداف و اقساط'},
 {id:'market',label:'تحلیلگر بازار',prompt:'مرور آموزشی اخبار بازار'},
 {id:'coach',label:'مربی مالی',prompt:'آموزش مفاهیم سرمایه‌گذاری'},
] as const
export type Role=typeof roles[number]['id']
export type Preferences={role:Role;tone:'brief'|'standard'|'detailed';remember:boolean;focus:string;alerts:boolean}
export const defaultPreferences=():Preferences=>({role:'general',tone:'standard',remember:true,focus:'',alerts:true})
type Row={title:string;cat:string;amount:number;type:'in'|'out';date:Date;recurring?:boolean}
export type PersonalContext={tx:Row[];limits:{title:string;limit:number}[];goals:{title:string;target:number;saved:number;due?:string}[];debts:{title:string;value:number}[];assets:{title:string;value:number}[];reminders:{title:string;date:string;done:boolean}[];savings:number;cheaper?:string;now:Date}
export type Alert={title:string;detail:string;page:'budget'|'goals'|'shopping'}
export type TextAttachment={name:string;text?:string}
const num=(n:number)=>n.toLocaleString('fa-IR')
const cash=(n:number)=>num(n)+' تومان'
const norm=(s:string)=>s.replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/\u200c/g,' ')
const month=(d:Date)=>new Intl.DateTimeFormat('fa-IR',{year:'numeric',month:'numeric'}).format(d)
const sum=(rows:Row[],type:Row['type'])=>rows.filter(r=>r.type===type).reduce((a,r)=>a+r.amount,0)
const localDay=(d:Date)=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
export function periodRows(ctx:PersonalContext,weekly=false){
 const end=new Date(ctx.now);end.setHours(23,59,59,999)
 const start=new Date(ctx.now);start.setDate(start.getDate()-6);start.setHours(0,0,0,0)
 return ctx.tx.filter(t=>t.date<=end&&(weekly?t.date>=start:month(t.date)===month(ctx.now)))
}
export function personalAlerts(ctx:PersonalContext):Alert[]{
 const rows=periodRows(ctx),result:Alert[]=[]
 for(const b of ctx.limits){const used=sum(rows.filter(r=>r.cat===b.title),'out');if(b.limit>0&&used>=b.limit*.8)result.push({title:(used>b.limit?'عبور از بودجه ':'نزدیک سقف بودجه ')+b.title,detail:cash(used)+' از '+cash(b.limit),page:'budget'})}
 const today=localDay(ctx.now),next=new Date(ctx.now);next.setDate(next.getDate()+7)
 for(const r of ctx.reminders.filter(r=>!r.done&&r.date<=localDay(next)))result.push({title:r.title,detail:r.date<today?'سررسید گذشته':'سررسید تا ۷ روز آینده',page:'budget'})
 for(const g of ctx.goals.filter(g=>g.saved<g.target&&g.due&&g.due<=localDay(next)))result.push({title:'هدف '+g.title,detail:cash(g.target-g.saved)+' مانده تا هدف؛ سررسید نزدیک یا گذشته',page:'goals'})
 if(ctx.cheaper)result.push({title:'قیمت کمتر ثبت‌شده',detail:ctx.cheaper+'؛ مقایسه فقط پس از تطبیق کالا و واحد',page:'shopping'})
 if(ctx.savings>0)result.push({title:'صرفه‌جویی تأییدشده ماه',detail:cash(ctx.savings)+' در ذخیره مجازی',page:'shopping'})
 return result
}
function report(ctx:PersonalContext,weekly:boolean):Reply{
 const rows=periodRows(ctx,weekly),income=sum(rows,'in'),expense=sum(rows,'out')
 const groups=[...new Set(rows.filter(r=>r.type==='out').map(r=>r.cat))].map(label=>({label,value:sum(rows.filter(r=>r.cat===label),'out')})).sort((a,b)=>b.value-a.value)
 const optional=groups.find(g=>g.label==='خرید و سبک زندگی')
 const frequent=new Map<string,{count:number;value:number}>()
 for(const r of rows.filter(r=>r.type==='out')){const k=r.title.trim();const a=frequent.get(k)??{count:0,value:0};frequent.set(k,{count:a.count+1,value:a.value+r.amount})}
 const repeat=[...frequent].filter(([,v])=>v.count>1).sort((a,b)=>b[1].value-a[1].value)[0]
 const steps=[groups[0]?'بزرگ‌ترین دسته: '+groups[0].label+'، '+cash(groups[0].value):'در این بازه هزینه‌ای ثبت نشده است.', optional?'مخارج خرید و سبک زندگی برای مرور اختیاری: '+cash(optional.value)+'؛ ضروری یا غیرضروری بودن را شما تعیین می‌کنید.':'مخارج اختیاری را براساس ضرورت خود بررسی کنید.',repeat?'هزینه تکراری: '+repeat[0]+' ('+num(repeat[1].count)+' بار؛ '+cash(repeat[1].value)+')':'هزینه تکراری هم‌نام در این بازه شناسایی نشد.']
 if(!weekly){const d=new Date(ctx.now);while(month(d)===month(ctx.now))d.setDate(d.getDate()-1);const prev=ctx.tx.filter(r=>month(r.date)===month(d));if(prev.length)steps.push('هزینه کل ماه قبل (کامل): '+cash(sum(prev,'out'))+'؛ ماه جاری ممکن است هنوز کامل نشده باشد.')}
 return {title:weekly?'گزارش ۷ روز اخیر':'گزارش ماه جاری',summary:'درآمد '+cash(income)+'، هزینه '+cash(expense)+'، خالص '+cash(income-expense)+' در '+num(rows.length)+' تراکنش.',steps,note:'منبع: تراکنش‌های ثبت‌شده در همین نشست؛ داده ناقص ممکن است نتیجه را تغییر دهد.',metrics:groups,actions:[{label:'گزارش‌های مالی',page:'reports'},{label:'بودجه و بدهی',page:'budget'}]}
}
export function summarizeCsv(data:string){
 const rows:string[][]=[];let row:string[]=[],field='',quoted=false
 const src=data.replace(/^\uFEFF/,'')
 for(let i=0;i<src.length;i++){const ch=src[i];if(ch==='"'){if(quoted&&src[i+1]==='"'){field+='"';i++}else quoted=!quoted}else if(!quoted&&ch===','){row.push(field);field=''}else if(!quoted&&(ch==='\n'||ch==='\r')){if(ch==='\r'&&src[i+1]==='\n')i++;row.push(field);if(row.some(Boolean))rows.push(row);row=[];field=''}else field+=ch}
 if(quoted)return null
 if(field||row.length){row.push(field);rows.push(row)}
 const header=rows.shift()
 if(!header||header.slice(0,5).join(',')!=='عنوان,دسته,مبلغ,نوع,تاریخ')return null
 let income=0,expense=0,valid=0,rejected=0
 const groups=new Map<string,number>()
 for(const [title,cat,amountText,type,date] of rows){const a=numeric(amountText??'');if(!title?.trim()||!cat?.trim()||!amountOK(a)||a<=0||!['in','out'].includes(type)||!Number.isFinite(new Date(date).getTime())){rejected++;continue}valid++;if(type==='in')income+=a;else{expense+=a;groups.set(cat,(groups.get(cat)??0)+a)}}
 return {income,expense,valid,rejected,groups:[...groups].map(([label,value])=>({label,value})).sort((a,b)=>b.value-a.value)}
}
function fileReply(files:TextAttachment[],message:string):Reply|undefined{
 const readable=files.filter(f=>f.text)
 const sms=/پیامک|رسید|برداشت/i.test(message)
 if(!files.length&&!sms)return
 if(!readable.length&&!sms)return
 const entries=readable.length?readable:[{name:'متن پیام',text:message}]
 const steps:string[]=[]
 for(const f of entries){const t=f.text??'',lines=t.split(/\r?\n/).filter(l=>l.trim())
  if(/\.csv$/i.test(f.name)){const csv=summarizeCsv(t);steps.push(csv?f.name+': '+num(csv.valid)+' ردیف معتبر، '+num(csv.rejected)+' ردیف نامعتبر؛ درآمد '+cash(csv.income)+'، هزینه '+cash(csv.expense)+'، خالص '+cash(csv.income-csv.expense)+(csv.groups[0]?'؛ بزرگ‌ترین دسته هزینه '+csv.groups[0].label+': '+cash(csv.groups[0].value):''):f.name+': قالب یا محتوای CSV نامعتبر است؛ از خروجی تراکنش‌ها استفاده کنید.');continue}
  // Explicit labeled debit only; never use SMS balance or infer an amount from arbitrary data.
  const parsed=parsePurchaseText(t)
  if(/برداشت|خرید|پرداخت|مبلغ/.test(t)&&parsed.amount&&lines.length<=12){steps.push(f.name+': مبلغ شناسایی‌شده '+cash(parsed.amount)+'؛ ثبت خودکار انجام نشد.');continue}
  steps.push(f.name+': '+num(lines.length)+' خط خوانده شد؛ مبلغ معتبر برچسب‌دار شناسایی نشد.')
 }
 if(files.length>readable.length)steps.push('پیوست‌های تصویری، PDF، صوتی و فایل‌های Office در این نسخه تحلیل نمی‌شوند.')
 return {title:'بررسی متن و فایل',summary:'فقط متن ساده، CSV و پیامکِ واردشده به‌صورت محلی بررسی می‌شوند؛ هیچ مبلغی بدون تأیید ثبت نمی‌شود.',steps,note:'منبع: متن پیوست (حداکثر ۶۴ کیلوبایت) یا پیام شما؛ OCR تصویر و اتصال به SMS بانکی فعال نیست.',actions:[{label:'ثبت یا بررسی خرید',page:'shopping'}]}
}
export function personalReply(message:string,ctx:PersonalContext|null,prefs:Preferences,tier:number,attachments:TextAttachment[],previous=''):Reply{
 const s=norm(message), explicit=/خریدم|خرید کردم|پرداخت کردم|ثبت (?:خرید|هزینه)/.test(s)
 let reply:Reply|undefined
 if(explicit&&!/چقدر|چگونه|چطور|آیا|[؟?]/.test(s)){const parsed=parseVoicePurchase(s.replace(/^ثبت (?:خرید|هزینه)\s*[:：]?\s*/,''));if(parsed.title&&parsed.amount)reply={title:'خرید آماده ثبت است',summary:parsed.title+'، '+cash(parsed.amount),steps:['مبلغ، عنوان و دسته‌بندی را در پیش‌نمایش بررسی و تأیید کنید.'],note:'منبع: متن پیام شما؛ هنوز هیچ تراکنشی ثبت نشده است.',purchaseText:s.replace(/^ثبت (?:خرید|هزینه)\s*[:：]?\s*/, '')}}
 if(!reply)reply=fileReply(attachments,s)
 if(!reply){const q=s.trim()||roles.find(r=>r.id===prefs.role)!.prompt
  const reportQuestion=/گزارش|هفتگی|ماهانه|عادت|غیرضروری|ریز هزینه|هزینه های تکراری/.test(q)&&!/خرید هوشمند|صرفه جویی|بازار|سبد|هدف|قسط|بدهی|هشدار/.test(q)
  if(ctx&&(reportQuestion||/هزینه|بودجه/.test(q)&&prefs.role==='finance'&&!/هشدار|اخطار/.test(q)))reply=report(ctx,/هفتگی|هفته|۷ روز|7 روز/.test(q))
  else if(/صرفه جویی|خرید هوشمند|مقایسه قیمت/.test(q))reply={title:'خرید هوشمند و صرفه‌جویی',summary:ctx?'ذخیره مجازی تأییدشده این ماه: '+cash(ctx.savings):'برای مشاهده صرفه‌جویی، اجازه استفاده محلی از داده‌ها را فعال کنید.',steps:[ctx?.cheaper?'قیمت پایین‌تر ثبت‌شده برای '+ctx.cheaper+' وجود دارد؛ واحد و تاریخ را مقایسه کنید.':'قیمت ارزان‌تر تأییدشده‌ای در داده‌های فعلی شناسایی نشده است.','فقط اختلاف قیمت خرید واقعی و مرجع همسان به ذخیره مجازی افزوده می‌شود.'],note:'منبع: قیمت‌ها و خریدهای ثبت‌شده؛ قیمت لحظه‌ای فروشگاه‌ها در دسترس نیست.',actions:[{label:'خرید هوشمند',page:'shopping'}]}
  else if(/قسط|اقساط|بدهی|سررسید|هدف/.test(q)&&ctx){reply={title:'اهداف، بدهی‌ها و سررسیدها',summary:'مانده بدهی '+cash(ctx.debts.reduce((a,d)=>a+d.value,0))+'؛ '+num(ctx.goals.filter(g=>g.saved<g.target).length)+' هدف تکمیل‌نشده.',steps:[...ctx.goals.slice(0,4).map(g=>g.title+': '+cash(Math.max(0,g.target-g.saved))+' باقی‌مانده'+(g.due?' · سررسید '+g.due:'')),...ctx.debts.slice(0,4).map(d=>d.title+': '+cash(d.value)),...ctx.reminders.filter(r=>!r.done).slice(0,3).map(r=>r.title+' · '+r.date)],note:'منبع: اهداف، مانده بدهی و یادآوری‌های ثبت‌شده؛ زمان‌بندی اقساط فقط از سررسیدهای واردشده خوانده می‌شود.',actions:[{label:'اهداف مالی',page:'goals'},{label:'بودجه و بدهی',page:'budget'}]}}
  else if(/هشدار|اخطار/.test(q)&&ctx){const alerts=personalAlerts(ctx);reply={title:'هشدارهای مالی',summary:num(alerts.length)+' مورد قابل بررسی.',steps:alerts.map(a=>a.title+': '+a.detail),note:'منبع: داده‌های ثبت‌شده در این نشست؛ اعلان خارج از سایت ارسال نمی‌شود.'}}
  else {const goal=ctx?.goals.find(g=>g.target>g.saved),rows=ctx?periodRows(ctx):[]
   const snapshot:Snapshot|null=ctx?{income:sum(rows,'in'),expense:sum(rows,'out'),debt:ctx.debts.reduce((a,x)=>a+x.value,0),assets:ctx.assets,goal:goal?{title:goal.title,remaining:goal.target-goal.saved}:undefined,largest:ctx.limits.map(b=>({title:b.title,value:sum(rows.filter(t=>t.cat===b.title),'out')})).sort((a,b)=>b.value-a.value)[0]}:null
   const generic=/^(سلام|شروع|کمک|راهنمایی|چه کار کنم|راهنما)$/.test(q)?roles.find(r=>r.id===prefs.role)!.prompt:q
   reply=makeReply(generic,snapshot,tier,attachments.length>0,prefs.remember?previous:'')
   if(ctx&&/سبد|دارایی|ریسک/.test(q))reply.metrics=ctx.assets.map(a=>({label:a.title,value:a.value}))
   if(!ctx&&reportQuestion)reply={title:'گزارش مالی شخصی',summary:'برای گزارش هفتگی یا ماهانه، ابتدا اتصال محلی اطلاعات مالی را فعال کنید.',steps:['در پایین گفتگو گزینه اتصال اطلاعات مالی را انتخاب کنید.'],note:'بدون اجازه، دستیار داده‌های شخصی را نمی‌خواند.'}
  }
 }
 if(!ctx&&/اهداف|بدهی|هشدار/.test(s)&&!reply.purchaseText)reply.note+=' داده‌های مالی متصل نیستند.'
 if(prefs.tone==='brief')reply.steps=reply.steps.slice(0,2)
 if(prefs.tone!=='brief'&&prefs.remember&&prefs.focus)reply.steps=[...reply.steps,'اولویت ثبت‌شده شما: '+prefs.focus+'؛ آن را هنگام مرور گزارش در نظر بگیرید.']
 if(!reply.note.includes('منبع'))reply.note+=' منبع: '+(ctx?'داده محلی مجاز و چارچوب‌های آموزشی نمونه.':'چارچوب آموزشی نمونه؛ بدون اتصال به داده زنده.')
 return reply
}
