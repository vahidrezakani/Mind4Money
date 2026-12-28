import type {Attachment} from './org-assistant-model'
const limit=1_000_000,decoder=new TextDecoder()
function xml(s:string){const d=new DOMParser().parseFromString(s,'application/xml');if(d.querySelector('parsererror'))throw Error('XML');return d}
function nodes(d:Document|Element,name:string){return [...d.getElementsByTagNameNS('*',name)]}
// Extract selected Office XML entries from a bounded ZIP central directory. No executable content is read.
async function office(file:File){
 const buf=await file.arrayBuffer(),v=new DataView(buf),bytes=new Uint8Array(buf);let end=buf.byteLength-22
 while(end>=Math.max(0,buf.byteLength-65557)&&v.getUint32(end,true)!==0x06054b50)end--
 if(end<0||v.getUint32(end,true)!==0x06054b50)throw Error('zip')
 const count=v.getUint16(end+10,true);let offset=v.getUint32(end+16,true);const entries=new Map<string,{method:number;compressed:number;size:number;start:number}>()
 for(let i=0;i<Math.min(count,3000);i++){if(offset+46>buf.byteLength||v.getUint32(offset,true)!==0x02014b50)throw Error('zip');const nameLen=v.getUint16(offset+28,true),extra=v.getUint16(offset+30,true),comment=v.getUint16(offset+32,true),name=decoder.decode(bytes.slice(offset+46,offset+46+nameLen));entries.set(name,{method:v.getUint16(offset+10,true),compressed:v.getUint32(offset+20,true),size:v.getUint32(offset+24,true),start:v.getUint32(offset+42,true)});offset+=46+nameLen+extra+comment}
 const read=async(name:string)=>{const e=entries.get(name);if(!e)return '';if(e.size>limit||e.compressed>limit||e.start+30>buf.byteLength)throw Error('size');const start=e.start+30+v.getUint16(e.start+26,true)+v.getUint16(e.start+28,true);if(start+e.compressed>buf.byteLength)throw Error('zip');const raw=bytes.slice(start,start+e.compressed);if(e.method===0)return decoder.decode(raw);if(e.method!==8)throw Error('compression');const reader=new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();let total=0;const chunks:Uint8Array[]=[];while(true){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>limit){await reader.cancel();throw Error('size')}chunks.push(value)}return chunks.map(x=>decoder.decode(x,{stream:true})).join('')+decoder.decode()}
 if(file.name.toLowerCase().endsWith('.docx')){const d=xml(await read('word/document.xml'));return nodes(d,'p').map(p=>nodes(p,'t').map(t=>t.textContent).join('')).join('\n').slice(0,18000)}
 const shared=await read('xl/sharedStrings.xml'),strings=shared?nodes(xml(shared),'si').map(x=>nodes(x,'t').map(t=>t.textContent).join('')):[]
 const result:string[]=[];for(const name of [...entries.keys()].filter(x=>/^xl\/worksheets\/sheet\d+\.xml$/.test(x)).slice(0,4)){const d=xml(await read(name));result.push(name.split('/').pop()??name);for(const row of nodes(d,'row').slice(0,60)){result.push(nodes(row,'c').slice(0,24).map(c=>{const val=nodes(c,'v')[0]?.textContent??'';return (c.getAttribute('r')??'')+': '+(c.getAttribute('t')==='s'?strings[Number(val)]??'':c.getAttribute('t')==='inlineStr'?nodes(c,'t').map(t=>t.textContent).join(''):val)}).join(' | '))}}
 return result.join('\n').slice(0,18000)
}
export async function inspectAttachment(file:File):Promise<Attachment>{
 const out={name:file.name,size:file.size,type:file.type,note:'فایل فقط در نشست مرورگر باقی می‌ماند.'}
 if(file.size>8*1024*1024)return {...out,note:'حداکثر حجم هر فایل ۸ مگابایت است.'}
 try{
  if(/\.(txt|csv|tsv|json|md)$/i.test(file.name)){const text=(await file.slice(0,limit).text()).slice(0,18000);return {...out,text,note:'نمونه متن / داده استخراج شد.'}}
  if(/\.(docx|xlsx)$/i.test(file.name)){const text=await office(file);return {...out,text,note:text?'متن یا مقادیر ذخیره‌شده استخراج شد؛ فرمول‌ها اجرا نمی‌شوند.':'متن قابل استخراج نیست.'}}
  return {...out,note:/\.pdf$/i.test(file.name)?'PDF در نسخه محلی استخراج نمی‌شود؛ متن را کپی و ارسال کنید.':file.type.startsWith('image/')?'تصویر پیوست شد؛ OCR یا تحلیل تصویر فعال نیست.':'محتوای این نوع فایل قابل استخراج نیست.'}
 }catch{return {...out,note:'استخراج محدود محتوا ممکن نشد؛ متن را کپی کنید.'}}
}
