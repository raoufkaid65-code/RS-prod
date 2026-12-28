const LISTS = [
  {table: 'categories', field: 'category', value: 'slug', label: 'name_ar', ask: old => {
    const ar = prompt('الاسم بالعربية', old?.name_ar || '')?.trim(), fr = ar && prompt('الاسم بالفرنسية', old?.name_fr || '')?.trim();
    return fr && {name_ar: ar, name_fr: fr, ...(old ? {} : {slug: 'c' + Date.now()})};
  }},
  {table: 'brands', field: 'brand', value: 'name', label: 'name', ask: old => {
    const name = prompt('اسم العلامة', old?.name || '')?.trim();
    return name && {name};
  }}
];
async function loadCatalog() {
  for (const L of LISTS) {
    const rows = await api(`/rest/v1/${L.table}?select=*&order=id`);
    const select = document.querySelector('#product').elements[L.field], current = select.value;
    select.replaceChildren(...rows.map(r => new Option(r[L.label], r[L.value])));
    if (current) select.value = current;
    const button = (textContent, onclick) => Object.assign(document.createElement('button'), {type: 'button', textContent, onclick});
    const send = async (method, query, body) => {
      try {
        if (!(await api(`/rest/v1/${L.table}${query}`, {method, body})).length) throw new Error('لم يتم التغيير.');
        await loadCatalog(); await load();
      } catch (e) { say(e.message.includes('23503') ? 'لا يمكن الحذف: توجد منتجات مرتبطة به.' : e.message); }
    };
    document.querySelector('#' + L.table).replaceChildren(...rows.map(r => {
      const row = document.createElement('div'), name = document.createElement('span');
      row.className = 'row'; name.textContent = r[L.label];
      row.append(name,
        button('تعديل', () => { const body = L.ask(r); if (body) send('PATCH', '?id=eq.' + r.id, body); }),
        button('حذف', () => confirm('حذف ' + r[L.label] + '؟') && send('DELETE', '?id=eq.' + r.id)));
      return row;
    }), button('+ إضافة', () => { const body = L.ask(); if (body) send('POST', '', body); }));
  }
}
