import {asDocs,balance,format as n,money as m,today} from './accounting-model.ts'
import type {AccountCode,Journal} from './accounting-model.ts'
import {metrics,previous,scoped,shift,expenseBreakdown,scenario} from './management-model.ts'
import type {ReportData} from './management-model.ts'
export const modes=[['cfo','مدیر مالی هوشمند'],['accountant','حسابدار هوشمند'],['auditor','حسابرس هوشمند'],['analyst','تحلیلگر مالی'],['tax','دستیار مالیاتی'],['market','تحلیلگر بازار']] as const
export type Mode=typeof modes[number][0]
export type Attachment={name:string;size:number;type:string;text?:string;note:string}
export type Proposal={title:string;branch:string;debit:string;credit:string;amount:number}
export type AssistantResult={title:string;summary:string;steps:string[];note:string;source?:string;table?:{heads:string[];rows:string[][]};bars?:{label:string;value:number}[];proposal?:Proposal}
export type Context={journal:Journal[];chart:AccountCode[];branch:string;branches:string[];role:string;data:ReportData;days:number;now?:string}
const clean=(s:string)=>s.replace(/[۰-۹]/g,c=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).replace(/[٠-٩]/g,c=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/\u200c/g,' ').trim()
const pct=(x:number)=>n(Math.round(x*10)/10)+'٪'
const disclaimer='تحلیل محلی بر اساس قواعد و داده‌های آزمایشی؛ نه حسابرسی رسمی، نه پیش‌بینی قطعی.'
const defaultResult=(title:string,summary:string,steps:string[]=[],extra:Partial<AssistantResult>={}):AssistantResult=>({title,summary,steps,note:disclaimer,...extra})
const num=(s:string)=>Number(clean(s).replace(/[٬,]/g,'').replace('٫','.'))
export function answerOrg(message:string,mode:Mode,c:Context,attachments:Attachment[]=[]):AssistantResult{
 const q=clean(message),now=c.now??today(),r={start:shift(now,1-c.days),end:now}
 if(c.role==='کارمند')return defaultResult('سطح دسترسی','در نقش کارمند، تحلیل داده‌های مالی، اسناد سازمانی و ایجاد پیش‌نویس در دسترس نیست.',['برای کار با گزارش‌های مالی، از مدیر سازمان درخواست دسترسی کنید.'])
 const js=scoped(c.journal,c.branch),k=metrics(js,c.chart,r),p=metrics(js,c.chart,previous(r)),rows=js.filter(j=>j.date>=r.start&&j.date<=r.end),src='دفتر اسناد ثبت‌شده · '+(c.branch==='all'?'همه شعب':c.branch)+' · '+r.start+' تا '+r.end+' · '+n(k.documents)+' سند'
 const result=(title:string,summary:string,steps:string[]=[],extra:Partial<AssistantResult>={})=>defaultResult(title,summary,steps,{source:src,...extra})
 if(attachments.length&&(/فایل|پیوست|سند|خلاصه|تحلیل|فاکتور/.test(q)||!q)){
  const read=attachments.filter(a=>a.text)
  return defaultResult('بررسی پیوست‌ها',read.length?n(read.length)+' فایل با محتوای متنی قابل خواندن است. نمونه استخراج‌شده در جدول آمده است؛ این خلاصه معنایی یا OCR نیست.':'محتوای قابل استخراج در این مرورگر در دسترس نیست؛ فایل به سرور ارسال نشده است.',['برای محاسبه مبلغ یا تحلیل دقیق، داده‌های عددی ساختاریافته یا متن صورت‌حساب را وارد کنید.'],{source:'پیوست‌های همین پیام · بدون ارسال به سرور',table:{heads:['فایل','نتیجه / نمونه متن'],rows:attachments.map(a=>[a.name,a.text?a.text.slice(0,800):a.note])}})
 }
 if(/پیشنهاد سند|پیش نویس سند|ثبت سند/.test(q)){
  if(!['مدیرعامل','مدیر مالی','حسابدار'].includes(c.role))return result('دسترسی محدود','این نقش اجازه ایجاد پیش‌نویس حسابداری ندارد.')
  const found=q.match(/([0-9][0-9٬,]*(?:[.٫][0-9]+)?)\s*(میلیون|هزار)?\s*تومان/),amount=found?num(found[1])*(found[2]==='میلیون'?1e6:found[2]==='هزار'?1e3:1):0
  const expense=/هزینه|پرداخت/.test(q),sale=/فروش|درآمد/.test(q),credit=/اعتباری|نسیه/.test(q)
  if(!Number.isSafeInteger(amount)||amount<=0||amount>1e14||expense===sale)return result('آماده‌سازی سند','نوع و مبلغ را روشن وارد کنید؛ مثلاً «پیشنهاد سند هزینه نقدی ۲ میلیون تومان» یا «پیشنهاد سند فروش اعتباری ۵ میلیون تومان».')
  const proposal:Proposal={title:q.slice(0,120),branch:c.branch==='all'?c.branches[0]:c.branch,debit:expense?'هزینه عملیاتی':credit?'حساب‌های دریافتنی':'بانک و صندوق',credit:expense?(credit?'حساب‌های پرداختنی':'بانک و صندوق'):'درآمد فروش',amount}
  return result('پیشنهاد سند حسابداری','این پیشنهاد هیچ ثبت مالی ایجاد نمی‌کند. شعبه، حساب‌ها، تاریخ و مبلغ را در فرم حسابداری بررسی کنید.',['باز کردن فرم و ذخیره پیش‌نویس با تأیید شما؛ ثبت نهایی طبق نقش مجاز حسابداری.'],{proposal,table:{heads:['بدهکار','بستانکار','مبلغ','شعبه'],rows:[[proposal.debit,proposal.credit,m(amount),proposal.branch]]}})
 }
 if(/سربه سر|سر به سر/.test(q)){
  const pick=(label:RegExp)=>{const a=q.match(label);return a?num(a[1]):NaN}
  const fixed=pick(/ثابت\s*[:=]?\s*([0-9٬,]+)/),price=pick(/قیمت\s*[:=]?\s*([0-9٬,]+)/),variable=pick(/متغیر\s*[:=]?\s*([0-9٬,]+)/)
  return Number.isFinite(fixed)&&fixed>=0&&price>variable&&variable>=0?result('نقطه سربه‌سر',n(Math.ceil(fixed/(price-variable)))+' واحد فروش با فرض قیمت و هزینه ثابت.',[],{source:'فرض‌های عددی واردشده در پیام'}):result('نقطه سربه‌سر','هزینه ثابت، قیمت فروش واحد و هزینه متغیر واحد لازم است. نمونه: «سربه سر ثابت 10000000 قیمت 200000 متغیر 100000».')
 }
 if(/سناریو|پیش بینی|اگر|کاهش.*درصد/.test(q)||mode==='analyst'&&/پیش|آینده/.test(q)){
  const v=q.match(/([0-9]+(?:[.٫][0-9]+)?)\s*(?:درصد|٪|%)/),change=v?num(v[1]):0
  if(change>100)return result('فرض نامعتبر','درصد تغییر را بین صفر و صد وارد کنید.')
  const signed=/کاهش|کمتر/.test(q)?-change:change,rev=/درآمد|فروش|قیمت/.test(q)&&!/هزینه/.test(q),f=scenario(k,r,30,rev?signed:0,rev?0:signed)
  return result('سناریوی ۳۰ روز آینده','درآمد '+m(f.income)+'، هزینه '+m(f.expenses)+' و سود برآوردی '+m(f.profit)+'.',['فرض تغییر '+(rev?'درآمد':'هزینه')+': '+pct(signed),'برآورد نقد با تداوم جریان فعلی: '+m(f.cash)+' (مستقل از تغییر فرض درآمد و هزینه).','میانگین روزانه دوره مبنا؛ فصلی بودن، تعهدات آتی و رفتار بازار در مدل لحاظ نشده است.'],{bars:[{label:'درآمد برآوردی',value:f.income},{label:'هزینه برآوردی',value:f.expenses}]})
 }
 if(/شعب|مرکز هزینه/.test(q))return result('مقایسه شعب','رتبه‌بندی بر مبنای سود ثبت‌شده در دوره، نه اندازه یا بازده سرمایه.',[],{table:{heads:['شعبه','درآمد','هزینه','سود'],rows:c.branches.filter(b=>c.branch==='all'||b===c.branch).map(b=>({b,...metrics(scoped(c.journal,b),c.chart,r)})).sort((a,b)=>b.profit-a.profit).map(b=>[b.b,m(b.income),m(b.expenses),m(b.profit)])}})
 if(/ریسک|مغایرت|تکراری|حسابرسی|غیرعادی|هشدار|سررسید/.test(q)||mode==='auditor'){
  const seen=new Map<string,string[]>();for(const d of asDocs(rows)){const key=JSON.stringify([d.date,d.title,d.branch,d.lines]);seen.set(key,[...(seen.get(key)??[]),d.no])}
  const dup=[...seen.values()].filter(g=>g.length>1),due=c.data.checks.filter(x=>(c.branch==='all'||x.branch===c.branch)&&x.type==='پرداختنی'&&x.status==='در جریان'&&x.due<=shift(now,30))
  const bs=metrics(js,c.chart,r),flags=[...(k.cash<0?['مانده نقد منفی است.']:[]),...(k.profit<0?['عملکرد دوره زیان‌ده است.']:[]),...(p.expenses>0&&k.expenses>p.expenses*1.2?['هزینه بیش از ۲۰٪ نسبت به دوره قبل افزایش یافته است.']:[]),...dup.map(g=>'اسناد مشابه: '+g.join('، ')),...due.map(x=>'چک '+x.no+' · '+x.due+' · '+m(x.amount))]
  return result('کنترل و هشدار محلی',flags.length?n(flags.length)+' مورد نیازمند بررسی شناسایی شد.':'در قواعد محدود فعلی موردی شناسایی نشد؛ این به معنی نبود ریسک نیست.',flags,{source:src+' + چک‌های ثبت‌شده',table:{heads:['شاخص','مقدار'],rows:[['نقد پایان دوره',m(bs.cash)],['اسناد مشابه',n(dup.length)],['چک نزدیک یا گذشته از سررسید',n(due.length)]]}})
 }
 if(/مالیات|مالیاتی/.test(q)||mode==='tax')return result('مرور حساب‌های مالیاتی','مانده حساب مالیات خرید: '+m(balance(js.filter(j=>j.date<=now),'مالیات خرید'))+'؛ مانده مالیات فروش: '+m(-balance(js.filter(j=>j.date<=now),'مالیات فروش'))+'.',['این ارقام صرفاً مانده ثبت‌شده‌اند، نه بدهی قطعی مالیاتی. نرخ‌ها و تکالیف قانونی بررسی نمی‌شوند.','اسناد و صورتحساب‌ها را با متخصص مالیاتی کنترل کنید.'])
 if(/بازار|ارز|تورم|نرخ بهره/.test(q)||mode==='market')return defaultResult('تحلیل سناریوی بازار','داده زنده بازار یا خبر متصل نیست. برای تحلیل سازمان، سهم هزینه‌های ارزی، وابستگی به نرخ بهره و امکان انتقال افزایش هزینه به قیمت فروش را مشخص کنید.',['در حالت تحلیلگر مالی می‌توانید سناریوی تغییر درآمد یا هزینه را محاسبه کنید.'])
 if(/نقد|مطالب|بدهی|بانک/.test(q))return result('وضعیت نقدینگی','مانده نقد پایان دوره '+m(k.cash)+'؛ مطالبات '+m(k.receivable)+' و بدهی '+m(k.payable)+'.',['جریان نقدی را جدا از سود حسابداری بررسی کنید.'],{bars:[{label:'دریافت نقدی',value:k.inflow},{label:'پرداخت نقدی',value:k.outflow}]})
 if(/هزینه|طبقه بندی/.test(q)&&!/درآمد|خلاصه|گزارش|سود/.test(q))return result('تحلیل هزینه‌ها','هزینه ثبت‌شده دوره '+m(k.expenses)+'.',['هزینه‌های پرتکرار و تغییرات دوره را با اسناد تطبیق دهید.'],{table:{heads:['حساب هزینه','مبلغ'],rows:expenseBreakdown(js,c.chart,r).map(a=>[a.name,m(a.amount)])}})
 if(/فروش|مشتری/.test(q)&&!/درآمد|خلاصه|گزارش|سود/.test(q)){
  const sales=c.data.invoices.filter(i=>i.type==='فروش'&&['باز','تسویه‌شده'].includes(i.status)&&i.date>=r.start&&i.date<=r.end&&(c.branch==='all'||i.branch===c.branch))
  return result('فروش فاکتورهای فعال','مجموع خالص فاکتورهای فعال '+m(sales.reduce((s,i)=>s+i.subtotal,0))+'.',['فروش دفتر کل ممکن است با فاکتورهای فعال تفاوت داشته باشد.'],{source:'فاکتورهای فعال خرید و فروش · '+r.start+' تا '+r.end,table:{heads:['فاکتور','مشتری','فروش خالص'],rows:sales.map(i=>[i.no,i.party,m(i.subtotal)])}})
 }
 if(/گزارش|خلاصه|عملکرد|درآمد|سود|وضعیت مالی/.test(q)||mode==='cfo')return result('خلاصه عملکرد مالی سازمان','درآمد '+m(k.income)+'، هزینه '+m(k.expenses)+'، سود / زیان '+m(k.profit)+'.',['حاشیه سود: '+(k.margin===null?'قابل محاسبه نیست':pct(k.margin)),p.documents?'سود دوره قبل: '+m(p.profit)+'؛ تغییر: '+m(k.profit-p.profit):'برای دوره قبل سندی ثبت نشده است؛ علت تغییر قابل استنتاج نیست.','برای بررسی دقیق، شعبه و بازه زمانی را تعیین کنید.'],{table:{heads:['شاخص','دوره فعلی','دوره قبل'],rows:[['درآمد',m(k.income),m(p.income)],['هزینه',m(k.expenses),m(p.expenses)],['سود / زیان',m(k.profit),m(p.profit)],['نقد پایان دوره',m(k.cash),m(p.cash)]]},bars:[{label:'درآمد',value:k.income},{label:'هزینه',value:k.expenses}]})
 return result('دستیار سازمانی','این نسخه از تحلیل‌های محلی مشخص پشتیبانی می‌کند.',['خلاصه وضعیت مالی، کنترل ریسک، مقایسه شعب، تحلیل هزینه و نقدینگی، سناریو یا پیشنهاد سند را امتحان کنید.'])
}
