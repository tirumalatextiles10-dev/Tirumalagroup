let clients=[],docs=[],news=[],pays=[],page='dash',sel=null,tab='Details',q='',year='All time',show='Open';
const FIELDS=[['company','Company name','text',1],['contact_name','Contact person'],['phone','Phone'],['gstin','GSTIN'],['state_code','GST state code'],['address','Billing address'],['notice','Banner message to client']];
const field=([k,l,t='text',req],v)=>h('label',{},l,k==='address'?h('textarea',{name:k,rows:3,value:v??''}):h('input',{name:k,type:t,value:v??'',required:!!req,step:t==='number'?'0.01':''}));
const values=f=>{const o=Object.fromEntries(new FormData(f));for(const k in o)if(o[k]==='')o[k]=null;return o};
const check=r=>{if(r.error){toast(r.error.message);throw r.error}return r.data};
const fn=async body=>{const {data,error}=await db.functions.invoke('admin-users',{body});if(error){let m=error.message;try{m=(await error.context.json()).error||m}catch{}toast(m);throw error}return data};
const busy=work=>async e=>{e.preventDefault();const f=e.currentTarget,b=f.querySelector('button:not([type=button])')||f;b.disabled=true;try{await work(f)}catch(x){console.warn(x)}b.disabled=false};
const temp=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n%55]).join('');
const stat=(l,v)=>h('div',{className:'card stat'},h('small',{},l),h('b',{},v));
const nameOf=id=>clients.find(c=>c.id===id)?.company||'';
const open_=()=>docs.filter(d=>balance(d,pays)>0);
const gstPending=()=>docs.filter(d=>billable(d)&&d.amount&&!balance(d,pays)&&!docs.some(x=>x.pi_id===d.id)&&!invs.some(i=>i.document_id===d.id&&!i.cancelled));
const fy=d=>{const y=+d.slice(0,4)-(+d.slice(5,7)<4?1:0);return `FY ${y}-${String(y+1).slice(2)}`};
// money in: recorded payments, plus older invoices that have no PI
const received=()=>[...pays.map(p=>({c:p.customer_id,amount:p.amount,date:p.paid_on})),...docs.filter(d=>(d.category==='invoice'&&!d.pi_id&&d.status!=='due')||(billable(d)&&d.status==='paid'&&!pays.some(p=>p.document_id===d.id))).map(d=>({c:d.customer_id,amount:d.amount,date:d.doc_date}))];
async function load(){[clients,docs,news,pays]=(await Promise.all([db.from('customers').select('*').order('company'),db.from('documents').select('*').order('doc_date',{ascending:false}),db.from('updates').select('*').order('created_at',{ascending:false}),db.from('payments').select('*').order('paid_on')])).map(check);draw()}
function go(p,id=null,t='Details'){page=p;sel=id;tab=t;draw();scrollTo(0,0)}
const table=(heads,rows,empty)=>h('div',{className:'card scroll'},h('table',{},h('thead',{},h('tr',{},heads.map(x=>h('th',{},x)))),h('tbody',{},rows.map(([id,t,cells])=>h('tr',{className:'click',onclick:()=>go('client',id,t)},cells.map(x=>h('td',{},x)))))),!rows.length&&h('p',{className:'mut'},empty));
const tag=(text,warn)=>h('span',{className:'tag'+(warn?' due':'')},text);
const dueTable=()=>table(['Client','Document','Date','Total','Paid','Balance','Age'],open_().sort((a,b)=>a.doc_date.localeCompare(b.doc_date)).map(d=>[d.customer_id,'Billing',[nameOf(d.customer_id),d.title,day(d.doc_date),money(d.amount),money(paidOf(d,pays)),h('b',{},money(balance(d,pays))),Math.max(0,Math.floor((Date.now()-new Date(d.doc_date))/864e5))+' days']]),'Nothing is due.');

function dashboard(){
 const all=received(),years=['All time',...[...new Set(all.map(r=>fy(r.date)))].sort().reverse()],got=all.filter(r=>year==='All time'||fy(r.date)===year);
 const owed=cat=>open_().filter(d=>d.category===cat).reduce((s,d)=>s+balance(d,pays),0);
 const rows=clients.map(c=>({id:c.id,name:c.company,r:sum(got.filter(x=>x.c===c.id)),o:open_().filter(d=>d.customer_id===c.id).reduce((s,d)=>s+balance(d,pays),0)})).filter(x=>x.r+x.o>0).sort((a,b)=>b.r+b.o-a.r-a.o);
 const max=Math.max(1,...rows.map(x=>x.r+x.o));
 const months=[...Array(12)].map((_,i)=>{const d=new Date(new Date().getFullYear(),new Date().getMonth()-11+i,1),k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');return{label:d.toLocaleString('en-IN',{month:'short'}),v:sum(all.filter(r=>r.date.startsWith(k)))}}),top=Math.max(1,...months.map(x=>x.v));
 return [h('div',{className:'row between'},h('h1',{},'Dashboard'),h('select',{style:'width:auto',onchange:e=>{year=e.target.value;draw()}},years.map(y=>h('option',{value:y,selected:y===year},y)))),
  h('div',{className:'grid'},stat('Received',money(sum(got))),stat('PI balance due',money(owed('proforma'))),stat('Support due',money(owed('support_invoice'))),stat('Invoices waiting',String(gstPending().length))),
  h('div',{className:'card bars'},h('div',{className:'row between'},h('h2',{},'Client turnover'),h('small',{},h('span',{className:'key in'}),'Received',h('span',{className:'key owe'}),'Due')),rows.map(x=>h('div',{className:'barrow',onclick:()=>go('client',x.id,'Billing')},h('span',{},x.name),h('div',{className:'track'},h('i',{className:'in',style:`width:${x.r/max*100}%`}),h('i',{className:'owe',style:`width:${x.o/max*100}%`})),h('small',{},money(x.r)+(x.o?` · ${money(x.o)} due`:'')))),!rows.length&&h('p',{className:'mut'},'Record a PI and payments to see this chart.')),
  h('div',{className:'card'},h('h2',{},'Money received, last 12 months'),h('div',{className:'cols'},months.map(x=>h('div',{},h('small',{},x.v?'₹'+Intl.NumberFormat('en-IN',{notation:'compact'}).format(x.v):''),h('i',{style:`height:${x.v/top*150}px`}),h('small',{},x.label))))),
  h('h2',{},'Payments due'),dueTable()];
}
function billingPage(){
 const list=docs.filter(d=>d.category==='proforma'&&(show==='All'||(show==='Open'?balance(d,pays)>0:gstPending().includes(d))));
 return [h('h1',{},'PI & payments'),h('div',{className:'row'},['Open','GST pending','All'].map(x=>h('button',{className:x===show?'':'alt',onclick:()=>{show=x;draw()}},x))),
  table(['Client','PI','Date','Total','Paid','Balance','Status'],list.map(d=>{const b=balance(d,pays),p=paidOf(d,pays);return[d.customer_id,'Billing',[nameOf(d.customer_id),d.title,day(d.doc_date),money(d.amount),money(p),money(b),b?tag(p?'Part paid':'Unpaid',true):docs.some(x=>x.pi_id===d.id)?tag('GST issued'):tag('GST pending',true)]]}),'No proforma invoices here.')];
}
function supportPage(){
 const month=new Date().toLocaleDateString('en-CA').slice(0,7);
 return [h('h1',{},'Support'),table(['Client','Complimentary support','Monthly','This month','Support due'],clients.map(c=>{const l=daysLeft(c.free_support_ends),mine=docs.filter(d=>d.customer_id===c.id&&d.category==='support_invoice'),now=mine.filter(d=>d.doc_date.startsWith(month)),owe=mine.reduce((s,d)=>s+balance(d,pays),0);
  return[c.id,'Billing',[c.company,l===null?'-':l?`${l} days left`:'Ended '+day(c.free_support_ends),money(c.monthly_amount),now.length?tag(now.some(d=>balance(d,pays))?'Due':'Paid',now.some(d=>balance(d,pays))):l?h('small',{},'Not needed yet'):tag('Not raised',true),owe?tag(money(owe)+' due',true):'-']]}),'No clients yet.')];
}
function clientsPage(){
 const box=h('div'),rows=()=>box.replaceChildren(table(['Client','Support left','Monthly','Due','Files'],clients.filter(x=>(x.company+' '+x.email).toLowerCase().includes(q)).map(c=>{const l=daysLeft(c.free_support_ends),o=open_().filter(d=>d.customer_id===c.id).reduce((s,d)=>s+balance(d,pays),0);return[c.id,'Details',[h('div',{},h('b',{},c.company),h('br'),h('small',{},c.email||'')),l===null?'-':l?l+' days':'Ended',money(c.monthly_amount),tag(o?money(o):'Clear',o),String(docs.filter(d=>d.customer_id===c.id).length)]]}),'No clients found.'));
 rows();return [h('h1',{},'Clients'),h('input',{type:'search',placeholder:'Search clients',value:q,oninput:e=>{q=e.target.value.toLowerCase();rows()}}),box];
}
function addPage(){
 return [h('h1',{},'Add client'),h('form',{className:'card form',onsubmit:busy(async f=>{const {email,password,...c}=values(f);c.folder=c.company.toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,30)+'-'+Date.now().toString(36).slice(-5);const r=await fn({action:'create',email,password,customer:c});prompt('Client created. Copy this login and send it privately:',email+' / '+password);page='client';sel=r.id;tab='Details';await load()})},
  h('label',{},'Login email',h('input',{name:'email',type:'email',required:true})),h('label',{},'Temporary password',h('input',{name:'password',value:temp(),minLength:8,required:true})),FIELDS.map(x=>field(x)),h('div',{className:'wide'},h('button',{},'Create client')))];
}
async function upload(c,file,row){
 if(!confirm(`Upload "${file.name}" to ${c.company}?`))return false;
 const path=`${c.folder}/${row.category}/${Date.now()}-${file.name.replace(/[^\w.-]+/g,'-').replace(/\.{2,}/g,'.')}`;
 const fail=m=>{alert('Upload failed: '+m+(/fetch|load failed|network/i.test(m)?'\n\nIf the file is in iCloud or OneDrive, download it to your Mac first, then try again.':''));return false};
 const up=await db.storage.from('documents').upload(path,file);
 if(up.error)return fail(up.error.message);
 const r=await db.from('documents').insert({...row,path,customer_id:c.id,title:row.title||file.name,doc_date:row.doc_date||undefined});
 if(r.error){await db.storage.from('documents').remove([path]);return fail(r.error.message)}
 toast('Uploaded.');return true;
}
const fileInput=()=>h('input',{name:'file',type:'file',required:true,accept:'.pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.xls,.xlsx'});
const today=()=>new Date().toLocaleDateString('en-CA');
function billingTab(c){
 const list=docs.filter(d=>d.customer_id===c.id&&billable(d));
 const remove=async p=>{if(!confirm(`Remove the payment of ${money(p.amount)}?`))return;check(await db.from('payments').delete().eq('id',p.id));await load()};
 if(!list.length)return h('div',{className:'card mut'},'Upload a proforma or support invoice under Documents to start tracking payments.');
 return list.map(d=>{const due=balance(d,pays),gst=docs.some(x=>x.pi_id===d.id);
  return h('div',{className:'card'},h('div',{className:'row between'},h('div',{},h('h2',{},d.title),h('small',{},CATS[d.category]+' · '+day(d.doc_date))),h('button',{className:'alt',onclick:()=>preview(d)},'Preview')),h('div',{style:'margin:14px 0'},billing(d,pays,docs,remove)),
   due>0&&h('form',{className:'form',onsubmit:busy(async f=>{check(await db.from('payments').insert({...values(f),customer_id:c.id,document_id:d.id}));toast('Payment recorded.');await load()})},
    h('label',{},'Date received',h('input',{name:'paid_on',type:'date',value:today(),required:true})),h('label',{},'Amount (₹)',h('input',{name:'amount',type:'number',step:'0.01',min:'0.01',max:due,value:due,required:true})),h('label',{},'Method',h('select',{name:'method'},METHODS.map(x=>h('option',{},x)))),h('label',{},'Cheque / UTR no.',h('input',{name:'reference'})),h('label',{},'Note',h('input',{name:'note'})),h('div',{className:'wide'},h('button',{},'Record payment'))),
   d.category==='proforma'&&!due&&!gst&&h('form',{className:'form',onsubmit:busy(async f=>{if(await upload(c,f.file.files[0],{category:'invoice',title:f.title_.value,pi_id:d.id,amount:d.amount}))await load()})},h('label',{},'GST invoice number',h('input',{name:'title_',required:true})),h('label',{},'GST invoice file',fileInput()),h('div',{className:'wide'},h('button',{},'Upload GST invoice'))))});
}
function documentsTab(c){
 const list=docs.filter(d=>d.customer_id===c.id),types={scope:'Scope of work',proforma:'Proforma invoice (PI)',support_invoice:'Support invoice',invoice:'GST invoice (older work, no PI)',handover:'Handover letter'};
 return [h('form',{className:'card form',onsubmit:busy(async f=>{const o=values(f);delete o.file;if(billable(o)&&!(+o.amount>0)){toast('Enter the total amount for a PI or support invoice.');return}if(await upload(c,f.file.files[0],o))await load()})},
   h('label',{},'Type',h('select',{name:'category'},Object.entries(types).map(([k,v])=>h('option',{value:k},v)))),h('label',{},'Number / title',h('input',{name:'title'})),h('label',{},'File',fileInput()),h('label',{},'Date',h('input',{name:'doc_date',type:'date'})),h('label',{},'Total incl. GST (₹)',h('input',{name:'amount',type:'number',step:'0.01'})),h('div',{className:'wide'},h('button',{},'Upload for '+c.company))),
  h('div',{className:'card scroll'},h('table',{},h('tbody',{},list.map(d=>h('tr',{},h('td',{},h('b',{},d.title),h('br'),h('small',{},CATS[d.category]+' · '+day(d.doc_date))),h('td',{},d.amount?money(d.amount):''),h('td',{},h('div',{className:'row'},h('button',{className:'alt',onclick:()=>preview(d)},'Preview'),h('button',{className:'red',onclick:async()=>{if(!confirm('Delete '+d.title+'?'))return;const r=await db.from('documents').delete().eq('id',d.id);if(r.error){toast(r.error.code==='23503'?'Remove its payments or GST invoice first.':r.error.message);return}await db.storage.from('documents').remove([d.path]);await load()}},'Delete'))))))),!list.length&&h('p',{className:'mut'},'No documents yet.'))];
}
function clientPage(c){
 let view;
 if(tab==='Details')view=h('form',{className:'card form',onsubmit:busy(async f=>{const o=values(f);o.show_amount=f.show.checked;delete o.show;check(await db.from('customers').update(o).eq('id',c.id));toast('Saved.');await load()})},FIELDS.map(x=>field(x,c[x[0]])),h('label',{className:'row wide'},h('input',{type:'checkbox',name:'show',checked:c.show_amount}),'Show monthly amount to this client'),h('div',{className:'wide'},h('button',{},'Save changes')));
 if(tab==='Billing')view=billingTab(c);
 if(tab==='Documents')view=documentsTab(c);
 if(tab==='Updates')view=[h('form',{className:'card form',onsubmit:busy(async f=>{check(await db.from('updates').insert({...values(f),customer_id:c.id}));toast('Posted.');await load()})},h('label',{className:'wide'},'Title',h('input',{name:'title',required:true})),h('label',{className:'wide'},'Details',h('textarea',{name:'body',rows:3})),h('div',{},h('button',{},'Post update'))),
  news.filter(u=>u.customer_id===c.id).map(u=>h('div',{className:'card row between'},h('div',{},h('b',{},u.title),h('p',{},u.body||''),h('small',{},day(u.created_at))),h('button',{className:'red',onclick:async()=>{check(await db.from('updates').delete().eq('id',u.id));await load()}},'Delete')))];
 if(tab==='Account')view=h('div',{className:'card row'},h('button',{onclick:async()=>{const p=temp();if(!confirm('Set a new password for '+c.company+'?'))return;await fn({action:'password',id:c.id,password:p});prompt('Copy the new password and send it privately:',p)}},'Reset password'),h('button',{className:'red',onclick:async()=>{if(prompt('This removes the login, files and payment records. Type the company name to confirm:')!==c.company)return;await fn({action:'delete',id:c.id});page='clients';sel=null;await load()}},'Delete client'));
 return [h('div',{},h('small',{},c.email||''),h('h1',{},c.company)),h('div',{className:'row'},['Details','Billing','Documents','Updates','Account'].map(t=>h('button',{className:t===tab?'':'alt',onclick:()=>go('client',c.id,t)},t))),view];
}
function draw(){
 const pages={dash:'Dashboard',clients:'Clients',billing:'PI & payments',support:'Support',new:'Add client'},on=page==='client'?'clients':page,n=gstPending().length;
 $('side').replaceChildren(h('a',{className:'logo',href:'/'},'Tirumala'),...Object.entries(pages).map(([k,v])=>h('button',{className:k===on?'on':'',onclick:()=>go(k)},v+(k==='billing'&&n?` (${n})`:''))),h('button',{className:'out',onclick:()=>signOut()},'Sign out'));
 const c=clients.find(x=>x.id===sel),view={dash:dashboard,clients:clientsPage,billing:billingPage,support:supportPage,new:addPage,client:()=>c?clientPage(c):clientsPage()}[page]();
 $('main').replaceChildren(...[view].flat(3).filter(Boolean));
}
(async()=>{$('login').onsubmit=signIn;const session=await getSession();if(!session){$('auth').hidden=false;return}
 if(!(await db.rpc('is_admin')).data){location.replace('/portal');return}$('app').hidden=false;try{await load()}catch(e){console.warn(e);$('main').replaceChildren(h('div',{className:'card'},'Could not load your data. Check that 4-billing.txt has been run, then refresh.'),h('button',{onclick:()=>signOut()},'Sign out'))}})();

let cfg={},counters=[];
const fyNow=()=>{const t=today(),y=+t.slice(0,4)-(+t.slice(5,7)<4?1:0);return String(y%100).padStart(2,'0')+'-'+String((y+1)%100).padStart(2,'0')};
async function load(){
 const r=await db.rpc('raise_support_bills');if(r.error)toast(r.error.message);
 const all=(await Promise.all([db.from('customers').select('*').order('company'),db.from('documents').select('*').order('doc_date',{ascending:false}),db.from('updates').select('*').order('created_at',{ascending:false}),db.from('payments').select('*').order('paid_on'),db.from('tax_invoices').select('*'),db.from('settings').select('*'),db.from('inv_counter').select('*'),db.from('pi_counter').select('*'),db.from('support_log').select('*')])).map(check);
 [clients,docs,news,pays,invs]=all;cfg=all[5][0];counters=all[6];piCounts=all[7];logs=all[8];clients.forEach(c=>applyTerms(c,docs));draw()}
async function generate(d){const n=check(await db.rpc('make_invoice',{doc:d.id}));toast(n?'Invoice '+n+' created.':'Add the billing address under Details, then try again.');await load()}
function billingPage(){
 const list=docs.filter(d=>billable(d)&&(show==='All'||(show==='Open'?balance(d,pays)>0:gstPending().includes(d))));
 return [h('h1',{},'Payments & dues'),h('div',{className:'row'},['Open','Waiting for invoice','All'].map(x=>h('button',{className:x===show?'':'alt',onclick:()=>{show=x;draw()}},x))),
  table(['Client','Bill','Type','Date','Total','Paid','Balance'],list.map(d=>[d.customer_id,'Billing',[nameOf(d.customer_id),d.title,d.category==='proforma'?'PI':'Support',day(d.doc_date),money(d.amount),money(paidOf(d,pays)),tag(money(balance(d,pays)),balance(d,pays)>0)]]),'Nothing here.')];
}
function billingTab(c){
 const list=docs.filter(d=>d.customer_id===c.id&&billable(d));
 const remove=async p=>{if(!confirm(`Remove the payment of ${money(p.amount)}?`))return;check(await db.from('payments').delete().eq('id',p.id));await load()};
 if(!list.length)return h('div',{className:'card mut'},'Upload a proforma invoice under Documents to start tracking payments.');
 return list.map(d=>{const due=balance(d,pays);
  return h('div',{className:'card'},h('div',{className:'row between'},h('div',{},h('h2',{},d.title),h('small',{},CATS[d.category]+' · '+day(d.doc_date))),(d.path||d.data)&&h('button',{className:'alt',onclick:()=>viewRow(piRow(d,c))},'View')),h('div',{style:'margin:14px 0'},billing(d,pays,docs,remove)),
   gstPending().includes(d)&&h('button',{onclick:()=>generate(d)},'Generate tax invoice'),
   due>0&&h('form',{className:'form',onsubmit:busy(async f=>{if(!confirm(`Record ${money(f.amount.value)} from ${c.company}? Full payment creates the tax invoice.`))return;check(await db.from('payments').insert({...values(f),customer_id:c.id,document_id:d.id}));toast('Payment recorded.');await load()})},
    h('label',{},'Date received',h('input',{name:'paid_on',type:'date',value:today(),required:true})),h('label',{},'Amount (₹)',h('input',{name:'amount',type:'number',step:'0.01',min:'0.01',max:due,value:due,required:true})),h('label',{},'Method',h('select',{name:'method'},METHODS.map(x=>h('option',{},x)))),h('label',{},'Cheque / UTR no.',h('input',{name:'reference'})),h('label',{},'Note',h('input',{name:'note'})),h('div',{},h('button',{},'Record payment'))));});
}
function documentsTab(c){
 const list=docs.filter(d=>d.customer_id===c.id),types={scope:'Scope of work',proforma:'Proforma invoice (PI)',invoice:'Older tax invoice (already issued)',handover:'Handover letter'};
 return [h('form',{className:'card form',onsubmit:busy(async f=>{const o=values(f);delete o.file;if(o.category==='proforma'){if(!(+o.amount>0)){toast('Enter the PI total.');return}o.title=o.title||nextPiNo()}if(await upload(c,f.file.files[0],o))await load()})},
   h('label',{},'Type',h('select',{name:'category'},Object.entries(types).map(([k,v])=>h('option',{value:k},v)))),h('label',{},`Number / title (next PI: ${nextPiNo()})`,h('input',{name:'title'})),h('label',{},'File',fileInput()),h('label',{},'Date',h('input',{name:'doc_date',type:'date'})),h('label',{},'Total incl. GST (₹)',h('input',{name:'amount',type:'number',step:'0.01'})),h('div',{},h('button',{},'Upload for '+c.company))),
  h('div',{className:'card scroll'},h('table',{},h('tbody',{},list.map(d=>h('tr',{},h('td',{},h('b',{},d.title),h('br'),h('small',{},CATS[d.category]+' · '+day(d.doc_date))),h('td',{},d.amount?money(d.amount):''),h('td',{},h('div',{className:'row'},d.path&&h('button',{className:'alt',onclick:()=>preview(d)},'Preview'),h('button',{className:'red',onclick:async()=>{if(!confirm('Delete '+d.title+'?'))return;const r=await db.from('documents').delete().eq('id',d.id);if(r.error){toast(r.error.code==='23503'?'Remove its payments or invoice first.':r.error.message);return}if(d.path)await db.storage.from('documents').remove([d.path]);await load()}},'Delete'))))))),!list.length&&h('p',{className:'mut'},'No documents yet.'))];
}
function invoicesPage(){
 return [h('h1',{},'Invoices'),invoiceList(invoiceRows(invs,docs),nameOf,async i=>{if(!confirm(`Cancel ${i.number}? The number stays used. Remove the payment afterwards if it was entered wrongly.`))return;check(await db.from('tax_invoices').update({cancelled:true}).eq('id',i.id));await load()})];
}
function settingsPage(){
 const fy_=fyNow(),next=(counters.find(x=>x.fy===fy_)?.last_no||0)+1;
 const box=(k,l,rows)=>h('label',{className:rows?'wide':''},l,rows?h('textarea',{name:k,rows,value:cfg[k]}):h('input',{name:k,value:cfg[k],required:true}));
 return [h('h1',{},'Invoice settings'),h('form',{className:'card form',onsubmit:busy(async f=>{const o=values(f),n=+o.next;delete o.next;o.gst_on_top=o.gst_on_top==='yes';check(await db.from('settings').update(o).eq('id',true));if(n>next)check(await db.from('inv_counter').upsert({fy:fy_,last_no:n-1}));toast('Saved.');await load()})},
  box('seller_name','Company name'),box('seller_gstin','GSTIN'),box('seller_address','Address',2),box('inv_prefix','Invoice number prefix'),h('label',{},`Next number for ${fy_}`,h('input',{name:'next',type:'number',min:next,value:next})),box('description','Service description'),box('hsn','HSN / SAC'),
  h('label',{},'Monthly support amounts',h('select',{name:'gst_on_top'},h('option',{value:'yes',selected:cfg.gst_on_top},'Add 18% GST on top'),h('option',{value:'no',selected:!cfg.gst_on_top},'Already include GST'))),box('terms','Terms & conditions',5),h('div',{className:'wide'},h('button',{},'Save settings')))];
}
function draw(){
 const pages={dash:'Dashboard',clients:'Clients',billing:'Proforma invoices',invoices:'Invoices',new:'Add client',settings:'Settings'},on=page==='client'?'clients':page,n=gstPending().length;
 $('side').replaceChildren(h('a',{className:'logo',href:'/'},'Tirumala'),...Object.entries(pages).map(([k,v])=>h('button',{className:k===on?'on':'',onclick:()=>go(k)},v+(k==='billing'&&n?` (${n})`:''))),themePicker(),h('button',{className:'out',onclick:()=>signOut()},'Sign out'));
 const c=clients.find(x=>x.id===sel),view={dash:dashboard,clients:clientsPage,billing:billingPage,invoices:invoicesPage,new:addPage,settings:settingsPage,client:()=>c?clientPage(c):clientsPage()}[page]();
 $('main').replaceChildren(...[view].flat(3).filter(Boolean));
}

let piCounts=[],piShow='Due';
const piNext=()=>(piCounts.find(x=>x.fy===fyNow())?.last_no||0)+1;
const nextPiNo=()=>`${cfg.pi_prefix}/${String(piNext()).padStart(3,'0')}/${fyNow()}`;
const invFor=d=>invs.find(i=>i.document_id===d.id&&!i.cancelled);
const monthName=m=>new Date(m+'T00:00:00').toLocaleDateString('en-IN',{month:'long',year:'numeric'});
function receive(d){
 const c=clients.find(x=>x.id===d.customer_id),due=balance(d,pays),dlg=$('pv'),err=h('small',{role:'alert'});dlg.onclose=null;
 dlg.replaceChildren(h('header',{},h('h2',{},`${d.title} · ${c.company}`),h('button',{className:'alt',onclick:()=>dlg.close()},'Close')),
  h('form',{className:'form',style:'padding:18px',onsubmit:busy(async f=>{const r=await db.from('payments').insert({...values(f),customer_id:c.id,document_id:d.id});if(r.error){err.textContent=r.error.message;return}dlg.close();await load();const i=invFor(d);toast(i?`Payment saved. Tax invoice ${i.number} created.`:balance(d,pays)?'Part payment saved.':'Paid. Add the billing address to create the invoice.')})},
   h('label',{},'Date received',h('input',{name:'paid_on',type:'date',value:today(),required:true})),h('label',{},'Amount (₹)',h('input',{name:'amount',type:'number',step:'0.01',min:'0.01',max:due,value:due,required:true})),h('label',{},'Method',h('select',{name:'method'},METHODS.map(x=>h('option',{},x)))),h('label',{},'Cheque / UTR no.',h('input',{name:'reference'})),h('div',{},h('button',{},'Mark received')),err));
 dlg.showModal()}
function billingPage(){
 const all=docs.filter(billable).sort((a,b)=>b.doc_date.localeCompare(a.doc_date)||b.title.localeCompare(a.title));
 const list=all.filter(d=>piShow==='All'||(piShow==='Due'?balance(d,pays)>0:!balance(d,pays)));
 const picked=new Set(),boxes=[],bulk=h('button',{disabled:true},'Download selected');
 const pick=(b,d)=>{b.checked?picked.add(d):picked.delete(d);bulk.disabled=!picked.size};
 bulk.onclick=async()=>{bulk.disabled=true;try{const out=[];for(const d of picked)out.push(await rowFile(piRow(d,clients.find(c=>c.id===d.customer_id))));saveBlob(zip(out),'proforma-invoices.zip')}catch(e){toast('Could not prepare the download.')}bulk.disabled=false};
 const rows=list.map(d=>{const c=clients.find(x=>x.id===d.customer_id),due=balance(d,pays),inv=invFor(d),box=h('input',{type:'checkbox',onchange:()=>pick(box,d)});boxes.push([box,d]);
  return h('tr',{},h('td',{},box),h('td',{},h('b',{},d.title),h('br'),h('small',{},day(d.doc_date))),h('td',{},c?.company||''),h('td',{},d.period?'Support, '+monthName(d.period):'Project'),h('td',{},money(d.amount)),h('td',{},money(paidOf(d,pays))),h('td',{},h('b',{},money(due))),h('td',{},tag(due?(paidOf(d,pays)?'Part paid':'Due'):inv?inv.number:'Paid',due>0)),
   h('td',{},h('div',{className:'row'},due>0&&h('button',{onclick:()=>receive(d)},'Mark received'),gstPending().includes(d)&&h('button',{onclick:()=>generate(d)},'Create invoice'),h('button',{className:'alt',onclick:()=>viewRow(piRow(d,c))},'View'),
    !paidOf(d,pays)&&h('button',{className:'red',onclick:async()=>{if(!confirm('Delete '+d.title+'?'))return;check(await db.from('documents').delete().eq('id',d.id));if(d.path)await db.storage.from('documents').remove([d.path]);await load()}},'Delete'))))});
 const month=today().slice(0,7)+'-01',now=new Date();
 const plan=clients.map(c=>{const end=c.free_support_ends,has=docs.some(d=>d.customer_id===c.id&&d.period===month);
  let next='-';
  if(!c.monthly_amount)next='Set a monthly amount';else if(end){const a=new Date(now.getFullYear(),now.getMonth()+1,1),b=new Date(+end.slice(0,4),+end.slice(5,7),1);next=day((a>b?a:b).toLocaleDateString('en-CA'))}
  return h('tr',{},h('td',{},c.company),h('td',{},day(end)),h('td',{},money(c.monthly_amount)),h('td',{},next),h('td',{},has?tag('This month raised'):!!c.monthly_amount&&daysLeft(end)===0&&h('button',{className:'alt',onclick:async()=>{if(!confirm(`Raise a support PI to ${c.company} for ${monthName(month)}?`))return;check(await db.rpc('create_support_pi',{client:c.id,month}));await load()}},'Raise for '+monthName(month))))});
 const table_=(head,body)=>h('div',{className:'card scroll'},h('table',{},h('thead',{},h('tr',{},head.map(x=>h('th',{},x)))),h('tbody',{},body)));
 return [h('h1',{},'Proforma invoices'),h('div',{className:'grid'},stat('Total due',money(all.reduce((s,d)=>s+balance(d,pays),0))),stat('PIs awaiting payment',String(all.filter(d=>balance(d,pays)).length))),
  h('div',{className:'row between'},h('div',{className:'row'},['Due','Paid','All'].map(x=>h('button',{className:x===piShow?'':'alt',onclick:()=>{piShow=x;draw()}},x)),h('button',{className:'alt',onclick:()=>{boxes.forEach(([b,d])=>{b.checked=true;pick(b,d)})}},'Select all')),bulk),
  table_(['','PI no. / date','Client','For','Total','Paid','Due','Status',''],rows),!rows.length&&h('p',{className:'mut'},'No PIs here.'),
  ...supportPlan()];
}
function settingsPage(){
 const fy_=fyNow(),next=(counters.find(x=>x.fy===fy_)?.last_no||0)+1;
 const box=(k,l,rows)=>h('label',{className:rows?'wide':''},l,rows?h('textarea',{name:k,rows,value:cfg[k]}):h('input',{name:k,value:cfg[k],required:true}));
 return [h('h1',{},'Invoice settings'),h('form',{className:'card form',onsubmit:busy(async f=>{const o=values(f),n=+o.next,p=+o.next_pi;delete o.next;delete o.next_pi;o.gst_on_top=o.gst_on_top==='yes';check(await db.from('settings').update(o).eq('id',true));if(n>next)check(await db.from('inv_counter').upsert({fy:fy_,last_no:n-1}));if(p!==piNext())check(await db.from('pi_counter').upsert({fy:fy_,last_no:p-1}));toast('Saved.');await load()})},
  box('seller_name','Company name'),box('seller_gstin','GSTIN'),box('seller_address','Address',2),
  box('pi_prefix','PI number prefix'),h('label',{},`Next PI number for ${fy_}`,h('input',{name:'next_pi',type:'number',min:1,value:piNext()})),box('inv_prefix','Invoice number prefix'),h('label',{},`Next invoice number for ${fy_}`,h('input',{name:'next',type:'number',min:next,value:next})),box('description','Service description'),box('hsn','HSN / SAC'),
  h('label',{},'Monthly support amounts',h('select',{name:'gst_on_top'},h('option',{value:'yes',selected:cfg.gst_on_top},'Add 18% GST on top'),h('option',{value:'no',selected:!cfg.gst_on_top},'Already include GST'))),box('terms','Terms & conditions',5),h('div',{className:'wide'},h('button',{},'Save settings')))];
}

let logs=[];
const ymd=d=>d.toLocaleDateString('en-CA');
function supportPlan(){
 const now=new Date(),cur=ymd(new Date(now.getFullYear(),now.getMonth(),1)),nxt=ymd(new Date(now.getFullYear(),now.getMonth()+1,1));
 const skip=async(c,month)=>{check(await db.from('support_log').upsert({customer_id:c.id,month,skipped:true}));toast('Skipped '+monthName(month)+'.');await load()};
 const unskip=async(c,month)=>{check(await db.from('support_log').delete().eq('customer_id',c.id).eq('month',month));await load()};
 const raise=async(c,month,list)=>{const std=monthlyOf(list),v=prompt(`${c.company}, ${monthName(month)}: amount to bill (change it to override)`,std);if(v===null)return;if(!(+v>0)){toast('Enter a number above 0.');return}check(await db.rpc('create_support_pi',{client:c.id,month,custom:+v===std?null:+v}));await load()};
 const cell=(c,month,current)=>{const pi=docs.find(d=>d.customer_id===c.id&&d.period===month),log=logs.find(l=>l.customer_id===c.id&&l.month===month),list=terms(docs,c.id).filter(d=>d.support_ends<(current?today():month));
  if(pi)return tag(pi.title);
  if(log?.skipped)return h('div',{className:'row'},h('small',{},'Skipped'),h('button',{className:'alt',onclick:()=>unskip(c,month)},'Undo'));
  if(!monthlyOf(list))return h('small',{},terms(docs,c.id).length?'Complimentary':'No handover terms');
  return h('div',{className:'row'},current?h('button',{onclick:()=>raise(c,month,list)},'Raise'):h('small',{},c.auto_support?'Automatic':'Manual'),h('button',{className:'alt',onclick:()=>skip(c,month)},'Skip'))};
 return [h('h2',{},'Monthly support'),h('div',{className:'card scroll'},h('table',{},h('thead',{},h('tr',{},['Client','Per month','Automatic',monthName(cur),monthName(nxt)].map(x=>h('th',{},x)))),h('tbody',{},clients.map(c=>h('tr',{},h('td',{},c.company),h('td',{},money(c.monthly_amount)),
  h('td',{},h('input',{type:'checkbox',checked:c.auto_support,ariaLabel:'Automatic support PI for '+c.company,onchange:async e=>{check(await db.from('customers').update({auto_support:e.target.checked}).eq('id',c.id));await load()}})),h('td',{},cell(c,cur,true)),h('td',{},cell(c,nxt,false)))))))];
}
function termsEditor(end,rows){
 const list=h('div',{className:'bars'}),total=h('b'),date=h('input',{type:'date',value:end||''});
 const read=()=>[...list.children].map(r=>({name:r.children[0].value.trim(),amount:+r.children[1].value})).filter(x=>x.name&&x.amount>0);
 const count=()=>total.textContent='Total per month: '+money(sum(read()));
 const add=(n='',a='')=>{const r=h('div',{className:'row line'},h('input',{placeholder:'Tracker name, e.g. Fabric tracker',value:n,oninput:count}),h('input',{type:'number',step:'0.01',min:'0',placeholder:'₹ a month',value:a,oninput:count}),h('button',{type:'button',className:'red',onclick:()=>{r.remove();count()}},'Remove'));list.append(r)};
 (rows?.length?rows:[{}]).forEach(x=>add(x.name,x.amount));count();
 return {el:h('div',{className:'wide bars'},h('label',{},'Complimentary support until',date),h('b',{},'Monthly support breakup'),list,h('div',{className:'row between'},h('button',{type:'button',className:'alt',onclick:()=>add()},'Add tracker'),total)),
  get:()=>({support_ends:date.value||null,breakup:read()})};
}
function editTerms(d){
 const dlg=$('pv'),ed=termsEditor(d.support_ends,d.breakup),err=h('small',{role:'alert'});dlg.onclose=null;
 dlg.replaceChildren(h('header',{},h('h2',{},'Support terms: '+d.title),h('button',{className:'alt',onclick:()=>dlg.close()},'Close')),h('form',{className:'form',style:'padding:18px',onsubmit:busy(async()=>{const t=ed.get();if(t.breakup.length&&!t.support_ends){err.textContent='Choose the complimentary support end date.';return}const r=await db.from('documents').update(t).eq('id',d.id);if(r.error){err.textContent=r.error.message;return}dlg.close();toast('Support terms saved.');await load()})},ed.el,h('div',{},h('button',{},'Save terms')),err));
 dlg.showModal();
}
function documentsTab(c){
 const list=docs.filter(d=>d.customer_id===c.id),types={scope:'Scope of work',proforma:'Proforma invoice (PI)',invoice:'Older tax invoice (already issued)',handover:'Handover letter'};
 const ed=termsEditor();ed.el.hidden=true;
 const money_=[h('label',{},'Total incl. GST (₹)',h('input',{name:'amount',type:'number',step:'0.01'}))];
 return [h('form',{className:'card form',onsubmit:busy(async f=>{const cat=f.category.value,o={category:cat,title:f.title_.value,doc_date:f.doc_date.value||null,amount:f.amount.value||null};
   if(cat==='proforma'){if(!(+o.amount>0)){toast('Enter the PI total.');return}o.title=o.title||nextPiNo()}
   if(cat==='handover'){const t=ed.get();if(t.breakup.length&&!t.support_ends){toast('Choose the complimentary support end date.');return}Object.assign(o,t);o.amount=null}
   if(await upload(c,f.file.files[0],o))await load()})},
   h('label',{},'Type',h('select',{name:'category',onchange:e=>{ed.el.hidden=e.target.value!=='handover';money_[0].hidden=!ed.el.hidden}},Object.entries(types).map(([k,v])=>h('option',{value:k},v)))),h('label',{},`Number / title (next PI: ${nextPiNo()})`,h('input',{name:'title_'})),h('label',{},'File',fileInput()),h('label',{},'Date',h('input',{name:'doc_date',type:'date'})),money_,ed.el,h('div',{className:'wide'},h('button',{},'Upload for '+c.company))),
  h('div',{className:'card scroll'},h('table',{},h('tbody',{},list.map(d=>h('tr',{},h('td',{},h('b',{},d.title),h('br'),h('small',{},CATS[d.category]+' · '+day(d.doc_date)),d.category==='handover'&&h('div',{},h('small',{},d.support_ends?`Complimentary until ${day(d.support_ends)} · then ${money(sum(d.breakup||[]))} a month`:'No support terms yet'))),h('td',{},d.amount?money(d.amount):''),h('td',{},h('div',{className:'row'},d.category==='handover'&&h('button',{onclick:()=>editTerms(d)},'Support terms'),(d.path||d.data)&&h('button',{className:'alt',onclick:()=>viewRow(piRow(d,c))},'View'),h('button',{className:'red',onclick:async()=>{if(!confirm('Delete '+d.title+'?'))return;const r=await db.from('documents').delete().eq('id',d.id);if(r.error){toast(r.error.code==='23503'?'Remove its payments or invoice first.':r.error.message);return}if(d.path)await db.storage.from('documents').remove([d.path]);await load()}},'Delete'))))))),!list.length&&h('p',{className:'mut'},'No documents yet.'))];
}
