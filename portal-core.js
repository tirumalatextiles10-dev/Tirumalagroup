const SB_URL='https://vddymepaznnfcfbxsjsl.supabase.co';
const db=supabase.createClient(SB_URL,'sb_publishable_zsjS-Pf8DF2cPTwlGQfXpg_F6ljSnB7',{auth:{storageKey:'ta_auth'}});
const CATS={scope:'Scope of work',proforma:'Proforma invoices',invoice:'GST invoices',support_invoice:'Support bills',handover:'Handover letters'};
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
// sign out after 1 hour without activity
const IDLE=60*60*1000;let leaving=false;
const stamp=()=>localStorage.setItem('ta_last',Date.now());
const stale=()=>Date.now()-Number(localStorage.getItem('ta_last')||0)>IDLE;
async function signOut(why){
 if(leaving)return;leaving=true;document.body.style.visibility='hidden';
 try{await Promise.race([db.auth.signOut({scope:'local'}),new Promise(r=>setTimeout(r,3000))])}catch(e){}
 ['ta_auth','ta_auth-code-verifier','ta_last'].forEach(k=>localStorage.removeItem(k));
 location.replace('/portal'+(why==='idle'?'?idle':''))}
async function getSession(){
 if(location.search==='?idle')$('msg').textContent='You were signed out after 1 hour of inactivity. Please sign in again.';
 const {data:{session}}=await db.auth.getSession();if(!session)return null;
 if(stale()){await signOut('idle');return new Promise(()=>{})}
 let last=0;const active=()=>{if(stale())return signOut('idle');if(Date.now()-last>5000){last=Date.now();stamp()}};
 ['pointerdown','keydown','mousemove','scroll','touchstart'].forEach(n=>addEventListener(n,active,{passive:true,capture:true}));
 const check=()=>stale()&&signOut('idle');setInterval(check,15000);addEventListener('focus',check);document.addEventListener('visibilitychange',check);
 addEventListener('storage',e=>{if(e.key==='ta_auth'&&!e.newValue)location.replace('/portal')});
 return session}
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
addEventListener('unhandledrejection',()=>toast('Something went wrong. Refresh the page and try again.'));
async function signIn(e){e.preventDefault();const b=e.target.querySelector('button');b.disabled=true;$('msg').textContent='';
 const {error}=await db.auth.signInWithPassword({email:$('em').value.trim(),password:$('pw').value});
 if(error){b.disabled=false;$('msg').textContent=error.status===400?'Email or password is not correct.':'Could not reach the server. Please try again.'}else{stamp();location.replace(location.pathname)}}

const METHODS=['NEFT','RTGS','IMPS','UPI','Cheque','Cash','Card','Other'];
const sum=a=>a.reduce((s,x)=>s+Number(x.amount||0),0);
const billable=d=>d.category==='proforma'||d.category==='support_invoice';
const paidOf=(d,pays)=>sum(pays.filter(p=>p.document_id===d.id))||(d.status==='paid'?Number(d.amount||0):0);
const balance=(d,pays)=>billable(d)?Math.max(0,Number(d.amount||0)-paidOf(d,pays)):0;
function billing(d,pays,docs,remove){
 const paid=paidOf(d,pays),due=balance(d,pays),list=pays.filter(p=>p.document_id===d.id),gst=docs.find(x=>x.pi_id===d.id);
 return h('div',{},h('div',{className:'row between'},h('span',{},`Paid ${money(paid)} of ${money(d.amount)}`),h('span',{className:'tag'+(due?' due':'')},!due?'Fully paid':paid?'Part paid':'Unpaid')),
  h('div',{className:'prog'},h('i',{style:`width:${d.amount?Math.min(100,paid/d.amount*100):0}%`})),due>0&&h('b',{},'Balance '+money(due)),
  list.length>0&&h('div',{className:'scroll'},h('table',{},h('thead',{},h('tr',{},['Date','Method','Chq / UTR no.','Amount'].map(x=>h('th',{},x)))),h('tbody',{},list.map(p=>h('tr',{},h('td',{},day(p.paid_on)),h('td',{},p.method),h('td',{},p.reference||'-',p.note&&h('small',{},' '+p.note)),h('td',{},money(p.amount)),remove&&h('td',{},h('button',{className:'red',onclick:()=>remove(p)},'Remove')))))) ),
  (()=>{const i=invs.find(x=>x.document_id===d.id&&!x.cancelled);return i?h('button',{className:'alt',onclick:()=>viewRow({no:i.number,inv:i})},'View tax invoice '+i.number):gst?h('button',{className:'alt',onclick:()=>preview(gst)},'View GST invoice'):h('p',{className:'mut'},due?'Your tax invoice is created automatically after full payment':'Tax invoice pending')})())}

let invs=[];
const THEMES={forest:'#8fc7a2',beach:'#8fd6dc',mountain:'#b3b9e8',snow:'#b9dcf5'};
const pref=(k,d)=>localStorage.getItem(k)||d;
function applyTheme(){const r=document.documentElement;r.dataset.theme=pref('ta_theme','forest');r.dataset.mode=pref('ta_mode',matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}
applyTheme();
function themePicker(){const set=(k,v)=>{localStorage.setItem(k,v);applyTheme();draw()},r=document.documentElement;
 return h('div',{className:'themes'},Object.entries(THEMES).map(([n,c])=>h('button',{className:r.dataset.theme===n?'on':'',style:'background:'+c,title:n+' theme',ariaLabel:n+' theme',onclick:()=>set('ta_theme',n)})),h('button',{className:'mode',onclick:()=>set('ta_mode',r.dataset.mode==='dark'?'light':'dark')},r.dataset.mode==='dark'?'Light':'Dark'))}

// support terms live on handover letters
const terms=(docs,cid)=>docs.filter(d=>d.customer_id===cid&&d.category==='handover'&&d.support_ends);
const monthlyOf=list=>sum(list.flatMap(d=>d.breakup||[]));
const applyTerms=(c,docs)=>{const t=terms(docs,c.id);c.free_support_ends=t.map(d=>d.support_ends).sort().pop()||null;c.monthly_amount=monthlyOf(t)};
const planCard=(list,showAmount)=>h('div',{className:'card'},h('h2',{},'Your support plan'),list.map(d=>{const left=daysLeft(d.support_ends);return h('div',{style:'margin-top:16px'},
 h('div',{className:'row between'},h('b',{},d.title),h('span',{className:'tag'+(left?'':' due')},left?`Complimentary: ${left} days left`:'Paid support since '+day(d.support_ends))),h('small',{},'Complimentary until '+day(d.support_ends)),
 (d.breakup||[]).length>0&&h('table',{},h('tbody',{},d.breakup.map(x=>h('tr',{},h('td',{},x.name),h('td',{},showAmount?money(x.amount)+' a month':'Included'))),showAmount&&h('tr',{},h('td',{},h('b',{},'Total before GST')),h('td',{},h('b',{},money(sum(d.breakup))+' a month'))))))}));
