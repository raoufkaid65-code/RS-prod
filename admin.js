const {url, key} = window.RS;
const $ = s => document.querySelector(s);
const form = $('#product');
let token = sessionStorage.getItem('rs-token'), editing = null;
const say = t => { $('#msg').textContent = t; scrollTo(0, 0); };

async function api(path, {method = 'GET', body, type = 'application/json'} = {}) {
  const headers = {apikey: key, Prefer: 'return=representation'};
  if (token) headers.Authorization = 'Bearer ' + token;
  if (body) headers['Content-Type'] = type;
  const r = await fetch(url + path, {method, headers, body: body && type === 'application/json' ? JSON.stringify(body) : body});
  if (r.status === 401 && token) { logout(); throw new Error('انتهت الجلسة، سجّل الدخول من جديد.'); }
  if (!r.ok) throw new Error('فشلت العملية (' + r.status + '): ' + (await r.text()).slice(0, 150));
  return r.status === 204 ? null : r.json();
}
function show(inside) { $('#login').hidden = inside; $('#panel').hidden = $('#out').hidden = !inside; }
function logout() { token = null; sessionStorage.removeItem('rs-token'); show(false); }
function reset() { editing = null; form.reset(); $('#title').textContent = 'منتج جديد'; }

async function enter() {
  if (await api('/rest/v1/rpc/is_admin', {method: 'POST', body: {}}) !== true) { logout(); throw new Error('هذا الحساب ليس مديراً.'); }
  show(true);
  await loadCatalog();
  await load();
  await loadOrders();
  await loadRates();
}

async function load() {
  const products = await api('/rest/v1/products?select=*&order=created_at.desc');
  $('#list').replaceChildren(...products.map(p => {
    const row = document.createElement('div'), img = new Image(), text = document.createElement('span');
    row.className = 'row';
    img.src = p.image_url || 'logo.jpg'; img.alt = '';
    text.textContent = `${p.name_ar}: ${p.price} دج (الكمية ${p.stock})`;
    const button = (label, action) => Object.assign(document.createElement('button'), {textContent: label, onclick: action});
    row.append(img, text, button('تعديل', () => edit(p)), button('حذف', () => remove(p)));
    return row;
  }));
}

function edit(p) {
  editing = p;
  for (const n of ['name_ar', 'name_fr', 'brand', 'category', 'price', 'old_price', 'stock', 'desc_ar', 'desc_fr']) form[n].value = p[n] ?? '';
  form.is_new.checked = p.is_new;
  form.photo.value = '';
  $('#title').textContent = 'تعديل المنتج';
  scrollTo(0, 0);
}

// حذف الصورة من التخزين؛ الفشل هنا لا يوقف العملية
async function dropImage(link) {
  const name = link?.split('/object/public/Product/')[1];
  if (name) await api('/storage/v1/object/Product/' + name, {method: 'DELETE'}).catch(() => {});
}

async function remove(p) {
  if (!confirm('حذف ' + p.name_ar + '؟')) return;
  try {
    if (!(await api('/rest/v1/products?id=eq.' + p.id, {method: 'DELETE'})).length) throw new Error('لم يُحذف المنتج.');
    for (const l of [p.image_url, ...(p.images || [])]) await dropImage(l);
    reset(); say('تم الحذف.'); await load();
  } catch (e) { say(e.message); }
}

// تصغير صورة الهاتف قبل رفعها
async function upload(file) {
  const bitmap = await createImageBitmap(file);
  const k = Math.min(1, 1000 / Math.max(bitmap.width, bitmap.height));
  const c = Object.assign(document.createElement('canvas'), {width: Math.round(bitmap.width * k), height: Math.round(bitmap.height * k)});
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  g.drawImage(bitmap, 0, 0, c.width, c.height);
  const blob = await new Promise(done => c.toBlob(done, 'image/jpeg', 0.85));
  const name = Date.now() + '.jpg';
  await api('/storage/v1/object/Product/' + name, {method: 'POST', body: blob, type: 'image/jpeg'});
  return url + '/storage/v1/object/public/Product/' + name;
}

form.onsubmit = async e => {
  e.preventDefault();
  const data = {
    name_ar: form.name_ar.value.trim(), name_fr: form.name_fr.value.trim(), brand: form.brand.value.trim(),
    category: form.category.value, price: Number(form.price.value), old_price: Number(form.old_price.value) || null,
    stock: Number(form.stock.value), is_new: form.is_new.checked, desc_ar: form.desc_ar.value.trim(), desc_fr: form.desc_fr.value.trim()
  };
  if (data.old_price && data.old_price <= data.price) return say('السعر قبل التخفيض يجب أن يكون أكبر من السعر.');
  $('#save').disabled = true; say('جارٍ الحفظ…');
  try {
    const files = [...form.photo.files].slice(0, 5);
    if (files.length) {
      const links = [];
      for (const f of files) links.push(await upload(f));
      [data.image_url, ...data.images] = links;
    }
    const rows = await api('/rest/v1/products' + (editing ? '?id=eq.' + editing.id : ''), {method: editing ? 'PATCH' : 'POST', body: data});
    if (!rows.length) throw new Error('لم يُحفظ المنتج.');
    if (files.length && editing) for (const l of [editing.image_url, ...(editing.images || [])]) await dropImage(l);
    reset(); say('تم الحفظ ✅'); await load();
  } catch (err) { say(err.message); }
  $('#save').disabled = false;
};

$('#login').onsubmit = async e => {
  e.preventDefault();
  const f = e.target;
  try {
    token = null;
    const session = await api('/auth/v1/token?grant_type=password', {method: 'POST', body: {email: f.email.value, password: f.password.value}});
    token = session.access_token;
    sessionStorage.setItem('rs-token', token);
    f.reset(); say('');
    await enter();
  } catch (err) { say(err.message.includes('(400)') ? 'البريد أو كلمة السر غير صحيحة.' : err.message); }
};
$('#out').onclick = () => { logout(); say(''); };
$('#cancel').onclick = reset;
if (token) enter().catch(e => say(e.message));
