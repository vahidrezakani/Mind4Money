import {balance,cashNames,summary} from './accounting-model.ts'
import type {AccountCode,Journal} from './accounting-model.ts'
export const reportTabs=[['overview','داشبورد مدیریتی'],['performance','تحلیل عملکرد مالی'],['cash','مدیریت نقدینگی'],['budget','بودجه و کنترل عملکرد'],['branches','تحلیل شعب و مراکز هزینه'],['sales','تحلیل فروش و مشتریان'],['risk','ریسک و هشدارها'],['forecast','تحلیل و پیش‌بینی'],['builder','گزارش‌ساز اختصاصی']] as const
export type ReportTab=typeof reportTabs[number][0]
export type DateRange={start:string;end:string}
export type ReportInvoice={no:string;date:string;party:string;branch:string;type:'خرید'|'فروش';title:string;sku:string;qty:number;subtotal:number;tax:number;cost:number;status:'پیش‌فاکتور'|'باز'|'تسویه‌شده'|'برگشت‌شده';doc?:string}
export type ReportCheck={no:string;party:string;branch:string;type:'دریافتنی'|'پرداختنی';amount:number;due:string;status:'در جریان'|'تسویه‌شده'}
export type ReportData={invoices:ReportInvoice[];checks:ReportCheck[];products:{sku:string;name:string}[]}
export type Budget={branch:string;start:string;end:string;income:number;expenses:number}
export const DAY=86400000
const stamp=(d:string)=>Date.parse(d+'T00:00:00Z')
export const shift=(d:string,days:number)=>new Date(stamp(d)+days*DAY).toISOString().slice(0,10)
export const daysIn=(r:DateRange)=>Math.round((stamp(r.end)-stamp(r.start))/DAY)+1
export const contains=(r:DateRange,d:string)=>d>=r.start&&d<=r.end
export const previous=(r:DateRange):DateRange=>({start:shift(r.start,-daysIn(r)),end:shift(r.start,-1)})
export const scoped=(js:Journal[],branch:string)=>js.filter(j=>branch==='all'||j.branch===branch)
export const periodRows=(js:Journal[],range:DateRange)=>js.filter(j=>contains(range,j.date))
export const percentage=(a:number,b:number)=>b>0?a/b*100:null
export function metrics(js:Journal[],chart:AccountCode[],r:DateRange){
 const rows=periodRows(js,r),end=js.filter(j=>j.date<=r.end),start=js.filter(j=>j.date<r.start)
 const p=summary(rows,chart),bs=summary(end,chart),opening=summary(start,chart).cash
 let inflow=0,outflow=0
 for(const j of rows){if(j.kind==='opening')continue;const d=cashNames.includes(j.debit),c=cashNames.includes(j.credit);if(d&&!c)inflow+=j.amount;if(c&&!d)outflow+=j.amount}
 return {...p,cash:bs.cash, opening,inflow,outflow,receivable:balance(end,'حساب‌های دریافتنی')+balance(end,'اسناد دریافتنی'),payable:bs.liabilities,margin:percentage(p.profit,p.income),documents:new Set(rows.map(j=>j.doc??'S-'+j.id)).size}
}
export function trend(js:Journal[],chart:AccountCode[],r:DateRange){
 const count=Math.min(6,daysIn(r));return Array.from({length:count},(_,i)=>{const start=shift(r.start,Math.floor(i*daysIn(r)/count)),end=shift(r.start,Math.floor((i+1)*daysIn(r)/count)-1);return {start,end,...summary(periodRows(js,{start,end}),chart)}})
}
export function expenseBreakdown(js:Journal[],chart:AccountCode[],r:DateRange){
 const rows=periodRows(js,r).filter(j=>j.kind!=='opening'&&j.kind!=='closing')
 return chart.filter(a=>a.group==='هزینه').map(a=>({name:a.name,amount:balance(rows,a.name)})).filter(a=>a.amount!==0).sort((a,b)=>b.amount-a.amount)
}
export function budgetFor(bs:Budget[],branch:string,r:DateRange){const match=bs.filter(b=>b.start===r.start&&b.end===r.end);if(branch==='all'){const total=match.find(b=>b.branch==='all');if(total)return total;return null}return match.find(b=>b.branch===branch)??null}
export function scenario(base:ReturnType<typeof metrics>,r:DateRange,days:number,growth:number,cost:number){const factor=days/daysIn(r);const income=Math.round(base.income*factor*(1+growth/100)),expenses=Math.round(base.expenses*factor*(1+cost/100));return {income,expenses,profit:income-expenses,cash:Math.round(base.cash+(base.inflow-base.outflow)*factor)}}
