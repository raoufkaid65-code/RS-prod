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
      o.items.map(i => `${i.name} × ${i.qty}${i.preorder ? ' (مسبق)' : ''}`).join('، '), node('br'), `${o.total} دج `,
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
    line(`مبيعات الطلبات المسلّمة: ${delivered.reduce((n, o) => n + o.total, 0)} دج`),
    line('الأكثر مبيعاً: ' + (Object.entries(sold).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([n, q]) => `${n} (${q})`).join('، ') || 'لا يوجد بعد')));
  document.querySelector('#clients').replaceChildren(...Object.entries(clients).map(([phone, c]) =>
    line(`${c.name}، ${phone}: عدد الطلبات ${c.count}، المجموع ${c.total} دج`)));
}
document.querySelector('#refresh').onclick = () => loadOrders().catch(e => say(e.message));
