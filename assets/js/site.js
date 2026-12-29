
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const V="",CL_="";
// poster = same name, .jpg
const vw=(src,t,s,extra="")=>`<div class="vw rv"><video muted loop playsinline preload="none" src="${src}" ${extra}></video><div><div class="vt">${t}</div><p>${s}</p></div></div>`;
// ===== NAV + FOOTER =====
const U=k=>k=="home"?"/":"/"+k;
const PG=[["home","Home"],["industries","Industries"],["solutions","Solutions"],["website-development","Websites"],["clients","Clients"],["about","About"],["contact","Contact"],["portal","Client Login"]];
$("#nav").innerHTML=`<b>TIRUMALA AUTOMATION</b>`+PG.map(p=>`<a href="${U(p[0])}" data-p="${p[0]}">${p[1]}</a>`).join("")+`<button id="th" aria-label="Switch light or dark mode" onclick="toggleTheme()"></button><a class="btn" href="/contact" style="color:#fff">Get Demo</a><button id="bg" aria-label="Menu" onclick="$('#nav').classList.toggle('o')">☰</button>`;
$("#ft").innerHTML=`<footer><div class="serif" style="font:500 26px 'Cormorant Garamond';color:var(--leaf);margin-bottom:8px">Tirumala Automation</div><p>Excel AI OS · QR &amp; Scanning · Power Apps · Built on Microsoft</p><p style="margin-top:12px"><a href="/">Home</a><a href="/industries">Industries</a><a href="/solutions">Solutions</a><a href="/clients">Clients</a><a href="/about">About</a><a href="/contact">Contact</a></p><p style="margin-top:6px"><a href="/excel-automation-garment-factory-kolkata">Excel automation</a><a href="/qr-code-inventory-garment-factory">QR code inventory</a><a href="/power-apps-garment-manufacturing">Power Apps</a><a href="/garment-production-tracking-excel">Production tracking</a><a href="/garment-costing-bom-excel">Costing &amp; BOM</a><a href="/website-development-b2b">B2B websites</a><a href="/guides">Guides</a><a href="/privacy">Privacy</a></p><p style="margin-top:12px"><a href="https://wa.me/918100888810?text=Hi%20Tirumala%2C%20I%20want%20a%20live%20demo%20for%20my%20factory.%20(WEB)">WhatsApp +91 81008 88810</a><a href="tel:+918100888810">Call</a><a href="mailto:sales@tirumala-automation.com">sales@tirumala-automation.com</a><a href="https://www.instagram.com/tirumala.automation/">@tirumala.automation</a></p></footer>`;
// ===== DATA =====
const CL=[["V-Fabrica","v-fabrica",20,36,1,"Apparel manufacturer, Kolkata"],["Dear To Dad","dear-to-dad",47,24,1,"Kidswear & family apparel"],["Gyro Kraft","gyro-kraft",72,42,1,"Garment manufacturing"],["Uniwaves Creations LLP","uniwaves-creations",38,68,1,"Import-export garments"],["Aarav Apparels","aarav-apparels",13,74,0,"Sample name"],["Nandi Knits","nandi-knits",84,20,0,"Sample name"],["Shree Threads","shree-threads",62,78,0,"Sample name"],["Kaveri Garments","kaveri-garments",86,68,0,"Sample name"]];
const DEMOS=["Order & production tracking","QR piece-by-piece scanning","Live inventory & reports"];
const MODS=[["🖨","Printing Sample Job Card","Auto PDF"],["🪡","Embroidery Bulk Job Card","Live Sync"],["📋","PPM File Addition","Timeline"],["📊","KPI Per Merchant","Real-time"],["🔄","Buyer Sample Conversion","Auto Calc"],["📈","Auto Daily Production Report","09:00 AM"],["🔴","Automated Red Alerts","WhatsApp"],["🧵","Trims Card","Shortage Detect"],["📦","BOM Sheet","Auto Calc"],["💰","Quoted vs Actual Costing","Variance"],["🏭","Job Worker Capacity","Live Booking"],["📦","Free vs Booked Stock","Real-time"],["🔧","Accessory Inventory","Low Stock Alert"],["👥","Attendance & Payroll","Auto Calc"],["🔮","Forecast Analysis","AI Predict"],["📅","Planning vs Actual","Variance"],["💎","Costing Module","Multi-currency"]];
const STEPS=[["📱","Mobile Entry — Power Apps","Floor staff enter data on Android. It syncs live to SharePoint.","▶ PowerApps.Submit(ProductionForm)\n→ Sync to SharePoint: 847 records\n→ Excel trigger: FIRED ✓"],["⚡","Excel Macro Fires — VBA","The VBA engine cascades formulas, validates stock and refreshes KPIs.","Sub Auto_ERP_Sync()\n  Call RefreshAllKPIs\n  Call ValidateStock\nEnd Sub — COMPLETE ✓"],["🧠","AI Logic Layer","A rule engine spots delays, shortages and variances in milliseconds.","🔴 RISK: Order B — 14 days behind\n⚠ STOCK: Thread #40 — 2,400m short\n→ Alert sent to MD + Merchant"],["📄","PDF Auto-Generated","Boardroom-ready reports build and distribute themselves.","📄 Daily_KPI_Report.pdf — 12 pages\n✓ Sent to 5 recipients — 09:14 AM"],["💬","WhatsApp Alert","Managers get instant alerts: production, stock, KPI breaches.","✓ WhatsApp API: Connected\n→ MD: “Order B — Day 14 Critical”\n✓ Delivered 09:14:38 AM"]];
const IND=[["Garment Manufacturing","🧵","From PO to dispatch, every piece tracked.",["PO, BOM and trims planning","Cutting → stitching → finishing %","Piece-by-piece QR scanning","Buyer-wise costing and reports","Red alerts on WhatsApp"],"assets/videos/industries/garment-industry.mp4"],["Furniture Manufacturing","🪑","Workshop stages, materials and finished units in one view.",["Cut-lists and material planning","Carpentry → polish → upholstery stages","QR tag on every finished unit","Dispatch and stock alerts","Job-worker capacity and payouts"],"assets/videos/industries/furniture-industry.mp4"],["Interior Designers","🏠","Projects, BOQs, vendors and client approvals without the chaos.",["Project and site progress tracker","BOQ and quotation automation","Vendor and payment follow-ups","Client approval dashboards","Material delivery scheduling"],"assets/videos/industries/interior-industry.mp4"]];
const $r=(id,h)=>{const e=document.getElementById(id);if(e)e.innerHTML=h};
// ===== HOME / SHARED RENDERS =====
$r("chips",CL.map(c=>`<a class="chip" href="/clients?c=${c[1]}">${c[0]}</a>`).join(""));
$r("indg",IND.map(i=>`<a class="card rv" href="/industries#${i[0].split(' ')[0]}"><i>${i[1]}</i><h3>${i[0]}</h3><p>${i[2]}</p><span class="tag">Explore →</span></a>`).join(""));
$r("steps",STEPS.map((s,i)=>`<button class="${i?'':'on'}" onclick="stp(${i})">${s[0]} ${s[1].split(' — ')[0]}</button>`).join(""));
function stp(i){$$("#steps button").forEach((b,j)=>b.classList.toggle("on",i==j));const s=STEPS[i];$r("stbody",`<h3>${s[1]}</h3><p style="color:var(--mut);margin-top:6px">${s[2]}</p><div class="code">${s[3]}</div>`)}
if($("#steps"))stp(0);
// chaos → magic slider
const CM=["“Where is PO #4362?”","Sticky-note follow-ups","One whiteboard, five people","Dozens of versions of truth","Priorities in red marker"];let cm=0;
$r("cmtabs",CM.map((c,i)=>`<button class="${i?'':'on'}" onclick="cmSet(${i})">Desk 0${i+1}</button>`).join(""));
function cmSet(i){cm=i;$$("#cmtabs button").forEach((b,j)=>b.classList.toggle("on",i==j));$("#cmA").src=`assets/images/compare/chaos_${i+1}.jpg`;$("#cmB").src=`assets/images/compare/magic_${i+1}.jpg`;$("#cmT").textContent=CM[i]}
if($("#cmA"))cmSet(0);
// ===== SOLUTIONS =====
function mods(q=""){$r("mg",MODS.filter(m=>m[1].toLowerCase().includes(q.toLowerCase())).map(m=>`<div class="card"><i>${m[0]}</i><h3 style="font-size:22px">${m[1]}</h3><span class="tag">${m[2]}</span></div>`).join(""))}
if($("#mg"))mods();
const ROWS=[["TA-001","Buyer A","Polo Shirt","12,000","On Track"],["TA-002","Buyer B","Slim Trouser","8,500","Delayed"],["TA-003","Buyer C","Crew Sweatshirt","15,200","Complete"],["TA-004","Buyer A","Dry-fit Shorts","22,000","At Risk"],["TA-005","Buyer B","Linen Shirt","6,800","In Progress"]];
function role(r){$$("#roles button").forEach(b=>b.classList.toggle("on",b.textContent==r));$r("rt","<tr><th>ORDER</th><th>BUYER</th><th>STYLE</th><th>QTY</th><th>STATUS</th></tr>"+ROWS.filter(x=>r=="Admin"||x[1]==r).map(x=>`<tr>${x.map(c=>`<td>${c}</td>`).join("")}</tr>`).join(""))}
if($("#roles")){$r("roles",["Admin","Buyer A","Buyer B"].map(r=>`<button onclick="role('${r}')">${r}</button>`).join(""));role("Admin")}
$r("flow",[["Generate QR","Excel creates a unique QR for every piece."],["Print & tag","Labels go on each piece, bundle or unit."],["Scan one by one","Scan with a phone or scanner, straight into Excel."],["Inventory updates","Stock, stage and reports refresh live."]].map((s,i)=>`<div class="step ${i?'':'on'}" onclick="hl(${i})"><b>0${i+1}</b><h3>${s[0]}</h3><p>${s[1]}</p></div>`).join(""));
function hl(i){$$(".step").forEach((e,j)=>e.classList.toggle("on",i==j))}
$r("qr",Array.from({length:121},(_,i)=>`<s class="${(i*7+i%5)%3?'':'o'}"></s>`).join(""));
let n=0;if($("#scanBtn"))$("#scanBtn").onclick=()=>{n++;$("#cnt").textContent=String(n).padStart(4,"0");hl(n%4)};
$r("films",[["Automated Fabric Order Generation","Enter buyer quantity once. POs generate themselves.","assets/videos/films/film-fabric-order.mp4"],["Accessory Pending Intelligence","Delayed trims flagged in real time.","assets/videos/films/film-accessory-pending.mp4"],["One Update. Entire Factory Synced.","Every department refreshes at once.","assets/videos/films/film-one-update-synced.mp4"],["Approve From Anywhere","Approve costing from your phone.","assets/videos/films/film-approve-anywhere.mp4"]].map(f=>vw(V+f[2],f[0],f[1])).join(""));
// ===== INDUSTRIES =====
$r("indrows",IND.map(i=>`<div class="row rv" id="${i[0].split(' ')[0]}"><div><div class="eye">${i[1]} INDUSTRY</div><h2>${i[0]}</h2><p class="lead">${i[2]}</p><ul>${i[3].map(x=>`<li>${x}</li>`).join("")}</ul></div>${vw(V+i[4],i[0]+" — in action","Full-exposure demo")}</div>`).join(""));
// ===== CLIENTS =====
$r("cg",CL.map((c,i)=>`<div class="card rv" style="cursor:pointer" onclick="openC(${i})"><img class="logo" loading="lazy" decoding="async" width="64" height="64" src="assets/images/clients/client-${c[1]}-logo.png" alt="${c[0]}"><h3>${c[0]}</h3><p>${c[5]}</p><span class="tag">3 DEMO VIDEOS →</span></div>`).join(""));
function openC(i){const c=CL[i];$("#mt").textContent=c[0];$("#mp").textContent="Three demonstrations of how their team manages everything successfully.";$("#mv").innerHTML=DEMOS.map((d,k)=>vw(`assets/videos/clients/client-${c[1]}-demo${k+1}.mp4`,d,`Demo ${k+1} · ${c[0]}`)).join("");$("#modal").classList.add("open");vwatch($("#mv"));gtag("event","view_client",{client:c[0]});$$("#mv .rv").forEach(e=>e.classList.add("in"))}
// ===== FORM (custom UI → Google Form) =====
const FORM_URL="https://docs.google.com/forms/d/e/1FAIpQLScdPOQdb_aj-woQo2IqZi9gFISwVHESTA-zJxtmuS_sW2WMgw/formResponse";
const ENTRY={name:"entry.XXXX1",phone:"entry.XXXX2",email:"entry.XXXX3",industry:"entry.XXXX4",msg:"entry.XXXX5"};
if($("#gf"))$("#gf").onsubmit=e=>{e.preventDefault();const d=new FormData(e.target),b=new FormData();
 if(Object.values(ENTRY).some(v=>v.includes("XXXX"))){open("https://wa.me/918100888810?text="+encodeURIComponent(`Hi Tirumala, I'm ${d.get("name")} (${d.get("industry")}). ${d.get("msg")} Phone: ${d.get("phone")}`));return}
 for(const k in ENTRY)b.append(ENTRY[k],d.get(k)||"");
 fetch(FORM_URL,{method:"POST",mode:"no-cors",body:b}).finally(()=>{[...$("#gf").children].forEach(x=>x.style.display="none");$("#ok").style.display="block"})};
// ===== MOTION =====
const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add("in");x.target.querySelectorAll(".bar i").forEach(b=>b.style.width=b.dataset.w+"%")}}),{threshold:.1});
$$(".rv").forEach(e=>io.observe(e));
$$("[data-n]").forEach(el=>{let t=+el.dataset.n,v=0;const s=setInterval(()=>{v+=Math.ceil(t/40);if(v>=t){v=t;clearInterval(s)}el.textContent=v},30)});


// ===== CLIENT NETWORK MAP =====
function drawMap(){const m=$("#map");if(!m||!m.clientWidth)return;const W=m.clientWidth,H=m.clientHeight,cx=W/2,cy=H/2,mob=W<700,P={};
 const act=[],oth=[];CL.forEach((c,i)=>(c[4]?act:oth).push(i));
 act.forEach((i,k)=>{const a=(-135+k*90)*Math.PI/180;P[i]=[cx+Math.cos(a)*W*.27,cy+Math.sin(a)*H*(mob?.2:.24)]});
 oth.forEach((i,k)=>{const a=(-90+k*90)*Math.PI/180;P[i]=[cx+Math.cos(a)*W*(mob?.36:.39),cy+Math.sin(a)*H*(mob?.4:.42)]});
 let g=`<svg width="${W}" height="${H}"><defs><linearGradient id="lg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${W}" y2="0"><stop offset="0" stop-color="#4F8367"/><stop offset=".5" stop-color="#B8975A"/><stop offset="1" stop-color="#4F8367"/></linearGradient></defs>`;
 g+=`<ellipse class="orbf" cx="${cx}" cy="${cy}" rx="${W*.15}" ry="${H*.16}"/><ellipse class="orb" cx="${cx}" cy="${cy}" rx="${W*.27}" ry="${H*.24}"/><ellipse class="orb" cx="${cx}" cy="${cy}" rx="${W*.39}" ry="${H*.42}"/>`;
 act.forEach((i,k)=>{const q=P[act[(k+1)%act.length]];g+=`<line class="mesh" x1="${P[i][0]}" y1="${P[i][1]}" x2="${q[0]}" y2="${q[1]}"/>`});
 CL.forEach((c,i)=>{const[x,y]=P[i],mx=(cx+x)/2,my=(cy+y)/2,dx=x-cx,dy=y-cy,d=`M${cx} ${cy}Q${mx-dy*.18} ${my+dx*.18} ${x} ${y}`;
  g+=`<path id="ln${i}" class="ln ${c[4]?'a':'o'}" d="${d}"/>`;
  g+=`<circle r="${c[4]?4:2.5}" fill="${c[4]?'#B8975A':'#7FA88C'}"><animateMotion dur="${3+i%3}s" begin="-${i}s" repeatCount="indefinite" path="${d}"/></circle>`;
  if(c[4])g+=`<circle r="9" fill="#B8975A" opacity=".18"><animateMotion dur="${3+i%3}s" begin="-${i}s" repeatCount="indefinite" path="${d}"/></circle>`});
 $("#mapsvg").innerHTML=g+"</svg>";
 $("#mappins").innerHTML=CL.map((c,i)=>`<div class="pw" style="left:${P[i][0]}px;top:${P[i][1]}px"><button class="pn ${c[4]?'real':''}" onclick="openC(${i})" onmouseenter="hot(${i},1)" onmouseleave="hot(${i},0)"><i class="av">${c[0].split(" ").slice(0,2).map(w=>w[0]).join("")}<img src="assets/images/clients/client-${c[1]}-logo.png" alt="" onerror="this.remove()"></i><span><b>${c[0]}</b><small>${c[5]}</small></span></button></div>`).join("")}
function hot(i,on){const l=document.getElementById("ln"+i);if(l)l.classList.toggle("hot",!!on)}
addEventListener("resize",drawMap);
const mp=$("#map");if(mp)mp.addEventListener("mousemove",e=>{const r=mp.getBoundingClientRect();mp.style.setProperty("--mx",((e.clientX-r.left)/r.width-.5)*2);mp.style.setProperty("--my",((e.clientY-r.top)/r.height-.5)*2)});
// ===== PREMIUM MOTION =====
if(!$("#pg"))document.body.insertAdjacentHTML("afterbegin",'<div id="pg"></div><div id="orbs"><i></i><i></i></div>');
addEventListener("scroll",()=>{$("#pg").style.width=(scrollY/((document.documentElement.scrollHeight-innerHeight)||1)*100)+"%"});
document.addEventListener("mousemove",e=>{const c=e.target.closest&&e.target.closest(".card");if(!c)return;const r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;c.style.setProperty("--x",x+"px");c.style.setProperty("--y",y+"px");c.style.setProperty("--ry",(x/r.width-.5)*6+"deg");c.style.setProperty("--rx",-(y/r.height-.5)*6+"deg")});
document.addEventListener("mouseout",e=>{const c=e.target.closest&&e.target.closest(".card");if(c){c.style.setProperty("--rx","0deg");c.style.setProperty("--ry","0deg")}});


// ===== VIDEOS: start automatically when visible, pause when off screen =====
const vo=new IntersectionObserver(es=>es.forEach(x=>{const v=x.target;if(x.isIntersecting){v.muted=true;v.play().catch(()=>{})}else v.pause()}),{threshold:.25});
function vwatch(r){r.querySelectorAll("video").forEach(v=>{v.muted=true;v.loop=true;v.playsInline=true;v.removeAttribute("controls");v.removeAttribute("poster");vo.observe(v)})}
vwatch(document);
// ===== THEME: follows the device (light/dark), with a manual switch =====
const dm=matchMedia("(prefers-color-scheme:dark)");
const isDark=()=>{const t=document.documentElement.dataset.theme;return t?t=="dark":dm.matches};
const icon=()=>{const b=$("#th");if(b)b.textContent=isDark()?"☀":"☾"};
function toggleTheme(){const n=isDark()?"light":"dark";document.documentElement.dataset.theme=n;try{localStorage.setItem("tt_theme",n)}catch(e){}icon()}
if(dm.addEventListener)dm.addEventListener("change",()=>{try{if(!localStorage.getItem("tt_theme"))icon()}catch(e){icon()}});icon();
// ===== GOOGLE ANALYTICS 4 =====
const GA_ID="G-6E9EJV5XW4";window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}
if(!GA_ID.includes("XXXX")){gtag("js",new Date());gtag("config",GA_ID);const loadGA=()=>setTimeout(()=>{const g=document.createElement("script");g.async=1;g.src="https://www.googletagmanager.com/gtag/js?id="+GA_ID;document.head.appendChild(g)},300);document.readyState=="complete"?loadGA():addEventListener("load",loadGA)}
document.addEventListener("click",e=>{const a=e.target.closest("a");if(!a)return;const h=a.getAttribute("href")||"";
 if(h.includes("wa.me"))gtag("event","whatsapp_click");else if(h.startsWith("mailto"))gtag("event","email_click");else if(h.includes("instagram"))gtag("event","instagram_click");else if(a.classList.contains("btn")&&/demo/i.test(a.textContent))gtag("event","cta_demo_click",{page:document.body.dataset.p})});
if($("#gf"))$("#gf").addEventListener("submit",()=>gtag("event","generate_lead",{form:"contact"}));
// ===== PAGE INIT =====
const PGID=document.body.dataset.p;
$$("#nav a[data-p]").forEach(a=>a.classList.toggle("on",a.dataset.p==PGID));
$$(".f").forEach(f=>{const l=f.querySelector("label"),i=f.querySelector("input,select,textarea");if(l&&i)i.setAttribute("aria-label",l.textContent.trim())});
if(PGID=="clients"){drawMap();const q=new URLSearchParams(location.search).get("c"),i=CL.findIndex(c=>c[1]==q);if(i>=0)openC(i)}
if(location.hash){const t=document.getElementById(decodeURIComponent(location.hash.slice(1)));if(t)setTimeout(()=>t.scrollIntoView({behavior:"smooth"}),200)}

// ===== Meta Pixel (paste your Pixel ID below) and extra events =====
const META_PIXEL_ID="YOUR_PIXEL_ID";
function loadPixel(){if(/YOUR_PIXEL/.test(META_PIXEL_ID)||window.fbq)return;!function(f,b,e,v,n,t,s){n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init',META_PIXEL_ID);fbq('track','PageView')}
if(location.pathname=="/thank-you"){loadPixel();try{if(sessionStorage.getItem("tt_lead")){sessionStorage.removeItem("tt_lead");gtag("event","generate_lead",{form:"contact"});window.fbq&&fbq("track","Lead")}}catch(e){}}
else document.readyState=="complete"?setTimeout(loadPixel,500):addEventListener("load",()=>setTimeout(loadPixel,500));
document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("a");if(a&&(a.getAttribute("href")||"").includes("wa.me"))window.fbq&&fbq("track","Contact")});
