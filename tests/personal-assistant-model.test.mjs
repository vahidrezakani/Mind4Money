import test from 'node:test'
import assert from 'node:assert/strict'
import {defaultPreferences,personalReply,personalAlerts,periodRows,summarizeCsv} from '../src/personal-assistant-model.ts'
const now=new Date('2026-12-28T12:00:00')
const ctx={now,tx:[{title:'چیپس',cat:'خوراک',type:'out',amount:250000,date:now},{title:'حقوق',cat:'حقوق',type:'in',amount:500000,date:now},{title:'خرید قبلی',cat:'خوراک',type:'out',amount:200000,date:new Date('2026-12-01T10:00:00')}],limits:[{title:'خوراک',limit:300000}],goals:[{title:'هدف نمونه',target:1000000,saved:500000,due:'2026-12-29'}],debts:[{title:'وام نمونه',value:100000}],assets:[],reminders:[{title:'قسط نمونه',date:'2026-12-30',done:false}],savings:50000,cheaper:'چیپس'}
test('weekly report is scoped and contains measured metrics only with consent',()=>{
 assert.equal(periodRows(ctx,true).length,2)
 const r=personalReply('گزارش هفتگی',ctx,defaultPreferences(),0,[])
 assert.equal(r.title,'گزارش ۷ روز اخیر')
 assert.deepEqual(r.metrics,[{label:'خوراک',value:250000}])
 const privateReply=personalReply('گزارش هفتگی',null,defaultPreferences(),0,[])
 assert.match(privateReply.summary,/اتصال محلی/)
 assert.equal(privateReply.metrics,undefined)
})
test('voice or written purchase proposal requires confirmation, without mutation',()=>{
 const r=personalReply('چیپس خریدم دویست و پنجاه هزار تومان',null,defaultPreferences(),0,[])
 assert.equal(r.title,'خرید آماده ثبت است')
 assert.equal(r.purchaseText,'چیپس خریدم دویست و پنجاه هزار تومان')
 assert.equal(ctx.tx.length,3)
})
test('budget, goals, dues and confirmed savings alerts derive from records',()=>{
 const a=personalAlerts(ctx)
 for(const target of ['نزدیک سقف بودجه خوراک','هدف هدف نمونه','قسط نمونه','صرفه‌جویی تأییدشده ماه','قیمت کمتر ثبت‌شده'])assert.ok(a.some(x=>x.title===target),target)
})
test('CSV analysis uses explicit headers, handles commas and rejects invalid rows',()=>{
 const csv='عنوان,دسته,مبلغ,نوع,تاریخ\n"خرید, نمونه",خوراک,250000,out,2026-12-28\nحقوق,حقوق,500000,in,2026-12-28\nخطا,خوراک,-1,out,2026-12-28'
 const result=summarizeCsv(csv)
 assert.deepEqual(result,{income:500000,expense:250000,valid:2,rejected:1,groups:[{label:'خوراک',value:250000}]})
 assert.equal(summarizeCsv('x,y,z\n1,2,3'),null)
 const r=personalReply('تحلیل فایل',null,defaultPreferences(),0,[{name:'transactions.csv',text:csv}])
 assert.match(r.steps[0],/۲۵۰/)
})
test('SMS parsing excludes balance and indicates non-registration',()=>{
 const r=personalReply('پیامک برداشت: ۲٬۵۰۰٬۰۰۰ ریال، موجودی: ۹٬۰۰۰٬۰۰۰ ریال',null,defaultPreferences(),0,[])
 assert.match(r.steps[0],/۲۵۰/)
 assert.match(r.steps[0],/ثبت خودکار انجام نشد/)
})
