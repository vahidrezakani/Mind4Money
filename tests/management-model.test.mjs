import test from 'node:test'
import assert from 'node:assert/strict'
import {chartSeed} from '../src/accounting-model.ts'
import {metrics,previous,trend,scoped,budgetFor,scenario,expenseBreakdown,percentage} from '../src/management-model.ts'
const date='2026-12-28', r={start:'2026-12-01',end:'2026-12-31'}
const row=(id,branch,date,debit,credit,amount,kind)=>({id,branch,date,debit,credit,amount,kind,title:'test'})
const js=[
 row(1,'مرکزی','2026-11-30','بانک و صندوق','سرمایه',1000),
 row(2,'مرکزی',date,'حساب‌های دریافتنی','درآمد فروش',500),
 row(3,'مرکزی',date,'بانک و صندوق','حساب‌های دریافتنی',300),
 row(4,'مرکزی',date,'هزینه عملیاتی','بانک و صندوق',100),
 row(5,'مرکزی',date,'بانک جاری','بانک و صندوق',50),
 row(6,'غرب',date,'بانک و صندوق','درآمد فروش',250),
 row(7,'مرکزی','2027-01-01','بانک و صندوق','درآمد فروش',900),
]
test('period metrics separate stock and flow, include opening balance and exclude transfers',()=>{
 const k=metrics(scoped(js,'مرکزی'),chartSeed,r)
 assert.equal(k.income,500);assert.equal(k.expenses,100);assert.equal(k.profit,400)
 assert.equal(k.cash,1200);assert.equal(k.opening,1000);assert.equal(k.inflow,300);assert.equal(k.outflow,100)
 assert.equal(k.receivable,200);assert.equal(k.margin,80)
})
test('previous range has same size and does not overlap; trend reconciles',()=>{
 assert.deepEqual(previous(r),{start:'2026-10-31',end:'2026-11-30'})
 assert.equal(trend(js,chartSeed,r).reduce((a,t)=>a+t.income,0),750)
 assert.equal(expenseBreakdown(js,chartSeed,r)[0].amount,100)
 assert.equal(percentage(0,0),null)
})
test('budget is scoped to the exact period and branch; scenarios use actual days',()=>{
 const b={branch:'مرکزی',...r,income:800,expenses:150}
 assert.equal(budgetFor([b],'مرکزی',r),b);assert.equal(budgetFor([b],'all',r),null)
 const k=metrics(scoped(js,'مرکزی'),chartSeed,r)
 assert.deepEqual(scenario(k,r,31,20,50),{income:600,expenses:150,profit:450,cash:1400})
})
