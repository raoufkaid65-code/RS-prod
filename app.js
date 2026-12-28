const T = {
  ar: {title:'إكسسوارات تليق بهاتفك',sub:'شواحن وسماعات وإلكترونيات في الجزائر',cta:'تصفح المنتجات',search:'ابحث عن منتج',all:'الكل',new:'جديد',promo:'عروض',brand:'كل العلامات',recent:'الأحدث',low:'السعر: الأقل',high:'السعر: الأعلى',loading:'جارٍ التحميل…',empty:'لا توجد منتجات حالياً.',error:'تعذر تحميل المنتجات. أعد المحاولة.',setup:'المتجر قيد الإعداد.',in:'متوفر',out:'غير متوفر',other:'Français',chargeurs:'شواحن',audio:'سماعات',coques:'أغطية',cables:'كابلات',electronique:'إلكترونيات'},
  fr: {title:'Des accessoires à la hauteur de votre téléphone',sub:'Chargeurs, audio et électronique en Algérie',cta:'Voir les produits',search:'Rechercher un produit',all:'Tout',new:'Nouveau',promo:'Promos',brand:'Toutes les marques',recent:'Plus récents',low:'Prix croissant',high:'Prix décroissant',loading:'Chargement…',empty:'Aucun produit pour le moment.',error:'Impossible de charger les produits. Réessayez.',setup:'Boutique en préparation.',in:'Disponible',out:'Indisponible',other:'العربية',chargeurs:'Chargeurs',audio:'Audio',coques:'Coques',cables:'Câbles',electronique:'Électronique'}
};
const CATS = ['all','new','promo','chargeurs','audio','coques','cables','electronique'];
const $ = s => document.querySelector(s);
let lang = 'ar', cat = 'all', products = [], status = 'loading';
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(Boolean)); return e; };
const price = n => n.toLocaleString('fr-FR') + (lang === 'ar' ? ' دج' : ' DA');

function card(p) {
  const t = T[lang], name = p['name_' + lang];
  return el('article', {},
    el('div', {className: 'pic'}, p.image_url ? el('img', {src: p.image_url, alt: name, loading: 'lazy'}) : 'RS prod'),
    el('div', {className: 'info'},
      p.is_new && el('span', {className: 'tag', textContent: t.new}),
      p.old_price && el('span', {className: 'tag', textContent: `-${Math.round((1 - p.price / p.old_price) * 100)}%`, dir: 'ltr'}),
      el('h3', {textContent: name}), el('small', {textContent: p.brand}),
      el('div', {className: 'price'}, price(p.price), p.old_price && el('del', {textContent: price(p.old_price)})),
      el('small', {className: p.stock ? '' : 'out', textContent: p.stock ? t.in : t.out})));
}

function grid() {
  const q = $('#q').value.trim().toLowerCase(), brand = $('#brand').value, sort = $('#sort').value;
  const found = products.filter(p =>
    (cat === 'all' || (cat === 'new' ? p.is_new : cat === 'promo' ? p.old_price : p.category === cat)) &&
    (!brand || p.brand === brand) &&
    `${p.name_ar} ${p.name_fr} ${p.brand}`.toLowerCase().includes(q));
  if (sort !== 'recent') found.sort((a, b) => sort === 'low' ? a.price - b.price : b.price - a.price);
  $('#list').replaceChildren(...found.map(card));
  $('#state').textContent = status !== 'ok' ? T[lang][status] : found.length ? '' : T[lang].empty;
}

function render() {
  const t = T[lang], brand = $('#brand').value, sort = $('#sort').value || 'recent';
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = t[e.dataset.t]);
  $('#lang').textContent = t.other;
  $('#q').placeholder = t.search;
  $('#cats').replaceChildren(...CATS.map(c => el('button', {textContent: t[c], ariaPressed: String(c === cat), onclick: () => { cat = c; render(); }})));
  $('#brand').replaceChildren(new Option(t.brand, ''), ...[...new Set(products.map(p => p.brand))].sort().map(b => new Option(b)));
  $('#brand').value = brand;
  $('#sort').replaceChildren(...['recent','low','high'].map(s => new Option(t[s], s)));
  $('#sort').value = sort;
  grid();
}

async function load() {
  const {url, key, whatsapp} = window.RS;
  if (whatsapp) Object.assign($('#wa'), {href: 'https://wa.me/' + whatsapp, hidden: false});
  if (!url || !key) status = 'setup';
  else try {
    const r = await fetch(url + '/rest/v1/products?select=*&order=created_at.desc', {headers: {apikey: key}});
    if (!r.ok) throw new Error(r.status);
    products = await r.json();
    status = 'ok';
  } catch { status = 'error'; }
  render();
}
$('#lang').onclick = () => { lang = lang === 'ar' ? 'fr' : 'ar'; render(); };
$('#q').oninput = $('#brand').onchange = $('#sort').onchange = grid;
render();
load();
