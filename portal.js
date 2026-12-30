
let me,pays=[],docs=[],news=[],tab='home';
const docCard=d=>billable(d)?h('article',{className:'card doc wide'},h('div',{className:'row between'},h('div',{},h('h2',{},d.title),h('small',{},day(d.doc_date))),(d.path||d.data)&&h('div',{className:'row'},h('button',{onclick:()=>viewRow(piRow(d,me))},'View'),h('button',{className:'alt',onclick:()=>saveRow(piRow(d,me))},'Download'))),h('div',{style:'margin-top:14px'},billing(d,pays,docs))):h('article',{className:'card doc'},h('div',{className:'thumb',onclick:()=>preview(d)},ext(d.path).toUpperCase()),h('h2',{},d.title),h('small',{},day(d.doc_date)+(d.amount?' · '+money(d.amount):'')),h('div',{className:'row',style:'margin-top:12px'},h('button',{onclick:()=>preview(d)},'Preview'),h('button',{className:'alt',onclick:()=>download(d)},'Download')));
const grid=(list,empty)=>list.length?h('div',{className:'grid'},list.map(docCard)):h('div',{className:'card mut'},empty);
const stat=(label,value,note,cls='')=>h('div',{className:'card stat '+cls},h('small',{},label),h('b',{},value),h('small',{},note));
function draw(){
 $('side').replaceChildren(h('a',{className:'logo',href:'/'},'Tirumala'),...Object.entries({home:'Overview',pay:'Payments & dues',invoices:'Invoices',docs:'Documents',account:'Account'}).map(([k,v])=>h('button',{className:k===tab?'on':'',onclick:()=>{tab=k;draw()}},v)),themePicker(),h('button',{className:'out',onclick:()=>signOut()},'Sign out'));
 const m=$('main');
 if(tab==='home'){const end=me.free_support_ends,left=daysLeft(end),due=docs.reduce((s,d)=>s+balance(d,pays),0);
  const hero=stat('Complimentary support',left===null?'-':left?left+(left===1?' day left':' days left'):'Ended',end?(left?'Until ':'Ended on ')+day(end):'Starts after your handover','hero');
  if(left)hero.append(h('div',{className:'bar'},h('i',{style:`width:${Math.min(100,left/365*100)}%`})));
  m.replaceChildren(...[h('div',{},h('small',{},'Welcome back'),h('h1',{},me.company)),...docs.filter(d=>balance(d,pays)>0).map(d=>h('div',{className:'card row between owing'},h('b',{},money(balance(d,pays))+' due on '+d.title),h('button',{onclick:()=>{tab='pay';draw()}},'View'))),me.notice&&h('div',{className:'card'},me.notice),
   h('div',{className:'grid'},hero,!!(me.show_amount&&me.monthly_amount)&&stat('Monthly support',money(me.monthly_amount),'After complimentary support'),stat('Amount due',money(due),due?'See proforma and support invoices':'Nothing pending')),
   news.length>0&&h('div',{className:'card'},h('h2',{},'Updates'),news.map(u=>h('p',{style:'margin-top:14px'},h('b',{},u.title),h('br'),u.body||'',h('br'),h('small',{},day(u.created_at))))),
   terms(docs,me.id).length>0&&planCard(terms(docs,me.id),me.show_amount),h('h2',{},'Recent documents'),grid(docs.slice(0,4),'Your documents will appear here.')].filter(Boolean));
 }else if(tab==='account'){const np=h('input',{type:'password',minLength:8,required:true,autocomplete:'new-password'});
  m.replaceChildren(h('h1',{},'Account'),h('form',{className:'card form',onsubmit:async e=>{e.preventDefault();const {error}=await db.auth.updateUser({password:np.value});toast(error?error.message:'Password changed.');if(!error)np.value=''}},h('label',{},'New password (8 or more characters)',np),h('div',{className:'wide'},h('button',{},'Save password'))));
 }else if(tab==='pay'){const list=docs.filter(billable);m.replaceChildren(h('h1',{},'Payments & dues'),...(list.length?list.map(docCard):[h('div',{className:'card mut'},'Nothing to pay yet.')]));
 }else if(tab==='invoices')m.replaceChildren(h('h1',{},'Invoices'),invoiceList(invoiceRows(invs,docs),false));
 else m.replaceChildren(h('h1',{},'Documents'),...['scope','proforma','handover'].flatMap(k=>[h('h2',{},CATS[k]),grid(docs.filter(d=>d.category===k&&d.path).map(d=>({...d,category:k==='proforma'?'file':k})),'Nothing here yet.')]));
}
(async()=>{$('login').onsubmit=signIn;const session=await getSession();if(!session){$('auth').hidden=false;return}
 if((await db.rpc('is_admin')).data){location.replace('/admin');return}
 const id=session.user.id;const [c,d,u,p,i]=await Promise.all([db.from('customers').select('*').eq('id',id).single(),db.from('documents').select('*').eq('customer_id',id).order('doc_date',{ascending:false}),db.from('updates').select('*').eq('customer_id',id).order('created_at',{ascending:false}),db.from('payments').select('*').eq('customer_id',id).order('paid_on'),db.from('tax_invoices').select('*').eq('customer_id',id)]);
 $('app').hidden=false;if(c.error||d.error){$('main').replaceChildren(h('div',{className:'card'},'Your account is not ready yet. Please call 8100888810.'),h('button',{onclick:()=>signOut()},'Sign out'));return}
 me=c.data;docs=d.data;applyTerms(me,docs);news=u.data||[];pays=p.data||[];invs=i.data||[];draw()})();
