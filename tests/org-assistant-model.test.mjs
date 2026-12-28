import test from 'node:test'
import assert from 'node:assert/strict'
import {answerOrg} from '../src/org-assistant-model.ts'
import {chartSeed} from '../src/accounting-model.ts'
const c={now:'2026-12-28',days:30,role:'مدیرعامل',branch:'مرکزی',branches:['مرکزی','غرب'],chart:chartSeed,data:{invoices:[],checks:[],products:[]},journal:[
 {id:1,date:'2026-12-28',branch:'مرکزی',title:'فروش',debit:'بانک و صندوق',credit:'درآمد فروش',amount:1000},
 {id:2,date:'2026-12-28',branch:'مرکزی',title:'هزینه',debit:'هزینه عملیاتی',credit:'بانک و صندوق',amount:200},
 {id:3,date:'2026-12-28',branch:'غرب',title:'فروش',debit:'بانک و صندوق',credit:'درآمد فروش',amount:999999}
]}
test('financial report reflects scope, period, and known journals',()=>{
 const r=answerOrg('گزارش عملکرد','cfo',c)
 assert.ok(r.summary.includes('۱٬۰۰۰'));assert.ok(!r.summary.includes('۹۹۹'));assert.equal(r.bars[1].value,200)
})
test('employee cannot access journal, documents or proposal regardless of question',()=>{
 const r=answerOrg('پیشنهاد سند فروش نقدی ۲ میلیون تومان','accountant',{...c,role:'کارمند'},[{name:'secret.txt',size:10,type:'text/plain',text:'confidential',note:''}])
 assert.equal(r.proposal,undefined);assert.equal(r.table,undefined);assert.ok(!JSON.stringify(r).includes('confidential'))
})
test('proposal is limited to authorized role and explicit safe amount',()=>{
 const r=answerOrg('پیشنهاد سند هزینه نقدی ۲ میلیون تومان','accountant',c)
 assert.equal(r.proposal.amount,2000000);assert.equal(r.proposal.debit,'هزینه عملیاتی');assert.equal(r.proposal.branch,'مرکزی')
 assert.equal(answerOrg('پیشنهاد سند فروش نقدی ۱ هزار تومان','accountant',{...c,role:'حسابرس'}).proposal,undefined)
 assert.equal(answerOrg('پیشنهاد سند هزینه','accountant',c).proposal,undefined)
})
test('risk finds duplicate docs and forecast uses stated assumptions',()=>{
 const r=answerOrg('مغایرت','auditor',{...c,journal:[...c.journal,{...c.journal[0],id:5}]})
 assert.ok(r.steps.some(x=>x.includes('اسناد مشابه')))
 const f=answerOrg('اگر هزینه ۱۰ درصد کاهش یابد','analyst',c)
 assert.equal(f.bars[1].value,180)
})
test('non-extracted attachments are disclosed, not hallucinated',()=>{
 const r=answerOrg('تحلیل فایل','cfo',c,[{name:'invoice.pdf',size:100,type:'application/pdf',note:'متن در دسترس نیست'}])
 assert.equal(r.table.rows[0][1],'متن در دسترس نیست')
})
