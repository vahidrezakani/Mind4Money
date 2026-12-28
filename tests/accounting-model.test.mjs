import test from 'node:test'
import assert from 'node:assert/strict'
import {chartSeed,line,validateDoc,pairDocument,summary,balance,flow,asDocs} from '../src/accounting-model.ts'
const fiscal=[{name:'2026',start:'2026-01-01',end:'2026-12-31',closed:false}]
const d={no:'T-01',title:'فروش',date:'2026-12-28',branch:'مرکزی',party:'آزمون',lines:[line('حساب‌های دریافتنی',120),line('درآمد فروش',0,100),line('مالیات فروش',0,20)],status:'ثبت‌شده'}
test('valid multi-line document preserves balances and identity',()=>{
 assert.equal(validateDoc(d,chartSeed,fiscal),'')
 const js=pairDocument(d,1)
 assert.equal(js.length,2)
 assert.equal(balance(js,'حساب‌های دریافتنی'),120)
 assert.equal(summary(js,chartSeed).profit,100)
 assert.equal(summary(js,chartSeed).asset,120)
 assert.equal(summary(js,chartSeed).liabilities,20)
 assert.equal(asDocs(js)[0].lines.length,3)
})
test('unbalanced documents, closed years and nominal opening accounts are rejected',()=>{
 assert.notEqual(validateDoc({...d,lines:[line('بانک و صندوق',100),line('درآمد فروش',0,90)]},chartSeed,fiscal),'')
 assert.notEqual(validateDoc(d,chartSeed,[{...fiscal[0],closed:true}]),'')
 assert.notEqual(validateDoc({...d,kind:'opening'},chartSeed,fiscal),'')
})
test('settling invoice increases cash without duplicating income',()=>{
 const js=pairDocument(d,1)
 const settlement={...d,no:'T-02',lines:[line('بانک و صندوق',120),line('حساب‌های دریافتنی',0,120)]}
 const both=[...js,...pairDocument(settlement,3)]
 assert.equal(summary(both,chartSeed).cash,120)
 assert.equal(flow(both).operating,120)
 assert.equal(balance(both,'حساب‌های دریافتنی'),0)
 assert.equal(summary(both,chartSeed).profit,100)
})
test('full reversal balances original revenue, receivables and tax',()=>{
 const js=pairDocument(d,1)
 const reverse={...d,no:'T-03',kind:'reversal',lines:d.lines.map(l=>line(l.account,l.credit,l.debit))}
 const all=[...js,...pairDocument(reverse,5)]
 assert.equal(summary(all,chartSeed).profit,0)
 assert.equal(balance(all,'حساب‌های دریافتنی'),0)
 assert.equal(balance(all,'مالیات فروش'),0)
})
test('closing retains reported income and balances liabilities and equity',()=>{
 const js=pairDocument(d,1)
 const closed={...d,kind:'closing',lines:[line('درآمد فروش',100),line('سود انباشته',0,100)]}
 const all=[...js,...pairDocument(closed,7)]
 assert.equal(summary(all,chartSeed).profit,100)
 assert.equal(summary(all,chartSeed).equity,100)
 assert.equal(summary(all,chartSeed).asset-summary(all,chartSeed).liabilities-summary(all,chartSeed).equity,0)
})
