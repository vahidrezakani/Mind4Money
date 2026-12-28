import { useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { fieldDepth, lift, navyMetal, surface } from './dimension'

export const box=`${surface} p-4 sm:p-5`
export const field=`min-h-11 w-full rounded-xl border border-line bg-[#faf9f6] px-3 py-2 text-sm ${fieldDepth}`
export const mainButton=`inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-bold ${navyMetal} ${lift}`
export const secondary=`inline-flex min-h-11 items-center justify-center rounded-xl border border-line bg-white px-3 text-sm font-bold text-[#16695b] shadow-raised hover:bg-[#edf5f1] ${lift}`
export function Label({title,children}:{title:string;children:ReactNode}){return <label className="grid gap-1.5 text-sm font-semibold">{title}{children}</label>}
export const latin=(s:string)=>s.replace(/[۰-۹٠-٩]/g,c=>String(c.charCodeAt(0)-(c<'۰'?1632:1776)))
export type Account={name:string;phone:string;email:string;password:string;emailVerified:boolean;extraSession:boolean;enterpriseAccess?:boolean}
export const demo:Account={name:'امین رضایی',phone:'09120000000',email:'amin@example.test',password:'demo1234',emailVerified:true,extraSession:true}
// Pre-provisioned sample subscriber; never used as production authentication.
export const organizationDemo:Account={name:'مدیر سازمان نمونه',phone:'09120000001',email:'organization@example.test',password:'OrgDemo2026',emailVerified:true,extraSession:false,enterpriseAccess:true}
export type AuthMode='login'|'signup'|'otp'|'forgot'
const titles={login:'ورود به حساب',signup:'ساخت حساب آزمایشی',otp:'ورود با کد یک‌بارمصرف',forgot:'بازیابی رمز عبور'}
const emailValid=(v:string)=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
const phoneValid=(v:string)=>/^09\d{9}$/.test(v)
const validPass=(v:string)=>v.length>=8
const code='246810'
export function AuthForm({initial,accounts,finish,save}:{initial:AuthMode;accounts:Account[];finish:(a:Account)=>void;save:(a:Account)=>void}){
  const [mode,setMode]=useState(initial),[step,setStep]=useState<'input'|'verify'|'reset'>('input')
  const [pending,setPending]=useState<Account>(),[destination,setDestination]=useState(''),[error,setError]=useState(''),[info,setInfo]=useState('')
  function switchTo(v:AuthMode){setMode(v);setStep('input');setError('');setInfo('')}
  function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();setError('')
    const data=new FormData(e.currentTarget), get=(v:string)=>String(data.get(v)??'').trim()
    const contact=latin(get('contact')).toLowerCase(), pw=get('password')
    if(step==='verify'){
      if(latin(get('code'))!==code){setError('کد واردشده درست نیست.');return}
      if(!pending)return
      if(mode==='forgot'){setStep('reset');return}
      finish(pending);return
    }
    if(step==='reset'){
      if(!validPass(pw)||pw!==get('repeat')){setError('رمز باید حداقل ۸ نویسه باشد و با تکرار آن یکسان باشد.');return}
      if(pending)save({...pending,password:pw})
      switchTo('login');setInfo('رمز آزمایشی تغییر کرد. با رمز جدید وارد شوید.');return
    }
    const existing=accounts.find(a=>a.phone===contact||(mode==='forgot'&&a.email&&a.email.toLowerCase()===contact))
    if(mode==='login'){
      if(!existing||existing.password!==pw){setError('شماره همراه یا رمز عبور درست نیست.');return}
      finish(existing);return
    }
    if(mode==='signup'){
      const name=get('name'),email=get('email').toLowerCase()
      if(!name||!phoneValid(contact)||(email!==''&&!emailValid(email))||!validPass(pw)||pw!==get('repeat')||!data.has('terms')){setError('نام، موبایل معتبر، رمز یکسانِ حداقل ۸ نویسه و پذیرش شرایط لازم است؛ ایمیل اختیاری است.');return}
      if(existing||(email!==''&&accounts.some(a=>a.email===email))){setError('این شماره یا ایمیل قبلاً در این نشست ثبت شده است.');return}
      setPending({name,phone:contact,email,password:pw,emailVerified:false,extraSession:false})
    }else{
      if(!existing){setError('حساب نمونه‌ای با این اطلاعات پیدا نشد.');return}
      setPending(existing)
    }
    setDestination(contact);setStep('verify')
  }
  return <div className="grid gap-4">
    <div className="rounded-2xl bg-navy p-4 text-white"><p className="text-sm font-bold text-[#efd09a]">MIND4MONEY · محیط آزمایشی</p><h3 className="mt-1 text-xl font-extrabold">{step==='verify'?'تأیید کد':step==='reset'?'تعیین رمز جدید':titles[mode]}</h3><p className="mt-1 text-sm text-[#d6dfe8]">اطلاعات واقعی وارد نکنید؛ پیامک و ایمیل ارسال نمی‌شوند.</p></div>
    {info&&<p role="status" className="rounded-xl bg-[#e7f3ed] p-3 text-sm text-[#16695b]">{info}</p>}
    <form className="grid gap-3" onSubmit={submit} noValidate key={`${mode}-${step}`}>
      {step==='input'&&<>
        {mode==='signup'&&<Label title="نام نمایشی"><input className={field} name="name" maxLength={65} autoComplete="off"/></Label>}
        <Label title={mode==='forgot'?'شماره موبایل یا ایمیل (روش دریافت کد)':'شماره تلفن همراه'}><input autoFocus={mode!=='signup'} className={field} name="contact" dir="ltr" inputMode={mode==='forgot'?'text':'tel'} placeholder={mode==='forgot'?'09120000000 / amin@example.test':'09120000000'} autoComplete="off"/></Label>
        {mode==='signup'&&<Label title="آدرس ایمیل (اختیاری)"><input className={field} name="email" dir="ltr" type="email" autoComplete="off"/></Label>}
      </>}
      {step==='verify'&&<><p className="rounded-xl bg-[#f7efdf] p-3 text-sm leading-7">مقصد نمونه: <bdi>{destination}</bdi><br/>کد آزمایشی: <strong>۲۴۶۸۱۰</strong></p><Label title="کد یک‌بارمصرف"><input autoFocus className={field} name="code" dir="ltr" inputMode="numeric" maxLength={6}/></Label><button type="button" className={secondary} onClick={()=>setInfo('کد آزمایشی دوباره آماده شد: ۲۴۶۸۱۰')}>ارسال مجدد آزمایشی</button></>}
      {(step==='reset'||(step==='input'&&(mode==='login'||mode==='signup')))&&<Label title={step==='reset'?'رمز جدید':'رمز عبور'}><input className={field} name="password" type="password" dir="ltr" autoComplete="off"/></Label>}
      {(step==='reset'||(mode==='signup'&&step==='input'))&&<Label title="تکرار رمز عبور"><input className={field} name="repeat" type="password" dir="ltr" autoComplete="off"/></Label>}
      {mode==='signup'&&step==='input'&&<><label className="flex min-h-11 items-center gap-2 text-sm"><input className="size-5" type="checkbox" name="terms"/> شرایط استفاده از پیش‌نمایش را می‌پذیرم.</label><details className="rounded-xl bg-ivory px-3 text-sm"><summary className="min-h-11 cursor-pointer py-2">شرایط استفاده</summary><p className="pb-3">این محیط فقط برای آزمایش است؛ اطلاعات حساس وارد نکنید. داده‌ها پس از بارگذاری مجدد باقی نمی‌مانند.</p></details></>}
      {error&&<p role="alert" className="rounded-xl bg-[#fff0eb] p-3 text-sm text-[#993a2c]">{error}</p>}
      <button className={mainButton} type="submit">{step==='verify'?'تأیید کد':step==='reset'?'ذخیره رمز جدید':mode==='login'?'ورود':'دریافت کد آزمایشی'}</button>
    </form>
    {mode==='login'&&step==='input'&&<button className={secondary} onClick={()=>finish(accounts.find(a=>a.phone===demo.phone)??demo)}>ورود سریع با حساب نمونه امین</button>}
    <div className="flex flex-wrap gap-2">{(['login','signup','otp','forgot'] as const).filter(v=>v!==mode||step!=='input').map(v=><button key={v} className={secondary} onClick={()=>switchTo(v)}>{titles[v]}</button>)}</div>
  </div>
}

export function AccountSettings({account,accounts,save,logout,notice}:{account:Account;accounts:Account[];save:(a:Account)=>void;logout:()=>void;notice:(v:string)=>void}){
  const [mode,setMode]=useState<'name'|'phone'|'email'|'password'>('name'),[next,setNext]=useState(''),[error,setError]=useState('')
  const labels={name:'نام کامل',phone:'شماره همراه',email:'ایمیل',password:'رمز عبور'}
  return <div className="grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
    <section className={box}><h2 className="text-lg font-extrabold">اطلاعات شخصی و امنیت</h2><div className="my-3 grid gap-1 text-sm text-muted"><p>{account.name}</p><p><bdi>{account.phone}</bdi> · همراه تأیید شده</p><p><bdi>{account.email}</bdi> · {account.emailVerified?'ایمیل تأیید شده':'ایمیل تأیید نشده'}</p></div>
      <div className="mb-4 flex flex-wrap gap-2">{(Object.keys(labels) as (keyof typeof labels)[]).map(k=><button key={k} className={mode===k?mainButton:secondary} aria-pressed={mode===k} onClick={()=>{setMode(k);setNext('');setError('')}}>{labels[k]}</button>)}</div>
      <form key={mode+next} noValidate className="grid gap-3" onSubmit={e=>{
        e.preventDefault();setError('')
        const data=new FormData(e.currentTarget),val=(k:string)=>String(data.get(k)??'').trim()
        if(next){
          if(latin(val('otp'))!==code){setError('کد تأیید درست نیست.');return}
          save({...account,[mode]:next,emailVerified:mode==='email'||account.emailVerified});setNext('');notice('اطلاعات حساب تأیید و به‌روزرسانی شد.');return
        }
        const value=mode==='phone'||mode==='email'?latin(val('value')).toLowerCase():val('value')
        if(mode==='name'){if(value.split(/\s+/).length<2){setError('نام و نام خانوادگی را وارد کنید.');return}save({...account,name:value});notice('نام ذخیره شد.');return}
        if(val('current')!==account.password){setError('رمز فعلی درست نیست.');return}
        if(mode==='password'){if(!validPass(value)||value!==val('repeat')){setError('رمز جدید باید حداقل ۸ نویسه و با تکرار آن یکسان باشد.');return}save({...account,password:value});e.currentTarget.reset();notice('رمز تغییر کرد.');return}
        if((mode==='phone'?!phoneValid(value):!emailValid(value))||accounts.some(a=>a.phone!==account.phone&&a[mode]===value)){setError('مقدار نامعتبر است یا قبلاً استفاده شده است.');return}
        setNext(value)
      }}>
        {next?<><p className="rounded-xl bg-[#f7efdf] p-3 text-sm">کد آزمایشی برای <bdi>{next}</bdi>: <b>۲۴۶۸۱۰</b></p><Label title="کد تأیید"><input autoFocus name="otp" inputMode="numeric" className={field} dir="ltr" maxLength={6}/></Label></>:<>
          <Label title={mode==='name'?'نام و نام خانوادگی':`${labels[mode]} جدید`}><input className={field} name="value" type={mode==='password'?'password':'text'} defaultValue={mode==='name'?account.name:mode==='email'?account.email:undefined} dir={mode==='name'?'rtl':'ltr'}/></Label>
          {mode!=='name'&&<Label title="رمز عبور فعلی"><input className={field} name="current" type="password" dir="ltr"/></Label>}
          {mode==='password'&&<Label title="تکرار رمز جدید"><input className={field} name="repeat" type="password" dir="ltr"/></Label>}
        </>}
        {error&&<p role="alert" className="text-sm text-[#993a2c]">{error}</p>}<button className={mainButton}>{next?'تأیید و ذخیره':mode==='phone'||mode==='email'?'دریافت کد آزمایشی':'ذخیره تغییرات'}</button>
      </form>
    </section>
    <section className={`${box} self-start`}><h2 className="text-lg font-extrabold">نشست‌های فعال</h2><p className="mt-1 text-sm text-muted">وضعیت دستگاه‌ها فقط در همین نمونه نمایش داده می‌شود.</p><div className="my-3 rounded-xl bg-[#e7f3ed] p-3 text-sm"><b>این مرورگر</b> · نشست فعلی</div>{account.extraSession&&<div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-ivory p-3 text-sm"><span>موبایل نمونه · نشست دیگر</span><button className={secondary} onClick={()=>{save({...account,extraSession:false});notice('نشست نمونه پایان یافت.')}}>پایان نشست</button></div>}<button className={secondary} onClick={logout}>خروج از حساب</button></section>
  </div>
}
