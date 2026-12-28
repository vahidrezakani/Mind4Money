export type AccountGroup = 'دارایی'|'بدهی'|'حقوق مالکانه'|'درآمد'|'هزینه'
export type AccountCode = {code:string;name:string;group:AccountGroup;general:string;sub:string}
export type Journal = {id:number;date:string;title:string;debit:string;credit:string;amount:number;branch:string;doc?:string;party?:string;source?:'manual'|'operation';kind?:'opening'|'closing'|'reversal'|'normal'}
export type Line = {account:string;debit:number;credit:number}
export type Fiscal = {name:string;start:string;end:string;closed:boolean}
export type Doc = {no:string;date:string;title:string;branch:string;party:string;lines:Line[];status:'پیش‌نویس'|'ثبت‌شده'|'برگشت‌شده';kind?:Journal['kind'];source?:Journal['source']}
export const groups:AccountGroup[]=['دارایی','بدهی','حقوق مالکانه','درآمد','هزینه']
export const chartSeed:AccountCode[]=[
 {code:'1101',name:'بانک و صندوق',group:'دارایی',general:'موجودی نقد',sub:'بانک و صندوق'},
 {code:'1102',name:'صندوق نقدی',group:'دارایی',general:'موجودی نقد',sub:'صندوق'},
 {code:'1103',name:'بانک جاری',group:'دارایی',general:'موجودی نقد',sub:'بانک'},
 {code:'1201',name:'حساب‌های دریافتنی',group:'دارایی',general:'مطالبات',sub:'تجاری'},
 {code:'1202',name:'اسناد دریافتنی',group:'دارایی',general:'مطالبات',sub:'چک'},
 {code:'1301',name:'موجودی کالا',group:'دارایی',general:'موجودی',sub:'کالا'},
 {code:'1401',name:'دارایی ثابت',group:'دارایی',general:'دارایی ثابت',sub:'بهای تمام‌شده'},
 {code:'1402',name:'استهلاک انباشته',group:'دارایی',general:'دارایی ثابت',sub:'کاهنده دارایی'},
 {code:'1501',name:'مالیات خرید',group:'دارایی',general:'مالیات',sub:'مطالبات'},
 {code:'2101',name:'حساب‌های پرداختنی',group:'بدهی',general:'بدهی تجاری',sub:'تأمین‌کنندگان'},
 {code:'2102',name:'اسناد پرداختنی',group:'بدهی',general:'بدهی تجاری',sub:'چک'},
 {code:'2201',name:'حقوق پرداختنی',group:'بدهی',general:'بدهی کارکنان',sub:'حقوق'},
 {code:'2202',name:'کسورات پرداختنی',group:'بدهی',general:'بدهی کارکنان',sub:'کسورات'},
 {code:'2301',name:'مالیات فروش',group:'بدهی',general:'مالیات',sub:'مالیات فروش'},
 {code:'3101',name:'سرمایه',group:'حقوق مالکانه',general:'سرمایه',sub:'آورده'},
 {code:'3201',name:'سود انباشته',group:'حقوق مالکانه',general:'سود انباشته',sub:'سود سنواتی'},
 {code:'4101',name:'درآمد فروش',group:'درآمد',general:'درآمد عملیاتی',sub:'فروش'},
 {code:'5101',name:'هزینه عملیاتی',group:'هزینه',general:'هزینه‌های عملیاتی',sub:'عمومی'},
 {code:'5102',name:'بهای تمام‌شده فروش',group:'هزینه',general:'هزینه‌های عملیاتی',sub:'کالا'},
 {code:'5201',name:'هزینه حقوق',group:'هزینه',general:'هزینه پرسنلی',sub:'حقوق'},
 {code:'5301',name:'هزینه مالیات',group:'هزینه',general:'هزینه مالیات',sub:'مالیات'},
 {code:'5401',name:'هزینه استهلاک',group:'هزینه',general:'هزینه‌های عملیاتی',sub:'استهلاک'},
]
export const cashNames=['بانک و صندوق','صندوق نقدی','بانک جاری']
export const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
export const format=(x:number)=>x.toLocaleString('fa-IR')
export const money=(x:number)=>format(x)+' تومان'
export const faDate=(s:string)=>new Date(s+'T12:00:00').toLocaleDateString('fa-IR')
export function balance(rows:Journal[],name:string){return rows.reduce((s,j)=>s+(j.debit===name?j.amount:0)-(j.credit===name?j.amount:0),0)}
export function summary(rows:Journal[],chart:AccountCode[]){
 const activity=rows.filter(j=>j.kind!=='closing'&&j.kind!=='opening')
 const total=(group:AccountGroup,rs=rows)=>chart.filter(a=>a.group===group).reduce((s,a)=>s+balance(rs,a.name),0)
 const income=-total('درآمد',activity)||0,expenses=total('هزینه',activity)||0
 return {income,expenses,profit:income-expenses,cash:cashNames.reduce((s,a)=>s+balance(rows,a),0),asset:total('دارایی'),liabilities:-total('بدهی')||0,equity:(-total('حقوق مالکانه')-total('درآمد')-total('هزینه'))||0}
}
export function line(account:string,debit=0,credit=0):Line{return {account,debit,credit}}
export function validateDoc(d:Doc,chart:AccountCode[],periods:Fiscal[]){
 if(!d.title.trim()||!d.branch||!d.date||!periods.some(p=>!p.closed&&d.date>=p.start&&d.date<=p.end))return 'شرح، شعبه و تاریخِ دوره مالی باز الزامی است.'
 if(d.lines.length<2||d.lines.some(l=>!chart.some(a=>a.name===l.account)||!Number.isSafeInteger(l.debit)||!Number.isSafeInteger(l.credit)||l.debit<0||l.credit<0||(l.debit>0)===(l.credit>0)))return 'هر ردیف باید یک حساب و فقط یک مبلغ صحیح مثبت داشته باشد.'
 if(d.kind==='opening'&&d.lines.some(l=>chart.some(a=>a.name===l.account&&(a.group==='درآمد'||a.group==='هزینه'))))return 'سند افتتاحیه فقط شامل حساب‌های دائمی است.'
 const db=d.lines.reduce((s,l)=>s+l.debit,0),cr=d.lines.reduce((s,l)=>s+l.credit,0)
 if(!Number.isSafeInteger(db)||!Number.isSafeInteger(cr)||db!==cr)return 'جمع بدهکار و بستانکار باید برابر باشد.'
 return ''
}
// Convert a balanced multi-line document into equivalent paired ledger rows without losing document identity.
export function pairDocument(d:Doc,startId:number):Journal[]{
 const dr=d.lines.filter(l=>l.debit>0).map(l=>({...l,remaining:l.debit})),cr=d.lines.filter(l=>l.credit>0).map(l=>({...l,remaining:l.credit}));const out:Journal[]=[]
 let i=0,j=0
 while(i<dr.length&&j<cr.length){const amount=Math.min(dr[i].remaining,cr[j].remaining);out.push({id:startId++,doc:d.no,title:d.title,date:d.date,branch:d.branch,party:d.party,debit:dr[i].account,credit:cr[j].account,amount,kind:d.kind??'normal',source:d.source});dr[i].remaining-=amount;cr[j].remaining-=amount;if(!dr[i].remaining)i++;if(!cr[j].remaining)j++}
 return out
}
export function asDocs(rows:Journal[]):Doc[]{
 const map=new Map<string,Doc>()
 for(const j of rows){const no=j.doc??'S-'+String(j.id).padStart(4,'0');let d=map.get(no);if(!d){d={no,date:j.date,title:j.title,branch:j.branch,party:j.party??'',lines:[],status:'ثبت‌شده',kind:j.kind,source:j.source};map.set(no,d)}d.lines.push(line(j.debit,j.amount),line(j.credit,0,j.amount))}
 return [...map.values()].map(d=>{const sums=new Map<string,Line>();for(const l of d.lines){const key=l.account+(l.debit?'d':'c'),prev=sums.get(key)??line(l.account);sums.set(key,line(l.account,prev.debit+l.debit,prev.credit+l.credit))}return {...d,lines:[...sums.values()]}})
}
export function flow(rows:Journal[]){
 const result={operating:0,investing:0,financing:0}
 for(const j of rows){const d=cashNames.includes(j.debit),c=cashNames.includes(j.credit);if(d===c)continue;const other=d?j.credit:j.debit;const type=['دارایی ثابت'].includes(other)?'investing':other==='سرمایه'?'financing':'operating';result[type]+=(d?1:-1)*j.amount}
 return result
}
