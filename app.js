/* Is Var Ustani Bul - uygulama mantigi (app.js) */
var LS = { jobs:"ivub_jobs", ustalar:"ivub_ustalar", isverenler:"ivub_isverenler", session:"ivub_session", admin:"ivub_admin", banks:"ivub_banks", balance:"ivub_admin_balance", theme:"ivub_theme", lang:"ivub_lang", seeded:"ivub_seeded" };
var CAT_LABEL = { tamirat:"Komple Tadilat", boya:"Boya & Badana", tesisat:"Su & Isitma", elektrik:"Elektrik", nakliyat:"Nakliyat", diger:"Peyzaj & Zemin" };
var ADMIN_PASS = { admin123:"admin", mudur123:"mudur", yonetim123:"yonetim" };

function get(k, def){ try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch(e){ return def; } }
function set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
function uid(){ return Date.now().toString(36) + Math.random().toString(36).slice(2,7); }
function fmt(n){ return (Number(n)||0).toLocaleString("tr-TR") + " TL"; }
function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g, function(c){ return ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]; }); }
function byId(id){ return document.getElementById(id); }

var jobs = get(LS.jobs, []);
var ustalar = get(LS.ustalar, []);
var isverenler = get(LS.isverenler, []);
var session = get(LS.session, null);
var adminSession = get(LS.admin, null);
var banks = get(LS.banks, []);
var balance = get(LS.balance, 0);
var toastTimer = null;

function save(){ set(LS.jobs, jobs); set(LS.ustalar, ustalar); set(LS.isverenler, isverenler); set(LS.session, session); set(LS.admin, adminSession); set(LS.banks, banks); set(LS.balance, balance); }

function toast(title, body){ var t = byId("notificationToast"); if(!t) return; var tt = byId("toastTitle"); var tb = byId("toastBody"); if(tt) tt.textContent = title||""; if(tb) tb.textContent = body||""; t.classList.remove("hidden"); if(toastTimer) clearTimeout(toastTimer); toastTimer = setTimeout(closeToast, 4200); }
function closeToast(){ var t = byId("notificationToast"); if(t) t.classList.add("hidden"); }

function emptyState(msg){ return '<div class="col-span-full text-center text-sm text-slate-400 py-10"><i class="fa-regular fa-folder-open text-3xl mb-2 block"></i>' + msg + '</div>'; }

function seed(){
  if(get(LS.seeded, false)) return;
  if(!ustalar.length){
    ustalar = [
      { id:"s1", ad:"Mehmet", soyad:"Yilmaz", tel:"0532 000 00 01", email:"mehmet@usta.com", il:"Istanbul", ilce:"Kadikoy", uzmanlik:"tamirat", sifre:"1234", kredi:5000 },
      { id:"s2", ad:"Ali", soyad:"Demir", tel:"0532 000 00 02", email:"ali@usta.com", il:"Istanbul", ilce:"Besiktas", uzmanlik:"boya", sifre:"1234", kredi:5000 },
      { id:"s3", ad:"Ayse", soyad:"Kaya", tel:"0532 000 00 03", email:"ayse@usta.com", il:"Istanbul", ilce:"Sisli", uzmanlik:"elektrik", sifre:"1234", kredi:5000 }
    ];
  }
  if(!jobs.length){
    jobs = [
      { id:"j1", title:"Kadikoy Daire Komple Mimari Tadilat", buildingType:"Daire", m2:"120", category:"tamirat", budget:150000, district:"Kadikoy", phone:"0555 000 00 01", desc:"3+1 dairede komple tadilat, mutfak ve banyo yenileme dahil.", ownerId:"seed", ownerName:"Ornek Isveren", ownerEmail:"isveren@ornek.com", createdAt:Date.now()-172800000, status:"open", bids:[], assignedUstaName:null },
      { id:"j2", title:"Besiktas Villa Ic Cephe Boya", buildingType:"Villa", m2:"240", category:"boya", budget:85000, district:"Besiktas", phone:"0555 000 00 02", desc:"Villa ic cephe komple boya ve alci tamirati.", ownerId:"seed", ownerName:"Ornek Isveren", ownerEmail:"isveren@ornek.com", createdAt:Date.now()-86400000, status:"open", bids:[], assignedUstaName:null },
      { id:"j3", title:"Sisli Ofis Elektrik Tesisati", buildingType:"Fabrika", m2:"90", category:"elektrik", budget:42000, district:"Sisli", phone:"0555 000 00 03", desc:"Ofis aydinlatma ve priz tesisati yenilenecek.", ownerId:"seed", ownerName:"Ornek Isveren", ownerEmail:"isveren@ornek.com", createdAt:Date.now()-43200000, status:"open", bids:[], assignedUstaName:null }
    ];
  }
  if(!banks.length){ banks = [ { id:"b1", bank:"Ziraat Bankasi", holder:"Is Var Ustani Bul Ltd. Sti.", iban:"TR00 0000 0000 0000 0000 00" } ]; }
  set(LS.seeded, true);
  save();
}

var TEKLIF_UCRETLERI = [200,300,400,500,600,700,800,900,1000,1250,1400,1500,1700,1950,2150];
var BUYUK_TIPLER = ["villa","rezidans","köşk","kosk","yalı","yali","otel","motel","fabrika","atölye","atolye","okul","kurs","resmi kurum"];
var MAKS_TEKLIF = 50;
var MIN_TEKLIF = 25;
function buyukIsMi(t){ var s = String(t||"").toLowerCase(); for(var i=0;i<BUYUK_TIPLER.length;i++){ if(s.indexOf(BUYUK_TIPLER[i]) >= 0) return true; } return false; }
function teklifUcreti(job){
  if(!job) return TEKLIF_UCRETLERI[0];
  if(job.teklifUcreti) return Number(job.teklifUcreti) || TEKLIF_UCRETLERI[0];
  if(buyukIsMi(job.buildingType)) return 5000;
  var m2 = Number(job.m2) || 0, idx;
  if(m2 > 0){ idx = Math.floor((m2 - 1) / 50); } else { idx = Math.floor((Number(job.budget) || 0) / 25000); }
  if(isNaN(idx) || idx < 0) idx = 0;
  if(idx > TEKLIF_UCRETLERI.length - 1) idx = TEKLIF_UCRETLERI.length - 1;
  return TEKLIF_UCRETLERI[idx];
}

function jobCard(job){
  var canBid = session && session.role === "usta";
  var badge = '<span class="px-2 py-0.5 rounded-lg bg-orange-100 dark:bg-orange-950/50 text-orange-600 text-[10px] font-black uppercase">' + esc(CAT_LABEL[job.category] || job.category || "Hizmet") + '</span>';
  var meta = '<span class="text-[10px] text-slate-400 font-bold">' + esc(job.buildingType || "") + (job.m2 ? " - " + esc(job.m2) + " m2" : "") + '</span>';
  var ucret = teklifUcreti(job);
  var teklifSayisi = (job.bids || []).length;
  var ucretEtiketi = '<span class="px-3 flex items-center rounded-xl bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 text-xs font-black border border-amber-500/30 whitespace-nowrap">' + fmt(ucret) + '</span>';
  var action;
  if(job.status === "assigned"){ action = '<div class="text-center text-[11px] font-bold text-slate-400 py-2">Teklif sureci kapandi</div>'; }
  else if(teklifSayisi >= MAKS_TEKLIF){ action = '<div class="text-center text-[11px] font-bold text-slate-400 py-2">Teklif kontenjani doldu (' + MAKS_TEKLIF + '/' + MAKS_TEKLIF + ')</div>'; }
  else if(canBid){ action = '<div class="flex items-stretch gap-2"><button data-bid="' + esc(job.id) + '" class="flex-1 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2"><i class="fa-solid fa-gavel"></i> Teklif Ver</button>' + ucretEtiketi + '</div>'; }
  else { action = '<div class="flex items-stretch gap-2"><a href="#kayit-usta" class="flex-1 py-2.5 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-200 rounded-xl text-xs font-bold text-center">Teklif icin Usta Kaydi</a>' + ucretEtiketi + '</div>'; }
  return '<div class="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col gap-3">'
    + '<div class="flex justify-between items-start gap-2">' + badge + meta + '</div>'
    + '<h3 class="font-black text-base leading-snug">' + esc(job.title) + '</h3>'
    + '<p class="text-xs text-slate-500 dark:text-slate-400 flex-1">' + esc(job.desc || "") + '</p>'
    + '<div class="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-700">'
    + '<span class="text-xs font-bold text-slate-500 flex items-center gap-1"><i class="fa-solid fa-location-dot text-orange-500"></i> ' + esc(job.district || "-") + '</span>'
    + '<span class="text-sm font-black text-emerald-600">' + fmt(job.budget) + '</span></div>'
    + '<div class="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400"><span><i class="fa-solid fa-receipt text-orange-500"></i> Teklif Ucreti</span><span class="text-orange-600">' + fmt(ucret) + '</span></div>'
    + '<div class="flex items-center justify-between text-[10px] font-bold text-slate-400"><span><i class="fa-solid fa-users"></i> Teklif: ' + teklifSayisi + ' / ' + MAKS_TEKLIF + '</span><span>Hedef: min ' + MIN_TEKLIF + ' teklif</span></div>'
    + action + '</div>';
}

function masterCard(u){
  var initial = esc((u.ad||"U").charAt(0)) + esc((u.soyad||"").charAt(0));
  return '<div class="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm text-center space-y-2">'
    + '<div class="w-14 h-14 rounded-full bg-blue-100 dark:bg-blue-950/50 text-blue-600 flex items-center justify-center text-xl font-black mx-auto">' + initial + '</div>'
    + '<h3 class="font-black text-sm">' + esc((u.ad||"") + " " + (u.soyad||"")) + '</h3>'
    + '<p class="text-[11px] text-slate-400 font-bold uppercase">' + esc(CAT_LABEL[u.uzmanlik] || u.uzmanlik || "Uzman") + '</p>'
    + '<p class="text-xs text-slate-500 flex items-center justify-center gap-1"><i class="fa-solid fa-location-dot text-blue-500"></i> ' + esc((u.ilce||"") + (u.il ? ", " + u.il : "")) + '</p></div>';
}

function bindBidButtons(container){ if(!container) return; container.querySelectorAll("[data-bid]").forEach(function(btn){ btn.onclick = function(){ openBidModal(this.getAttribute("data-bid")); }; }); }

function renderHome(){
  var catEl = byId("categoriesGrid");
  if(catEl){
    var cats = [ ["tamirat","Komple Tadilat","fa-hammer"], ["boya","Boya & Badana","fa-paint-roller"], ["tesisat","Su & Isitma","fa-faucet-drip"], ["elektrik","Elektrik","fa-bolt"], ["nakliyat","Nakliyat","fa-truck-fast"], ["diger","Peyzaj & Zemin","fa-tree"] ];
    var h = "";
    for(var i=0;i<cats.length;i++){
      h += '<button data-cat="' + cats[i][0] + '" class="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-orange-400 hover:shadow-md transition-all flex flex-col items-center gap-2.5 text-center"><span class="w-12 h-12 rounded-full bg-orange-50 dark:bg-orange-950/40 text-orange-500 flex items-center justify-center"><i class="fa-solid ' + cats[i][2] + ' text-lg"></i></span><span class="text-[11px] font-black leading-tight">' + cats[i][1] + '</span></button>';
    }
    catEl.innerHTML = h;
    catEl.querySelectorAll("[data-cat]").forEach(function(btn){ btn.onclick = function(){ filterCategory(this.getAttribute("data-cat")); }; });
  }
  var jg = byId("homeJobsGrid");
  if(jg){ var open = jobs.filter(function(j){ return j.status === "open"; }); open = open.slice(-3).reverse(); jg.innerHTML = open.length ? open.map(jobCard).join("") : emptyState("Henuz aktif ilan yok. Ilk ilani siz verin!"); bindBidButtons(jg); }
  var mg = byId("topMastersGrid");
  if(mg){ mg.innerHTML = ustalar.length ? ustalar.slice(0,4).map(masterCard).join("") : emptyState("Henuz kayitli usta yok."); }
}

function filterCategory(key){ var inp = byId("jobSearchInput"); if(inp) inp.value = (CAT_LABEL[key] || key); location.hash = "#ilanlar"; filterAndRenderJobs(); }
function handleHomeSearch(){ var v = byId("homeSearchInput"); var inp = byId("jobSearchInput"); if(inp && v) inp.value = v.value; location.hash = "#ilanlar"; filterAndRenderJobs(); }

function filterAndRenderJobs(){
  var grid = byId("allJobsGrid"); if(!grid) return;
  var q = (byId("jobSearchInput") ? byId("jobSearchInput").value : "").toLowerCase().trim();
  var distSel = byId("districtFilterSelect");
  var dist = distSel ? distSel.value : "";
  if(distSel){
    var cur = distSel.value; var ds = [];
    jobs.forEach(function(j){ if(j.district && ds.indexOf(j.district) < 0) ds.push(j.district); });
    ds.sort();
    var opts = '<option value="">Tum Ilceler</option>';
    ds.forEach(function(d){ opts += '<option value="' + esc(d) + '">' + esc(d) + '</option>'; });
    distSel.innerHTML = opts;
    if(cur && ds.indexOf(cur) >= 0) distSel.value = cur;
    dist = distSel.value;
  }
  var list = jobs.filter(function(j){
    if(j.status !== "open") return false;
    if(dist && j.district !== dist) return false;
    if(q){ var hay = (j.title + " " + (j.desc||"") + " " + (j.district||"") + " " + (CAT_LABEL[j.category]||"")).toLowerCase(); if(hay.indexOf(q) < 0) return false; }
    return true;
  });
  list.sort(function(a,b){ return b.createdAt - a.createdAt; });
  grid.innerHTML = list.length ? list.map(jobCard).join("") : emptyState("Aramaniza uygun ilan bulunamadi.");
  bindBidButtons(grid);
}

function searchUstalar(){
  var grid = byId("allUstalarGrid"); if(!grid) return;
  var q = (byId("ustaSearchInput") ? byId("ustaSearchInput").value : "").toLowerCase().trim();
  var list = ustalar.filter(function(u){ if(!q) return true; var hay = ((u.ad||"")+" "+(u.soyad||"")+" "+(u.ilce||"")+" "+(u.il||"")+" "+(CAT_LABEL[u.uzmanlik]||u.uzmanlik||"")).toLowerCase(); return hay.indexOf(q) >= 0; });
  grid.innerHTML = list.length ? list.map(masterCard).join("") : emptyState("Usta bulunamadi.");
}

function submitNewJob(e){
  e.preventDefault();
  if(!session || session.role !== "isveren"){ toast("Giris Gerekli","Ilan vermek icin isveren olarak giris yapin."); location.hash = "#giris"; return; }
  var me = isverenler.find(function(x){ return x.id === session.userId; });
  var job = { id: uid(), title: byId("jobTitle").value.trim(), buildingType: byId("jobBuildingType").value, m2: byId("jobM2").value.trim(), category: byId("jobCategory").value, budget: Number(byId("jobBudget").value) || 0, district: byId("jobLocationDistrict").value.trim(), phone: byId("jobPhone").value.trim(), desc: byId("jobDesc").value.trim(), ownerId: session.userId, ownerName: me ? (me.ad + " " + (me.soyad||"")) : "Isveren", ownerEmail: me ? me.email : "", createdAt: Date.now(), status: "open", bids: [], assignedUstaName: null };
  job.teklifUcreti = teklifUcreti(job);
  if(!job.title || !job.budget){ toast("Eksik Bilgi","Lutfen zorunlu alanlari doldurun."); return; }
  jobs.push(job); save(); e.target.reset();
  toast("Ilan Yayinlandi","Ilaniniz ustalarin teklifine acildi.");
  location.hash = "#musteri-paneli";
}

function handleUstaRegister(e){
  e.preventDefault();
  var email = byId("regUstaEmail").value.trim().toLowerCase();
  if(ustalar.some(function(u){ return (u.email||"").toLowerCase() === email; })){ toast("Kayit Mevcut","Bu e-posta ile zaten bir usta hesabi var. Giris yapin."); return; }
  var u = { id: uid(), ad: byId("regUstaAd").value.trim(), soyad: byId("regUstaSoyad").value.trim(), tel: byId("regUstaTel").value.trim(), email: email, il: byId("regUstaIl").value.trim(), ilce: byId("regUstaIlce").value.trim(), uzmanlik: byId("regUstaUzmanlik").value, sifre: byId("regUstaSifre").value, kredi: 0 };
  ustalar.push(u); session = { role:"usta", userId:u.id, name:u.ad }; save(); e.target.reset(); renderNavAuthArea();
  toast("Hos Geldiniz","Usta hesabiniz olusturuldu. Teklif vermek icin once bakiye yukleyin.");
  location.hash = "#usta-paneli";
}

function handleIsverenRegister(e){
  e.preventDefault();
  var email = byId("regIsverenEmail").value.trim().toLowerCase();
  if(isverenler.some(function(u){ return (u.email||"").toLowerCase() === email; })){ toast("Kayit Mevcut","Bu e-posta ile zaten bir isveren hesabi var. Giris yapin."); return; }
  var v = { id: uid(), ad: byId("regIsverenAd").value.trim(), soyad: byId("regIsverenSoyad").value.trim(), tel: byId("regIsverenTel").value.trim(), email: email, il: byId("regIsverenIl").value.trim(), ilce: byId("regIsverenIlce").value.trim(), sifre: byId("regIsverenSifre").value };
  isverenler.push(v); session = { role:"isveren", userId:v.id, name:v.ad }; save(); e.target.reset(); renderNavAuthArea();
  toast("Hos Geldiniz","Isveren hesabiniz olusturuldu.");
  location.hash = "#musteri-paneli";
}

function handleUserLogin(e){
  e.preventDefault();
  var email = byId("loginEmail").value.trim().toLowerCase();
  var pass = byId("loginPassword").value;
  var u = ustalar.find(function(x){ return (x.email||"").toLowerCase() === email && x.sifre === pass; });
  if(u){ session = { role:"usta", userId:u.id, name:u.ad }; save(); e.target.reset(); renderNavAuthArea(); toast("Giris Basarili","Usta panelinize yonlendiriliyorsunuz."); location.hash = "#usta-paneli"; return; }
  var v = isverenler.find(function(x){ return (x.email||"").toLowerCase() === email && x.sifre === pass; });
  if(v){ session = { role:"isveren", userId:v.id, name:v.ad }; save(); e.target.reset(); renderNavAuthArea(); toast("Giris Basarili","Isveren panelinize yonlendiriliyorsunuz."); location.hash = "#musteri-paneli"; return; }
  toast("Giris Basarisiz","E-posta veya sifre hatali.");
}

function logoutUser(){ session = null; save(); renderNavAuthArea(); toast("Cikis Yapildi","Guvenle cikis yaptiniz."); location.hash = "#anasayfa"; }

function renderNavAuthArea(){
  var el = byId("navAuthArea"); if(!el) return;
  if(session){
    var panel = session.role === "usta" ? "usta-paneli" : "musteri-paneli";
    var label = session.role === "usta" ? "Usta Paneli" : "Isveren Paneli";
    el.innerHTML = '<a href="#' + panel + '" class="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-1"><i class="fa-solid fa-user"></i> ' + esc(label) + '</a><button onclick="logoutUser()" class="px-2.5 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold">Cikis</button>';
  } else {
    el.innerHTML = '<a href="#giris" class="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-600 text-xs font-bold">Giris</a><a href="#kayit-isveren" class="px-3 py-1.5 rounded-xl bg-orange-600 text-white text-xs font-bold">Kayit Ol</a>';
  }
}

function copyText(t){ try { navigator.clipboard.writeText(t); toast("Kopyalandi","IBAN panoya kopyalandi."); } catch(e){ toast("IBAN", t); } }
function renderKrediAl(){
  var me = (session && session.role === "usta") ? ustalar.find(function(x){ return x.id === session.userId; }) : null;
  var badge = byId("currentUstaKrediBadge"); if(badge) badge.textContent = fmt(me ? me.kredi : 0);
  var grid = byId("userBankAccountsGrid"); if(!grid) return;
  grid.innerHTML = banks.length ? banks.map(function(b){
    return '<div class="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-2"><div class="font-black text-sm text-orange-600">' + esc(b.bank) + '</div><div class="text-xs text-slate-500">Alici: <b>' + esc(b.holder) + '</b></div><div class="font-mono text-xs bg-slate-100 dark:bg-slate-900 p-2 rounded-lg break-all">' + esc(b.iban) + '</div><button data-copyiban="' + esc(b.iban) + '" class="w-full py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold">IBAN Kopyala</button><p class="text-[10px] text-slate-400">Havale sonrasi WhatsApp/telefon ile odeme bildirimi yapin.</p></div>';
  }).join("") : emptyState("Henuz banka hesabi eklenmedi.");
  grid.querySelectorAll("[data-copyiban]").forEach(function(btn){ btn.onclick = function(){ copyText(this.getAttribute("data-copyiban")); }; });
}

function renderMusteriPanel(){
  var me = (session && session.role === "isveren") ? isverenler.find(function(x){ return x.id === session.userId; }) : null;
  var nm = byId("musteriProfileName"); if(nm) nm.textContent = me ? (me.ad + " " + (me.soyad||"")) : "Isveren Hesabi";
  var em = byId("musteriProfileEmail"); if(em) em.textContent = me ? me.email : "";
  var box = byId("musteriJobsContainer"); if(!box) return;
  var mine = jobs.filter(function(j){ return j.ownerId === (me ? me.id : "__none__"); });
  mine.sort(function(a,b){ return b.createdAt - a.createdAt; });
  box.innerHTML = mine.length ? mine.map(function(j){
    var bids = j.bids || [];
    var bidsHtml = bids.length ? bids.map(function(b){
      return '<div class="flex items-center justify-between gap-2 bg-slate-50 dark:bg-slate-900 p-3 rounded-xl"><div><div class="font-bold text-xs">' + esc(b.ustaName) + '</div><div class="text-[11px] text-slate-500">' + esc(b.message||"") + '</div></div><div class="text-right"><div class="font-black text-emerald-600 text-sm">' + fmt(b.amount) + '</div>' + (j.status === "open" ? '<button data-accept="' + esc(j.id) + '" data-bid2="' + esc(b.id) + '" class="mt-1 px-2 py-1 bg-orange-600 text-white rounded-lg text-[10px] font-bold">Kabul Et</button>' : "") + '</div></div>';
    }).join("") : '<div class="text-xs text-slate-400 py-2">Henuz teklif yok.</div>';
    return '<div class="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3"><div class="flex justify-between items-start gap-2"><h3 class="font-black">' + esc(j.title) + '</h3><span class="text-[10px] font-black px-2 py-0.5 rounded-lg ' + (j.status === "open" ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600") + '">' + (j.status === "open" ? "ACIK" : "ANLASILDI") + '</span></div><div class="text-xs text-slate-500">' + esc(j.district||"") + ' - ' + fmt(j.budget) + '</div>' + (j.status === "assigned" && j.assignedUstaName ? '<div class="text-xs font-bold text-emerald-600">Anlasilan usta: ' + esc(j.assignedUstaName) + '</div>' : "") + '<div class="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-700"><div class="text-[11px] font-black uppercase text-slate-400">Gelen Teklifler (' + bids.length + ')</div>' + bidsHtml + '</div></div>';
  }).join("") : emptyState('Henuz ilan vermediniz. "+ Yeni Ilan Ver" ile baslayin.');
  box.querySelectorAll("[data-accept]").forEach(function(btn){ btn.onclick = function(){ acceptBid(this.getAttribute("data-accept"), this.getAttribute("data-bid2")); }; });
}

function acceptBid(jobId, bidId){
  var j = jobs.find(function(x){ return x.id === jobId; }); if(!j) return;
  var b = (j.bids||[]).find(function(x){ return x.id === bidId; }); if(!b) return;
  j.status = "assigned"; j.assignedUstaName = b.ustaName; j.assignedBidId = b.id;
  var commission = Math.round((Number(b.amount)||0) * 0.05);
  balance = (Number(balance)||0) + commission; save();
  toast("Teklif Kabul Edildi", b.ustaName + " ile anlastiniz. " + fmt(commission) + " komisyon sisteme islendi.");
  renderMusteriPanel();
}

function renderUstaPanel(){
  var me = (session && session.role === "usta") ? ustalar.find(function(x){ return x.id === session.userId; }) : null;
  var nm = byId("ustaProfileName"); if(nm) nm.textContent = me ? (me.ad + " " + (me.soyad||"")) : "Usta Paneli";
  var sp = byId("ustaProfileSpecialty"); if(sp) sp.textContent = me ? (CAT_LABEL[me.uzmanlik] || me.uzmanlik || "Kayitli Uzman Usta") : "Kayitli Uzman Usta";
  var kt = byId("ustaPanelKrediText"); if(kt) kt.textContent = fmt(me ? me.kredi : 0);
  var bidsBox = byId("ustaMyBidsList"); var activeBox = byId("ustaActiveJobsList");
  if(!me){ if(bidsBox) bidsBox.innerHTML = emptyState("Giris yapin."); if(activeBox) activeBox.innerHTML = ""; return; }
  var myBids = [];
  jobs.forEach(function(j){ (j.bids||[]).forEach(function(b){ if(b.ustaId === me.id) myBids.push({ job:j, bid:b }); }); });
  myBids.sort(function(a,b){ return b.bid.createdAt - a.bid.createdAt; });
  if(bidsBox){
    bidsBox.innerHTML = myBids.length ? myBids.map(function(x){
      var st = (x.job.status === "assigned" && x.job.assignedBidId === x.bid.id) ? '<span class="text-emerald-600 font-bold text-[10px]">KABUL EDILDI</span>' : (x.job.status === "assigned" ? '<span class="text-rose-500 font-bold text-[10px]">BASKA USTA SECILDI</span>' : '<span class="text-amber-500 font-bold text-[10px]">BEKLIYOR</span>');
      return '<div class="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl space-y-1"><div class="flex justify-between gap-2"><span class="font-bold text-xs">' + esc(x.job.title) + '</span><span class="font-black text-emerald-600 text-sm">' + fmt(x.bid.amount) + '</span></div><div class="text-[11px] text-slate-500">' + esc(x.bid.message||"") + '</div><div>' + st + '</div></div>';
    }).join("") : emptyState("Henuz teklif vermediniz.");
  }
  var full = me.ad + " " + (me.soyad||"");
  var active = jobs.filter(function(j){ return j.status === "assigned" && j.assignedUstaName === full; });
  if(activeBox){
    activeBox.innerHTML = active.length ? active.map(function(j){
      return '<div class="bg-emerald-50 dark:bg-emerald-950/30 p-3 rounded-xl"><div class="font-bold text-xs">' + esc(j.title) + '</div><div class="text-[11px] text-slate-500">' + esc(j.district||"") + ' - Isveren: ' + esc(j.ownerName||"") + '</div></div>';
    }).join("") : emptyState("Kabul edilen is yok.");
  }
}

function renderAdmin(){
  var loginCard = byId("adminLoginFormCard"); var content = byId("adminPanelContent"); var roleBadge = byId("currentRoleBadge"); var logoutBtn = byId("adminLogoutBtn"); var manager = byId("managerSection");
  if(!adminSession){
    if(loginCard) loginCard.classList.remove("hidden");
    if(content) content.classList.add("hidden");
    if(roleBadge) roleBadge.textContent = "Giris Yapilmadi";
    if(logoutBtn) logoutBtn.classList.add("hidden");
    if(manager) manager.classList.add("hidden");
    return;
  }
  if(loginCard) loginCard.classList.add("hidden");
  if(content) content.classList.remove("hidden");
  if(logoutBtn) logoutBtn.classList.remove("hidden");
  if(roleBadge) roleBadge.textContent = adminSession.role === "admin" ? "ADMIN" : (adminSession.role === "mudur" ? "MUDUR" : "YONETIM");
  if(manager) manager.classList.toggle("hidden", adminSession.role === "admin");
  var mgBtn = byId("mudurGecisBtn"); if(mgBtn) mgBtn.classList.remove("hidden");
  var tb = byId("adminTotalBalanceDisplay"); if(tb) tb.textContent = fmt(balance);
  var jt = byId("adminJobsTable");
  if(jt){
    jt.innerHTML = jobs.length ? jobs.slice().sort(function(a,b){ return b.createdAt - a.createdAt; }).map(function(j){
      return '<div class="flex items-center justify-between gap-2 bg-slate-50 dark:bg-slate-900 p-3 rounded-xl"><div><div class="font-bold">' + esc(j.title) + '</div><div class="text-[11px] text-slate-500">' + esc(j.ownerName||"") + ' - ' + esc(j.district||"") + ' - ' + (j.bids ? j.bids.length : 0) + ' teklif</div></div><button data-deljob="' + esc(j.id) + '" class="px-2 py-1 bg-rose-600 text-white rounded-lg text-[10px] font-bold">Sil</button></div>';
    }).join("") : '<div class="text-xs text-slate-400">Kayit yok.</div>';
    jt.querySelectorAll("[data-deljob]").forEach(function(btn){ btn.onclick = function(){ deleteJob(this.getAttribute("data-deljob")); }; });
  }
  renderAdminBanks();
}
function renderAdminBanks(){
  var el = byId("adminBankAccountsList"); if(!el) return;
  el.innerHTML = banks.length ? banks.map(function(b){
    return '<div class="flex items-center justify-between gap-2 bg-slate-50 dark:bg-slate-900 p-2 rounded-lg"><div><span class="font-bold">' + esc(b.bank) + '</span> - ' + esc(b.holder) + '<div class="font-mono text-[10px] text-slate-500">' + esc(b.iban) + '</div></div><button data-delbank="' + esc(b.id) + '" class="px-2 py-1 bg-rose-600 text-white rounded-lg text-[10px] font-bold">Sil</button></div>';
  }).join("") : '<div class="text-xs text-slate-400">Banka hesabi yok.</div>';
  el.querySelectorAll("[data-delbank]").forEach(function(btn){ btn.onclick = function(){ deleteBank(this.getAttribute("data-delbank")); }; });
}
function statKart(label, value, icon, color){
  return '<div class="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm"><div class="flex items-center justify-between gap-2"><span class="text-[10px] font-black uppercase tracking-wider text-slate-400">' + label + '</span><i class="fa-solid ' + icon + ' ' + color + '"></i></div><div class="text-lg font-black mt-2">' + value + '</div></div>';
}
function toplamTeklif(){ var s = 0; jobs.forEach(function(j){ s += (j.bids || []).length; }); return s; }
function teklifUcretGeliri(){ var s = 0; jobs.forEach(function(j){ s += (j.bids || []).length * teklifUcreti(j); }); return s; }

function renderMudurPanel(){
  var badge = byId("mudurRoleBadge"); if(badge) badge.textContent = adminSession ? adminSession.role : "-";
  var acik = jobs.filter(function(j){ return j.status === "open"; }).length;
  var st = byId("mudurStats");
  if(st) st.innerHTML = statKart("Acik Ilan", acik, "fa-briefcase", "text-orange-500")
    + statKart("Toplam Teklif", toplamTeklif(), "fa-gavel", "text-blue-500")
    + statKart("Usta / Firma", ustalar.length, "fa-helmet-safety", "text-emerald-500")
    + statKart("Teklif Ucreti Geliri", fmt(teklifUcretGeliri()), "fa-receipt", "text-amber-500");
  var ul = byId("mudurUstaList");
  if(ul){
    ul.innerHTML = ustalar.length ? ustalar.map(function(u){
      return '<div class="flex items-center justify-between gap-2 bg-slate-50 dark:bg-slate-900 p-3 rounded-xl"><div><div class="font-bold">' + esc((u.ad || "") + " " + (u.soyad || "")) + '</div><div class="text-[11px] text-slate-500">' + esc(CAT_LABEL[u.uzmanlik] || u.uzmanlik || "-") + ' &middot; ' + esc(u.ilce || u.il || "-") + '</div></div><div class="text-right"><div class="font-black text-emerald-600">' + fmt(u.kredi) + '</div><button data-krediekle="' + esc(u.id) + '" class="mt-1 px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold">+1.000 TL</button></div></div>';
    }).join("") : emptyState("Kayitli usta yok.");
    ul.querySelectorAll("[data-krediekle]").forEach(function(b){ b.onclick = function(){ ustaKrediEkle(this.getAttribute("data-krediekle"), 1000); }; });
  }
  var il = byId("mudurIlanList");
  if(il){
    il.innerHTML = jobs.length ? jobs.slice().sort(function(x,y){ return y.createdAt - x.createdAt; }).map(function(j){
      var n = (j.bids || []).length;
      return '<div class="flex items-center justify-between gap-2 bg-slate-50 dark:bg-slate-900 p-3 rounded-xl"><div><div class="font-bold">' + esc(j.title) + '</div><div class="text-[11px] text-slate-500">' + esc(j.district || "-") + ' &middot; ' + n + '/' + MAKS_TEKLIF + ' teklif &middot; Ucret ' + fmt(teklifUcreti(j)) + '</div></div><button data-mudursil="' + esc(j.id) + '" class="px-2 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[10px] font-bold">Sil</button></div>';
    }).join("") : emptyState("Ilan yok.");
    il.querySelectorAll("[data-mudursil]").forEach(function(b){ b.onclick = function(){ deleteJob(this.getAttribute("data-mudursil")); renderMudurPanel(); }; });
  }
}
function ustaKrediEkle(id, miktar){
  var u = ustalar.find(function(x){ return x.id === id; }); if(!u) return;
  u.kredi = (Number(u.kredi) || 0) + miktar; save();
  toast("Bakiye Eklendi", (u.ad || "Usta") + " hesabina " + fmt(miktar) + " eklendi.");
  renderMudurPanel();
}

function renderYonetimPanel(){
  var badge = byId("yonetimRoleBadge"); if(badge) badge.textContent = adminSession ? adminSession.role : "-";
  var st = byId("yonetimStats");
  if(st) st.innerHTML = statKart("Komisyon Bakiyesi", fmt(balance), "fa-vault", "text-amber-500")
    + statKart("Teklif Ucreti Geliri", fmt(teklifUcretGeliri()), "fa-receipt", "text-orange-500")
    + statKart("Usta / Firma", ustalar.length, "fa-helmet-safety", "text-blue-500")
    + statKart("Isveren", isverenler.length, "fa-user-tie", "text-emerald-500");
  var tf = byId("yonetimTarife");
  if(tf){
    var h = '<div class="flex flex-wrap gap-2">';
    TEKLIF_UCRETLERI.forEach(function(u){ h += '<span class="px-2.5 py-1 rounded-lg bg-orange-50 dark:bg-orange-950/40 text-orange-600 text-[11px] font-black border border-orange-500/20">' + fmt(u) + '</span>'; });
    h += '<span class="px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-950/40 text-amber-700 text-[11px] font-black border border-amber-500/30">Buyuk isler: ' + fmt(5000) + ' sabit</span></div>';
    h += '<p class="text-[11px] text-slate-500 dark:text-slate-400 font-semibold mt-3 leading-relaxed">Villa, rezidans, kosk, yali, otel, motel, fabrika, atolye, okul, kurs ve resmi kurum islerinde sabit ' + fmt(5000) + '. Her ilana en fazla ' + MAKS_TEKLIF + ' usta teklif verebilir.</p>';
    tf.innerHTML = h;
  }
  renderYonetimBanks();
}
function renderYonetimBanks(){
  var el = byId("yonetimBanksList"); if(!el) return;
  el.innerHTML = banks.length ? banks.map(function(b){
    return '<div class="flex items-center justify-between gap-2 bg-slate-50 dark:bg-slate-900 p-2 rounded-lg"><div><span class="font-bold">' + esc(b.bank) + '</span> - ' + esc(b.holder) + '<div class="font-mono text-[10px] text-slate-500">' + esc(b.iban) + '</div></div><button data-yonetsil="' + esc(b.id) + '" class="px-2 py-1 bg-rose-600 text-white rounded-lg text-[10px] font-bold">Sil</button></div>';
  }).join("") : '<div class="text-xs text-slate-400">Banka hesabi yok.</div>';
  el.querySelectorAll("[data-yonetsil]").forEach(function(btn){ btn.onclick = function(){ banks = banks.filter(function(x){ return x.id !== this.getAttribute("data-yonetsil"); }.bind(this)); save(); renderYonetimBanks(); renderAdminBanks(); }; });
}
function addBankYonetim(e){
  e.preventDefault();
  var bank = byId("yBankName").value.trim(), holder = byId("yBankHolder").value.trim(), iban = byId("yBankIban").value.trim();
  if(!bank || !holder || !iban){ toast("Eksik","Tum alanlari doldurun."); return; }
  banks.push({ id: uid(), bank: bank, holder: holder, iban: iban }); save();
  e.target.reset(); renderYonetimBanks(); renderAdminBanks(); toast("Eklendi","Banka hesabi eklendi.");
}

function deleteJob(id){ jobs = jobs.filter(function(j){ return j.id !== id; }); save(); toast("Ilan Silindi","Ilan kaldirildi."); renderAdmin(); renderHome(); }
function deleteBank(id){ banks = banks.filter(function(b){ return b.id !== id; }); save(); renderAdminBanks(); }

function authenticateAdmin(){ var p = byId("adminPassInput"); var val = p ? p.value.trim() : ""; if(ADMIN_PASS[val]){ adminSession = { role: ADMIN_PASS[val] }; save(); if(p) p.value = ""; toast("Giris Basarili","Yonetim paneline hos geldiniz."); renderAdmin(); } else { toast("Hatali Sifre","Yetkili sifresi gecersiz."); } }
function adminLogout(){ adminSession = null; save(); toast("Cikis","Yonetim oturumu kapatildi."); renderAdmin(); }
function resetAdminBalance(){ balance = 0; save(); var tb = byId("adminTotalBalanceDisplay"); if(tb) tb.textContent = fmt(0); toast("Sifirlandi","Admin bakiyesi 0 TL yapildi."); }
function addBankAccountAdmin(e){ e.preventDefault(); var bank = byId("newBankNameInput").value.trim(); var holder = byId("newBankHolderInput").value.trim(); var iban = byId("newBankIbanInput").value.trim(); if(!bank || !holder || !iban){ toast("Eksik","Tum alanlari doldurun."); return; } banks.push({ id: uid(), bank: bank, holder: holder, iban: iban }); save(); e.target.reset(); renderAdminBanks(); toast("Eklendi","Banka hesabi eklendi."); }

function openBidModal(jobId){
  var m = byId("bidModal"); if(!m) return;
  var j = jobs.find(function(x){ return x.id === jobId; });
  var ucret = teklifUcreti(j);
  var me = (session && session.role === "usta") ? ustalar.find(function(x){ return x.id === session.userId; }) : null;
  if(me && (Number(me.kredi) || 0) < ucret){ toast("Bakiye Yetersiz","Bu ilana teklif vermek icin " + fmt(ucret) + " teklif ucreti gerekli. Banka hesabina yonlendiriliyorsunuz."); location.hash = "#kredi-al"; return; }
  byId("bidTargetJobId").value = jobId;
  var bm = byId("bidMessage"); if(bm) bm.value = "";
  var ba = byId("bidAmount"); if(ba) ba.value = "";
  var note = byId("bidUcretNote");
  if(note){ note.innerHTML = '<i class="fa-solid fa-receipt text-orange-500"></i> Bu ilanin teklif ucreti: <b class="text-orange-600">' + fmt(ucret) + '</b> &middot; Mevcut bakiyeniz: <b>' + fmt(me ? me.kredi : 0) + '</b>'; }
  m.classList.remove("hidden"); m.style.display = "flex";
}
function closeBidModal(){ var m = byId("bidModal"); if(!m) return; m.classList.add("hidden"); m.style.display = ""; }
function submitBidForm(e){
  e.preventDefault();
  if(!session || session.role !== "usta"){ toast("Giris Gerekli","Teklif vermek icin usta olarak giris yapin."); closeBidModal(); location.hash = "#giris"; return; }
  var me = ustalar.find(function(x){ return x.id === session.userId; });
  var jobId = byId("bidTargetJobId").value; var j = jobs.find(function(x){ return x.id === jobId; });
  if(!j){ toast("Hata","Ilan bulunamadi."); closeBidModal(); return; }
  var amount = Number(byId("bidAmount").value) || 0; var msg = byId("bidMessage").value.trim();
  if(amount < 1000){ toast("Gecersiz Tutar","Teklif en az 1.000 TL olmali."); return; }
  j.bids = j.bids || [];
  if(j.bids.length >= MAKS_TEKLIF){ closeBidModal(); toast("Kontenjan Doldu","Bu ilana en fazla " + MAKS_TEKLIF + " usta teklif verebilir."); return; }
  if(j.bids.some(function(b){ return b.ustaId === (me && me.id); })){ closeBidModal(); toast("Teklif Verildi","Bu ilana zaten teklif verdiniz."); return; }
  var ucret = teklifUcreti(j);
  if(!me){ toast("Giris Gerekli","Teklif vermek icin usta olarak giris yapin."); closeBidModal(); location.hash = "#giris"; return; }
  if((Number(me.kredi) || 0) < ucret){ closeBidModal(); toast("Bakiye Yetersiz","Bu ilanin teklif ucreti " + fmt(ucret) + ". Banka hesabina yonlendiriliyorsunuz."); location.hash = "#kredi-al"; return; }
  me.kredi = (Number(me.kredi) || 0) - ucret;
  j.bids = j.bids || [];
  j.bids.push({ id: uid(), jobId: jobId, ustaId: me.id, ustaName: (me.ad + " " + (me.soyad||"")), amount: amount, message: msg, createdAt: Date.now(), status: "pending" });
  save(); closeBidModal(); toast("Teklif Gonderildi","Teklifiniz isverene iletildi. " + fmt(ucret) + " teklif ucreti bakiyenizden dusuldu.");
  filterAndRenderJobs(); renderUstaPanel(); renderHome();
}

var ROUTES = ["anasayfa","kayit-usta","kayit-isveren","giris","ilanlar","ilan-olustur","ustalar","kredi-al","musteri-paneli","usta-paneli","admin","mudur-paneli","yonetim-paneli"];
function currentRoute(){ var h = (location.hash || "#anasayfa").replace("#",""); return ROUTES.indexOf(h) >= 0 ? h : "anasayfa"; }
function guard(r){
  if(r === "usta-paneli" && (!session || session.role !== "usta")){ toast("Giris Gerekli","Usta paneli icin giris yapin."); location.hash = "#giris"; return false; }
  if(r === "musteri-paneli" && (!session || session.role !== "isveren")){ toast("Giris Gerekli","Isveren paneli icin giris yapin."); location.hash = "#giris"; return false; }
  if(r === "kredi-al" && (!session || session.role !== "usta")){ toast("Giris Gerekli","Bakiye yuklemek icin usta girisi yapin."); location.hash = "#giris"; return false; }
  if(r === "ilan-olustur" && (!session || session.role !== "isveren")){ toast("Giris Gerekli","Ilan vermek icin isveren girisi yapin."); location.hash = "#giris"; return false; }
  if((r === "mudur-paneli" || r === "yonetim-paneli") && !adminSession){ toast("Yetki Gerekli","Bu panele girmek icin yetkili girisi yapin."); location.hash = "#admin"; return false; }
  return true;
}
function applyRoute(){
  var r = currentRoute();
  if(!guard(r)) return;
  var pages = document.querySelectorAll(".spa-page");
  for(var i=0;i<pages.length;i++){ pages[i].classList.add("hidden"); }
  var el = byId("route-" + r); if(el) el.classList.remove("hidden");
  if(r === "anasayfa") renderHome();
  else if(r === "ilanlar") filterAndRenderJobs();
  else if(r === "ustalar") searchUstalar();
  else if(r === "kredi-al") renderKrediAl();
  else if(r === "musteri-paneli") renderMusteriPanel();
  else if(r === "usta-paneli") renderUstaPanel();
  else if(r === "admin") renderAdmin();
  else if(r === "mudur-paneli") renderMudurPanel();
  else if(r === "yonetim-paneli") renderYonetimPanel();
  window.scrollTo(0,0);
}

var PAGE_META = {
  "kayit-usta": ["Usta / Firma Kaydi","Profilini olustur, acik islere kapali teklif ver.","fa-helmet-safety"],
  "kayit-isveren": ["Isveren Kaydi","Ilan ver, ustalardan kapali teklif topla.","fa-user-tie"],
  "giris": ["Giris Yap","Usta veya isveren hesabinla devam et.","fa-right-to-bracket"],
  "ilanlar": ["Is Ilanlari","Acik ilanlari incele, teklif ucretini gor, teklif ver.","fa-briefcase"],
  "ilan-olustur": ["Yeni Ilan Ver","Is detaylarini gir, ilanin aninda yayinlansin.","fa-plus-circle"],
  "ustalar": ["Uzman Ustalar & Firmalar","Bolgendeki onayli usta ve firmalari incele.","fa-users-gear"],
  "kredi-al": ["Bakiye Yukle","Teklif ucreti icin IBAN ile bakiye yukle.","fa-building-columns"],
  "musteri-paneli": ["Isveren Paneli","Ilanlarin ve gelen teklifler.","fa-user-tie"],
  "usta-paneli": ["Usta Paneli","Tekliflerin, kazanilan isler ve bakiyen.","fa-helmet-safety"]
};
function injectPageHeaders(){
  Object.keys(PAGE_META).forEach(function(r){
    var sec = byId("route-" + r); if(!sec) return;
    if(sec.getAttribute("data-head") === "1") return;
    if(sec.querySelector("h1,h2")) { sec.setAttribute("data-head","1"); return; }
    var m = PAGE_META[r];
    var d = document.createElement("div");
    d.className = "armut-page-head bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-5 sm:p-6 flex items-center gap-4 shadow-sm";
    d.innerHTML = '<div class="w-12 h-12 rounded-2xl bg-orange-50 dark:bg-orange-950/40 text-orange-500 flex items-center justify-center text-xl flex-shrink-0"><i class="fa-solid ' + m[2] + '"></i></div><div><div class="text-[10px] font-black uppercase tracking-wider text-slate-400">Ana Sayfa / ' + m[0] + '</div><h1 class="text-lg sm:text-xl font-black leading-tight">' + m[0] + '</h1><p class="text-xs text-slate-500 dark:text-slate-400 font-semibold">' + m[1] + '</p></div>';
    sec.insertBefore(d, sec.firstChild);
    sec.setAttribute("data-head","1");
  });
}

function init(){
  var theme = get(LS.theme, "light");
  if(theme === "dark") document.documentElement.classList.add("dark"); else document.documentElement.classList.remove("dark");
  var ls = byId("langSelect"); if(ls){ ls.value = get(LS.lang, "tr"); ls.onchange = function(){ set(LS.lang, this.value); toast("Dil","Dil tercihi kaydedildi: " + this.value.toUpperCase()); }; }
  var tb = byId("themeToggleBtn"); if(tb){ tb.onclick = function(){ var dark = document.documentElement.classList.toggle("dark"); set(LS.theme, dark ? "dark" : "light"); }; }
  seed();
  renderNavAuthArea();
  injectPageHeaders();
  window.addEventListener("hashchange", applyRoute);
  applyRoute();
}

if(document.readyState === "loading"){ document.addEventListener("DOMContentLoaded", init); } else { init(); }
