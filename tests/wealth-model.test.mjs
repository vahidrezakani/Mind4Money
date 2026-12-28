import test from 'node:test'
import assert from 'node:assert/strict'
import {parsePurchaseText,savingFor,savingsTotal,matchingQuotes,applyTrade,allocation,month} from '../src/wealth-model.ts'
const date='2026-12-28'
const quote={id:'a',product:'چیپس',unit:'بسته ۲۰۰ گرمی',store:'الف',date,price:300000,source:'manual'}
test('bank SMS debit converts rials, ignores balance, and spoken amount is supported',()=>{
 assert.equal(parsePurchaseText('برداشت: ۲٬۵۰۰٬۰۰۰ ریال\nمانده: ۱۲٬۰۰۰٬۰۰۰ ریال').amount,250000)
 assert.equal(parsePurchaseText('چیپس سیصد هزار تومن').amount,300000)
 assert.equal(parsePurchaseText('چیپس دویست و پنجاه هزار تومان').amount,250000)
 assert.equal(parsePurchaseText('مانده: ۱۲٬۰۰۰٬۰۰۰ ریال').amount,undefined)
 assert.equal(parsePurchaseText('واریز ۲۵۰٬۰۰۰ تومان').amount,undefined)
})
test('comparison only matches identical item and size and excludes future observations',()=>{
 const qs=[quote,{...quote,id:'b',price:250000},{...quote,id:'c',unit:'بسته ۱۰۰ گرمی',price:100000},{...quote,id:'d',date:'2027-01-01',price:10000}]
 assert.deepEqual(matchingQuotes(qs,'چیپس',quote.unit,date).map(q=>q.id),['b','a'])
 assert.equal(savingFor(quote,'چیپس',quote.unit,1,250000,date),50000)
 assert.equal(savingFor(quote,'چیپس','بسته ۱۰۰ گرمی',1,250000,date),0)
 assert.equal(savingFor(quote,'چیپس',quote.unit,2,500000,date),100000)
 assert.equal(savingFor(quote,'چیپس',quote.unit,1,350000,date),0)
})
test('monthly reserve is linked to an actual recorded expense, not hypothetical price or deleted expense',()=>{
 const p={id:'p',txId:10,product:'چیپس',unit:quote.unit,store:'ب',date,qty:1,paid:250000,baseline:quote,saving:50000}
 const tx={id:10,title:'خرید چیپس · ب',amount:250000,type:'out',date:new Date(date+'T12:00:00')}
 assert.equal(savingsTotal([p],[tx],month(date)),50000)
 assert.equal(savingsTotal([p],[],month(date)),0)
 assert.equal(savingsTotal([p],[{...tx,amount:300000}],month(date)),0)
 assert.equal(savingsTotal([p],[tx],month('2026-11-28')),0)
})
test('weighted trade cost includes fees, recognizes sale gain and prevents overselling',()=>{
 const a={title:'سهام',quantity:10,unitPrice:100,value:1000,cost:800,category:'سهام و صندوق‌ها'}
 const b=applyTrade(a,'buy',10,100,20)
 assert.equal(b.asset.cost,1820);assert.equal(b.asset.quantity,20)
 const sell=applyTrade(b.asset,'sell',5,110,5)
 assert.equal(sell.realized,90);assert.equal(sell.asset.cost,1365);assert.equal(sell.asset.quantity,15)
 assert.equal(applyTrade(b.asset,'sell',21,100,0),null)
 const cash=applyTrade(a,'dividend',1,30,0)
 assert.equal(cash.amount,30);assert.equal(cash.asset.value,1000)
 assert.equal(allocation([a])[0].percent,100)
})

test('voice purchase extracts a natural language item and total, not a balance or comparison',async()=>{
 const {parseVoicePurchase}=await import('../src/wealth-model.ts')
 assert.deepEqual(parseVoicePurchase('امروز یه دونه چیپس خریدم دویست و پنجاه هزار تومان'),{title:'چیپس',amount:250000,category:'خوراک'})
 assert.deepEqual(parseVoicePurchase('چیپس رو خریدم ۲۵۰ هزار تومن'),{title:'چیپس',amount:250000,category:'خوراک'})
 assert.deepEqual(parseVoicePurchase('۲۵۰۰۰۰۰ ریال بابت خرید تاکسی پرداخت کردم'),{title:'تاکسی',amount:250000,category:'حمل‌ونقل'})
 for(const raw of ['چیپس خریدم','مانده ۲۵۰ هزار تومان','چیپس ۲۵۰ هزار تومان یا ۳۰۰ هزار تومان','چیپس هر دونه ۲۵۰ هزار تومان','چیپس ۲ میلیون و ۳۰۰ هزار تومان','چیپس ۲۵۰ هزار تومان بخرم؟','۲۵۰ هزار تومان'])assert.equal(parseVoicePurchase(raw).amount,undefined,raw)
})
