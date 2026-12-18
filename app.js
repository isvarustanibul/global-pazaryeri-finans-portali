/* İş Var Ustanı Bul Platformu JavaScript Kodları */
var LS = {
  jobs: "ivub_jobs",
  ustalar: "ivub_ustalar",
  isverenler: "ivub_isverenler",
  session: "ivub_session",
  admin: "ivub_admin",
  banks: "ivub_banks",
  balance: "ivub_admin_balance",
  theme: "ivub_theme",
  lang: "ivub_lang",
  seeded: "ivub_seeded_v2",
  passes: "ivub_passes",
  ultraLeads: "ivub_ultra_leads"
};

var CAT_LABEL = {
  temizlik: "Ev & Ofis Temizliği",
  tamirat: "Komple Tadilat & Dekorasyon",
  boya: "Boya & Badana",
  nakliyat: "Evden Eve Nakliyat",
  tesisat: "Su & Isıtma Tesisatı",
  elektrik: "Elektrik & Akıllı Ev",
  ders: "Özel Ders & Koçluk",
  organizasyon: "Organizasyon & Etkinlik",
  yazilim: "Yazılım & Bilişim Hizmetleri",
  hukuk: "Hukuk & Danışmanlık",
  finans: "Finans & Muhasebe",
  saglik: "Sağlık & Bakım Hizmetleri",
  otomotiv: "Otomotiv & Araç Bakım",
  diger: "Bahçe & Tüm Diğer Sektörler"
};

function get(k, def){ try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch(e){ return def; } }
function set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
function uid(){ return Date.now().toString(36) + Math.random().toString(36).slice(2,7); }
function fmt(n){ return (Number(n)||0).toLocaleString("tr-TR") + " TL"; }
function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g, function(c){ return ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]; }); }
function byId(id){ return document.getElementById(id); }

function getPasses(){
  return get(LS.passes, {
    admin: "admin123",
    mudur: "mudur123",
    yonetim: "yonetim123"
  });
}

var jobs = get(LS.jobs, []);
var ustalar = get(LS.ustalar, []);
var isverenler = get(LS.isverenler, []);
var session = get(LS.session, null);
var adminSession = get(LS.admin, null);
var banks = get(LS.banks, []);
var balance = get(LS.balance, 0);
var ultraLeads = get(LS.ultraLeads, []);
var toastTimer = null;

function save(){
  set(LS.jobs, jobs);
  set(LS.ustalar, ustalar);
  set(LS.isverenler, isverenler);
  set(LS.session, session);
  set(LS.admin, adminSession);
  set(LS.banks, banks);
  set(LS.balance, balance);
  set(LS.ultraLeads, ultraLeads);
}

function toast(title, body){
  var t = byId("notificationToast"); if(!t) return;
  var tt = byId("toastTitle"); var tb = byId("toastBody");
  if(tt) tt.textContent = title||"";
  if(tb) tb.textContent = body||"";
  t.classList.remove("translate-y-24","opacity-0");
  if(toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(closeToast, 4200);
}
function closeToast(){
  var t = byId("notificationToast"); if(t) t.classList.add("translate-y-24","opacity-0");
}

function emptyState(msg){
  return '<div class="col-span-full text-center text-sm text-slate-400 py-10"><i class="fa-regular fa-folder-open text-4xl mb-2 text-brand-500 block"></i>' + msg + '</div>';
}

/* 25 İLÇEDE HER İLÇE İÇİN 25 DEDICATED 1+1 DAİRE BOYA İLANI (TOPLAM 625 İLAN) ÜRETİCİSİ */
function generateAvrupaBoyaJobs(){
  var distData = [
    { name: "Arnavutköy", slug: "arnavutkoy", sub: ["Bolluca", "Hadımköy", "Haraççı", "Taşoluk", "Mavigöl", "Anadolu", "Boğazköy", "Nenehatun", "İslambey", "Mustafa Kemal", "Yunus Emre", "Karlıbayır", "İmrahor", "Karaburun", "Durusu", "Çilingir", "Deliklikaya", "Dursunköy", "Yassıören", "Yeşilbayır", "Baklalı", "Balaban", "Tayakadın", "Yeniköy", "Terkos"] },
    { name: "Avcılar", slug: "avcilar", sub: ["Ambarlı", "Cihangir", "Denizköşkler", "Firuzköy", "Gümüşpala", "Merkez", "Mustafa Kemal Paşa", "Tahtakale", "Üniversite", "Yeşilkent", "Sahil", "Parseller", "Pelikan", "Namık Kemal", "Reşitpaşa", "Şükrübey", "Kazım Karabekir", "Torium Yakını", "E-5 Kenarı", "Ihlamur", "Olimpiyat", "Haramidere", "Köyiçi", "Borusan", "Metrobüs Yanı"] },
    { name: "Bağcılar", slug: "bagcilar", sub: ["Güneşli", "Mahmutbey", "Hürriyet", "Barbaros", "Demirkapı", "Fatih", "Göztepe", "Kemalpaşa", "Kirazlı", "15 Temmuz", "Sancaktepe", "Yüzyıl", "Yıldıztepe", "Çınar", "İnönü", "Kazım Karabekir", "Yavuz Selim", "Yenigün", "Fevzi Çakmak", "Merkez", "İSTOÇ Yakını", "Evren", "Yeni Mahalle", "Ateştuğla", "Papazköprüsü"] },
    { name: "Bahçelievler", slug: "bahcelievler", sub: ["Yayla", "Şirinevler", "Yenibosna", "Haznedar", "Basın Sitesi", "Kocasinan", "Çobançeşme", "Fevzi Çakmak", "Hürriyet", "Soğanlı", "Siyavuşpaşa", "Zafer", "Cumhuriyet", "Merkez", "Çalışlar", "Talatpaşa", "Delihüseyinpaşa", "Ömür", "Metroport Yanı", "Stadyum Bitişiği", "Ünverdi", "Kuyumcukent Yakını", "Kadir Has Yolu", "İncirli Caddesi", "Mahmutbey Yolu"] },
    { name: "Bakırköy", slug: "bakirkoy", sub: ["Ataköy 1. Kısım", "Ataköy 7-8-9-10", "Florya", "Yeşilköy", "Yeşilyurt", "Kartaltepe", "Zuhuratbaba", "Cevizlik", "Sakızağacı", "Yenimahalle", "Basınköy", "Şenlikköy", "Osmaniye", "Zeytinlik", "Capacity Yanı", "Carousel Bitişiği", "Marina Meydanı", "Çamlık", "İncirli", "Sahil Yolu", "Ebuzziya", "Özgürlük Meydanı", "Fişekhane Yakını", "Marmaray Yanı", "Hipodrom Çevresi"] },
    { name: "Başakşehir", slug: "basaksehir", sub: ["Kayaşehir", "Bahçeşehir 1. Kısım", "Bahçeşehir 2. Kısım", "Başak", "Başakşehir Merkez", "Ziya Gökalp", "Güvercintepe", "Şahintepe", "Altınşehir", "Kayabaşı", "Ispartakule", "Şamlar", "Bulvar İstanbul", "Oyakkent", "Metrokent", "Onurkent", "Kent Meydanı", "Şehir Hastanesi Yanı", "Park Mavera", "Vaditepe", "Eston Şehir", "Bosphorus City", "Ağaoğlu My World", "Arterium", "Bizim Evler"] },
    { name: "Bayrampaşa", slug: "bayrampasa", sub: ["Yıldırım", "Altıntepsi", "Cevatpaşa", "İsmet Paşa", "Kartaltepe", "Kocatepe", "Muratpaşa", "Ortamahalle", "Vatan", "Yenidoğan", "Tera City", "Forum İstanbul Yanı", "Mega Center Çevresi", "Numunebağ", "Terazidere", "Rami Sınırı", "Demirkapı", "Bereç Yakını", "Şehir Parkı Bitişiği", "Otogar Karşısı", "Tuna Caddesi", "Cami Meydanı", "Eski Edirne Asfaltı", "Maltepe Caddesi", "Uluyol"] },
    { name: "Beşiktaş", slug: "besiktas", sub: ["Levent", "Bebek", "Etiler", "Ulus", "Nisbetiye", "Akat", 