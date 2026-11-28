/* ミチクサ — Liquid Glass タブバー
 * 1) 形（Figmaの中央が盛り上がるバー）の距離場から変位マップを作り、SVG feDisplacementMap で縁の屈折を出す（Chromium）
 * 2) Safari等は backdrop blur + saturate + 縁のハイライトで代替
 * 3) 選択バブル：指で押すと膨らみ、横にスライドしてタブを選べる（iOS 26 の selection bubble）
 * 4) スクロールで最小化、戻すと復帰（バネの動き）
 */
const LG = (() => {
  const BAR_D = 'M171.09 0C173.37 0 175.58 0.09 177.69 0.28C193.09 1.7 210.54 15.24 226 15.24L317.62 15.24C331.08 15.24 342 26.15 342 39.62C342 53.08 331.08 64 317.62 64L24.38 64C10.92 64 0 53.08 0 39.62C0 26.15 10.92 15.24 24.38 15.24L116 15.24C131.46 15.24 148.95 1.74 164.35 0.3C166.5 0.09 168.76 0 171.09 0Z';
  const W = 342, H = 64;
  const TABS = { home: 10, search: 75, notif: 203, profile: 268 };

  /* 形の内側の距離場 → 法線方向の変位（縁ほど強い）を R/G に書き込む */
  function displacementMap(w, h, path, rim = 14, power = 2) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fill(new Path2D(path));
    const a = x.getImageData(0, 0, w, h).data;
    const inside = (i, j) => i >= 0 && j >= 0 && i < w && j < h && a[(j * w + i) * 4 + 3] > 127;
    const R = rim, dist = new Float32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if (!inside(i, j)) { dist[j * w + i] = 0; continue; }
      let best = R;
      for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
        const d = Math.hypot(dx, dy); if (d >= best) continue;
        if (!inside(i + dx, j + dy)) best = d;
      }
      dist[j * w + i] = best;
    }
    const out = x.createImageData(w, h), o = out.data;
    const D = (i, j) => dist[Math.min(h - 1, Math.max(0, j)) * w + Math.min(w - 1, Math.max(0, i))];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = (j * w + i) * 4, d = dist[j * w + i];
      let gx = D(i + 1, j) - D(i - 1, j), gy = D(i, j + 1) - D(i, j - 1);
      const len = Math.hypot(gx, gy) || 1; gx /= len; gy /= len;
      const m = d > 0 && d < R ? Math.pow(1 - d / R, power) : 0;
      o[k] = 128 - gx * m * 127; o[k + 1] = 128 - gy * m * 127; o[k + 2] = 128; o[k + 3] = 255;
    }
    x.putImageData(out, 0, 0);
    return c.toDataURL();
  }
  const pillPath = (w, h) => { const r = h / 2; return `M${r} 0H${w - r}A${r} ${r} 0 0 1 ${w - r} ${h}H${r}A${r} ${r} 0 0 1 ${r} 0Z`; };

  let mountedAt = 0, nav, bubble, supportsSVG = false, current = null, dragging = false, onSelect = null;

  function mount(screen, handlers) {
    onSelect = handlers.select;
    supportsSVG = !!(window.CSS && CSS.supports && CSS.supports('backdrop-filter', 'url(#a)')) && !/^((?!chrome|android).)*safari/i.test(navigator.userAgent);
    const barMap = displacementMap(W, H, BAR_D, 16, 2.2);
    const lensMap = displacementMap(64, 40, pillPath(64, 40), 12, 1.6);
    const shapeMask = (() => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fill(new Path2D(BAR_D)); return c.toDataURL(); })();
    const defs = document.createElement('div');
    defs.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
      <filter id="lg-bar" x="0" y="0" width="${W}" height="${H}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
        <feImage href="${barMap}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="none" result="map"/>
        <feDisplacementMap in="SourceGraphic" in2="map" scale="34" xChannelSelector="R" yChannelSelector="G" result="refr"/>
        <feGaussianBlur in="refr" stdDeviation="8" edgeMode="duplicate" result="frost"/>
        <feColorMatrix in="frost" type="saturate" values="1.9" result="sat"/>
        <feComponentTransfer in="sat" result="lit"><feFuncR type="linear" slope="1.06"/><feFuncG type="linear" slope="1.06"/><feFuncB type="linear" slope="1.06"/></feComponentTransfer>
        <feImage href="${shapeMask}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="none" result="shape"/>
        <feComposite in="lit" in2="shape" operator="in"/>
      </filter>
      <filter id="lg-lens" x="0" y="0" width="64" height="40" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
        <feImage href="${lensMap}" x="0" y="0" width="64" height="40" preserveAspectRatio="none" result="map"/>
        <feDisplacementMap in="SourceGraphic" in2="map" scale="12" xChannelSelector="R" yChannelSelector="G" result="r"/><feGaussianBlur in="r" stdDeviation="2" edgeMode="duplicate"/>
      </filter>
      <linearGradient id="lg-rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".35" stop-color="#fff" stop-opacity=".25"/><stop offset=".7" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#fff" stop-opacity=".6"/></linearGradient>
      <radialGradient id="lg-sheen" cx=".5" cy="0" r="1" gradientTransform="scale(1 .55)"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></radialGradient>
    </svg>`;
    screen.appendChild(defs.firstElementChild);

    nav = document.createElement('nav');
    nav.className = 'lgbar';
    /* 変位マップの読み込み後に屈折を有効化（先に適用するとChromeが再評価しない） */
    if (supportsSVG) Promise.all([barMap, lensMap, shapeMask].map(src => new Promise(r => { const im = new Image(); im.onload = im.onerror = r; im.src = src; }))).then(() => requestAnimationFrame(() => requestAnimationFrame(() => { nav.classList.add('svg'); [120, 500, 1200, 2500, 4000, 6000].forEach(t => setTimeout(refresh, t)); mountedAt = performance.now(); })));
    nav.id = 'tabbar'; nav.setAttribute('aria-label', 'メインメニュー');
    nav.innerHTML = `
      <div class="lg-body"><div class="lg-refract"></div><div class="lg-tint"></div></div>
      <svg class="lg-spec" viewBox="0 0 ${W} ${H}" aria-hidden="true">
        <path d="${BAR_D}" fill="url(#lg-sheen)" opacity=".55"/>
        <path d="${BAR_D}" fill="none" stroke="url(#lg-rim)" stroke-width="1.4"/>
        <path d="${BAR_D}" fill="none" stroke="rgba(38,48,44,.10)" stroke-width="1" transform="translate(0 .8)"/>
      </svg>
      <span class="lg-bubble" aria-hidden="true"><span class="lg-lens"></span></span>
      <button class="lg-tab" data-tab="home" style="left:10px" aria-label="ホーム">${fi('home', 20)}</button>
      <button class="lg-tab" data-tab="search" style="left:75px" aria-label="検索">${fi('search', 20)}</button>
      <button class="lg-post" data-tab="post" aria-label="投稿する">${fi('compose', 24)}</button>
      <button class="lg-tab" data-tab="notif" style="left:203px" aria-label="通知">${fi('bell', 20)}<span class="lg-dot"></span></button>
      <button class="lg-tab" data-tab="profile" style="left:268px" aria-label="プロフィール"><span class="lg-me"></span></button>`;
    screen.appendChild(nav);
    bubble = nav.querySelector('.lg-bubble');

    /* 押して膨らむ → 指を滑らせると泡が追従 → 離した位置のタブへ */
    const tabAt = clientX => {
      const r = nav.getBoundingClientRect(), k = r.width / W, x = (clientX - r.left) / k;
      let best = null, bd = 1e9;
      for (const [t, l] of Object.entries(TABS)) { const d = Math.abs(x - (l + 32)); if (d < bd) { bd = d; best = t; } }
      return bd < 40 ? best : null;
    };
    nav.addEventListener('pointerdown', e => {
      const b = e.target.closest('.lg-tab'); if (!b) return;
      dragging = true; nav.setPointerCapture(e.pointerId);
      bubble.classList.add('press'); moveBubble(b.dataset.tab, true);
    });
    nav.addEventListener('pointermove', e => { if (!dragging) return; const t = tabAt(e.clientX); if (t) moveBubble(t, true); });
    const end = e => {
      if (!dragging) return; dragging = false; bubble.classList.remove('press');
      const t = tabAt(e.clientX);
      if (t) { try { navigator.vibrate && navigator.vibrate(8); } catch (_) {} onSelect(t); } else moveBubble(current);
    };
    nav.addEventListener('pointerup', end); nav.addEventListener('pointercancel', end);
    nav.querySelector('.lg-post').addEventListener('click', () => handlers.compose());
    nav.addEventListener('keydown', e => { const b = e.target.closest('.lg-tab'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onSelect(b.dataset.tab); } });
  }

  /* SVGフィルタの再評価を促す（feImageの読み込み完了後） */
  function refresh() {
    if (!nav) return;
    nav.querySelectorAll('.lg-refract,.lg-lens').forEach(el => { el.style.opacity = '.999'; requestAnimationFrame(() => requestAnimationFrame(() => { el.style.opacity = ''; })); });
  }
  function moveBubble(tab, pressing) {
    if (!tab || !(tab in TABS)) { bubble.style.opacity = 0; return; }
    const prev = parseFloat(bubble.style.left || TABS[tab]);
    bubble.style.opacity = 1;
    if (Math.abs(prev - TABS[tab]) > 1) { bubble.classList.remove('stretch'); void bubble.offsetWidth; bubble.classList.add('stretch'); }
    bubble.style.left = TABS[tab] + 'px';
    nav.querySelectorAll('.lg-tab').forEach(b => b.classList.toggle('hot', pressing && b.dataset.tab === tab));
  }

  function sync({ visible, tab, unread, avatar, dark }) {
    if (!nav) return;
    const wasHidden = nav.classList.contains('hidden');
    nav.classList.toggle('hidden', !visible);
    if ((wasHidden && visible) || performance.now() - mountedAt < 8000) setTimeout(refresh, 60);
    nav.classList.toggle('dark', !!dark);
    if (tab !== current) { current = tab; moveBubble(tab); }
    nav.querySelectorAll('.lg-tab').forEach(b => { const on = b.dataset.tab === tab; b.classList.toggle('on', on); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
    nav.querySelector('.lg-dot').style.display = unread ? 'block' : 'none';
    nav.querySelector('.lg-me').style.backgroundImage = `url(${avatar})`;
  }
  const minimize = on => nav && nav.classList.toggle('mini', on);
  return { mount, sync, minimize, refresh };
})();
