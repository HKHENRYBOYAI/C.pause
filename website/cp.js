/* 刺日談 C.Pause 共用腳本：18 歲確認、星芒、產品資料與詳情 */
{
const UNDER18 = 'https://youtu.be/lXUG-VRBryY';
const BASE = window.CP_BASE || '';
const KEY = 'cp_age_ok';


/* ---------- 預覽模式：站內連結保留 preview_theme_id ---------- */
const pv = new URLSearchParams(location.search).get('preview_theme_id');
if (pv) document.querySelectorAll('a[href]').forEach(a => {
  try { const u = new URL(a.getAttribute('href'), location.href);
    if (u.host === location.host) { u.searchParams.set('preview_theme_id', pv); a.href = u.pathname + u.search + u.hash; } } catch (e) {}
});

/* ---------- 18 歲確認 ---------- */
const age = document.getElementById('age');
let ok = false;
try { ok = localStorage.getItem(KEY) === '1'; } catch (e) {}
if (age && !ok) {
  age.hidden = false;
  document.documentElement.style.overflow = 'hidden';
  age.querySelector('[data-yes]').addEventListener('click', () => {
    try { localStorage.setItem(KEY, '1'); } catch (e) {}
    age.hidden = true;
    document.documentElement.style.overflow = '';
  });
  age.querySelector('[data-no]').href = UNDER18;
}

/* ---------- 星芒（滑鼠移到產品時出現） ---------- */
function burst(n = 14, R = 50, r = 31) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (Math.PI * i) / n - Math.PI / 2;
    const rad = i % 2 ? r + ((i * 7) % 5) : R - ((i * 3) % 4);
    pts.push((50 + rad * Math.cos(a)).toFixed(1) + ',' + (50 + rad * Math.sin(a)).toFixed(1));
  }
  return `<svg class="burst" viewBox="0 0 100 100" aria-hidden="true"><polygon points="${pts.join(' ')}"/></svg>`;
}

/* ---------- 產品資料（不標價、不加購物車） ---------- */
const P = [
  { id:'ci', zh:'刺｜仙人掌原酒', en:'CACTUS SPIRIT', img:BASE+'assets/bottle-ci.png', c:'#51B3BC', t:'#2A8D98',
    line:'乾爽俐落，尾韻醇厚。',
    body:'100% 仙人掌直接蒸餾，保留植物本身的清新氣息。入口乾爽俐落，層次慢慢展開，最後停在醇厚的尾韻。',
    notes:['乾爽','植物清香','層次豐富','醇厚尾韻'], how:'純飲、加冰，或當作調酒基酒。' },
  { id:'hai', zh:'海｜青梅 × 仙人掌酒', en:'PLUM & CACTUS LIQUOR', img:BASE+'assets/bottle-hai.png', c:'#6CC24A', t:'#3F8F2C',
    line:'酸甜之間，是青梅的餘韻。',
    body:'仙人掌原酒加入 2% 東和青梅酒勾兌，果酸把酒體提亮，留下乾淨的酸甜感，像海風吹過來的那一下。',
    notes:['東和青梅','微酸','清爽果香'], how:'加冰最順，也可以兌氣泡水。' },
  { id:'lang', zh:'浪｜紅烏龍 × 仙人掌酒', en:'RED OOLONG & CACTUS LIQUOR', img:BASE+'assets/bottle-oolong.png', c:'#1F6F8B', t:'#1F6F8B',
    line:'紅烏龍清香，像傍晚退去的浪。',
    body:'仙人掌原酒遇上台東鹿野紅烏龍，浸泡後再二次蒸餾，紅烏龍清香包住順滑的酒體，喝完嘴裡還留著一抹溫溫的茶韻。',
    notes:['清香','順滑','茶韻'], how:'純飲或加冰，慢慢喝。' },
];
const ABV = '40% ABV';

document.querySelectorAll('[data-products]').forEach(grid => {
  grid.innerHTML = P.map(p => `
    <button class="pc" type="button" data-pid="${p.id}" style="--c:${p.c};--t:${p.t}">
      <span class="stage">${burst()}<img src="${p.img}" alt="${p.zh} 酒瓶" loading="lazy"></span>
      <span class="nm">${p.zh}</span>
      <span class="en">${p.en}・${ABV}</span>
      <span class="ds">${p.line}</span>
    </button>`).join('');
});

/* ---------- 產品詳情 ---------- */
const dlg = document.getElementById('pdlg');
if (dlg) {
  const box = dlg.querySelector('.body');
  const open = id => {
    const p = P.find(x => x.id === id); if (!p) return;
    box.innerHTML = `
      <div class="pd" style="--c:${p.c};--t:${p.t}">
        <div class="pd-img">${burst()}<img src="${p.img}" alt=""></div>
        <div>
          <p class="kicker" style="color:${p.t}">${p.en}</p>
          <h2 style="color:${p.t}">${p.zh}</h2>
          <p><strong>${ABV}｜仙人掌蒸餾酒</strong></p>
          <p>容量：700 ml／300 ml／200 ml</p>
          <p>${p.body}</p>
          <p class="tags">${p.notes.map(n => `<span>${n}</span>`).join('')}</p>
          <p><strong>建議喝法：</strong>${p.how}</p>
          <p class="note">本產品僅於園區現場品嚐，官網不提供線上購買。</p>
          <div class="warn" style="margin:18px 0 0">禁止酒駕　飲酒過量，有害健康</div>
        </div>
      </div>`;
    dlg.hidden = false; dlg.querySelector('.x').focus();
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-pid]');
    if (b) open(b.dataset.pid);
    if (e.target === dlg || e.target.closest('.x')) dlg.hidden = true;
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') dlg.hidden = true; });
}
}
