export type Asset={id?:string;title:string;value:number;cost?:number;category?:string;portfolio?:string;quantity?:number;unitPrice?:number;liquidity?:'high'|'medium'|'low';goal?:string;note?:string;market?:string;region?:string}
export const categories=['وجه نقد و بانک','طلا و سکه','ارز خارجی','سهام و صندوق‌ها','رمزارز','املاک','خودرو','کسب‌وکار','سایر']
export type Trade={id:string;asset:string;title:string;portfolio:string;kind:'buy'|'sell'|'dividend';date:string;qty:number;price:number;fee:number;amount:number;realized?:number}
export type Snapshot={date:string;value:number;net:number;flow:number}
export type Quote={id:string;product:string;unit:string;store:string;price:number;date:string;source:'manual'|'purchase'|'sample'}
export type Purchase={id:string;txId:number;product:string;unit:string;store:string;date:string;qty:number;paid:number;baseline?:Quote;actualQuote?:Quote;saving:number}
export type TxLike={id:number;amount:number;type:'in'|'out';date:Date;title:string}
export const id=()=>globalThis.crypto?.randomUUID?.()??Math.random().toString(36).slice(2)+Date.now()
export const day=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
export const numeric=(s:string)=>Number(s.replace(/[۰-۹]/g,x=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(x))).replace(/[٠-٩]/g,x=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(x))).replace(/[٬,\s]/g,'').replace('٫','.'))
export const amountOK=(n:number)=>Number.isSafeInteger(n)&&n>=0&&n<=999999999999
export const norm=(s:string)=>s.trim().replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/\u200c/g,' ').replace(/\s+/g,' ').toLowerCase()
export const productKey=(p:string,u:string)=>norm(p)+'|'+norm(u)
export const month=(d:string|Date)=>new Intl.DateTimeFormat('fa-IR',{year:'numeric',month:'2-digit'}).format(typeof d==='string'?new Date(d+'T12:00:00'):d)
export function matchingQuotes(qs:Quote[],product:string,unit:string,asOf=day()){return qs.filter(q=>productKey(q.product,q.unit)===productKey(product,unit)&&q.date<=asOf).sort((a,b)=>a.price-b.price||b.date.localeCompare(a.date))}
export function savingFor(baseline:Quote|undefined,product:string,unit:string,qty:number,paid:number,date:string){return baseline&&baseline.date<=date&&productKey(baseline.product,baseline.unit)===productKey(product,unit)&&qty>0&&amountOK(paid)?Math.max(0,Math.round(baseline.price*qty-paid)):0}
export function validPurchase(p:Purchase,tx:TxLike[]){return tx.some(t=>t.id===p.txId&&t.type==='out'&&t.amount===p.paid&&month(t.date)===month(p.date)&&t.title==='خرید '+p.product+' · '+p.store)}
export function savingsTotal(ps:Purchase[],tx:TxLike[],selectedMonth?:string){return ps.filter(p=>validPurchase(p,tx)&&(!selectedMonth||month(p.date)===selectedMonth)).reduce((s,p)=>s+p.saving,0)}
// Only an explicitly labeled debit/purchase amount is extracted from a bank SMS. Balance is never used.
export function parsePurchaseText(raw:string){
 const s=raw.replace(/تومن/g,'تومان').replace(/[۰-۹]/g,x=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(x))).replace(/[٠-٩]/g,x=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(x))).replace(/[−–]/g,'-')
 if(/واریز|بستانکار|موجودی افزایشی/.test(s)&&!/برداشت|خرید|بدهکار/.test(s))return {error:'این متن خرید یا برداشت مشخصی ندارد.'}
 const before=s.split(/مانده|موجودی|balance/i)[0]
 const p=before.match(/(?:مبلغ\s*(?:خرید|برداشت)?|خرید|برداشت|بدهکار|پرداخت)\s*[:：]?\s*(?:[^\n\d]{0,80})?([0-9][0-9٬,]*(?:[.٫][0-9]+)?)\s*(میلیون|هزار)?\s*(تومان|ریال)/i)??before.match(/([0-9][0-9٬,]*(?:[.٫][0-9]+)?)\s*(میلیون|هزار)?\s*(تومان|ریال)/)
 const words=before.match(/((?:(?:صفر|یک|دو|سه|چهار|پنج|شش|هفت|هشت|نه|ده|یازده|دوازده|سیزده|چهارده|پانزده|شانزده|هفده|هجده|نوزده|بیست|سی|چهل|پنجاه|شصت|هفتاد|هشتاد|نود|صد|یکصد|دویست|سیصد|چهارصد|پانصد|ششصد|هفتصد|هشتصد|نهصد|هزار|میلیون|میلیارد|و)\s+)+)(تومان|ریال)/)
 let value=p?numeric(p[1])*(p[2]==='میلیون'?1e6:p[2]==='هزار'?1e3:1)/(p[3]==='ریال'?10:1):0
 if(!p&&words){const map:Record<string,number>={'صفر':0,'یک':1,'دو':2,'سه':3,'چهار':4,'پنج':5,'شش':6,'هفت':7,'هشت':8,'نه':9,'ده':10,'یازده':11,'دوازده':12,'سیزده':13,'چهارده':14,'پانزده':15,'شانزده':16,'هفده':17,'هجده':18,'نوزده':19,'بیست':20,'سی':30,'چهل':40,'پنجاه':50,'شصت':60,'هفتاد':70,'هشتاد':80,'نود':90,'صد':100,'یکصد':100,'دویست':200,'سیصد':300,'چهارصد':400,'پانصد':500,'ششصد':600,'هفتصد':700,'هشتصد':800,'نهصد':900};let acc=0,group=0;for(const w of words[1].trim().split(/\s+/)){const scale=w==='هزار'?1000:w==='میلیون'?1e6:w==='میلیارد'?1e9:0;if(scale){acc+=(group||1)*scale;group=0}else group+=map[w]??0}value=(acc+group)/(words[2]==='ریال'?10:1)}
 if(!amountOK(value)||value<=0)return {error:'مبلغ و واحد تومان یا ریال به‌وضوح شناسایی نشد؛ مبلغ را دستی وارد کنید.'}
 return {amount:value,error:undefined}
}
// A spoken purchase is a single total, not a balance, quote, or per-item price.
export function parseVoicePurchase(raw:string):{title?:string;amount?:number;category?:string;error?:string}{
 const s=norm(raw).replace(/تومن/g,'تومان').replace(/[۰-۹]/g,x=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(x))).replace(/[٠-٩]/g,x=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(x)))
 if(!s)return {}
 if(/چقدر|چنده|قیمتش چیه|بخرم|نخریدم|مانده|موجودی|واریز|هر\s*(?:کدام|کدوم|دانه|دونه|عدد|بسته)|قیمت واحد/.test(s)||/[؟?]/.test(s))return {error:'یک خرید انجام‌شده و مبلغ کل آن را بیان کنید.'}
 const numberWords='صفر|یک|دو|سه|چهار|پنج|شش|هفت|هشت|نه|ده|یازده|دوازده|سیزده|چهارده|پانزده|شانزده|هفده|هجده|نوزده|بیست|سی|چهل|پنجاه|شصت|هفتاد|هشتاد|نود|صد|یکصد|دویست|سیصد|چهارصد|پانصد|ششصد|هفتصد|هشتصد|نهصد|هزار|میلیون|میلیارد|و'
 const amountPattern=new RegExp('(?:[0-9][0-9٬,]*(?:[.٫][0-9]+)?\\s*(?:(?:میلیون|هزار)\\s*)?|(?:(?:'+numberWords+')\\s+)+)(?:تومان|ریال)','g')
 const matches=[...s.matchAll(amountPattern)]
 if(matches.length!==1)return {error:matches.length?'چند مبلغ شناسایی شد؛ هر خرید را جداگانه ثبت کنید.':'مبلغ کل را همراه تومان یا ریال بگویید.'}
 const match=matches[0]
 const amount=parsePurchaseText(match[0]).amount
 if(!amount)return {error:'مبلغ معتبر شناسایی نشد.'}
 const title=s.slice(0,match.index)+ ' '+s.slice(match.index!+match[0].length)
 if(/هزار|میلیون|میلیارد|تومان|ریال/.test(title))return {error:'مبلغ کل را به صورت یک عدد یا عبارت کامل بیان کنید.'}
 const clean=title.replace(/(?:^|\s)(?:من|امروز|الان|دیروز|یه|یک|دونه|دانه|عدد|رو|را|خریدم|خریدیم|خرید|کردم|کردیم|دادم|پرداختم|پرداخت|هزینه|بابت|به مبلغ|مبلغ|شد|بود)(?=\s|$)/g,' ').replace(/[،,؛.!:]/g,' ').replace(/\s+/g,' ').trim()
 if(!clean||clean.length>65)return {error:'نام کالا یا خدمت را کوتاه و واضح بیان کنید.'}
 const category=/چیپس|نان|شیر|میوه|غذا|قهوه|خوراک|رستوران|برنج|ماست|گوشت|سوپرمارکت|بستنی/.test(clean)?'خوراک':/تاکسی|بنزین|مترو|اتوبوس|اسنپ|کرایه|سوخت/.test(clean)?'حمل‌ونقل':/اجاره|قبض|مسکن/.test(clean)?'مسکن':/لباس|کفش|کتاب|گوشی|لپ تاپ/.test(clean)?'خرید و سبک زندگی':'سایر'
 return {title:clean,amount,category}
}
export const assetTotal=(as:Asset[])=>as.reduce((s,a)=>s+a.value,0)
export function allocation(as:Asset[]){const total=assetTotal(as),map=new Map<string,number>();for(const a of as){const c=a.category??'سایر';map.set(c,(map.get(c)??0)+a.value)}return [...map].map(([label,value])=>({label,value,percent:total>0?value/total*100:0})).sort((a,b)=>b.value-a.value)}
export function applyTrade(a:Asset,kind:Trade['kind'],qty:number,price:number,fee:number):{asset:Asset;amount:number;realized?:number}|null{
 if(!Number.isFinite(qty)||qty<=0||!amountOK(price)||price<=0||!amountOK(fee))return null
 const gross=Math.round(qty*price);if(!amountOK(gross)||gross<=0)return null
 if(kind==='dividend')return fee>gross?null:{asset:a,amount:gross-fee}
 const oldQty=a.quantity??0,oldPrice=oldQty>0?(a.unitPrice??a.value/oldQty):price
 if(a.quantity===undefined&&a.value>0)return null
 if(kind==='buy'){if(!amountOK(gross+fee))return null;const newQty=oldQty+qty,newCost=a.cost===undefined&&oldQty>0?undefined:(a.cost??0)+gross+fee;return {asset:{...a,quantity:newQty,unitPrice:oldPrice,value:Math.round(newQty*oldPrice),cost:newCost},amount:gross+fee}}
 if(qty>oldQty||fee>gross)return null
 const remaining=Math.max(0,oldQty-qty),costSold=a.cost===undefined?undefined:Math.round(a.cost*qty/oldQty)
 return {asset:{...a,quantity:remaining,unitPrice:oldPrice,value:Math.round(remaining*oldPrice),cost:costSold===undefined?undefined:Math.max(0,a.cost!-costSold)},amount:gross-fee,realized:costSold===undefined?undefined:gross-fee-costSold}
}
export type WealthState={portfolios:string[];trades:Trade[];snapshots:Snapshot[];watch:{id:string;title:string;price:number;target:number;direction:'below'|'above';date:string;history:{date:string;price:number}[]}[];notes:{id:string;title:string;text:string;date:string}[];events:{id:string;title:string;date:string}[];virtual:{id:string;title:string;qty:number;buy:number;price:number}[];targets:Record<string,number>}
export const emptyWealth=():WealthState=>({portfolios:['سبد اصلی'],trades:[],snapshots:[],watch:[],notes:[],events:[],virtual:[],targets:{}})
export const demoQuotes=():Quote[]=>[{id:'sample1',product:'چیپس نمونه',unit:'بسته ۲۰۰ گرمی',store:'فروشگاه نمونه الف',price:300000,date:day(),source:'sample'},{id:'sample2',product:'چیپس نمونه',unit:'بسته ۲۰۰ گرمی',store:'فروشگاه نمونه ب',price:250000,date:day(),source:'sample'}]
