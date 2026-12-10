'use strict';

const $ = (id) => document.getElementById(id);
const cfg = window.STORE_CONFIG || {};
const money = (n) => new Intl.NumberFormat('en-EG', { maximumFractionDigits: 2 }).format(Number(n || 0)) + ' ' + (cfg.currency || 'ج.م');
const norm = (s) => String(s || '')
  .normalize('NFKC')
  .toLowerCase()
  .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
  .replace(/[أإآ]/g, 'ا')
  .replace(/ى/g, 'ي')
  .replace(/ة/g, 'ه');
const el = (tag, text, cls) => {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (cls) node.className = cls;
  return node;
};

let products = [];
let category = 'الكل';
let giftAge = null;
let giftMax = Infinity;
let onlyFav = false;
let favs = new Set();
let recent = [];
let cart = Object.create(null);

try {
  favs = new Set(JSON.parse(localStorage.getItem('tinytoys-favs') || '[]'));
  recent = JSON.parse(localStorage.getItem('tinytoys-recent') || '[]');
  Object.assign(cart, JSON.parse(localStorage.getItem('tinytoys-cart-v1') || '{}'));
} catch {}

function persistCart() {
  try { localStorage.setItem('tinytoys-cart-v1', JSON.stringify(cart)); } catch {}
}
function persistFavs() {
  try { localStorage.setItem('tinytoys-favs', JSON.stringify([...favs])); } catch {}
}
function persistRecent() {
  try { localStorage.setItem('tinytoys-recent', JSON.stringify(recent)); } catch {}
}

function qty(id) {
  return Math.max(0, Math.min(999, Math.floor(Number(cart[id]) || 0)));
}

function selected() {
  return products.filter((p) => p.available && qty(p.id) > 0);
}

function selectedCount() {
  return selected().reduce((sum, p) => sum + qty(p.id), 0);
}

function selectedTotal() {
  return selected().reduce((sum, p) => sum + qty(p.id) * Number(p.price || 0), 0);
}

function change(id, delta) {
  cart[id] = Math.max(0, Math.min(999, qty(id) + delta));
  persistCart();
  render();
  summary();
  window.dispatchEvent(new CustomEvent('cart-change', { detail: { id, delta } }));
}

function waNumber() {
  let n = String(cfg.whatsapp || '').replace(/[\s()+-]/g, '');
  if (n.startsWith('00')) n = n.slice(2);
  if (/^01[0125]\d{8}$/.test(n)) n = '20' + n.slice(1);
  return n;
}

function imagePath(src) {
  if (!src) return 'images/placeholder.svg';
  if (/^https?:\/\//i.test(src)) return src;
  if (/^[\w.-]+(?:\/[\w.-]+)*$/.test(src) && !src.includes('..')) return 'images/' + src.replace(/^images\//, '');
  return 'images/placeholder.svg';
}

function toggleFav(p) {
  if (favs.has(p.id)) favs.delete(p.id);
  else favs.add(p.id);
  persistFavs();
}

function productMatchesGift(p) {
  if (giftAge === null) return true;
  if (!p.available || p.minAge === null) return false;
  const giftMin = giftAge[0];
  const giftEndOpen = giftAge[1] === Infinity;
  const productMax = p.maxAge === null ? Infinity : p.maxAge;
  const ageOk = giftEndOpen ? productMax >= 10 : (giftMin >= p.minAge && giftAge[1] <= productMax);
  return ageOk && Number(p.price) <= giftMax;
}

function summary() {
  const count = selectedCount();
  const total = selectedTotal();
  const bar = document.querySelector('.bottom');
  const wasHidden = bar.hidden;

  bar.hidden = !count;
  $('bag').hidden = !count;
  document.body.classList.toggle('has-cart', !!count);
  if (count && wasHidden) window.dispatchEvent(new Event('cart-appear'));

  $('count').textContent = count;
  $('bottomcount').textContent = count;
  $('total').textContent = money(total);
  $('carttotal').textContent = 'الإجمالي: ' + money(total);

  const lines = $('lines');
  lines.replaceChildren();
  if (!count) {
    lines.append(el('p', 'لسه ما اخترتش ألعاب.'));
  } else {
    for (const p of selected()) {
      const line = el('div', undefined, 'line');
      const label = el('div', undefined, 'line-copy');
      label.append(el('strong', p.name), el('span', `${p.id} · ${qty(p.id)} × ${money(p.price)}`));
      const totalCell = el('b', money(Number(p.price) * qty(p.id)));
      const minus = el('button', '−', 'circle mini');
      minus.type = 'button';
      minus.setAttribute('aria-label', 'تقليل ' + p.name);
      minus.onclick = () => change(p.id, -1);
      line.append(label, totalCell, minus);
      lines.append(line);
    }
  }

  $('copy').disabled = !count;
  $('wa').hidden = !count || cfg.whatsappEnabled === false || !/^\d{8,15}$/.test(waNumber());
  return total;
}

function render() {
  const q = norm($('search').value.trim());
  const max = Number($('budget').value) || Infinity;
  const sort = $('sort').value;

  let list = products.filter((p) =>
    (category === 'الكل' || p.category === category) &&
    norm(`${p.name} ${p.id} ${p.category} ${p.description || ''}`).includes(q) &&
    Number(p.price) <= max &&
    (!onlyFav || favs.has(p.id)) &&
    productMatchesGift(p)
  );

  if (sort === 'asc') list.sort((a, b) => Number(a.price) - Number(b.price));
  if (sort === 'desc') list.sort((a, b) => Number(b.price) - Number(a.price));

  $('result').textContent = list.length + ' منتجات';
  $('status').textContent = list.length ? '' : 'مفيش ألعاب مطابقة للبحث.';

  const container = $('products');
  container.replaceChildren();

  for (const p of list) {
    const card = el('article', undefined, 'product');
    card.dataset.id = p.id;

    const pic = el('button', undefined, 'pic');
    pic.type = 'button';
    pic.setAttribute('aria-label', 'تفاصيل ' + p.name);
    const img = el('img');
    img.loading = 'lazy';
    img.decoding = 'async';
    img.alt = p.name;
    img.src = imagePath(p.image);
    img.onerror = () => { img.onerror = null; img.src = 'images/placeholder.svg'; };
    pic.append(img);
    pic.onclick = () => quick(p);

    const heart = el('button', favs.has(p.id) ? '♥' : '♡', 'heart icon-center');
    heart.type = 'button';
    heart.setAttribute('aria-label', 'المفضلة ' + p.name);
    heart.setAttribute('aria-pressed', String(favs.has(p.id)));
    heart.onclick = () => { toggleFav(p); render(); };

    const nameLink = el('a', p.name, 'name product-name-link');
    const hex = Array.from(new TextEncoder().encode(p.id), b => b.toString(16).padStart(2,'0')).join('');
    nameLink.href = '/p/' + hex + '.html';
    nameLink.onclick = e => { if (!e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) { e.preventDefault(); quick(p); } };
    card.append(pic, heart, el('div', `${p.id} · ${p.available ? 'متوفر' : 'نفد المخزون'}`, 'meta'), nameLink);

    const priceRow = el('div', undefined, 'price');
    const prices = el('div', undefined, 'price-copy');
    prices.append(el('strong', money(p.price)));
    if (Number(p.oldPrice) > Number(p.price)) prices.append(el('del', ' ' + money(p.oldPrice)));

    const controls = el('div', undefined, 'qty');
    if (qty(p.id) && p.available) {
      const minus = el('button', '−', 'icon-center');
      minus.type = 'button';
      minus.setAttribute('aria-label', 'تقليل ' + p.name);
      minus.onclick = () => change(p.id, -1);
      controls.append(minus, el('span', qty(p.id), 'qty-value'));
    }

    const plus = el('button', '+', 'icon-center');
    plus.type = 'button';
    plus.disabled = !p.available;
    plus.setAttribute('aria-label', 'إضافة ' + p.name);
    plus.onclick = () => change(p.id, 1);
    controls.append(plus);

    priceRow.append(prices, controls);
    card.append(priceRow);
    container.append(card);
  }
}

function categories() {
  const holder = $('cats');
  holder.replaceChildren();
  for (const c of ['الكل', ...new Set(products.map((p) => p.category))]) {
    const b = el('button', c, c === category ? 'active' : '');
    b.type = 'button';
    b.onclick = () => {
      category = c;
      for (const x of holder.children) x.classList.toggle('active', x === b);
      render();
    };
    holder.append(b);
  }
}

function orderText() {
  const items = selected();
  if (!items.length) return '';
  const lines = [];
  items.forEach((p, i) => {
    lines.push(`${i + 1}) ${p.name}`);
    lines.push(`   الكود: ${p.id}`);
    lines.push(`   الكمية: ${qty(p.id)}`);
    lines.push(`   سعر القطعة: ${money(p.price)}`);
    lines.push(`   إجمالي الصنف: ${money(Number(p.price) * qty(p.id))}`);
  });
  lines.push(`إجمالي القطع: ${selectedCount()}`);
  lines.push(`الإجمالي: ${money(selectedTotal())}`);
  return lines.join('\n');
}

function whatsappMessage() {
  const items = selected();
  const intro = [`مرحباً، أريد حجز الألعاب التالية من ${cfg.brand || 'tinytoys.'}${cfg.location ? ' - ' + cfg.location : ''}:`, ''];
  const rows = [];
  items.forEach((p, i) => {
    rows.push(`• ${i + 1}. ${p.name}`);
    rows.push(`  الكود: ${p.id}`);
    rows.push(`  الكمية: ${qty(p.id)}`);
    rows.push(`  سعر القطعة: ${money(p.price)}`);
    rows.push(`  إجمالي الصنف: ${money(Number(p.price) * qty(p.id))}`);
    if (i !== items.length - 1) rows.push('');
  });
  const footer = [
    '',
    '────────',
    `إجمالي القطع: ${selectedCount()}`,
    `الإجمالي الكلي: ${money(selectedTotal())}`,
    cfg.location ? `مكان الاستلام: ${cfg.location}` : '',
    '',
    (!cfg.orderMessage || cfg.orderMessage === 'هل الطلب متاح للاستلام؟') ? 'ياريت تأكيد توفر الألعاب وإمكانية استلامها من البازار. شكراً!' : cfg.orderMessage
  ].filter(Boolean);
  return [...intro, ...rows, ...footer].join('\n');
}

function relatedScore(x, p) {
  return (x.category === p.category ? 10 : 0) +
    (x.minAge !== null && p.minAge !== null && x.minAge <= (p.maxAge ?? Infinity) && p.minAge <= (x.maxAge ?? Infinity) ? 3 : 0);
}

function quick(p, record = true) {
  if (record) {
    recent = [p.id, ...recent.filter((x) => x !== p.id)].slice(0, 8);
    persistRecent();
  }

  const body = $('qbody');
  body.replaceChildren();

  const img = el('img');
  img.src = imagePath(p.image);
  img.alt = p.name;
  img.onerror = () => { img.onerror = null; img.src = 'images/placeholder.svg'; };
  body.append(img);

  const gallery = [p.image, ...(p.gallery || '').split('|')].filter(Boolean);
  if (gallery.length > 1) {
    const row = el('div', undefined, 'thumbs');
    for (const src of gallery) {
      const btn = el('button', undefined, 'thumb-btn');
      btn.type = 'button';
      const thumb = el('img');
      thumb.src = imagePath(src);
      thumb.alt = 'صورة إضافية';
      btn.append(thumb);
      btn.onclick = () => { img.src = imagePath(src); };
      row.append(btn);
    }
    body.append(row);
  }

  body.append(
    el('h2', p.name),
    el('p', `${p.id} · ${p.available ? 'متوفر' : 'نفد المخزون'}`),
    el('p', p.description || 'لم تتم إضافة وصف بعد.'),
    el('p', p.minAge === null ? 'العمر المناسب غير محدد' : `العمر: ${p.minAge}${p.maxAge === null ? '+' : ' – ' + p.maxAge} سنوات`),
    el('h2', money(p.price))
  );

  const add = el('button', 'إضافة لاختياراتي +', 'wide');
  add.type = 'button';
  add.disabled = !p.available;
  add.onclick = () => change(p.id, 1);

  const share = el('button', 'مشاركة اللعبة', 'wide secondary');
  share.type = 'button';
  share.onclick = async () => {
    const hex = Array.from(new TextEncoder().encode(p.id), b => b.toString(16).padStart(2,'0')).join('');
    const u = new URL('/p/' + hex + '.html', location.origin);
    try {
      if (navigator.share) await navigator.share({ title: p.name, url: u.href });
      else {
        await navigator.clipboard.writeText(u.href);
        share.textContent = 'تم نسخ الرابط';
      }
    } catch {
      share.textContent = u.href;
    }
  };

  body.append(add, share);

  const related = products
    .filter((x) => x.id !== p.id && x.available)
    .sort((a, b) => relatedScore(b, p) - relatedScore(a, p) || Math.abs(Number(a.price) - Number(p.price)) - Math.abs(Number(b.price) - Number(p.price)))
    .slice(0, 4);

  if (related.length) {
    body.append(el('h3', 'ألعاب ممكن تعجبك'));
    const grid = el('div', undefined, 'related-grid');
    for (const x of related) {
      const card = el('article', undefined, 'related-card');
      const btn = el('button', undefined, 'related-link');
      btn.type = 'button';
      const photo = el('img');
      photo.src = imagePath(x.image);
      photo.alt = x.name;
      photo.loading = 'lazy';
      photo.onerror = () => { photo.onerror = null; photo.src = 'images/placeholder.svg'; };
      btn.append(photo, el('span', x.name));
      btn.onclick = () => quick(x);
      const row = el('div', undefined, 'related-price');
      const plus = el('button', '+', 'icon-center');
      plus.type = 'button';
      plus.setAttribute('aria-label', 'إضافة ' + x.name);
      plus.onclick = () => change(x.id, 1);
      row.append(el('strong', money(x.price)), plus);
      card.append(btn, row);
      grid.append(card);
    }
    body.append(grid);
  }

  const viewed = recent
    .filter((id) => id !== p.id)
    .map((id) => products.find((x) => x.id === id))
    .filter(Boolean)
    .slice(0, 3);
  if (viewed.length) {
    body.append(el('h3', 'شاهدتها مؤخراً'));
    for (const x of viewed) {
      const btn = el('button', x.name, 'wide secondary');
      btn.type = 'button';
      btn.onclick = () => quick(x);
      body.append(btn);
    }
  }

  if (!$('quick').open) $('quick').showModal();
  $('quick').scrollTop = 0;
}

function updateGiftBudget() {
  const slider = $('giftbudget');
  $('budgetvalue').textContent = money(Number(slider.value));
  slider.style.setProperty('--progress', ((slider.value - slider.min) / (slider.max - slider.min) * 100) + '%');
}

for (const id of ['search', 'budget', 'sort']) {
  $(id).addEventListener(id === 'search' ? 'input' : 'change', render);
}

$('explore').onclick = () => {
  if (window.shopLenis) window.shopLenis.scrollTo($('catalog'), { offset: -12 });
  else $('catalog').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
};
$('bag').onclick = $('review').onclick = () => { summary(); $('cart').showModal(); };
$('close').onclick = () => $('cart').close();
$('qclose').onclick = () => $('quick').close();

$('clear').onclick = () => {
  cart = Object.create(null);
  try { localStorage.removeItem('tinytoys-cart-v1'); } catch {}
  render();
  summary();
};

$('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(orderText());
    $('feedback').textContent = 'تم نسخ الاختيارات.';
  } catch {
    $('feedback').textContent = 'انسخ النص التالي:\n' + orderText();
  }
};

$('wa').onclick = () => {
  if (!selected().length || cfg.whatsappEnabled === false || !/^\d{8,15}$/.test(waNumber())) return;
  window.open('https://wa.me/' + waNumber() + '?text=' + encodeURIComponent(whatsappMessage()), '_blank', 'noopener');
};

$('giftbudget').addEventListener('input', updateGiftBudget);
updateGiftBudget();

$('findgift').onclick = () => {
  const value = document.querySelector('input[name="giftage"]:checked').value.split('-');
  giftAge = [Number(value[0]), value[1] ? Number(value[1]) : Infinity];
  giftMax = Number($('giftbudget').value);
  category = 'الكل';
  $('search').value = '';
  $('budget').value = '';
  onlyFav = false;
  $('favfilter').textContent = '♡ المفضلة';
  for (const x of $('cats').children) x.classList.toggle('active', x.textContent === 'الكل');
  $('resetgift').hidden = false;
  render();
  $('gift-finder').open = false;
  $('explore').click();
};

$('resetgift').onclick = () => {
  giftAge = null;
  giftMax = Infinity;
  $('resetgift').hidden = true;
  render();
};

$('favfilter').onclick = () => {
  onlyFav = !onlyFav;
  $('favfilter').textContent = onlyFav ? '♥ المفضلة فقط' : '♡ المفضلة';
  render();
};

let toastTimer;
window.addEventListener('cart-change', (e) => {
  if (e.detail.delta < 1) return;
  const t = $('toast');
  t.textContent = '✓ اتضافت لاختياراتك';
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 1400);
});

document.querySelector('.brand').firstChild.textContent = cfg.brand || 'tinytoys.';

fetch('products.csv', { cache: 'no-cache' })
  .then((r) => {
    if (!r.ok) throw Error('CSV');
    return r.text();
  })
  .then((text) => {
    const result = TinyCSV.validate(text);
    if (result.errors.length) throw Error('راجع ملف المنتجات: ' + result.errors.join('؛ '));
    products = result.products;
    categories();
    render();
    summary();
    const deep = document.body.dataset.product || new URLSearchParams(location.search).get('product');
    const match = products.find((p) => p.id === deep);
    if (match) quick(match);
  })
  .catch((e) => {
    $('status').textContent = 'تعذر تحميل المنتجات. ' + e.message + ' — افتح الموقع من استضافة أو سيرفر محلي.';
  });

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
