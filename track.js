const LABELS = {nouvelle: 'جديد / Nouvelle', 'confirmée': 'مؤكد / Confirmée', 'expédiée': 'مُرسل / Expédiée', 'livrée': 'مُسلّم / Livrée', 'annulée': 'ملغى / Annulée'};
document.querySelector('#trackbtn').onclick = () => document.querySelector('#trackdlg').showModal();
document.querySelector('#track').onsubmit = async e => {
  e.preventDefault();
  const f = e.target, out = document.querySelector('#trackmsg'), {url, key} = window.RS;
  out.textContent = '…';
  try {
    const r = await fetch(url + '/rest/v1/rpc/track_order', {method: 'POST', headers: {apikey: key, 'Content-Type': 'application/json'}, body: JSON.stringify({p_id: Number(f.elements.id.value), p_phone: f.elements.phone.value.trim()})});
    if (!r.ok) throw new Error(r.status);
    const o = await r.json();
    out.textContent = o ? `${LABELS[o.status] || o.status} — ${o.total} دج` : 'لم نجد الطلب / Commande introuvable';
  } catch { out.textContent = 'تعذر التتبع، أعد المحاولة / Réessayez'; }
};
