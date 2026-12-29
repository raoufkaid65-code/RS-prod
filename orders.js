const STATUS = ['nouvelle', 'confirmée', 'expédiée', 'livrée', 'annulée'];
const AR = ['جديد', 'مؤكد', 'مُرسل', 'مُسلّم', 'ملغى'];
const node = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

async function loadOrders() {
  const orders = await api('/rest/v1/orders?select=*&order=created_at.desc&limit=1000');
  document.querySelector('#orders').replaceChildren(...orders.map(o => {
    const select = node('select', {}, ...STATUS.map((s, i) => new Option(AR[i], s)));
    select.value = o.status;
    select.onchange = async () => {
      try {
        await api('/rest/v1/orders?id=eq.' + o.id, {method: 'PATCH', body: {status: select.value}});
        say('تم تحديث الطلب ✅'); await load();
      } catch (e) { say(e.message.includes('stock') ? 'المخزون غير كافٍ لتأكيد الطلب.' : e.message); }
      await loadOrders();
    };
    return node('div', {className: 'row'}, node('span', {},
      node('b', {textContent: `#${o.id} ${o.customer} (${new Date(o.created_at).toLocaleDateString('fr-FR')})`}), node('br'),
      `${o.wilaya} / ${o.commune}، ${o.address}`, node('br'),
      o.items.map(i => `${i.name} × ${i.qty}${i.preorder ? ' (مسبق)' : ''}`).join('، '), node('br'), `${o.total} دج ${o.delivery_type ? `(توصيل ${o.delivery_type === 'home' ? 'للمنزل' : 'للمكتب'}: ${o.delivery_fee} دج) ` : ''}`,
      node('a', {href: 'https://wa.me/213' + o.phone.slice(1), textContent: o.phone, target: '_blank', rel: 'noopener'})), select);
  }));

  const delivered = orders.filter(o => o.status === 'livrée');
  const sold = {}, clients = {};
  for (const o of orders.filter(o => o.status !== 'annulée')) {
    const c = clients[o.phone] ??= {name: o.customer, count: 0, total: 0};
    c.count++; c.total += o.total;
    if (o.status !== 'nouvelle') for (const i of o.items) sold[i.name] = (sold[i.name] || 0) + i.qty;
  }
  const line = text => node('p', {textContent: text});
  document.querySelector('#stats').replaceChildren(
    line(STATUS.map((s, i) => `${AR[i]}: ${orders.filter(o => o.status === s).length}`).join(' | ')),
    line(`مبيعات الطلبات المسلّمة (دون التوصيل): ${delivered.reduce((n, o) => n + o.total - o.delivery_fee, 0)} دج`),
    line('الأكثر مبيعاً: ' + (Object.entries(sold).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([n, q]) => `${n} (${q})`).join('، ') || 'لا يوجد بعد')));
  document.querySelector('#clients').replaceChildren(...Object.entries(clients).map(([phone, c]) =>
    line(`${c.name}، ${phone}: عدد الطلبات ${c.count}، المجموع ${c.total} دج`)));
}
async function loadRates() {
  const rows = await api('/rest/v1/delivery_rates?select=*&order=code');
  document.querySelector('#rates').replaceChildren(...rows.map(r => {
    const input = (v, label) => node('input', {type: 'number', min: 0, value: v ?? '', ariaLabel: label, placeholder: label, style: 'width:80px'});
    const home = input(r.home_price, 'المنزل'), desk = input(r.desk_price, 'المكتب');
    const num = i => i.value === '' ? null : Number(i.value);
    const save = node('button', {type: 'button', textContent: 'حفظ', onclick: async () => {
      try {
        const done = await api('/rest/v1/delivery_rates?code=eq.' + r.code, {method: 'PATCH', body: {home_price: num(home), desk_price: num(desk)}});
        if (!done.length) throw new Error('لم يُحفظ السعر.');
        say('تم حفظ السعر ✅');
      } catch (e) { say(e.message); }
    }});
    return node('div', {className: 'row'}, node('span', {textContent: `${r.code}. ${r.wilaya}`}), home, desk, save);
  }));
}
// ملف CSV يفتح في Excel؛ علامة ' تمنع تنفيذ نص الزبون كصيغة
const cell = v => '"' + String(v ?? '').replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""') + '"';
document.querySelector('#export').onclick = async () => {
  try {
    const orders = await api('/rest/v1/orders?select=*&order=created_at.desc&limit=1000');
    const head = ['رقم', 'التاريخ', 'الزبون', 'الهاتف', 'الولاية', 'البلدية', 'العنوان', 'المنتجات', 'نوع التوصيل', 'سعر التوصيل', 'المجموع', 'الحالة'];
    const rows = orders.map(o => [o.id, new Date(o.created_at).toLocaleDateString('fr-FR'), o.customer, o.phone, o.wilaya, o.commune, o.address,
      o.items.map(i => `${i.name} x${i.qty}`).join(' | '), {home: 'المنزل', desk: 'المكتب'}[o.delivery_type], o.delivery_fee, o.total, o.status]);
    const csv = '\ufeff' + [head, ...rows].map(r => r.map(cell).join(';')).join('\r\n');
    const a = node('a', {href: URL.createObjectURL(new Blob([csv], {type: 'text/csv'})), download: 'rs-prod-orders.csv'});
    a.click(); URL.revokeObjectURL(a.href);
  } catch (e) { say(e.message); }
};
document.querySelector('#refresh').onclick = () => loadOrders().catch(e => say(e.message));
