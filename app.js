/* ミチクサ — Figma「修正」デザイン準拠の操作できるプロトタイプ */
const $app = document.getElementById('app');
const $screen = document.getElementById('screen');
const $notes = document.getElementById('notes-body');

/* ---------- icons: Figmaの元アイコン + 同じ線幅で補ったもの ---------- */
const sw = 'stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"';
const EXTRA = {
  compose: `<svg viewBox="0 0 24 24"><path d="M11.6 4.6H7.2a2.6 2.6 0 0 0-2.6 2.6v9.6a2.6 2.6 0 0 0 2.6 2.6h9.6a2.6 2.6 0 0 0 2.6-2.6v-4.4" ${sw} stroke-width="2.2"/><path d="M17.7 3.7a1.95 1.95 0 0 1 2.76 2.76l-7.3 7.3-3.55.79.79-3.55z" ${sw} stroke-width="2.2"/></svg>`,
  close: `<svg viewBox="0 0 16 16"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7" ${sw} stroke-width="1.6"/></svg>`,
  check: `<svg viewBox="0 0 14 10"><path d="M1 5l4 4 8-8" ${sw} stroke-width="2"/></svg>`,
  more: `<svg viewBox="0 0 20 4"><circle cx="2" cy="2" r="2" fill="currentColor"/><circle cx="10" cy="2" r="2" fill="currentColor"/><circle cx="18" cy="2" r="2" fill="currentColor"/></svg>`,
  refresh: `<svg viewBox="0 0 22 22"><path d="M18.5 11a7.5 7.5 0 0 1-13.3 4.7M3.5 11A7.5 7.5 0 0 1 16.8 6.3" ${sw} stroke-width="2.2"/><path d="M17.5 2.5v4.2h-4.2M4.5 19.5v-4.2h4.2" ${sw} stroke-width="2.2"/></svg>`,
  lock: `<svg viewBox="0 0 12 14"><rect x="1" y="6" width="10" height="7" rx="2" ${sw} stroke-width="1.5"/><path d="M3.5 6V4.5a2.5 2.5 0 0 1 5 0V6" ${sw} stroke-width="1.5"/></svg>`,
  adduser: `<svg viewBox="0 0 26 22"><circle cx="9" cy="7" r="5" ${sw} stroke-width="2"/><path d="M1.5 21c.6-4.4 3.6-6.6 7.5-6.6s6.9 2.2 7.5 6.6M21 6v8M17 10h8" ${sw} stroke-width="2"/></svg>`,
  link: `<svg viewBox="0 0 20 20"><path d="M8.5 11.5a3.5 3.5 0 0 0 5 0l3-3a3.5 3.5 0 0 0-5-5l-1 1M11.5 8.5a3.5 3.5 0 0 0-5 0l-3 3a3.5 3.5 0 0 0 5 5l1-1" ${sw} stroke-width="1.75"/></svg>`,
  hash: `<svg viewBox="0 0 20 20"><path d="M4 7.5h13M3 12.5h13M8.5 3 7 17M13.5 3 12 17" ${sw} stroke-width="1.75"/></svg>`,
  upleft: `<svg viewBox="0 0 12 12"><path d="M10 10 2 2M2 8V2h6" ${sw} stroke-width="1.4"/></svg>`,
  sparkle: `<svg viewBox="0 0 16 16"><path d="M8 1.5c.4 3.1 2.4 5.1 5.5 5.5v.1c-3.1.4-5.1 2.4-5.5 5.5h-.1c-.4-3.1-2.4-5.1-5.5-5.5V7C5.6 6.6 7.6 4.6 8 1.5z" fill="currentColor"/></svg>`,
  trash: `<svg viewBox="0 0 20 20"><path d="M4 6h12M8 6V4h4v2M5.5 6l.8 10.5h7.4L14.5 6" ${sw} stroke-width="1.75"/></svg>`,
  moon: `<svg viewBox="0 0 20 20"><path d="M16.5 12.4A6.8 6.8 0 0 1 7.6 3.5a6.8 6.8 0 1 0 8.9 8.9z" ${sw} stroke-width="1.75"/></svg>`,
};
function fi(name, w, h) {
  const s = FIG_ICONS[name] || EXTRA[name] || '';
  return `<span class="fi" style="width:${w}px;height:${h || w}px" aria-hidden="true">${s}</span>`;
}
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const IMGP = x => /^(blob:|data:)/.test(x) ? x : `assets/${x}.jpg`;
const U = id => USERS[id];
const av = (id, size = 40) => `<span class="av" style="width:${size}px;height:${size}px;background-image:url(${IMGP(U(id).av)})" aria-hidden="true"></span>`;

/* ---------- state ---------- */
const DEFAULT_FOLLOWS = ['shiori', 'yuzu', 'minato', 'midori', 'nagi'];
const S = {
  phase: 'splash', introI: 0, interests: [], follows: new Set(),
  tab: 'home', feed: 'follow', stack: [], sheet: null, pop: null, anim: null,
  dark: false, reduce: false,
  liked: new Set(['p8']), saved: new Set(['p2', 'p6']), hidden: new Set(), notInt: new Set(),
  muted: new Set(), blocked: new Set(), requested: new Set(), adHidden: false, freshShown: false, previewEmpty: false,
  dismissed: new Set(),
  notifTab: 'you', notifOn: true, reqState: {},
  search: { q: '', mode: 'top', rtab: 'posts', onlyFollow: false }, recent: ['純喫茶', '栞', 'ベランダ菜園', 'ひとり映画'],
  profTab: 'posts', userTab: 'posts', cmtSort: 'conn', replyTo: null,
  privacy: { scope: 'followers', priv: false, sensitive: true, recommend: true, topics: true },
  nset: { limit: 10, reply: true, mention: true, follow: false, react: false, quiet: true },
  compose: null, drafts: [{ text: '週末に行った喫茶店の、窓際の席の話。', t: '11月12日' }], flashId: null,
};
const scrollMem = {};
const newCompose = () => ({ text: '', imgs: [], alts: [], tags: [], scope: S.privacy.scope, tagOpen: false });
const SCOPES = {
  all: { label: 'みんな', chip: '誰でも返信可能', long: '返信できる人:みんな', desc: 'ミチクサを使っているすべてのひとが返信できます' },
  followers: { label: 'フォロワー', chip: 'フォロワーのみ返信可能', long: '返信できる人:フォロワーのみ', desc: 'あなたをフォローしているひとだけが返信できます' },
  following: { label: 'フォロー中', chip: 'フォロー中のひとのみ返信可能', long: '返信できる人:フォロー中のひとのみ', desc: 'あなたがフォローしているひとだけが返信できます' },
};
const post = id => POSTS.find(p => p.id === id);
const following = () => S.previewEmpty ? new Set() : S.follows;
const canReply = p => p.u === 'me' || p.scope === 'all' || U(p.u).followsMe;

/* ---------- toast / haptics ---------- */
let toastT;
function toast(msg, sub, tick) {
  const el = document.getElementById('toast');
  el.innerHTML = (tick ? '<span class="tick">✓</span>' : '') + esc(msg) + (sub ? `<small>${esc(sub)}</small>` : '');
  el.classList.add('show'); clearTimeout(toastT);
  toastT = setTimeout(() => el.classList.remove('show'), 2600);
}
const buzz = () => { try { navigator.vibrate && navigator.vibrate(12); } catch (e) {} };

/* ---------- navigation ---------- */
const cur = () => S.stack[S.stack.length - 1];
function push(v) { S.stack.push(v); S.anim = v.v === 'compose' ? 'rise' : 'enter'; S.sheet = null; S.pop = null; render(); }
function back() { S.stack.pop(); S.replyTo = null; S.pop = null; S.anim = 'back'; render(); }
function viewKey() {
  if (S.phase !== 'app') return 'ob:' + S.phase;
  const t = cur();
  if (t) return t.v + ':' + (t.id || '');
  return S.tab + ':' + (S.tab === 'home' ? S.feed : S.tab === 'notif' ? S.notifTab : S.tab === 'profile' ? S.profTab : S.search.mode);
}
function screenKey() {
  if (S.phase !== 'app') return S.phase;
  if (S.sheet && S.sheet.t === 'scope') return 'scope';
  const t = cur();
  if (t) return t.v;
  if (S.tab === 'home') return S.feed === 'follow' && !followFeed().some(p => p.u !== 'me') ? 'home-empty' : 'home-' + S.feed;
  if (S.tab === 'search') return S.search.mode === 'results' ? 'results' : 'search';
  if (S.tab === 'notif') return 'notif-' + S.notifTab;
  return 'profile';
}

/* ---------- render ---------- */
function render() {
  const sc = $app.querySelector('.view .scroll');
  if (sc && render.lastKey) scrollMem[render.lastKey] = sc.scrollTop;
  $screen.classList.toggle('dark', S.dark);
  document.body.classList.toggle('reduce', S.reduce);
  let h = '';
  if (S.phase !== 'app') h = renderOnboarding();
  else {
    const t = cur();
    h = t ? renderStack(t) : renderTab();
  }
  if (S.pop) h += `<div class="pop-bg" data-act="closePop"></div><div class="pop" role="menu" style="top:${S.pop.y}px;right:${S.pop.r}px">${S.pop.html}</div>`;
  if (S.sheet) h += `<div class="backdrop" data-act="closeSheet"></div><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${renderSheet(S.sheet)}</div>`;
  $app.innerHTML = h;
  const v = $app.querySelector('.view');
  if (v && S.anim) { v.classList.add(S.anim); S.anim = null; }
  const key = viewKey(); render.lastKey = key;
  const nsc = $app.querySelector('.view .scroll');
  if (nsc && scrollMem[key]) nsc.scrollTop = scrollMem[key];
  onScroll({ target: nsc, restore: true });
  afterRender();
  renderNotes();
  LG.sync({ visible: S.phase === 'app' && !cur(), tab: S.tab, unread: Object.values(NOTIFS).flat().some(n => n.unread), avatar: IMGP(USERS.me.av), dark: S.dark });
  if (render.lastView !== key) { LG.minimize(false); lastY = 0; render.lastView = key; }
}
function afterRender() {
  const t = cur();
  if (t && t.v === 'post' && t.focus) {
    const el = $app.querySelector(`[data-cmt="${t.focus}"]`);
    if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('hl'); setTimeout(() => el.classList.remove('hl'), 1600); }
    t.focus = null;
  }
  if (S.fx) {
    const f = S.fx; S.fx = null;
    if (f.like) $app.querySelectorAll(`[data-act="like"][data-arg="${f.like}"]`).forEach(b => { b.classList.add('pop'); const burst = document.createElement('span'); burst.className = 'burst'; b.querySelector('.fi').appendChild(burst); });
    if (f.save) $app.querySelectorAll(`[data-act="save"][data-arg="${f.save}"]`).forEach(b => b.classList.add('pop'));
    if (f.heart) { const im = $app.querySelector(`[data-post="${f.heart}"] .pimgs, .dpost .pimgs`); if (im) { const h = document.createElement('span'); h.className = 'bigheart'; h.innerHTML = FIG_ICONS.heartOn; im.appendChild(h); } }
  }
  if (S.flashId) { const el = $app.querySelector(`[data-post="${S.flashId}"]`); if (el) el.classList.add('flash'); S.flashId = null; }
  const ta = $app.querySelector('#compose-text');
  if (ta && t && t.v === 'compose' && !t.focused) { ta.focus(); t.focused = true; }
}

/* ---------- tab bar（Figma「メニューバー」） ---------- */
function tabbar() {
  const unread = Object.values(NOTIFS).flat().some(n => n.unread);
  const pos = { home: 10, search: 75, notif: 203, profile: 268 };
  const b = (k, inner, label) => `<button class="t ${S.tab === k ? 'on' : ''}" style="left:${pos[k]}px" data-act="tab" data-arg="${k}" aria-label="${label}" ${S.tab === k ? 'aria-current="page"' : ''}>${inner}${k === 'notif' && unread ? '<span class="dot"></span>' : ''}</button>`;
  return `<nav class="tabbar" id="tabbar" aria-label="メインメニュー"><div class="glass"></div>
    <svg class="edge" viewBox="0 0 342 64"><path d="M171.09 .5c2.26 0 4.45.09 6.55.28 15.4 1.42 32.85 14.96 48.36 14.96h91.62c13.18 0 23.88 10.69 23.88 23.88S330.8 63.5 317.62 63.5H24.38C11.2 63.5.5 52.8.5 39.62S11.2 15.74 24.38 15.74H116c15.46 0 32.95-13.5 48.35-14.94 2.15-.21 4.41-.3 6.74-.3z" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="1"/></svg>
    ${b('home', fi('home', 20), 'ホーム')}${b('search', fi('search', 20), '検索')}
    <button class="tbpost" data-act="compose" aria-label="投稿する">${fi('post', 22, 20)}</button>
    ${b('notif', fi('bell', 20), '通知' + (unread ? '（未読あり）' : ''))}
    ${b('profile', `<span class="me" style="background-image:url(${IMGP(USERS.me.av)})"></span>`, 'プロフィール')}</nav>`;
}
function statusbar() {
  return `<div class="statusbar" aria-hidden="true"><span class="time">15:29</span><span class="island"></span>
    <svg class="right" viewBox="0 0 82 17"><g stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M1.5 9v4.5M6.5 7v6.5M12 5v8.5M17.5 3v10.5"/></g><text x="24" y="14" font-family="Inter" font-weight="500" font-size="14" fill="currentColor">4G</text><rect x="51" y="1" width="26" height="14" rx="4" fill="#B2B2B2"/><rect x="51" y="1" width="20" height="14" rx="4" fill="currentColor"/><rect x="78" y="6" width="3" height="4" rx="1" fill="#B2B2B2"/></svg></div>`;
}

/* ---------- onboarding（Figma「修正オンボーディングデザイン」の型で全ステップ） ---------- */
let splashT;
const steps = n => `<div class="steps" aria-label="ステップ ${n}/4">${[1, 2, 3, 4].map(i => `<i class="${i === n ? 'on' : ''}"></i>`).join('')}</div>`;
function renderOnboarding() {
  const ph = S.phase;
  if (ph === 'splash') {
    clearTimeout(splashT); splashT = setTimeout(() => { if (S.phase === 'splash') { S.phase = 'intro'; S.anim = 'rise'; render(); } }, 1600);
    return `<div class="view"><div class="splash" data-act="ob" data-arg="intro"><div class="mk">${fi('logo', 64)}</div><h1>ミチクサ</h1><p>好きなことから、ゆっくり、つながる。</p></div></div>`;
  }
  if (ph === 'intro') {
    const i = S.introI;
    const ill = i === 0 ? introIllu1() : introIllu2();
    return `<div class="view"><div class="obwrap">${steps(1)}
      <div class="slide-illu">${ill}</div>
      <div class="obh">${i === 0 ? '好きなことから、<br>ゆっくり、つながる。' : '安心して、<br>ひとこと残せる場所に。'}</div>
      ${i === 0 ? '<p class="obs">知らない人に絡まれにくい、<br>興味でつながる小さなSNSです。</p>'
        : `<div class="bul"><div><span class="ic">${fi('people', 18, 14)}</span>返信できる人は、投稿ごとに選べます</div><div><span class="ic">${fi('notif', 14, 16)}</span>通知は1日10件までにまとめます</div><div><span class="ic">${fi('heart', 16)}</span>いいねの数は、あなたにだけ見えます</div></div>`}
      <div class="obfoot"><button class="pbtn wide" data-act="introNext">${i ? 'はじめる' : '次へ進む'}</button><button class="tlink" data-act="ob" data-arg="register">スキップ</button></div></div></div>`;
  }
  if (ph === 'register') {
    return `<div class="view"><div class="obwrap">${steps(2)}
      <div class="obh">はじめましょう</div><p class="obs">ここで決めるのは、呼ばれたい名前だけです。</p>
      <div class="field"><label for="reg-name">表示名 <span id="reg-count">0/10</span></label><input id="reg-name" maxlength="10" placeholder="例：みさき" autocomplete="nickname"></div>
      <div style="margin-top:14px"><button class="sso apple" data-act="register"><svg width="16" height="19" viewBox="0 0 16 19"><path fill="currentColor" d="M13.2 10.1c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9s-1.8-.9-3-.9C3.7 4.8 2.3 5.7 1.5 7.1-.1 9.9 1.1 14 2.7 16.3c.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7 2-1.1 2.8-2.3c.9-1.3 1.2-2.6 1.3-2.6-.1 0-2.5-1-2.5-3.6zM10.9 3.2c.6-.8 1.1-1.9 1-3-.9 0-2.1.6-2.7 1.4-.6.7-1.1 1.8-1 2.8 1 .1 2.1-.5 2.7-1.2z"/></svg>Appleでつづける</button>
      <button class="sso google" data-act="register"><b style="font:700 17px Inter;color:#4285F4">G</b>Googleでつづける</button>
      <button class="sso" style="color:var(--green)" data-act="register">メールで登録</button></div>
      <p class="legal">続けると、<a href="#" data-act="noop">利用規約</a>と<a href="#" data-act="noop">プライバシーポリシー</a>に同意したことになります。</p>
      <div class="obfoot"><button class="tlink" data-act="register">ログインはこちら</button></div></div></div>`;
  }
  if (ph === 'interests') {
    const n = S.interests.length, full = n >= 5;
    const all = ['カメラ', '美術館', '写真', '読書', 'アニメ', 'キャンプ', 'ガジェット', '映画', '音楽', '温泉', 'カフェ', '旅行', 'コーヒー', '植物', '料理', '散歩と写真', '文具', '猫との暮らし', '登山', 'ゲーム'];
    return `<div class="view"><div class="obwrap">${steps(3)}
      <div class="obh">好きなことはなんですか？</div>
      <p class="obs">5つまで選べます。<br>あとからプロフィールで変えられます。</p>
      <div class="chips">${all.map(x => { const on = S.interests.includes(x); return `<button class="chip ${on ? 'on' : ''}" data-act="toggleInterest" data-arg="${x}" aria-pressed="${on}" ${!on && full ? 'disabled' : ''}>${on ? fi('check', 14, 10) : ''}${x}</button>`; }).join('')}</div>
      <div class="obfoot"><div class="obcount" aria-live="polite">${n}つ選択中<small>${full ? '5つ選びました。入れ替えるときは選んだものをもう一度タップ' : `あと${5 - n}つ選べます`}</small></div>
        <button class="pbtn wide" data-act="ob" data-arg="follow" ${n ? '' : 'disabled'}>次へ進む</button>
        <button class="tlink" data-act="skipInterests">あとで選ぶ</button></div></div></div>`;
  }
  if (ph === 'follow') {
    const n = Math.min(S.follows.size, 5);
    return `<div class="view"><div class="obwrap">${steps(4)}
      <div class="obh" style="margin-top:32px">話してみたいひとを<br>見つけましょう</div>
      <p class="obs">5人フォローすると、ホームに投稿が届きはじめます。</p>
      <div class="progress" role="progressbar" aria-valuenow="${n}" aria-valuemax="5"><i style="width:${n * 20}%"></i></div>
      <div class="ulist">${SUGGEST.map(id => userRow(id, true)).join('')}</div>
      <div class="obfoot" style="padding-top:12px"><div class="obcount">${n}/5人<small>${n >= 5 ? 'ホームの準備ができました' : `あと${5 - n}人で「はじめる」が押せます`}</small></div>
        <button class="pbtn wide" data-act="ob" data-arg="notify" ${n >= 5 ? '' : 'disabled'}>はじめる</button><button class="tlink" data-act="ob" data-arg="notify">あとで</button></div></div></div>`;
  }
  if (ph === 'notify') {
    return `<div class="view"><div class="obwrap">${steps(4)}
      <div class="obh">返信が届いたら<br>お知らせします</div><p class="obs">通知は必要なものだけ。追われることはありません。</p>
      <div style="margin-top:36px;display:flex;flex-direction:column;gap:10px;align-items:center">
        <div class="npv"><span class="ap">${fi('logo', 38)}</span><div style="flex:1"><b>ミチクサ <small>たった今</small></b><p>栞さんから返信が届きました</p></div></div>
        <div class="npv" style="opacity:.6;transform:scale(.95)"><span class="ap">${fi('logo', 38)}</span><div style="flex:1"><b>ミチクサ <small>20:00</small></b><p>今日のまとめ：返信2件、新しいつながり1件</p></div></div></div>
      <div class="bul" style="margin-top:28px"><div><span class="ic">${fi('notif', 14, 16)}</span>プッシュ通知は返信とメンションだけ。1日10件まで</div><div><span class="ic">${fi('moon', 16)}</span>おやすみ時間（22:00〜7:00）は送りません</div></div>
      <div class="obfoot"><button class="pbtn wide" data-act="finishOb" data-arg="1">通知を受け取る</button><button class="tlink" data-act="finishOb" data-arg="0">今はしない</button></div></div></div>`;
  }
  return '';
}
function introIllu1() {
  const c = (x, y, r, img) => `<clipPath id="c${x}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><image href="${IMGP(img)}" x="${x - r}" y="${y - r}" width="${r * 2}" height="${r * 2}" clip-path="url(#c${x})" preserveAspectRatio="xMidYMid slice"/>`;
  return `<svg viewBox="0 0 300 240" width="300" height="240"><circle cx="150" cy="120" r="104" fill="var(--moss)" opacity=".6"/>
    <path d="M18 214c50-30 70 10 120-32s100-70 150-110" fill="none" stroke="var(--sage)" stroke-width="3" stroke-dasharray="1 9" stroke-linecap="round"/>
    ${c(80, 140, 36, 'av_cat')}${c(150, 70, 42, 'p_flowers')}${c(228, 140, 32, 'av_b')}
    <g transform="translate(108 172)"><rect width="88" height="28" rx="14" fill="var(--green)"/><text x="44" y="19" text-anchor="middle" font-size="13" font-weight="500" fill="var(--onGreen)">読書</text></g>
    <g transform="translate(196 76)"><rect width="74" height="28" rx="14" fill="var(--moss)"/><text x="37" y="19" text-anchor="middle" font-size="13" font-weight="500" fill="var(--ink)">カメラ</text></g></svg>`;
}
function introIllu2() {
  return `<svg viewBox="0 0 300 240" width="300" height="240"><circle cx="150" cy="120" r="104" fill="var(--moss)" opacity=".6"/>
    <g transform="translate(40 52)"><rect width="220" height="120" rx="12" fill="var(--paper)"/><clipPath id="ia"><circle cx="34" cy="32" r="16"/></clipPath><image href="${IMGP('av_me')}" x="18" y="16" width="32" height="32" clip-path="url(#ia)"/>
      <rect x="60" y="22" width="70" height="8" rx="4" fill="var(--ink)"/><rect x="140" y="24" width="30" height="6" rx="3" fill="var(--sage)"/>
      <rect x="60" y="42" width="140" height="7" rx="3.5" fill="var(--moss)"/><rect x="60" y="56" width="110" height="7" rx="3.5" fill="var(--moss)"/>
      <g transform="translate(60 76)" fill="none" stroke="var(--sage)" stroke-width="1.5"><path d="M2 9.5a6 6 0 1 1 3 3L1.5 13.5l.5-4z"/></g><text x="80" y="88" font-size="11" font-weight="500" fill="var(--sage)">返信できる人:フォロワーのみ</text>
      <g transform="translate(60 98)" fill="var(--green)"><rect width="14" height="2" y="6"/></g></g>
    <g transform="translate(178 168)"><rect width="100" height="48" rx="12" fill="var(--green)"/><text x="50" y="20" text-anchor="middle" font-size="11" fill="var(--onGreen)">今日のまとめ</text><text x="50" y="38" text-anchor="middle" font-size="15" font-weight="700" fill="var(--onGreen)">10件まで</text></g></svg>`;
}

/* ---------- 共通部品 ---------- */
function userRow(id, excerpt) {
  const u = U(id), f = S.follows.has(id);
  const mine = S.interests.length ? S.interests : USERS.me.tags;
  const common = u.tags.filter(t => mine.includes(t));
  return `<div class="urow"><button data-act="openUser" data-arg="${id}" aria-label="${esc(u.name)}">${av(id)}</button>
    <div data-act="openUser" data-arg="${id}" style="cursor:pointer"><div class="nm">${esc(u.name)}</div><div class="id">@${u.id}</div></div>
    <button class="obtn ${f ? '' : 'fill'}" data-act="follow" data-arg="${id}" aria-pressed="${f}">${f ? 'フォロー中' : 'フォロー'}</button>
    ${excerpt && u.excerpt ? `<div class="bio">「${esc(u.excerpt)}」</div>` : `<div class="bio">${esc(u.bio)}</div>`}
    <div class="common">${(common.length ? common : u.tags.slice(0, 2)).map(t => `<span class="tagp ${common.includes(t) ? 'on' : ''}">${common.includes(t) ? '共通：' : ''}${t}</span>`).join('')}</div></div>`;
}
function card(p, o = {}) {
  if (S.hidden.has(p.id)) return `<div class="hidden-note"><span>投稿を非表示にしました</span><button data-act="unhide" data-arg="${p.id}">取り消す</button></div>`;
  if (S.notInt.has(p.id)) return `<div class="hidden-note"><span>似た投稿を減らします</span><button data-act="unNotInt" data-arg="${p.id}">取り消す</button></div>`;
  const u = U(p.u), mine = p.u === 'me', liked = S.liked.has(p.id), saved = S.saved.has(p.id), sc = SCOPES[p.scope];
  const imgs = p.img && p.img.length ? `<div class="pimgs n${p.img.length}">${p.img.map(x => `<div style="background-image:url(${IMGP(x)})" role="img" aria-label="投稿の写真"></div>`).join('')}</div>` : '';
  return `<article class="card post" data-act="openPost" data-arg="${p.id}" data-post="${p.id}" aria-label="${esc(u.name)}の投稿">
    ${o.reason && p.reason ? `<div class="reason"><span>${fi('sparkle', 12)}${esc(p.reason)}</span><button data-act="notInt" data-arg="${p.id}">興味がない</button></div>` : ''}
    <span data-act="openUser" data-arg="${p.u}">${av(p.u)}</span>
    <div style="min-width:0">
      <div class="head"><span class="nm" data-act="openUser" data-arg="${p.u}">${esc(u.name)}</span><span class="tm">${p.t}</span>
        ${o.follow && !mine && !S.follows.has(p.u) ? `<button class="fol" data-act="follow" data-arg="${p.u}">フォロー</button>` : ''}</div>
      <div class="body">${esc(p.text)}</div>
      ${p.tags.length ? `<div class="tags">${p.tags.map(t => `<span data-act="tagSearch" data-arg="${t}">#${t}</span>`).join('')}</div>` : ''}
      ${imgs}
      <div class="scope">${fi('scope', 14, 12)}<span>${sc.long}</span><button class="i" data-act="scopeInfo" data-arg="${p.scope}" aria-label="返信範囲について">${fi('info', 16)}</button></div>
      <div class="acts">
        <button data-act="openPost" data-arg="${p.id}" aria-label="返信 ${p.replies}件">${fi('reply', 20)}${p.replies}</button>
        <button data-act="like" data-arg="${p.id}" aria-pressed="${liked}" aria-label="いいね">${fi(liked ? 'heartOn' : 'heart', 20)}${mine ? `<span class="mine">${(p.likes || 0) + (liked ? 1 : 0)}</span>` : ''}</button>
        <button data-act="save" data-arg="${p.id}" aria-pressed="${saved}" aria-label="保存">${fi(saved ? 'saveOn' : 'save', 20)}</button>
        <span class="sp"></span>
        <button data-act="share" data-arg="${p.id}" aria-label="共有">${fi('share', 20)}</button>
        <button class="more" data-act="postMenu" data-arg="${p.id}" aria-label="メニュー（ミュート・ブロック・通報）">${fi('more', 20, 4)}</button>
      </div></div></article>`;
}
function adCard() {
  if (S.adHidden) return '';
  return `<div class="ad" aria-label="広告"><div style="flex:1"><span class="adl">広告</span><h3>もっと、心地よい暮らしを。</h3><p>自然とつながる、はじめの一歩。</p><div class="more">詳細を見る${fi('chevR', 6, 12)}</div></div>
    <div class="img" style="background-image:url(${IMGP('p_ad')})"></div><button class="x" data-act="adMenu" aria-label="広告のメニュー">${fi('more', 14, 3)}</button></div>`;
}

/* ---------- tabs ---------- */
function followFeed() {
  const f = following();
  return POSTS.filter(p => (p.u === 'me' || f.has(p.u)) && !/^r/.test(p.id) && !(p.fresh && !S.freshShown) && !S.muted.has(p.u) && !S.blocked.has(p.u));
}
function renderTab() {
  return { home: renderHome, search: renderSearch, notif: renderNotif, profile: renderProfile }[S.tab]();
}
function renderHome() {
  if (S.feed === 'topic' && !S.privacy.topics) S.feed = 'follow';
  const tabs = [['follow', 'フォロー'], ['recommend', 'おすすめ']].concat(S.privacy.topics ? [['topic', '話題']] : []);
  let body = '';
  if (S.loading) body = skeleton(4);
  else if (S.feed === 'follow') {
    const list = followFeed(), f = following();
    const fresh = POSTS.filter(p => p.fresh && f.has(p.u));
    if (fresh.length && !S.freshShown) body += `<div class="newpill"><button data-act="showFresh"><span class="stack">${[...new Set(fresh.map(p => p.u))].slice(0, 3).map(u => av(u, 22)).join('')}</span>新しい投稿を見る</button></div><div style="height:44px"></div>`;
    if (f.size < 5) body += interestStrip();
    if (!list.some(p => p.u !== 'me')) {
      body += `<div class="firstcard">${fi('sprout', 54, 40)}<div class="t">まだ投稿がありません。<br>気になるひとをフォローすると、ここに届きます。</div><button class="pbtn" data-act="tab" data-arg="search">${fi('search', 18)}ひとを探す</button><button class="linkbtn" data-act="reInterests">興味を選び直す</button></div>
        <div class="ssec" style="margin-top:4px"><h2>あなたと興味が近いひと</h2>${['shiori', 'minato', 'yuzu'].map(id => userRow(id)).join('')}</div>`;
    } else {
      list.forEach((p, i) => { body += card(p); if (i === 0) body += adCard(); });
      body += `<p class="muted-note" style="padding:22px 40px">フォロー中のひとの投稿は以上です<br><button style="color:var(--green);font-size:12px;margin-top:6px;font-weight:600" data-act="feed" data-arg="recommend">おすすめも見てみる</button></p>`;
    }
  } else if (S.feed === 'recommend') {
    const list = POSTS.filter(p => /^r/.test(p.id)).concat(['p7', 'p9', 'p5'].map(post).map(p => ({ ...p, reason: p.reason || 'あなたの興味に近い投稿' })));
    list.filter(p => !S.muted.has(p.u)).forEach((p, i) => { body += card(p, { reason: true, follow: true }); if (i === 2) body += adCard(); });
  } else {
    body += `<div class="tnote">${fi('info', 14)}話題は1日1回、朝7時に更新しています</div>`;
    body += TOPICS.map(t => `<div class="topic"><div class="th" data-act="tagSearch" data-arg="${t.tag}" style="cursor:pointer"><div><b>#${t.tag}</b><div class="meta">${t.cat}・${t.n}人が話しています</div></div>${fi('chevR', 6, 12)}</div>
      ${t.posts.map(post).filter(Boolean).map(p => `<div class="mini" data-act="openPost" data-arg="${p.id}">${av(p.u, 28)}<div><small>${esc(U(p.u).name)}・${p.t}</small><p>${esc(p.text)}</p></div></div>`).join('')}</div>`).join('');
    body += `<button class="linkbtn" data-act="lessTopics">話題の表示を減らす</button>`;
  }
  return `<div class="view"><header class="homehdr" id="homehdr"><span class="logo" aria-label="ミチクサ">${fi('logo', 40)}</span>
    <div class="tabs" role="tablist">${tabs.map(([k, l]) => `<button role="tab" aria-selected="${S.feed === k}" class="${S.feed === k ? 'on' : ''}" data-act="feed" data-arg="${k}">${l}</button>`).join('')}</div></header>
    <div class="scroll" id="feed"><div class="feedpad"></div><div class="ptr" id="ptr"><span class="spin"></span></div>${body}<div class="tabspace"></div></div></div>`;
}
function skeleton(n) {
  return Array.from({ length: n }, (_, i) => `<div class="card post sk-card" aria-hidden="true"><span class="sk" style="width:40px;height:40px;border-radius:50%"></span><div><span class="sk" style="width:${90 + i * 13}px;height:12px"></span><span class="sk" style="width:100%;height:12px;margin-top:14px"></span><span class="sk" style="width:${70 - i * 8}%;height:12px;margin-top:10px"></span>${i % 2 ? '' : '<span class="sk" style="width:100%;height:150px;margin-top:14px;border-radius:20px"></span>'}<span class="sk" style="width:60%;height:12px;margin-top:16px"></span></div></div>`).join('');
}
function interestStrip() {
  const ints = (S.interests.length ? S.interests : ['読書', 'コーヒー', '散歩と写真']).slice(0, 5);
  const im = ['p_flowers', 'p_boardwalk', 'p_waterfall', 'p_sunset', 'p_mountain'];
  return `<div class="strip-h"><h2>今日の興味</h2><span>5人フォローすると消えます</span></div><div class="strip">${ints.map((x, i) => {
    const t = TOPICS.find(t => t.cat === x) || TOPICS[i % TOPICS.length];
    return `<button class="scard" style="background-image:url(${IMGP(im[i % im.length])})" data-act="tagSearch" data-arg="${x}"><small>${x}</small><b>#${t.tag}</b><small>${t.n}人が話しています</small></button>`;
  }).join('')}</div>`;
}

/* ---------- 検索（Figma「修正検索01／02」） ---------- */
function renderSearch() {
  const s = S.search, active = s.q || s.mode !== 'top';
  return `<div class="view"><div class="topbar">${active ? `<span class="l"><button class="gbtn" data-act="searchCancel" aria-label="戻る">${fi('back', 12, 20)}</button></span>` : ''}<h1 class="title">検索</h1></div>
    <label class="sfield ${active ? 'on' : ''}"><span class="ic">${fi('search', 20)}</span><span class="sr">検索</span>
      <input id="search-input" type="search" enterkeyhint="search" placeholder="気になることを探す" value="${esc(s.q)}" autocomplete="off">
      ${s.q ? `<button class="clr" data-act="searchClear" aria-label="入力を消す">${fi('close', 16)}</button>` : ''}</label>
    <div class="sdiv"></div>
    <div class="scroll" id="sbody">${s.mode === 'results' ? searchResults() : s.mode === 'typing' && s.q ? suggestions(s.q) : searchTop()}<div class="tabspace"></div></div></div>`;
}
function searchTop() {
  const recs = ['shiori', 'kissa', 'yofukashi', 'koharu', 'kamimono', 'haru'].filter(id => !S.dismissed.has(id));
  const interestRows = [
    { t: '秋の低山歩き', d: '紅葉の見どころや、初心者でも歩ける軽い登山道について話しています。', c: '旅行', n: 48, q: '登山' },
    { t: '中古カメラの選び方', d: '状態の見分け方や、最初の1台に選んだ機種の話が集まっています。', c: 'カメラ', n: 27, q: 'カメラ' },
    { t: '夕方の空を撮る', d: '日没前後の撮り方と、お気に入りの撮影場所を教え合っています。', c: '写真', n: 52, q: '夕方' },
    { t: '最近見た映画の感想', d: 'ジャンルを問わず、見て良かった作品をひとことで紹介しています。', c: '映画', n: 76, q: '映画' },
  ];
  return `<div style="height:4px"></div><section class="ssec"><h2>おすすめのユーザー</h2><div class="urec">${recs.map(id => { const f = S.follows.has(id); return `<div class="u"><button data-act="openUser" data-arg="${id}" aria-label="${esc(U(id).name)}">${av(id, 60)}</button><button class="x" data-act="dismiss" data-arg="${id}" aria-label="おすすめから外す">${fi('close', 10)}</button><span>${esc(U(id).name)}</span><button class="fbtn ${f ? 'done' : ''}" data-act="follow" data-arg="${id}">${f ? 'フォロー中' : 'フォロー'}</button></div>`; }).join('')}</div></section>
    ${S.recent.length ? `<section class="ssec"><h2>最近の検索<button data-act="clearRecent">すべて消す</button></h2><div style="margin-top:10px">${S.recent.map(r => `<div class="recent"><span data-act="doSearch" data-arg="${esc(r)}" style="cursor:pointer">${esc(r)}</span><button class="arrow" data-act="delRecent" data-arg="${esc(r)}" aria-label="${esc(r)}を履歴から消す">${fi('close', 12)}</button></div>`).join('')}</div></section>` : ''}
    <section class="ssec"><h2>あなたの興味</h2>${interestRows.map(r => `<button class="irow" data-act="doSearch" data-arg="${r.q}"><span class="tx"><b>${r.t}</b><p>${r.d}</p><small>${r.c}・${r.n}人が話しています</small></span>${fi('chevR', 6, 12)}</button>`).join('')}</section>
    <section class="ssec"><h2>話題のタグ<small style="font-size:12px;color:var(--sage);font-weight:500">今日よく話されているタグ</small></h2>${TOPICS.slice(0, 5).map(t => `<button class="irow" data-act="doSearch" data-arg="${t.tag}"><span class="tx"><b>#${t.tag}</b><small>${t.cat}・${t.n}人が話しています</small></span>${fi('chevR', 6, 12)}</button>`).join('')}</section>`;
}
const match = (s, q) => { s = s.toLowerCase(); q = q.toLowerCase(); return s.includes(q) || (q.length > 2 && s.includes(q.slice(1))); };
function searchData(q) {
  const posts = POSTS.filter(p => !p.fresh && !S.muted.has(p.u) && (match(p.text, q) || p.tags.some(t => match(t, q)) || match(U(p.u).name, q)) && (!S.search.onlyFollow || S.follows.has(p.u)));
  const people = Object.keys(USERS).filter(id => id !== 'me' && !S.muted.has(id) && (match(U(id).name, q) || match(U(id).id, q) || match(U(id).bio, q) || U(id).tags.some(t => match(t, q))) && (!S.search.onlyFollow || S.follows.has(id)));
  const tags = TOPICS.filter(t => match(t.tag, q) || match(t.cat, q));
  return { posts, people, tags };
}
function suggestions(q) {
  const d = searchData(q);
  return `<div style="height:4px"></div><section class="ssec"><h2>最近の検索結果</h2><div class="urec" style="margin-top:18px">${(d.people.length ? d.people : ['shiori', 'minato', 'yuzu', 'nagi']).slice(0, 4).map(id => `<div class="u" data-act="openUser" data-arg="${id}" style="cursor:pointer">${av(id, 60)}<span>${esc(U(id).name)}</span></div>`).join('')}</div>
    <div style="margin-top:20px">${d.tags.slice(0, 3).map(t => `<div class="recent" data-act="doSearch" data-arg="${t.tag}" style="cursor:pointer"><span>#${t.tag}</span><span class="arrow">${fi('upleft', 10)}</span></div>`).join('')}
    <div class="recent" data-act="doSearch" data-arg="${esc(q)}" style="cursor:pointer;color:var(--green);font-weight:600"><span>「${esc(q)}」で検索</span><span class="arrow">${fi('upleft', 10)}</span></div></div></section>`;
}
function searchResults() {
  const s = S.search, d = searchData(s.q);
  const tabs = [['posts', '投稿'], ['people', 'ひと'], ['tags', 'タグ']];
  const none = () => `<div class="firstcard">${fi('sprout', 54, 40)}<div class="t">「${esc(s.q)}」に合う${s.rtab === 'people' ? 'ひと' : s.rtab === 'tags' ? 'タグ' : '投稿'}は見つかりませんでした</div><p class="empty s" style="padding:0">言葉を変えるか、近いタグから探してみましょう。</p><div style="display:flex;gap:8px;margin-top:14px">${TOPICS.slice(0, 2).map(t => `<button class="chip" data-act="doSearch" data-arg="${t.tag}">#${t.tag}</button>`).join('')}</div></div>`;
  let body = '';
  if (s.rtab === 'posts') body = d.posts.length ? d.posts.map(p => card(p)).join('') : none();
  if (s.rtab === 'people') body = d.people.length ? `<section class="ssec">${d.people.map(id => userRow(id)).join('')}</section>` : none();
  if (s.rtab === 'tags') body = d.tags.length ? `<section class="ssec">${d.tags.map(t => `<div class="irow"><span class="tx" data-act="doSearch" data-arg="${t.tag}"><b>#${t.tag}</b><small>${t.cat}・${t.n}人が話しています</small></span><button class="obtn ${S.interests.includes(t.cat) ? '' : 'fill'}" data-act="addInterest" data-arg="${t.cat}">${S.interests.includes(t.cat) ? '追加済み' : '興味に追加'}</button></div>`).join('')}</section>` : none();
  return `<div class="utabs" role="tablist" style="margin-top:4px">${tabs.map(([k, l]) => `<button role="tab" class="${s.rtab === k ? 'on' : ''}" data-act="rtab" data-arg="${k}">${l}</button>`).join('')}</div>
    ${s.rtab !== 'tags' ? `<div class="filters"><button class="chip ${s.onlyFollow ? 'on' : ''}" data-act="onlyFollow" aria-pressed="${s.onlyFollow}">${s.onlyFollow ? fi('check', 12, 9) : ''}フォロー中のみ</button><button class="chip" data-act="noop">期間：すべて</button><button class="chip" data-act="noop">関連の高い順</button></div>` : '<div style="height:8px"></div>'}
    ${body}<p class="muted-note">ミュート中のアカウントの投稿は表示されません</p>`;
}

/* ---------- 通知（Figma「修正通知画面01〜03」） ---------- */
function renderNotif() {
  const has = k => NOTIFS[k].some(n => n.unread);
  const tabs = [['you', 'あなた宛て'], ['conn', 'つながり'], ['info', 'お知らせ']];
  const list = NOTIFS[S.notifTab];
  const unreadN = Object.values(NOTIFS).flat().filter(n => n.unread).length;
  let body = '';
  if (!S.notifOn) body += `<div class="offbar">${fi('notif', 14, 16)}<span style="flex:1">通知がオフです。返信に気づきにくくなります。</span><button data-act="push" data-arg="notifset">設定する</button></div>`;
  if (S.notifTab === 'you') body += `<button class="digest" data-act="readAll"><span class="d"></span><span class="tx"><b>今日のまとめ</b><p>${unreadN ? `あなたへの通知は${unreadN}件です` : 'すべて確認しました'}<br><span style="font-size:12px;color:var(--sub)">通知は1日10件までにまとめています</span></p></span>${fi('chev', 6, 12)}</button>`;
  let g = '', items = '';
  list.forEach(n => { if (n.g !== g) { g = n.g; items += `<div class="dsep">${g}</div>`; } items += notifItem(n); });
  body += `<div class="ncard" style="${S.notifTab === 'you' ? '' : 'margin-top:12px'}">${items}</div>`;
  return `<div class="view"><div class="topbar" style="height:103px"><h1 class="title">通知</h1><span class="r" style="top:64px"><button style="font-size:12px;color:var(--green);font-weight:600" data-act="readAll">すべて既読</button></span></div>
    <div class="utabs" role="tablist">${tabs.map(([k, l]) => `<button role="tab" aria-selected="${S.notifTab === k}" class="${S.notifTab === k ? 'on' : ''}" data-act="notifTab" data-arg="${k}">${l}${has(k) ? '<span class="dot" aria-label="未読あり"></span>' : ''}</button>`).join('')}</div>
    <div class="scroll">${body}<div class="tabspace"></div></div></div>`;
}
function notifItem(n) {
  const cls = `nitem ${n.unread ? 'unread' : ''}`;
  if (S.notifTab === 'you') {
    return `<button class="${cls}" data-act="openNotif" data-arg="${n.id}">${av(n.u)}<div class="tx">${esc(U(n.u).name)}さんが${n.kind === '返信' ? 'あなたの投稿に返信しました' : 'あなたをメンションしました'}<div class="q">「${esc(n.text.replace(/^「|」$/g, ''))}」</div></div><div class="side"><span class="tm">${n.t}</span>${fi('replyFill', 22, 20)}</div></button>`;
  }
  if (S.notifTab === 'conn') {
    const nm = esc(U(n.u).name);
    if (n.type === 'follow') { const f = S.follows.has(n.u); return `<div class="${cls}">${av(n.u)}<div class="tx">${nm}さんがあなたをフォローしました</div><div class="side"><span class="tm">${n.t}</span></div><div class="btns"><button class="obtn ${f ? '' : 'fill'}" data-act="follow" data-arg="${n.u}">${f ? 'フォロー中' : 'フォローを返す'}</button></div></div>`; }
    if (n.type === 'request') {
      const st = S.reqState[n.id];
      return `<div class="${cls}">${av(n.u)}<div class="tx">${nm}さんからのフォローリクエスト</div><div class="side"><span class="tm">${n.t}</span></div><div class="btns">${st ? `<span style="font-size:12px;color:var(--sage);font-weight:500">${st === 'ok' ? '承認しました' : 'リクエストを削除しました'}</span>` : `<button class="obtn" data-act="req" data-arg="${n.id}:no">拒否</button><button class="obtn fill" data-act="req" data-arg="${n.id}:ok">承認</button>`}</div></div>`;
    }
    if (n.type === 'react') return `<button class="${cls}" data-act="openPost" data-arg="${n.post}">${av(n.u)}<div class="tx">${nm}さんほか${n.others}人が、あなたの投稿に反応しました</div><div class="side"><span class="tm">${n.t}</span><span style="color:var(--green)">${fi('heartFill', 20, 18)}</span></div></button>`;
    return `<button class="${cls}" data-act="tagSearch" data-arg="ベランダ菜園">${av(n.u)}<div class="tx">共通の興味「植物」の${nm}さんが、<span style="color:var(--green)">#ベランダ菜園</span> で話しています</div><div class="side"><span class="tm">${n.t}</span></div></button>`;
  }
  return `<button class="${cls}" data-act="readInfo" data-arg="${n.id}"><span class="ico">${fi(n.safety ? 'privacy' : 'logo', n.safety ? 20 : 40, n.safety ? 16 : 40)}</span><div class="tx">${n.pin ? '<span class="pin">ピン留め</span>' : ''}${n.safety ? '<span class="pin">安全</span>' : ''}${esc(n.title)}<div class="q" style="border:0;padding:0">${esc(n.body)}</div></div><div class="side"><span class="tm" style="font-size:12px">${n.t}</span>${fi('chev', 6, 12)}</div></button>`;
}

/* ---------- プロフィール（Figma「修正プロフィール画面デザイン」） ---------- */
function renderProfile() {
  const me = USERS.me, mineP = POSTS.filter(p => p.u === 'me');
  const followers = Object.values(USERS).filter(u => u.followsMe).length;
  const tabs = [['posts', '投稿'], ['replies', '返信'], ['saved', '保存']];
  let body = '';
  if (S.profTab === 'posts') body = mineP.length ? mineP.map(p => card(p)).join('') : `<div class="firstcard">${fi('sprout', 54, 40)}<div class="t">まだ投稿がありません。<br>ひとことから始めませんか？</div><button class="pbtn" data-act="compose">${fi('compose', 18)}投稿してみる</button></div>`;
  if (S.profTab === 'replies') body = MY_REPLIES.map(r => `<div class="card post" data-act="openPost" data-arg="${r.post}">${av('me')}<div><div class="head"><span class="nm">${esc(me.name)}</span><span class="tm">${r.t}</span></div><div class="tm" style="margin-top:4px">${esc(U(r.to).name)}さんへの返信</div><div class="body">${esc(r.text)}</div></div></div>`).join('');
  if (S.profTab === 'saved') {
    const sv = POSTS.filter(p => S.saved.has(p.id));
    body = `<p class="muted-note" style="display:flex;gap:6px;justify-content:center;align-items:center">${fi('lock', 10, 12)}保存した投稿はあなたにだけ表示されます</p>` + (sv.length ? sv.map(p => card(p)).join('') : '');
  }
  return `<div class="view"><div class="scroll">
    <div class="phead"><h1 class="ttl">@${esc(me.id)}</h1><span class="r"><button class="gbtn" data-act="push" data-arg="settings" aria-label="設定">${fi('menu', 22, 16)}</button></span></div>
    <div class="pinfo">${av('me', 80)}<div><div class="nm">${esc(me.name)}</div>
      <div class="stats"><button data-act="followList" data-arg="following"><b>${S.follows.size}</b><span>フォロー中</span></button><button data-act="followList" data-arg="followers"><b>${followers}</b><span>フォロワー</span></button></div>
      <div class="privnote">${fi('lock', 9, 11)}フォロワー数はあなたにだけ表示されます</div></div></div>
    <p class="pbio">${esc(me.bio)}</p>
    <div class="ptags">${(S.interests.length ? S.interests : me.tags).map(t => `<span class="tagp">${t}</span>`).join('')}</div>
    <div class="pbtns"><button class="pbtn gray" data-act="push" data-arg="edit">${fi('edit', 14)}プロフィールを編集</button><button class="pbtn gray" data-act="share" data-arg="profile">${fi('share2', 12, 13)}プロフィールをシェア</button></div>
    <div class="utabs" role="tablist" style="margin-top:28px">${tabs.map(([k, l]) => `<button role="tab" class="${S.profTab === k ? 'on' : ''}" data-act="profTab" data-arg="${k}">${l}</button>`).join('')}</div>
    <div style="height:4px"></div>${body}<div class="tabspace"></div></div></div>`;
}

/* ---------- stack views ---------- */
const backBtn = (act = 'back', label = '戻る') => `<button class="gbtn" data-act="${act}" aria-label="${label}">${fi('back', 12, 20)}</button>`;
function renderStack(t) {
  return { post: vPost, user: vUser, compose: vCompose, settings: vSettings, privacy: vPrivacy, notifset: vNotifSet, plus: vPlus, edit: vEdit, account: vAccount, help: vHelp, follows: vFollows }[t.v](t);
}
function vPost(t) {
  const p = post(t.id), u = U(p.u), sc = SCOPES[p.scope], mine = p.u === 'me', liked = S.liked.has(p.id), saved = S.saved.has(p.id);
  let cm = (COMMENTS[p.id] || []).filter(c => !S.muted.has(c.u));
  cm = S.cmtSort === 'conn' ? [...cm].sort((a, b) => (S.follows.has(b.u) || b.u === 'me') - (S.follows.has(a.u) || a.u === 'me')) : [...cm].reverse();
  const cmt = (c, parent) => `<div class="cmt ${parent ? 'child' : ''}" data-cmt="${c.id}">${av(c.u)}<div><div class="head"><span class="nm" data-act="openUser" data-arg="${c.u}">${esc(U(c.u).name)}</span>${c.u === p.u ? '<span class="op">投稿者</span>' : ''}<span class="tm">${c.t}</span></div><p>${esc(c.text)}</p>
    <div class="ca">${canReply(p) ? `<button data-act="replyTo" data-arg="${parent || c.id}|${c.u}">${fi('reply', 16)}返信</button>` : ''}<button data-act="cmtMenu" data-arg="${c.u}" aria-label="メニュー">${fi('more', 16, 3)}</button></div></div></div>`;
  const comments = cm.map(c => (c.kids && c.kids.length ? `<div class="thread">` : '') + cmt(c) + (c.kids || []).map(k => cmt(k, c.id)).join('') + (c.kids && c.kids.length ? '</div>' : '')).join('');
  const imgs = p.img && p.img.length ? `<div class="pimgs n${p.img.length}" style="margin-top:14px" title="ダブルタップでいいね">${p.img.map(x => `<div style="background-image:url(${IMGP(x)})"></div>`).join('')}</div>` : '';
  const bottom = canReply(p)
    ? `<div class="replybar">${S.replyTo ? `<div class="to"><span>${esc(U(S.replyTo.u).name)}さんへ返信</span><button data-act="cancelReplyTo">取り消す</button></div>` : ''}<div class="row"><textarea id="reply-text" rows="1" placeholder="返信を書く" aria-label="返信を書く"></textarea><button class="send" id="reply-send" data-act="sendReply" disabled>返信する</button></div></div>`
    : `<div class="restricted">${fi('lock', 10, 12)}この投稿は、${esc(u.name)}さんがフォローしているひとだけが返信できます</div>`;
  return `<div class="view"><div class="topbar"><span class="l">${backBtn()}</span><h1 class="title">投稿</h1><span class="r"><button class="gbtn" data-act="postMenu" data-arg="${p.id}" aria-label="メニュー">${fi('more', 18, 4)}</button></span></div>
    <div class="scroll"><div class="dpost">
      <div class="head" data-act="openUser" data-arg="${p.u}" style="cursor:pointer">${av(p.u)}<div style="flex:1"><div class="nm">${esc(u.name)}</div><div class="id">@${u.id}</div></div>
        ${!mine ? `<button class="obtn ${S.follows.has(p.u) ? '' : 'fill'}" data-act="follow" data-arg="${p.u}">${S.follows.has(p.u) ? 'フォロー中' : 'フォロー'}</button>` : ''}</div>
      <div class="body">${esc(p.text)}</div>
      ${p.tags.length ? `<div class="tags" style="color:var(--green);font-size:14px;margin-top:6px;font-weight:500;display:flex;gap:10px">${p.tags.map(x => `<span data-act="tagSearch" data-arg="${x}" style="cursor:pointer">#${x}</span>`).join('')}</div>` : ''}
      ${imgs}<div class="when">${p.when || p.t}</div>
      <div class="scope">${fi('scope', 14, 12)}<span>${sc.long}</span></div>
      <div class="acts"><button data-act="focusReply">${fi('reply', 20)}${p.replies}</button><button data-act="like" data-arg="${p.id}" aria-label="いいね">${fi(liked ? 'heartOn' : 'heart', 20)}${mine ? `<span class="mine">${(p.likes || 0) + (liked ? 1 : 0)}（あなたにだけ表示）</span>` : ''}</button><button data-act="save" data-arg="${p.id}" aria-label="保存">${fi(saved ? 'saveOn' : 'save', 20)}</button><span class="sp"></span><button data-act="share" data-arg="${p.id}" aria-label="共有">${fi('share', 20)}</button></div></div>
    <div class="sortbar"><h3>返信</h3><div class="seg"><button class="${S.cmtSort === 'conn' ? 'on' : ''}" data-act="cmtSort" data-arg="conn">つながり優先</button><button class="${S.cmtSort === 'new' ? 'on' : ''}" data-act="cmtSort" data-arg="new">新着</button></div></div>
    ${comments || `<div class="empty"><p class="s">まだ返信はありません。<br>最初のひとことを書いてみませんか。</p></div>`}
    ${p.id === 'p12' ? `<p class="muted-note">投稿者が非表示にした返信が1件あります</p>` : ''}<div style="height:20px"></div></div>${bottom}</div>`;
}
function vUser(t) {
  const id = t.id, u = U(id), f = S.follows.has(id), blocked = S.blocked.has(id), req = S.requested.has(id);
  const mine = S.interests.length ? S.interests : USERS.me.tags;
  const common = u.tags.filter(x => mine.includes(x)), locked = u.private && !f;
  let btn;
  if (blocked) btn = `<button class="pbtn big out" data-act="unblock" data-arg="${id}">ブロックを解除</button>`;
  else if (locked) btn = `<button class="pbtn big ${req ? 'out' : ''}" data-act="request" data-arg="${id}">${req ? 'リクエスト済み' : 'フォローをリクエスト'}</button>`;
  else btn = `<button class="pbtn big ${f ? 'out' : ''}" data-act="follow" data-arg="${id}">${f ? 'フォロー中' : 'フォローする'}</button>`;
  let body = '';
  if (blocked) body = `<div class="lockbox">ブロック中です。お互いの投稿は表示されません。</div>`;
  else if (locked) body = `<div class="firstcard">${fi('lock', 24, 28)}<div class="t">このアカウントは非公開です<br>フォローすると投稿が見られます</div></div>`;
  else if (S.userTab === 'posts') body = POSTS.filter(p => p.u === id && !(p.fresh && !S.freshShown)).map(p => card(p)).join('') || `<div class="empty"><p class="s">まだ投稿がありません</p></div>`;
  else {
    const rs = Object.entries(COMMENTS).flatMap(([pid, cs]) => cs.flatMap(c => [c, ...(c.kids || [])]).filter(c => c.u === id).map(c => ({ ...c, pid })));
    body = rs.map(r => `<div class="card post" data-act="openPost" data-arg="${r.pid}">${av(id)}<div><div class="head"><span class="nm">${esc(u.name)}</span><span class="tm">${r.t}</span></div><div class="tm" style="margin-top:4px">${esc(U(post(r.pid).u).name)}さんへの返信</div><div class="body">${esc(r.text)}</div></div></div>`).join('') || `<div class="empty"><p class="s">返信はまだありません</p></div>`;
  }
  return `<div class="view"><div class="scroll">
    <div class="phead"><span class="l">${backBtn()}</span><h1 class="ttl">@${u.id.length > 12 ? u.id.slice(0, 11) + '…' : u.id}</h1><span class="r"><button class="gbtn" data-act="userMenu" data-arg="${id}" aria-label="メニュー">${fi('more', 18, 4)}</button></span></div>
    <div class="pinfo">${av(id, 80)}<div><div class="nm">${esc(u.name)} ${u.private ? fi('lock', 10, 12) : ''}</div>
      <div class="stats"><div><b>${u.following}</b><span>フォロー中</span></div><div><b>${u.mutual}</b><span>共通のフォロー</span></div></div></div></div>
    <p class="pbio">${esc(u.bio)}</p>
    <div class="ptags">${u.tags.map(x => `<span class="tagp ${common.includes(x) ? 'on' : ''}">${common.includes(x) ? fi('check', 10, 7) : ''}${x}</span>`).join('')}</div>
    ${common.length ? `<div class="common-note">${fi('sparkle', 12)}あなたと共通：${common.join('・')}</div>` : ''}
    <div class="pbtns">${btn}</div>
    ${!blocked && !locked ? `<div class="utabs" style="margin-top:28px">${[['posts', '投稿'], ['replies', '返信']].map(([k, l]) => `<button class="${S.userTab === k ? 'on' : ''}" data-act="userTab" data-arg="${k}">${l}</button>`).join('')}</div><div style="height:4px"></div>` : ''}
    ${body}<div style="height:40px"></div></div></div>`;
}
function vFollows(t) {
  const ids = t.kind === 'following' ? [...S.follows] : Object.keys(USERS).filter(k => USERS[k].followsMe);
  return `<div class="view"><div class="topbar"><span class="l">${backBtn()}</span><h1 class="title">@${esc(USERS.me.id)}</h1><span class="r"><button class="gbtn" data-act="tab" data-arg="search" aria-label="ひとを探す">${fi('adduser', 22, 18)}</button></span></div>
    <div class="utabs">${[['following', 'フォロー中'], ['followers', 'フォロワー']].map(([k, l]) => `<button class="${t.kind === k ? 'on' : ''}" data-act="followList" data-arg="${k}" data-replace="1">${l}</button>`).join('')}</div>
    <div class="scroll"><section class="ssec" style="margin-top:4px">${ids.map(id => userRow(id)).join('') || '<p class="muted-note">まだいません</p>'}</section><div style="height:40px"></div></div></div>`;
}
function vCompose() {
  const c = S.compose, n = c.text.length, sc = SCOPES[c.scope];
  return `<div class="view"><div class="chdr"><button class="cancel" data-act="closeCompose">キャンセル</button><button class="draft" data-act="drafts">下書き</button><button class="send" id="post-btn" data-act="submitPost" ${c.text.trim() || c.imgs.length ? '' : 'disabled'}>投稿する</button></div>
    <div class="scroll" style="display:flex;flex-direction:column"><div class="cbody">${av('me')}<div style="min-width:0">
      <textarea id="compose-text" maxlength="300" placeholder="いまの寄り道を、ひとこと" aria-label="投稿の本文">${esc(c.text)}</textarea>
      ${c.imgs.length ? `<div class="cimgs">${c.imgs.map((x, i) => `<div style="background-image:url(${IMGP(x)})"><button class="rm" data-act="rmImg" data-arg="${i}" aria-label="写真を外す">${fi('close', 10)}</button><button class="alt" data-act="alt" data-arg="${i}">${c.alts[i] ? 'ALT ✓' : '+ALT'}</button></div>`).join('')}</div>` : ''}
      ${c.tags.length ? `<div class="ctags">${c.tags.map((x, i) => `<button class="chip" data-act="rmTag" data-arg="${i}" aria-label="#${x}を外す">#${x} ${fi('close', 10)}</button>`).join('')}</div>` : ''}
    </div></div>
    ${c.tagOpen ? `<div class="taginput"><input id="tag-input" placeholder="タグを入力（例：今日の一冊）" maxlength="12" enterkeyhint="done"><button class="pbtn sm" data-act="addTag">追加</button></div><div class="filters">${TOPICS.slice(0, 5).filter(x => !c.tags.includes(x.tag)).map(x => `<button class="chip" data-act="addTag" data-arg="${x.tag}">#${x.tag}</button>`).join('')}</div>` : ''}
    <button class="scopechip" data-act="scopeSheet">${fi('people', 20, 16)}${sc.chip}${fi('drop', 10, 6)}</button>
    <div class="ctool"><button data-act="photoSheet" aria-label="カメラ・写真を追加">${fi('camera', 16)}</button><button data-act="photoSheet" aria-label="写真を追加（${c.imgs.length}/4）">${fi('image', 20, 16)}</button><button data-act="toggleTag" aria-label="タグを追加">${fi('hash', 18)}</button><span class="count ${300 - n <= 20 ? 'warn' : ''}" id="ccount">${n}/300</span></div>
    <p style="font-size:12px;color:var(--sage);margin:12px 30px 0;font-weight:500">いいねの数は、あなたにだけ表示されます。</p></div>
    <input type="file" id="file-input" accept="image/*" multiple hidden></div>`;
}
function srow(icon, label, val, act, arg = '', o = {}) {
  return `<button class="srow ${o.last ? 'last' : ''} ${o.cls || ''}" ${act ? `data-act="${act}" data-arg="${arg}"` : ''}><span class="si">${icon}</span><span class="sl">${label}</span>${val ? `<span class="sv">${val}</span>` : ''}${act && !o.noChev ? `<span class="ch">${fi('chev', 6, 12)}</span>` : ''}</button>`;
}
function swrow(label, on, act, desc = '', last) {
  return `<button class="srow tall ${last ? 'last' : ''}" data-act="${act}" role="switch" aria-checked="${on}"><span class="sl">${label}${desc ? `<span class="desc">${desc}</span>` : ''}</span><span class="switch ${on ? 'on' : ''}"></span></button>`;
}
function vSettings() {
  const pv = S.privacy;
  return `<div class="view"><div class="topbar under"><span class="l">${backBtn()}</span><h1 class="title">設定</h1></div><div class="scroll"><div style="height:4px"></div>
    <div class="acc">${av('me', 80)}<div><b>${esc(USERS.me.name)}</b><small>@${esc(USERS.me.id)}</small><br><button class="pbtn gray sm" data-act="push" data-arg="edit">${fi('edit', 14)}プロフィールを編集</button></div></div>
    <div class="slist">
      ${srow(fi('privacy', 20, 16), 'プライバシーと安心', pv.priv ? '非公開' : SCOPES[pv.scope].label + 'のみ', 'push', 'privacy')}
      ${srow(fi('notif', 16, 18), '通知', S.nset.limit === 99 ? 'すべて' : `1日${S.nset.limit}件まで`, 'push', 'notifset')}
      ${srow(fi('globe', 20), '表示と言語', `${S.dark ? 'ダーク' : 'ライト'}・日本語`, 'display', '', { last: true })}
      <div class="sgap"></div>
      ${srow(fi('account', 18, 20), 'アカウント', '@' + USERS.me.id, 'push', 'account')}
      ${srow(fi('star', 20), 'ミチクサ Plus', '無料プラン', 'push', 'plus', { last: true })}
      <div class="sgap"></div>
      ${srow(fi('help', 20), 'ヘルプ', '', 'push', 'help', { last: true })}
      <div class="sgap"></div>
      ${srow(fi('logout', 18), 'ログアウト', '', 'logoutSheet', '', { last: true, cls: 'logout', noChev: true })}
      <div class="ver">バージョン 1.0.0（架空のアプリです）</div></div><div style="height:40px"></div></div></div>`;
}
function vPrivacy() {
  const pv = S.privacy;
  return `<div class="view"><div class="topbar under"><span class="l">${backBtn()}</span><h1 class="title">プライバシーと安心</h1></div><div class="scroll"><div style="height:4px"></div>
    <div class="slist"><div class="glabel">返信できる人（投稿するときの既定）</div><div class="segc">${Object.entries(SCOPES).map(([k, s]) => `<button class="${pv.scope === k ? 'on' : ''}" data-act="setScopeDefault" data-arg="${k}">${s.label}</button>`).join('')}</div>
      <p style="font-size:12px;color:var(--sage);font-weight:500;line-height:18px">${SCOPES[pv.scope].desc}。投稿ごとに変えることもできます。</p></div>
    <div class="slist">${swrow('非公開アカウント', pv.priv, 'pv', '非公開にすると、承認したひとだけが投稿を見られます。')}
      <div class="srow tall last"><span class="sl">いいね数の表示<span class="desc">他のひとには表示されません（固定）</span></span><span class="sv">本人のみ</span></div></div>
    <div class="slist">${srow(fi('mute', 20), 'ミュートしたアカウント', `${S.muted.size}人`, 'noop')}${srow(fi('hash', 18), 'ミュートしたキーワード', '0件', 'noop')}${srow(fi('block', 20), 'ブロック中のアカウント', `${S.blocked.size}人`, 'noop', '', { last: true })}</div>
    <div class="slist">${swrow('センシティブな内容を隠す', pv.sensitive, 'pvs')}${swrow('おすすめを表示する', pv.recommend, 'pvr', 'オフにすると、おすすめの投稿が減ります。')}${swrow('「話題」タブを表示する', pv.topics, 'pvt', 'オフにすると、ホームに「話題」が表示されません。', true)}</div><div style="height:40px"></div></div></div>`;
}
function vNotifSet() {
  const n = S.nset;
  return `<div class="view"><div class="topbar under"><span class="l">${backBtn()}</span><h1 class="title">通知</h1></div><div class="scroll"><div style="height:4px"></div>
    <div class="slist">${swrow('プッシュ通知', S.notifOn, 'notifOn', S.notifOn ? '返信とメンションをお知らせします。' : 'オフです。返信に気づきにくくなります。', true)}</div>
    <div class="slist"><div class="glabel">1日の通知の上限</div><div class="segc">${[[10, '10件'], [20, '20件'], [99, 'すべて']].map(([k, l]) => `<button class="${n.limit === k ? 'on' : ''}" data-act="nlimit" data-arg="${k}">${l}</button>`).join('')}</div><p style="font-size:12px;color:var(--sage);font-weight:500">上限をこえた分は、夜のまとめで確認できます。</p></div>
    <div class="slist">${swrow('返信', n.reply, 'ns')}${swrow('メンション', n.mention, 'nsm')}${swrow('新しいフォロワー', n.follow, 'nsf', 'オフのときは「つながり」で確認できます。')}${swrow('反応（いいね・保存）', n.react, 'nsr', 'オンでも、まとめてお知らせします。', true)}</div>
    <div class="slist">${swrow('おやすみ時間', n.quiet, 'nsq', '22:00〜7:00は通知を送りません。')}${srow(fi('notif', 16, 18), 'まとめの時刻', '20:00', 'noop', '', { last: true })}</div><div style="height:40px"></div></div></div>`;
}
function vPlus() {
  return `<div class="view"><div class="topbar under"><span class="l">${backBtn()}</span><h1 class="title">ミチクサ Plus</h1></div><div class="scroll"><div style="height:4px"></div>
    <div class="plus-hero"><small style="font-size:12px;opacity:.85">いまのプラン：無料</small><h2>もう少し、ゆったり<br>使いたい方へ。</h2><p>広告なしで、下書きをたっぷり残せます。</p><div class="price">¥480<small> / 月（税込）</small></div></div>
    <div class="slist"><table class="cmp"><thead><tr><th></th><th>無料</th><th>Plus</th></tr></thead><tbody>
      <tr><td>広告</td><td>10投稿に1枠</td><td><b>なし</b></td></tr><tr><td>下書きの保存</td><td>10件</td><td><b>50件</b></td></tr>
      <tr><td>投稿の編集</td><td>—</td><td><b>できる</b></td></tr><tr><td>返信範囲・通知の整理</td><td>○</td><td>○</td></tr></tbody></table>
      <p style="font-size:12px;color:var(--sage);margin-top:8px;font-weight:500">安心のための機能は、無料プランでもすべて使えます。</p></div>
    <div style="display:flex;flex-direction:column;align-items:center;padding:16px 0 40px"><button class="pbtn wide" style="font-size:16px" data-act="buyPlus">Plusに登録する（月額480円）</button><div style="display:flex;gap:4px"><button class="tlink" style="font-size:12px" data-act="noop">購入を復元</button><button class="tlink" style="font-size:12px" data-act="noop">解約の方法</button></div></div></div></div>`;
}
function vEdit() {
  const me = USERS.me, tags = S.interests.length ? S.interests : me.tags;
  return `<div class="view"><div class="chdr" style="height:136px"><button class="cancel" data-act="back">キャンセル</button><button class="send" id="edit-save" data-act="saveEdit" disabled>保存</button></div>
    <div class="scroll" style="display:flex;flex-direction:column;align-items:center"><div style="margin-top:20px">${av('me', 80)}</div><button class="tlink" style="color:var(--green);font-size:14px" data-act="noop">アイコンを変更</button>
    <div class="field"><label for="e-name">表示名 <span data-count="e-name">${me.name.length}/30</span></label><input id="e-name" data-edit maxlength="30" value="${esc(me.name)}"></div>
    <div class="field"><label for="e-id">ID <span>変更は月1回まで</span></label><input id="e-id" data-edit maxlength="15" value="${esc(me.id)}"></div>
    <div class="field"><label for="e-bio">自己紹介 <span data-count="e-bio">${me.bio.length}/150</span></label><textarea id="e-bio" data-edit maxlength="150">${esc(me.bio)}</textarea></div>
    <div class="field"><label>興味タグ <span>${tags.length}/5</span></label><div style="display:flex;flex-wrap:wrap;gap:8px">${tags.map(t => `<span class="chip">${t}</span>`).join('')}<button class="chip" style="background:transparent;box-shadow:inset 0 0 0 1px var(--green);color:var(--green)" data-act="reInterests">${fi('edit', 12)}編集</button></div></div>
    <p style="font-size:12px;color:var(--sage);margin:20px 30px 40px;font-weight:500">公開・非公開の切り替えは「設定 ＞ プライバシーと安心」で行えます。</p></div></div>`;
}
function vAccount() {
  return `<div class="view"><div class="topbar under"><span class="l">${backBtn()}</span><h1 class="title">アカウント</h1></div><div class="scroll"><div style="height:4px"></div>
    <div class="slist">${srow(fi('account', 18, 20), 'ログイン方法', 'Apple', 'noop')}${srow(fi('share2', 12, 13), 'データのダウンロード', '', 'noop', '', { last: true })}</div>
    <div class="slist" style="margin-top:40px">${srow(fi('trash', 20), 'アカウントを削除する', '', 'delete1', '', { last: true, cls: 'logout', noChev: true })}</div>
    <p style="font-size:12px;color:var(--sage);padding:8px 30px;font-weight:500">削除後30日以内なら、ログインすると取り消せます。</p></div></div>`;
}
function vHelp() {
  return `<div class="view"><div class="topbar under"><span class="l">${backBtn()}</span><h1 class="title">ヘルプ</h1></div><div class="scroll"><div style="height:4px"></div>
    <div class="slist">${srow(fi('help', 20), 'よくある質問', '', 'noop')}${srow(fi('support', 20), 'お問い合わせ', '平日10:00〜18:00', 'noop')}${srow(fi('report', 20), '通報の方法', '', 'noop')}${srow(fi('privacy', 20, 16), '安全センター', '', 'noop', '', { last: true })}</div>
    <div class="slist">${['コミュニティガイドライン', '利用規約', 'プライバシーポリシー', '特定商取引法に基づく表記'].map((x, i, a) => srow(fi('info', 16), x, '', 'noop', '', { last: i === a.length - 1 })).join('')}</div></div></div>`;
}

/* ---------- sheets ---------- */
function renderSheet(s) {
  const mi = (icon, label, act, arg = '', danger) => `<button class="mitem ${danger ? 'danger' : ''}" data-act="${act}" data-arg="${arg}">${icon}${label}</button>`;
  switch (s.t) {
    case 'scope': {
      const cur = S.compose.scope, icons = { all: 'globe', followers: 'people', following: 'privacy' };
      return `<h2>だれが返信できますか？</h2><p class="sub">投稿後は変更できません</p>
        ${Object.entries(SCOPES).map(([k, v]) => `<button class="opt ${cur === k ? 'on' : ''}" data-act="setScope" data-arg="${k}" role="radio" aria-checked="${cur === k}"><span class="oi">${fi(icons[k], 18, k === 'all' ? 18 : 15)}</span><span class="ot"><b>${v.label === 'フォロー中' ? 'フォロー中のひと' : v.label}</b><small>${v.desc}</small></span><span class="radio"></span></button>`).join('')}
        <div class="btns"><button class="pbtn" data-act="closeSheet">決定</button><button class="tlink" style="font-size:12px" data-act="scopeDefault">${S.privacy.scope === cur ? '✓ いつもこの範囲にする（既定）' : 'いつもこの範囲にする'}</button></div>`;
    }
    case 'scopeInfo': return `<h2>返信できる人</h2><p class="sub" style="font-size:14px;line-height:22px;color:var(--ink)">${SCOPES[s.k].desc}。<br>投稿するときに、投稿ごとに選べます。</p><div class="btns"><button class="pbtn" data-act="closeSheet">わかりました</button></div>`;
    case 'block': return `<h2>${esc(U(s.u).name)}さんをブロックしますか？</h2><p class="sub">お互いの投稿が見えなくなります。相手には通知されません。</p><div class="btns"><button class="pbtn danger" data-act="block" data-arg="${s.u}">ブロックする</button><button class="tlink" data-act="closeSheet">やめる</button></div>`;
    case 'report': return `<h2>報告する理由</h2><p class="sub">報告したことは相手に通知されません</p><div style="margin-top:8px">${['いやがらせ・攻撃的な内容', 'スパム・宣伝', 'センシティブな内容', 'なりすまし', 'その他'].map(r => mi(fi('report', 18), r, 'reportDone')).join('')}</div>`;
    case 'share': return `<h2 style="font-size:16px">共有</h2><div style="margin-top:8px">${mi(fi('link', 18), 'リンクをコピー', 'copyLink')}${mi(fi('image', 18, 14), '画像として保存', 'shareDone', '画像を保存しました')}${mi(fi('share', 18), '他のアプリで共有', 'shareDone', '共有シートを開きます（デモ）')}</div>`;
    case 'discard': return `<h2>下書きを残しますか？</h2><p class="sub">残しておくと、あとで続きから書けます</p><div class="btns"><button class="pbtn" data-act="saveDraft">下書きに保存</button><button class="pbtn out" style="color:var(--err);box-shadow:inset 0 0 0 1.5px var(--err)" data-act="discard">破棄する</button><button class="tlink" data-act="closeSheet">編集を続ける</button></div>`;
    case 'drafts': return `<h2>下書き</h2><p class="sub">無料プランでは10件まで保存できます（いま${S.drafts.length}件）</p><div style="margin-top:10px">${S.drafts.map((d, i) => `<button class="mitem" style="height:auto;padding:12px 6px;align-items:flex-start" data-act="loadDraft" data-arg="${i}"><span style="flex:1"><span style="display:block">${esc(d.text)}</span><small style="color:var(--sage);font-size:12px">${d.t}</small></span></button>`).join('') || '<p class="sub">下書きはまだありません</p>'}</div>
      <div class="btns"><button class="pbtn out" data-act="saveDraft" ${S.compose && S.compose.text.trim() ? '' : 'disabled'}>いまの内容を下書きに保存</button></div>`;
    case 'photo': return `<h2 style="font-size:16px">写真を追加（${S.compose.imgs.length}/4）</h2><div style="margin-top:8px"><label class="mitem" for="file-input" style="cursor:pointer">${fi('image', 20, 16)}ライブラリから選ぶ</label>${mi(fi('camera', 16), 'サンプル写真を使う（デモ用）', 'sampleImg')}</div>`;
    case 'alt': return `<h2>代替テキスト（ALT）</h2><p class="sub">目の見えにくいひとのために、写真の内容を短く書いてください</p><div class="field" style="width:100%"><textarea id="alt-input" maxlength="200" placeholder="例：海辺の岩場と、夕方の空">${esc(S.compose.alts[s.i] || '')}</textarea></div><div class="btns"><button class="pbtn" data-act="saveAlt" data-arg="${s.i}">保存</button></div>`;
    case 'display': return `<h2>表示と言語</h2><div style="height:4px"></div>${[['light', 'ライト'], ['dark', 'ダーク']].map(([k, l]) => `<button class="opt ${(S.dark ? 'dark' : 'light') === k ? 'on' : ''}" data-act="theme" data-arg="${k}"><span class="oi">${fi(k === 'dark' ? 'moon' : 'globe', 18)}</span><span class="ot"><b>${l}</b></span><span class="radio"></span></button>`).join('')}
      <div style="margin-top:10px"><button class="mitem" style="justify-content:space-between" data-act="reduce" role="switch" aria-checked="${S.reduce}"><span>動きを減らす</span><span class="switch ${S.reduce ? 'on' : ''}"></span></button><div class="mitem" style="justify-content:space-between"><span>文字サイズ</span><span style="color:var(--sage);font-size:12px">端末の設定に合わせる</span></div><div class="mitem" style="justify-content:space-between"><span>言語</span><span style="color:var(--sage);font-size:12px">日本語</span></div></div>`;
    case 'logout': return `<h2>ログアウトしますか？</h2><p class="sub">デモの最初（スプラッシュ）に戻ります</p><div class="btns"><button class="pbtn" data-act="logout">ログアウト</button><button class="tlink" data-act="closeSheet">やめる</button></div>`;
    case 'delete1': return `<h2>アカウントを削除しますか？</h2><p class="sub">30日以内なら、ログインすると取り消せます</p><div class="btns"><button class="pbtn out" style="color:var(--err);box-shadow:inset 0 0 0 1.5px var(--err)" data-act="delete2">削除に進む</button><button class="tlink" data-act="closeSheet">やめる</button></div>`;
    case 'delete2': return `<h2>最後の確認です</h2><p class="sub">本当にアカウントを削除しますか？</p><div class="btns"><button class="pbtn danger" data-act="deleteDone">削除する</button><button class="tlink" data-act="closeSheet">やめる</button></div>`;
  }
  return '';
}

/* ---------- ポップオーバー（Figmaのミュート／ブロック／通報） ---------- */
function openPop(el, html) {
  const sr = $screen.getBoundingClientRect(), r = el.getBoundingClientRect(), k = sr.width / $screen.offsetWidth;
  let y = (r.bottom - sr.top) / k + 6; const rr = Math.max(16, (sr.right - r.right) / k - 6);
  if (y > $screen.offsetHeight - 200) y = (r.top - sr.top) / k - 150;
  S.pop = { y, r: rr, html }; render();
}
const popItem = (icon, label, act, arg = '', cls = '') => `<button role="menuitem" class="${cls}" data-act="${act}" data-arg="${arg}">${icon}${label}</button>`;

/* ---------- actions ---------- */
const sheet = s => { S.sheet = s; S.pop = null; render(); };
const closeSheet = () => { S.sheet = null; render(); };
const ACT = {
  noop() {},
  ob(a) { S.phase = a; S.anim = 'enter'; render(); },
  introNext() { if (S.introI === 0) { S.introI = 1; S.anim = 'enter'; render(); } else ACT.ob('register'); },
  register() { const v = (document.getElementById('reg-name') || {}).value; if (v && v.trim()) USERS.me.name = v.trim(); ACT.ob('interests'); },
  toggleInterest(x) { const i = S.interests.indexOf(x); if (i >= 0) S.interests.splice(i, 1); else if (S.interests.length < 5) S.interests.push(x); render(); },
  skipInterests() { S.interests = []; ACT.ob('follow'); },
  finishOb(a) { S.notifOn = a === '1'; S.phase = 'app'; S.tab = 'home'; S.feed = 'follow'; S.anim = 'rise'; render(); toast('ようこそ、ミチクサへ。', 'まずは気になる投稿を眺めてみましょう'); },
  tab(k) { S.stack = []; S.sheet = null; S.pop = null; S.previewEmpty = false; if (k === S.tab && k === 'search') S.search = { ...S.search, q: '', mode: 'top' }; S.tab = k; render(); },
  feed(k) { if (k === S.feed) { const sc = $app.querySelector('#feed'); sc && sc.scrollTo({ top: 0, behavior: 'smooth' }); return; } S.feed = k; S.previewEmpty = false; scrollMem['home:' + k] = 0; S.loading = true; render(); clearTimeout(S.loadT); S.loadT = setTimeout(() => { S.loading = false; render(); }, 420); },
  showFresh() { S.freshShown = true; render(); const sc = $app.querySelector('.scroll'); sc && sc.scrollTo({ top: 0, behavior: 'smooth' }); },
  openPost(id) { push({ v: 'post', id }); },
  openUser(id) { if (id === 'me') { S.stack = []; S.tab = 'profile'; render(); return; } S.userTab = 'posts'; push({ v: 'user', id }); },
  back, push(v) { push({ v }); },
  followList(k, el) { if (el && el.dataset.replace) { cur().kind = k; render(); } else push({ v: 'follows', kind: k }); },
  like(id) { const on = !S.liked.has(id); on ? S.liked.add(id) : S.liked.delete(id); S.fx = on ? { like: id } : null; if (on) buzz(); render(); },
  save(id) { const on = !S.saved.has(id); on ? S.saved.add(id) : S.saved.delete(id); S.fx = on ? { save: id } : null; render(); toast(on ? '保存しました' : '保存を外しました'); },
  share(id) { sheet({ t: 'share', id }); },
  shareDone(msg) { closeSheet(); toast(msg); },
  copyLink() { try { navigator.clipboard.writeText('https://michikusa.example/p/' + Date.now().toString(36)).catch(() => {}); } catch (e) {} S.pop = null; closeSheet(); toast('リンクをコピーしました'); },
  follow(id) { const on = !S.follows.has(id); on ? S.follows.add(id) : S.follows.delete(id); render(); },
  dismiss(id) { S.dismissed.add(id); render(); toast('おすすめから外しました'); },
  request(id) { S.requested.has(id) ? S.requested.delete(id) : S.requested.add(id); render(); if (S.requested.has(id)) toast('フォローをリクエストしました'); },
  scopeInfo(k) { sheet({ t: 'scopeInfo', k }); },
  postMenu(id, el) {
    const p = post(id), u = U(p.u);
    if (p.u === 'me') return openPop(el, popItem(fi('link', 18), 'リンクをコピー', 'copyLink') + popItem(fi('edit', 16), '編集（Plus）', 'toPlus') + popItem(fi('trash', 18), '削除する', 'delPost', id, 'danger'));
    openPop(el, popItem(fi('close', 18), '非表示', 'hide', id) + popItem(fi('mute', 20), 'ミュート', 'mute', p.u) + popItem(fi('block', 20), 'ブロック', 'blockAsk', p.u) + popItem(fi('report', 20), '通報', 'report', '', 'danger'));
  },
  cmtMenu(u, el) { openPop(el, popItem(fi('close', 18), '返信を非表示', 'cmtHide') + popItem(fi('mute', 20), 'ミュート', 'mute', u) + popItem(fi('report', 20), '通報', 'report', '', 'danger')); },
  userMenu(u, el) { openPop(el, popItem(fi('mute', 20), S.muted.has(u) ? 'ミュートを解除' : 'ミュート', S.muted.has(u) ? 'unmute' : 'mute', u) + popItem(fi('block', 20), S.blocked.has(u) ? 'ブロックを解除' : 'ブロック', S.blocked.has(u) ? 'unblock' : 'blockAsk', u) + popItem(fi('report', 20), '通報', 'report', '', 'danger') + popItem(fi('link', 18), 'リンクをコピー', 'copyLink')); },
  adMenu(a, el) { openPop(el, popItem(fi('close', 18), 'この広告を非表示', 'hideAd') + popItem(fi('info', 18), '表示される理由', 'noop') + popItem(fi('star', 18), 'Plusで広告をなくす', 'toPlus')); },
  closePop() { S.pop = null; render(); },
  cmtHide() { S.pop = null; render(); toast('返信を非表示にしました'); },
  hideAd() { S.adHidden = true; S.pop = null; render(); toast('この広告を非表示にしました'); },
  hide(id) { S.hidden.add(id); S.pop = null; if (cur() && cur().v === 'post') S.stack.pop(); render(); },
  unhide(id) { S.hidden.delete(id); render(); },
  notInt(id) { S.notInt.add(id); render(); },
  unNotInt(id) { S.notInt.delete(id); render(); },
  mute(u) { S.muted.add(u); S.pop = null; S.sheet = null; if (cur() && cur().v === 'post' && post(cur().id).u === u) S.stack.pop(); render(); toast(`${U(u).name}さんをミュートしました`, '相手には通知されません'); },
  unmute(u) { S.muted.delete(u); S.pop = null; render(); toast('ミュートを解除しました'); },
  blockAsk(u) { sheet({ t: 'block', u }); },
  block(u) { S.blocked.add(u); S.follows.delete(u); S.sheet = null; render(); buzz(); toast(`${U(u).name}さんをブロックしました`); },
  unblock(u) { S.blocked.delete(u); S.pop = null; S.sheet = null; render(); toast('ブロックを解除しました'); },
  report() { sheet({ t: 'report' }); },
  reportDone() { closeSheet(); buzz(); toast('報告を受け付けました', '確認のうえ、対応します'); },
  delPost(id) { POSTS = POSTS.filter(p => p.id !== id); S.pop = null; if (cur() && cur().v === 'post') S.stack.pop(); render(); toast('投稿を削除しました'); },
  toPlus() { S.pop = null; S.sheet = null; push({ v: 'plus' }); },
  closeSheet,
  lessTopics() { S.privacy.topics = false; S.feed = 'follow'; render(); toast('「話題」を非表示にしました', '設定 ＞ プライバシーと安心 から戻せます'); },
  reInterests() { S.phase = 'interests'; S.stack = []; S.anim = 'enter'; render(); },
  tagSearch(t) { S.stack = []; S.tab = 'search'; ACT.doSearch(t); },
  doSearch(q) { q = String(q).trim(); if (!q) return; S.search.q = q; S.search.mode = 'results'; S.recent = [q, ...S.recent.filter(r => r !== q)].slice(0, 5); render(); },
  searchCancel() { S.search.q = ''; S.search.mode = 'top'; render(); },
  searchClear() { S.search.q = ''; S.search.mode = 'typing'; render(); document.getElementById('search-input').focus(); },
  delRecent(r) { S.recent = S.recent.filter(x => x !== r); render(); },
  clearRecent() { S.recent = []; render(); },
  rtab(k) { S.search.rtab = k; render(); },
  onlyFollow() { S.search.onlyFollow = !S.search.onlyFollow; render(); },
  addInterest(c) { if (!S.interests.length) S.interests = [...USERS.me.tags]; if (!S.interests.includes(c)) { if (S.interests.length >= 5) { toast('興味は5つまでです', 'プロフィールの編集から入れ替えられます'); return; } S.interests.push(c); toast(`「${c}」を興味に追加しました`); } render(); },
  notifTab(k) { S.notifTab = k; render(); },
  readAll() { Object.values(NOTIFS).flat().forEach(n => n.unread = false); render(); toast('すべて既読にしました'); },
  openNotif(id) { const n = NOTIFS.you.find(x => x.id === id); n.unread = false; push({ v: 'post', id: n.post, focus: n.cmt }); },
  readInfo(id) { NOTIFS.info.find(x => x.id === id).unread = false; render(); },
  req(a) { const [id, st] = a.split(':'); S.reqState[id] = st; NOTIFS.conn.find(x => x.id === id).unread = false; render(); },
  profTab(k) { S.profTab = k; render(); },
  userTab(k) { S.userTab = k; render(); },
  saveEdit() { const g = id => document.getElementById(id).value.trim(); if (g('e-name')) USERS.me.name = g('e-name'); if (g('e-id')) USERS.me.id = g('e-id').replace(/[^\w]/g, ''); USERS.me.bio = g('e-bio'); back(); toast('保存しました', null, true); },
  cmtSort(k) { S.cmtSort = k; render(); },
  replyTo(a) { const [cid, u] = a.split('|'); S.replyTo = { cid, u }; render(); setTimeout(() => { const t = document.getElementById('reply-text'); t && t.focus(); }, 30); },
  cancelReplyTo() { S.replyTo = null; render(); },
  focusReply() { const t = document.getElementById('reply-text'); if (t) t.focus(); else toast('この投稿には返信できません'); },
  sendReply() {
    const ta = document.getElementById('reply-text'), text = ta.value.trim(); if (!text) return;
    const p = post(cur().id), list = COMMENTS[p.id] = COMMENTS[p.id] || [];
    const c = { id: 'u' + Date.now(), u: 'me', t: 'たった今', text };
    if (S.replyTo) { const parent = list.find(x => x.id === S.replyTo.cid); (parent.kids = parent.kids || []).push(c); } else list.push(c);
    p.replies++; S.replyTo = null; cur().focus = c.id; render(); buzz(); toast('返信しました', null, true);
  },
  compose() { if (!S.compose) S.compose = newCompose(); push({ v: 'compose' }); },
  closeCompose() { const c = S.compose; if (c.text.trim() || c.imgs.length) sheet({ t: 'discard' }); else { S.compose = null; back(); } },
  discard() { S.compose = null; S.sheet = null; back(); },
  saveDraft() {
    if (S.drafts.length >= 10) { closeSheet(); toast('下書きがいっぱいです', '無料プランは10件まで。Plusなら50件まで保存できます'); return; }
    S.drafts.unshift({ text: S.compose.text || '（写真のみ）', t: 'たった今' }); S.compose = null; S.sheet = null; S.stack.pop(); render(); toast('下書きに保存しました');
  },
  drafts() { sheet({ t: 'drafts' }); },
  loadDraft(i) { const d = S.drafts.splice(+i, 1)[0]; S.compose = { ...newCompose(), text: d.text }; S.sheet = null; render(); },
  scopeSheet() { sheet({ t: 'scope' }); },
  setScope(k) { S.compose.scope = k; render(); },
  scopeDefault() { S.privacy.scope = S.compose.scope; render(); toast('返信範囲の既定を変更しました'); },
  photoSheet() { if (S.compose.imgs.length < 4) sheet({ t: 'photo' }); else toast('写真は4枚までです'); },
  sampleImg() { const pool = ['p_sunset', 'p_waterfall', 'p_boardwalk', 'p_flowers', 'p_cliff', 'p_mountain']; const c = S.compose; c.imgs.push(pool.find(x => !c.imgs.includes(x))); S.sheet = null; render(); },
  rmImg(i) { S.compose.imgs.splice(+i, 1); S.compose.alts.splice(+i, 1); render(); },
  alt(i) { sheet({ t: 'alt', i: +i }); },
  saveAlt(i) { S.compose.alts[+i] = document.getElementById('alt-input').value.trim(); closeSheet(); },
  toggleTag() { S.compose.tagOpen = !S.compose.tagOpen; render(); setTimeout(() => { const t = document.getElementById('tag-input'); t && t.focus(); }, 30); },
  addTag(v) { const c = S.compose; v = (v || (document.getElementById('tag-input') || {}).value || '').replace(/^#/, '').trim(); if (v && !c.tags.includes(v) && c.tags.length < 3) c.tags.push(v); render(); },
  rmTag(i) { S.compose.tags.splice(+i, 1); render(); },
  submitPost() {
    const c = S.compose; if (!c.text.trim() && !c.imgs.length) return;
    const p = { id: 'u' + Date.now(), u: 'me', t: 'たった今', text: c.text.trim(), tags: c.tags, img: c.imgs.length ? c.imgs : null, replies: 0, likes: 0, scope: c.scope };
    POSTS.unshift(p); S.compose = null; S.stack = []; S.tab = 'home'; S.feed = 'follow'; S.previewEmpty = false; S.flashId = p.id;
    scrollMem['home:follow'] = 0; render(); buzz(); toast('投稿しました', '最初の反応は、平均8分で届いています', true);
  },
  display() { sheet({ t: 'display' }); },
  theme(k) { S.dark = k === 'dark'; render(); },
  reduce() { S.reduce = !S.reduce; render(); },
  setScopeDefault(k) { S.privacy.scope = k; render(); },
  pv() { S.privacy.priv = !S.privacy.priv; render(); }, pvs() { S.privacy.sensitive = !S.privacy.sensitive; render(); },
  pvr() { S.privacy.recommend = !S.privacy.recommend; render(); }, pvt() { S.privacy.topics = !S.privacy.topics; render(); },
  notifOn() { S.notifOn = !S.notifOn; render(); }, nlimit(k) { S.nset.limit = +k; render(); },
  ns() { S.nset.reply = !S.nset.reply; render(); }, nsm() { S.nset.mention = !S.nset.mention; render(); },
  nsf() { S.nset.follow = !S.nset.follow; render(); }, nsr() { S.nset.react = !S.nset.react; render(); }, nsq() { S.nset.quiet = !S.nset.quiet; render(); },
  buyPlus() { toast('これはデモです', '実際の購入は行われません'); },
  logoutSheet() { sheet({ t: 'logout' }); }, logout() { resetAll(); },
  delete1() { sheet({ t: 'delete1' }); }, delete2() { sheet({ t: 'delete2' }); },
  deleteDone() { closeSheet(); toast('これはデモです', 'アカウントは削除されません'); },
};
function resetAll() {
  Object.assign(S, { phase: 'splash', introI: 0, interests: [], follows: new Set(), tab: 'home', feed: 'follow', stack: [], sheet: null, pop: null, freshShown: false, previewEmpty: false, compose: null });
  USERS.me.name = 'みさき'; render();
}
function enterApp() {
  if (S.phase !== 'app') { S.phase = 'app'; if (!S.interests.length) S.interests = ['読書', 'コーヒー', '散歩と写真']; if (!S.follows.size) DEFAULT_FOLLOWS.forEach(f => S.follows.add(f)); }
  S.sheet = null; S.pop = null; S.stack = []; S.previewEmpty = false;
}

/* ---------- スクロール：ヘッダーの縮小（Figma「ジェスチャー」）・タブバーの最小化（iOS 26）・引っ張って更新 ---------- */
let lastY = 0, ptrBusy = false;
function onScroll(e) {
  const sc = e.target; if (!sc || !sc.classList || !sc.classList.contains('scroll')) return;
  const y = sc.scrollTop, hdr = document.getElementById('homehdr'), tb = document.getElementById('tabbar');
  if (hdr) hdr.classList.toggle('compact', y > 30);
  if (!e.restore) { if (y > lastY + 6 && y > 120) LG.minimize(true); else if (y < lastY - 6 || y < 60) LG.minimize(false); }
  lastY = y;
}
function pullRefresh() {
  const p = document.getElementById('ptr'); if (!p || ptrBusy) return;
  ptrBusy = true; p.classList.add('on');
  setTimeout(() => { p.classList.remove('on'); ptrBusy = false; if (!S.freshShown) { S.freshShown = true; render(); toast('新しい投稿を読み込みました'); } else toast('新しい投稿はありません'); }, 900);
}
$app.addEventListener('scroll', onScroll, true);
$app.addEventListener('wheel', e => { const sc = e.target.closest && e.target.closest('#feed'); if (sc && sc.scrollTop <= 0 && e.deltaY < -30) pullRefresh(); }, { passive: true });
let tStartY = null;
$app.addEventListener('touchstart', e => { const sc = e.target.closest('#feed'); tStartY = sc && sc.scrollTop <= 0 ? e.touches[0].clientY : null; }, { passive: true });
$app.addEventListener('touchmove', e => { if (tStartY != null && e.touches[0].clientY - tStartY > 70) { tStartY = null; pullRefresh(); } }, { passive: true });

/* ---------- events ---------- */
let lpT, lpFired = false;
$app.addEventListener('click', e => {
  if (lpFired) { lpFired = false; e.preventDefault(); return; }
  const el = e.target.closest('[data-act]');
  if (!el || !$app.contains(el)) return;
  if (el.tagName === 'A') e.preventDefault();
  /* 写真はダブルタップでいいね（Instagram）。1回タップは少し待ってから開く */
  if (el.dataset.act === 'openPost' && e.target.closest('.pimgs')) {
    clearTimeout(tapT); const id = el.dataset.arg;
    if (e.detail >= 2) return;
    tapT = setTimeout(() => ACT.openPost(id), 260); return;
  }
  const fn = ACT[el.dataset.act];
  if (fn) fn(el.dataset.arg, el, e);
});
let tapT;
$app.addEventListener('dblclick', e => {
  const im = e.target.closest('.pimgs'); if (!im) return;
  clearTimeout(tapT);
  const card = im.closest('[data-post]'), id = card ? card.dataset.post : (cur() && cur().id);
  if (!id) return;
  if (!S.liked.has(id)) { S.liked.add(id); buzz(); }
  S.fx = { heart: id, like: id }; render();
});
$app.addEventListener('pointerdown', e => {
  const c = e.target.closest('.post[data-post]');
  if (!c || e.target.closest('button')) return;
  lpT = setTimeout(() => { lpFired = true; buzz(); ACT.postMenu(c.dataset.post, c.querySelector('.more')); }, 550);
});
['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => $app.addEventListener(ev, () => clearTimeout(lpT)));
$app.addEventListener('pointermove', e => { if (Math.abs(e.movementY) > 3) clearTimeout(lpT); });
$app.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'compose-text') {
    S.compose.text = t.value; const n = t.value.length, cc = document.getElementById('ccount');
    cc.textContent = `${n}/300`; cc.classList.toggle('warn', 300 - n <= 20);
    document.getElementById('post-btn').disabled = !(t.value.trim() || S.compose.imgs.length);
    t.style.height = 'auto'; t.style.height = Math.max(120, t.scrollHeight) + 'px';
  }
  if (t.id === 'reply-text') { document.getElementById('reply-send').disabled = !t.value.trim(); t.style.height = 'auto'; t.style.height = Math.min(120, t.scrollHeight) + 'px'; }
  if (t.id === 'search-input') {
    S.search.q = t.value; S.search.mode = t.value ? 'typing' : 'top';
    document.querySelector('.sfield').classList.toggle('on', !!t.value);
    document.getElementById('sbody').innerHTML = (t.value ? suggestions(t.value) : searchTop()) + '<div class="tabspace"></div>';
  }
  if (t.id === 'reg-name') document.getElementById('reg-count').textContent = `${t.value.length}/10`;
  if (t.dataset && 'edit' in t.dataset) { document.getElementById('edit-save').disabled = false; const cnt = $app.querySelector(`[data-count="${t.id}"]`); if (cnt) cnt.textContent = `${t.value.length}/${t.maxLength}`; }
});
$app.addEventListener('focusin', e => { if (e.target.id === 'search-input') document.querySelector('.sfield').classList.add('on'); });
$app.addEventListener('keydown', e => {
  if (e.target.id === 'search-input' && e.key === 'Enter') { e.preventDefault(); ACT.doSearch(e.target.value); }
  if (e.target.id === 'tag-input' && e.key === 'Enter') { e.preventDefault(); ACT.addTag(); }
  if (e.key === 'Escape' && (S.pop || S.sheet)) { S.pop = null; S.sheet = null; render(); }
});
$app.addEventListener('change', e => {
  if (e.target.id === 'file-input') { const c = S.compose; [...e.target.files].slice(0, 4 - c.imgs.length).forEach(f => c.imgs.push(URL.createObjectURL(f))); S.sheet = null; render(); }
});

/* ---------- ポートフォリオ用メモ ---------- */
function renderNotes() {
  if (!$notes) return;
  const k = screenKey(), n = NOTES[k];
  $notes.innerHTML = n ? `<div class="note-card"><span class="tag">${n.area}</span><h2>${n.title}</h2>${n.before ? `<div class="before"><b>修正前のFigmaから変えた点</b>${n.before}</div>` : ''}<ul>${n.after.map(a => `<li>${a}</li>`).join('')}</ul>${n.kpi ? `<div class="kpi">KPI：${n.kpi}</div>` : ''}</div>` : '';
  document.querySelectorAll('[data-jump]').forEach(b => b.setAttribute('aria-current', b.dataset.jump === k));
}
const JUMP = {
  flow1() { resetAll(); },
  flow2() { enterApp(); S.tab = 'home'; S.feed = 'follow'; render(); ACT.compose(); },
  flow3() { enterApp(); NOTIFS.you[0].unread = true; S.tab = 'notif'; S.notifTab = 'you'; render(); },
  'home-follow'() { enterApp(); S.tab = 'home'; S.feed = 'follow'; render(); },
  'home-recommend'() { enterApp(); S.tab = 'home'; S.feed = 'recommend'; render(); },
  'home-topic'() { enterApp(); S.privacy.topics = true; S.tab = 'home'; S.feed = 'topic'; render(); },
  'home-empty'() { enterApp(); S.tab = 'home'; S.feed = 'follow'; S.previewEmpty = true; render(); },
  interests() { S.phase = 'interests'; S.stack = []; render(); },
  follow() { S.phase = 'follow'; S.stack = []; if (!S.interests.length) S.interests = ['読書', 'コーヒー', '散歩と写真']; render(); },
  post() { enterApp(); render(); push({ v: 'post', id: 'p12' }); },
  scope() { enterApp(); S.compose = S.compose || newCompose(); S.stack = [{ v: 'compose', focused: true }]; S.sheet = { t: 'scope' }; render(); },
  search() { enterApp(); S.tab = 'search'; S.search.mode = 'top'; S.search.q = ''; render(); },
  results() { enterApp(); S.tab = 'search'; ACT.doSearch('純喫茶'); },
  'notif-you'() { enterApp(); S.tab = 'notif'; S.notifTab = 'you'; render(); },
  profile() { enterApp(); S.tab = 'profile'; render(); },
  user() { enterApp(); render(); push({ v: 'user', id: 'shiori' }); },
  settings() { enterApp(); S.tab = 'profile'; render(); push({ v: 'settings' }); },
  privacy() { enterApp(); S.tab = 'profile'; S.stack = [{ v: 'settings' }]; push({ v: 'privacy' }); },
  dark() { S.dark = !S.dark; render(); },
};
document.querySelectorAll('[data-jump]').forEach(b => b.addEventListener('click', () => JUMP[b.dataset.jump]()));
document.getElementById('statusbar-slot').outerHTML = statusbar();
LG.mount($screen, { select: k => ACT.tab(k), compose: () => ACT.compose() });
render();
