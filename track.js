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

// زر تنزيل الموقع كتطبيق
let installPrompt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt = e; });
if (!matchMedia('(display-mode: standalone)').matches) {
  const btn = Object.assign(document.createElement('button'), {type: 'button', textContent: '⬇️ تنزيل التطبيق / Installer l’app'});
  btn.onclick = async () => {
    if (!installPrompt) return alert('من قائمة المتصفح اختر «إضافة إلى الشاشة الرئيسية».\nDans le menu du navigateur : « Ajouter à l’écran d’accueil ».');
    await installPrompt.prompt();
    installPrompt = null;
  };
  document.querySelector('#trackbtn').before(btn, ' ');
}

// معلومات الزبون: طريقة الطلب، التوصيل، الأسئلة والخصوصية
const INFO = {
  ar: {title: 'معلومات تهمك', items: [
    ['كيف أطلب؟', 'أضف المنتج إلى السلة، املأ معلوماتك، اختر الولاية ونوع التوصيل، ثم أكد الطلب.'],
    ['كيف أدفع؟', 'الدفع عند الاستلام.'],
    ['التوصيل', 'إلى المنزل أو المكتب. يظهر السعر والمجموع قبل تأكيد الطلب.'],
    ['أين طلبي؟', 'اضغط «تتبع طلبك» أسفل الصفحة، وأدخل رقم الطلب وهاتفك.'],
    ['الخصوصية', 'نستعمل اسمك وهاتفك وعنوانك لمعالجة طلبك وتوصيله. يستعمل الموقع أيضاً TikTok Pixel لقياس الزيارات والإعلانات.']]},
  fr: {title: 'Infos utiles', items: [
    ['Comment commander ?', 'Ajoutez le produit au panier, remplissez vos coordonnées, choisissez la wilaya et le type de livraison, puis confirmez.'],
    ['Comment payer ?', 'Paiement à la livraison.'],
    ['Livraison', 'À domicile ou au bureau. Le prix et le total s’affichent avant la confirmation.'],
    ['Où est ma commande ?', 'Touchez « Suivre ma commande » en bas de page, puis saisissez le numéro et votre téléphone.'],
    ['Confidentialité', 'Votre nom, téléphone et adresse servent à traiter et livrer la commande. Le site utilise aussi TikTok Pixel pour mesurer les visites et la publicité.']]}
};
const info = document.createElement('section');
info.style.cssText = 'max-width:640px;margin:32px auto;padding:0 16px';
function renderInfo() {
  const t = INFO[document.documentElement.lang === 'fr' ? 'fr' : 'ar'];
  info.replaceChildren(Object.assign(document.createElement('h2'), {textContent: t.title}), ...t.items.map(([q, a]) => {
    const d = document.createElement('details');
    d.style.cssText = 'border-bottom:1px solid #1d6fe855;padding:14px 0';
    const s = Object.assign(document.createElement('summary'), {textContent: q});
    s.style.cssText = 'cursor:pointer;font-weight:700';
    d.append(s, Object.assign(document.createElement('p'), {textContent: a}));
    return d;
  }));
}
document.querySelector('footer').before(info);
renderInfo();
new MutationObserver(renderInfo).observe(document.documentElement, {attributeFilter: ['lang']});
