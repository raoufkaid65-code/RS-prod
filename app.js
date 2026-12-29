const T = {
  ar: {avail:'المتوفر فقط',min:'أدنى سعر',max:'أعلى سعر',fav:'المفضلة',cart:'السلة',add:'أضف للسلة',pre:'اطلبه مسبقاً',buy:'تأكيد الطلب',send:'أرسل الطلب عبر WhatsApp',total:'المجموع الكلي',goods:'المنتجات',ship:'التوصيل',home:'للمنزل',desk:'للمكتب',nodelivery:'التوصيل غير متاح لهذا الخيار.',none:'السلة فارغة.',done:'تم تسجيل طلبك رقم ',limit:'طلبات كثيرة من هذا الرقم. حاول لاحقاً.',fail:'تعذر إرسال الطلب. أعد المحاولة.',customer:'الاسم واللقب',phone:'الهاتف (05، 06، 07)',wilaya:'الولاية',commune:'البلدية',address:'عنوان التوصيل',title:'إكسسوارات تليق بهاتفك',sub:'شواحن وسماعات وإلكترونيات في الجزائر',cta:'تصفح المنتجات',search:'ابحث عن منتج',all:'الكل',new:'جديد',promo:'عروض',brand:'كل العلامات',recent:'الأحدث',low:'السعر: الأقل',high:'السعر: الأعلى',loading:'جارٍ التحميل…',empty:'لا توجد منتجات حالياً.',error:'تعذر تحميل المنتجات. أعد المحاولة.',setup:'المتجر قيد الإعداد.',in:'متوفر',out:'غير متوفر',other:'Français',chargeurs:'شواحن',audio:'سماعات',coques:'أغطية',cables:'كابلات',electronique:'إلكترونيات'},
  fr: {avail:'Disponibles seulement',min:'Prix min',max:'Prix max',fav:'Favoris',cart:'Panier',add:'Ajouter',pre:'Précommander',buy:'Confirmer la commande',send:'Envoyer via WhatsApp',total:'Total',goods:'Produits',ship:'Livraison',home:'À domicile',desk:'Au bureau',nodelivery:'Livraison indisponible pour ce choix.',none:'Panier vide.',done:'Commande enregistrée n° ',limit:'Trop de commandes pour ce numéro. Réessayez plus tard.',fail:'Échec de l’envoi. Réessayez.',customer:'Nom et prénom',phone:'Téléphone (05, 06, 07)',wilaya:'Wilaya',commune:'Commune',address:'Adresse de livraison',title:'Des accessoires à la hauteur de votre téléphone',sub:'Chargeurs, audio et électronique en Algérie',cta:'Voir les produits',search:'Rechercher un produit',all:'Tout',new:'Nouveau',promo:'Promos',brand:'Toutes les marques',recent:'Plus récents',low:'Prix croissant',high:'Prix décroissant',loading:'Chargement…',empty:'Aucun produit pour le moment.',error:'Impossible de charger les produits. Réessayez.',setup:'Boutique en préparation.',in:'Disponible',out:'Indisponible',other:'العربية',chargeurs:'Chargeurs',audio:'Audio',coques:'Coques',cables:'Câbles',electronique:'Électronique'}
};
const CATS = ['all','new','promo','fav'];
let categories = [], rates = [];
const $ = s => document.querySelector(s);
const W = 'Adrar,Chlef,Laghouat,Oum El Bouaghi,Batna,Béjaïa,Biskra,Béchar,Blida,Bouira,Tamanrasset,Tébessa,Tlemcen,Tiaret,Tizi Ouzou,Alger,Djelfa,Jijel,Sétif,Saïda,Skikda,Sidi Bel Abbès,Annaba,Guelma,Constantine,Médéa,Mostaganem,M’Sila,Mascara,Ouargla,Oran,El Bayadh,Illizi,Bordj Bou Arréridj,Boumerdès,El Tarf,Tindouf,Tissemsilt,El Oued,Khenchela,Souk Ahras,Tipaza,Mila,Aïn Defla,Naâma,Aïn Témouchent,Ghardaïa,Relizane,Timimoun,Bordj Badji Mokhtar,Ouled Djellal,Béni Abbès,In Salah,In Guezzam,Touggourt,Djanet,El M’Ghair,El Meniaa'.split(',');
const read = k => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const cart = new Map(read('rs-cart')), favs = new Set(read('rs-fav'));
let lang = 'ar', cat = 'all', products = [], status = 'loading';
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(Boolean)); return e; };
const price = n => n.toLocaleString('fr-FR') + (lang === 'ar' ? ' دج' : ' DA');

function actions(p) {
  const t = T[lang];
  return el('div', {className: 'acts'},
    el('button', {className: 'add', textContent: p.stock ? t.add : t.pre, onclick: () => { cart.set(p.id, Math.min((cart.get(p.id) || 0) + 1, 5)); changed(); window.ttq?.track('AddToCart', {content_id: String(p.id), content_type: 'product', value: p.price, currency: 'DZD'}); }}),
    el('button', {className: 'fav', textContent: favs.has(p.id) ? '♥' : '♡', ariaLabel: t.fav, onclick: () => { favs.delete(p.id) || favs.add(p.id); changed(); }}));
}

function info(p) {
  const t = T[lang];
  return [
    p.is_new && el('span', {className: 'tag', textContent: t.new}),
    p.old_price && el('span', {className: 'tag', textContent: `-${Math.round((1 - p.price / p.old_price) * 100)}%`, dir: 'ltr'}),
    el('h3', {textContent: p['name_' + lang]}), el('small', {textContent: p.brand}),
    el('div', {className: 'price'}, price(p.price), p.old_price && el('del', {textContent: price(p.old_price)})),
    el('small', {className: p.stock ? '' : 'out', textContent: p.stock ? t.in : t.out})].filter(Boolean);
}
const pic = p => el('a', {className: 'pic', href: '#p' + p.id},
  p.image_url ? el('img', {src: p.image_url, alt: p['name_' + lang], loading: 'lazy'}) : 'RS prod');
const card = p => el('article', {}, pic(p), el('div', {className: 'info'}, ...info(p), actions(p)));

function gallery(p) {
  const main = pic(p), all = [p.image_url, ...(p.images || [])].filter(Boolean);
  const thumbs = all.length > 1 ? all.map(src => el('img', {src, alt: '', onclick: () => { main.querySelector('img').src = src; }})) : [];
  return [main, el('div', {className: 'thumbs'}, ...thumbs)];
}

function detail() {
  const p = products.find(x => '#p' + x.id === location.hash), d = $('#detail');
  if (!p) return d.open && d.close();
  d.querySelector('div').replaceChildren(...gallery(p), ...info(p), el('p', {textContent: p['desc_' + lang] || ''}), actions(p));
  if (!d.open) d.showModal();
}

function basket() {
  const t = T[lang];
  let total = 0, count = 0;
  const lines = [];
  for (const [id, qty] of cart) {
    const p = products.find(x => x.id === id);
    if (!p) continue;
    total += p.price * qty; count += qty;
    const step = n => () => { const v = Math.min(qty + n, 5); v > 0 ? cart.set(id, v) : cart.delete(id); changed(); };
    lines.push(el('div', {className: 'line'}, el('span', {textContent: `${p['name_' + lang]}: ${price(p.price * qty)}`}),
      el('button', {type: 'button', textContent: '−', onclick: step(-1)}), String(qty),
      el('button', {type: 'button', textContent: '+', onclick: step(1)})));
  }
  const fee = shipping();
  const sums = [el('div', {textContent: `${t.goods}: ${price(total)}`}),
    el('div', {textContent: `${t.ship}: ${fee == null ? '—' : price(fee)}`}),
    el('strong', {textContent: `${t.total}: ${price(total + (fee || 0))}`})];
  $('#lines').replaceChildren(...(count ? [...lines, ...sums] : [t.none]));
  $('#order').hidden = !count;
  $('#cartbtn').textContent = `🛒 ${count}`;
}

function shipping() {
  const f = $('#order'), r = rates.find(x => x.name_fr === f.wilaya.value);
  return r ? r[f.delivery_type.value + '_price'] : null;
}

function wilayas() {
  const s = $('#order').wilaya, v = s.value;
  const list = rates.length ? rates.map(r => new Option(`${r.code}. ${lang === 'ar' ? r.wilaya : r.name_fr}`, r.name_fr)) : W.map((w, i) => new Option(`${i + 1}. ${w}`, w));
  s.replaceChildren(new Option(T[lang].wilaya, ''), ...list);
  s.value = v;
}

function changed() {
  write('rs-cart', [...cart]); write('rs-fav', [...favs]);
  grid(); basket(); detail();
}

function grid() {
  const q = $('#q').value.trim().toLowerCase(), brand = $('#brand').value, sort = $('#sort').value;
  const found = products.filter(p =>
    (cat === 'all' || (cat === 'fav' ? favs.has(p.id) : cat === 'new' ? p.is_new : cat === 'promo' ? p.old_price : p.category === cat)) &&
    (!brand || p.brand === brand) &&
    p.price >= (+$('#min').value || 0) && p.price <= (+$('#max').value || Infinity) && (!$('#stock').checked || p.stock > 0) &&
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
  $('#min').placeholder = t.min; $('#max').placeholder = t.max;
  $('#cats').replaceChildren(...[...CATS, ...categories.map(c => c.slug)].map(c => el('button', {textContent: categories.find(x => x.slug === c)?.['name_' + lang] ?? t[c], ariaPressed: String(c === cat), onclick: () => { cat = c; render(); }})));
  $('#brand').replaceChildren(new Option(t.brand, ''), ...[...new Set(products.map(p => p.brand))].sort().map(b => new Option(b)));
  $('#brand').value = brand;
  $('#sort').replaceChildren(...['recent','low','high'].map(s => new Option(t[s], s)));
  $('#sort').value = sort;
  const form = $('#order');
  for (const n of ['customer', 'phone', 'commune', 'address']) form[n].placeholder = t[n];
  wilayas();
  for (const o of form.delivery_type.options) o.text = `${t.ship} ${t[o.value]}`;
  grid(); basket(); detail();
}

async function load() {
  const {url, key, whatsapp} = window.RS;
  if (whatsapp) Object.assign($('#wa'), {href: 'https://wa.me/' + whatsapp, hidden: false});
  if (!url || !key) status = 'setup';
  else try {
    const r = await fetch(url + '/rest/v1/products?select=*&order=created_at.desc', {headers: {apikey: key}});
    if (!r.ok) throw new Error(r.status);
    products = await r.json();
    const c = await fetch(url + '/rest/v1/categories?select=*&order=id', {headers: {apikey: key}});
    if (c.ok) categories = await c.json();
    const d = await fetch(url + '/rest/v1/delivery_rates?select=*&order=code', {headers: {apikey: key}});
    if (d.ok) rates = await d.json();
    status = 'ok';
  } catch { status = 'error'; }
  render();
}
$('#order').wilaya.onchange = $('#order').delivery_type.onchange = basket;
$('#cartbtn').onclick = () => { $('#send').hidden = true; $('#msg').textContent = ''; $('#cartdlg').showModal(); };
document.querySelectorAll('.x').forEach(b => b.onclick = () => b.closest('dialog').close());
$('#detail').onclose = () => history.replaceState(null, '', location.pathname);
addEventListener('hashchange', detail);
$('#order').onsubmit = async e => {
  e.preventDefault();
  const form = e.target, t = T[lang], {url, key, whatsapp} = window.RS;
  const data = Object.fromEntries([...new FormData(form)].map(([k, v]) => ['p_' + k, v.trim()]));
  data.p_items = [...cart].filter(([id]) => products.some(p => p.id === id)).map(([id, qty]) => ({id, qty}));
  $('#buy').disabled = true;
  try {
    const r = await fetch(url + '/rest/v1/rpc/place_order', {method: 'POST', headers: {apikey: key, 'Content-Type': 'application/json'}, body: JSON.stringify(data)});
    const o = await r.json();
    if (!r.ok) throw new Error(o.message);
    const text = [`RS prod #${o.id}`, `${t.customer}: ${data.p_customer}`, `${t.phone}: ${data.p_phone}`,
      `${t.wilaya}: ${data.p_wilaya} / ${data.p_commune}`, `${t.address}: ${data.p_address}`,
      ...o.items.map(i => `- ${i.name} × ${i.qty} (${price(i.price)})${i.preorder ? ' [' + t.pre + ']' : ''}`),
      `${t.ship} ${t[data.p_delivery_type]}: ${price(o.fee)}`,
      `${t.total}: ${price(o.total)}`].join('\n');
    window.ttq?.track('PlaceAnOrder', {value: o.total - o.fee, currency: 'DZD'});
    cart.clear(); form.reset(); changed();
    $('#msg').textContent = t.done + o.id;
    Object.assign($('#send'), {href: `https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`, hidden: false});
  } catch (err) { $('#msg').textContent = ['limit', 'nodelivery'].includes(err.message) ? t[err.message] : t.fail; }
  $('#buy').disabled = false;
};
$('#lang').onclick = () => { lang = lang === 'ar' ? 'fr' : 'ar'; render(); };
$('#min').oninput = $('#max').oninput = $('#stock').onchange = grid;
$('#q').oninput = $('#brand').onchange = $('#sort').onchange = grid;
render();
load();
