const SB_URL='https://vddymepaznnfcfbxsjsl.supabase.co';
const db=supabase.createClient(SB_URL,'sb_publishable_zsjS-Pf8DF2cPTwlGQfXpg_F6ljSnB7');
const CATS={invoice:'Invoices',support_invoice:'Support invoices',scope:'Scope of work',handover:'Handover letters'};
const $=id=>document.getElementById(id);
function h(tag,props,...kids){const e=document.createElement(tag);Object.assign(e,props);e.append(...kids.flat().filter(k=>k!==null&&k!==undefined&&k!==false));return e}
const money=n=>'₹'+Number(n||0).toLocaleString('en-IN');
const day=d=>d?new Date(d.length>10?d:d+'T00:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}):'-';
const daysLeft=d=>d?Math.max(0,Math.ceil((new Date(d+'T23:59:59')-Date.now())/864e5)):null;
function toast(t){const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(e.t);e.t=setTimeout(()=>e.hidden=true,4000)}
const ext=p=>p.split('.').pop().toLowerCase();
const fetchFile=async d=>{const {data,error}=await db.storage.from('documents').download(d.path);if(error)toast('Could not open the file. Try again.');return data};
async function download(d){const f=await fetchFile(d);if(!f)return;const a=h('a',{href:URL.createObjectURL(f),download:d.path.split('/').pop().replace(/^\d{13}-/,'')});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}
async function preview(d){
 const type={pdf:'application/pdf',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp'}[ext(d.path)];
 const dlg=$('pv'),view=h('div',{className:'view'},type?'Loading…':'No preview for this file type. Please download it.');
 dlg.replaceChildren(h('header',{},h('h2',{},d.title),h('div',{className:'row'},h('button',{onclick:()=>download(d)},'Download'),h('button',{className:'alt',onclick:()=>dlg.close()},'Close'))),view);
 dlg.showModal();if(!type)return;const f=await fetchFile(d);if(!f)return;
 const url=URL.createObjectURL(new Blob([f],{type}));view.replaceChildren(type==='application/pdf'?h('iframe',{src:url,title:d.title}):h('img',{src:url,alt:d.title}));
 dlg.onclose=()=>URL.revokeObjectURL(url)}
async function signIn(e){e.preventDefault();const {error}=await db.auth.signInWithPassword({email:$('em').value,password:$('pw').value});if(error)$('msg').textContent='Email or password is not correct.';else location.reload()}
const signOut=async()=>{await db.auth.signOut();location.href='/portal'};
