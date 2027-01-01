{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const LANGS = ['en', 'ko', 'ur', 'uz'];
const span = (l, t, own) => `<span data-l="${l}" lang="${own ? l : 'en'}"${own ? '' : ' dir="ltr"'}>${esc(t)}</span>`;
const two = p => LANGS.map((l, i) => { const t = p[i] ?? (i > 1 ? TR[p[0]]?.[i - 2] : null); return span(l, t ?? p[0], t != null); }).join('');
const T = (en, ko) => two([en, ko]);
const wk = n => two([`Week ${n}`, `${n}주차`, `ہفتہ ${n}`, `${n}-hafta`]);
const tm = n => !n ? T('Team not set', '조 미정') : two([`Team ${n}`, `${n}조`, `ٹیم ${n}`, `${n}-jamoa`]);
const root = document.documentElement;
const get = (k, d) => { try { return localStorage.getItem('cns.' + k) ?? d; } catch { return d; } };
const setLang = l => { root.lang = LANGS.includes(l) ? l : 'en'; root.dir = root.lang === 'ur' ? 'rtl' : 'ltr'; $('lang').value = root.lang; if (!TV) try { localStorage.setItem('cns.lang', root.lang); } catch {} };
setLang(TV ? 'en' : get('lang', 'en')); $('lang').onchange = () => { setLang($('lang').value); try { sessionStorage.setItem('cns.pick', root.lang); } catch {} };
// 접힌 메뉴의 아이콘에 지금 언어로 이름을 띄움
document.addEventListener('pointerover', e => { const a = e.target.closest?.('#side a, #side button'); if (a) a.title = [...a.querySelectorAll(`span[data-l=${root.lang}]`)].map(x => x.textContent).join('') || a.querySelector('span')?.textContent || ''; });

// 저장된 값이 새로 와도 쓰던 글이 지워지지 않게, 고친 입력칸은 값을 지킴
const dirty = new Set();
document.addEventListener('input', e => e.target.id && dirty.add(e.target.id));
function paint(id, html) {
  const box = $(id); if (!box) return;
  const keep = [...box.querySelectorAll('[id]')].filter(e => dirty.has(e.id)).map(e => [e.id, e.value]), f = document.activeElement?.id;
  box.innerHTML = html; rearm(box);
  keep.forEach(([i, v]) => { if ($(i)) $(i).value = v; });
  if (f && box.querySelector('#' + CSS.escape(f))) $(f).focus();
}
const clean = (...ids) => ids.forEach(i => { dirty.delete(i); });
let armed = null, rearm = () => {}; // 두 번 눌러야 하는 단추의 첫 누름
let sayT; const say = (en, ko, bad, hold) => { const s = $('say'); const p = typeof profFind === 'undefined' ? null : profFind(ko); s.innerHTML = p ? two([p[0], ko, p[1], p[2]]) : T(en, ko); s.className = bad ? 'bad' : ''; s.hidden = false; clearTimeout(sayT); if (!hold) sayT = setTimeout(() => s.hidden = true, 6000); };
const when = t => t?.toDate ? t.toDate().toLocaleString('en-GB', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Seoul' }) : '';
const sel = (id, list, v) => `<select id="${id}">${list.map(([a, b]) => `<option value="${a}"${String(a) === String(v) ? ' selected' : ''}>${b}</option>`).join('')}</select>`;
const body = (w, i) => `<p>${two([CARDS[w][i][0], CARDS[w][i][1], ...(CARD_TR[w]?.[i] ?? [])])}</p><p class="terms" dir="ltr" lang="en">${CARDS[w][i][2].split(', ').map(t => `<b>${esc(t)}</b>`).join(' ')}</p>`;
const cardName = (w, i) => (COURSE.weeks[w - 1].k ?? COURSE.weeks[w - 1].c)[i];
const card = (w, i) => `<article class="card"><h3>${two(cardName(w, i))}</h3>${body(w, i)}</article>`;
const ICONS = { tour: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', order: 'M10 6h10M10 12h10M10 18h10M4 6h2M4 12h2M4 18h2', guide: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.500 8.500l-2 5-5 2 2-5z', menu: 'M4 6h16M4 12h16M4 18h16', home: 'M4 11l8-7 8 7M6 10v10h12V10', out: 'M10 4H5v16h5M14 8l4 4-4 4M18 12H9',
  members: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 4.500a3.500 3.500 0 0 1 0 6M18 14.500c2 .8 3.500 2.500 3.500 5.500', live: 'M3 5h18v11H3zM12 16v4M8 20h8M10 8l4 2.500-4 2.500z',
  quiz: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12l3 3 5-6', ask: 'M4 4h16v12h-8l-5 4v-4H4zM8 8.500h8M8 12h5', submit: 'M12 16V4M7 9l5-5 5 5M4 15v5h16v-5',
  review: 'M12 3l2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z', propose: 'M4 20l1-5L16 4l4 4L9 19zM13.500 6.500l4 4', changes: 'M4 12a8 8 0 1 0 2.500-5.800M4 4v4h4M12 8v4l3 2',
  start: 'M14 4h5v16h-5M4 12h11M11 8l4 4-4 4', lock: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3', route: 'M5 4h14v16H5zM5 9h14M9 2v4M15 2v4', class: 'M4 5h7l1 1 1-1h7v14h-7l-1 1-1-1H4zM12 6v14', paper: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6', rules: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM9 12l2 2 4-4', talks: 'M4 6h16M4 12h10M4 18h7M17 13v7M14 17l3 3 3-3', check: 'M4 6l2 2 3-4M4 14l2 2 3-4M12 7h8M12 15h8',
  sched: 'M5 4h14v16H5zM5 9h14M9 2v4M15 2v4M9 13h2M13 13h2M9 16h2', teams: 'M12 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 20c0-4 2.500-6 6-6s6 2 6 6M4.500 12.500a2.200 2.200 0 1 1 1-4M19.500 12.500a2.200 2.200 0 1 0-1-4M2 18c0-2 .7-3.300 2-4M22 18c0-2-.7-3.300-2-4', att: 'M5 4h14v16H5zM9 2v4M15 2v4M8 13l3 3 5-6',
  tr: 'M3 5h18v14H3zM6 11h5M13.500 11h4.500M6 15h8M16.500 15h1.500',
  run: 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4l3 2M9 2h6', watch: 'M3 4h18v12H3zM7 12l3-4 3 3 4-5M8 20h8',
  logs: 'M5 4h14v16H5zM9 9h6M9 13h6M9 17h3', survey: 'M4 20h16M7 20v-7M12 20V6M17 20v-10', skills: 'M12 4l2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.7l5.6-.7z',
  talk: 'M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zM6 11.500a6 6 0 0 0 12 0M12 17.500V21M9 21h6', approve: 'M6 3h12v18l-6-3-6 3zM9 9.500l2.200 2.200L15 8',
  recall: 'M7 7h13v13H7zM4 16V4h12', csv: 'M12 4v12M7 11l5 5 5-5M4 20h16' };
// 1주차 역량·희망 주제 설문: 본인과 교수만 봄. 조 편성에 씀. 답은 skills/{uid}에 번호로 저장
const SKILLS = [
  [['Coding experience', '코딩 경험', 'کوڈنگ کا تجربہ', 'Dasturlash tajribasi'], [['I have never written code', '해 본 적이 없다', 'کبھی کوڈ نہیں لکھا', 'Hech qachon kod yozmaganman'], ['I have followed examples', '예제를 따라 해 본 적이 있다', 'مثالیں دیکھ کر لکھا ہے', 'Namunalarga qarab yozganman'], ['I have written small programs myself', '간단한 프로그램을 직접 만들어 봤다', 'چھوٹے پروگرام خود لکھے ہیں', 'Kichik dasturlarni oʻzim yozganman'], ['I use code in work or research', '업무나 연구에 사용하고 있다', 'کام یا تحقیق میں کوڈ استعمال کرتا/کرتی ہوں', 'Ish yoki tadqiqotda foydalanaman']]],
  [['Writing in English', '영어 글쓰기', 'انگریزی میں لکھنا', 'Ingliz tilida yozish'], [['It is difficult for me', '어렵다', 'میرے لیے مشکل ہے', 'Men uchun qiyin'], ['I can write short texts', '짧은 글은 쓸 수 있다', 'مختصر تحریر لکھ سکتا/سکتی ہوں', 'Qisqa matn yoza olaman'], ['I can write a report', '보고서를 쓸 수 있다', 'رپورٹ لکھ سکتا/سکتی ہوں', 'Hisobot yoza olaman'], ['I have written an academic paper', '논문을 써 본 적이 있다', 'تحقیقی مقالہ لکھ چکا/چکی ہوں', 'Ilmiy maqola yozganman']]],
  [['Role you would like', '희망하는 역할', 'پسندیدہ کردار', 'Xohlagan vazifa'], [['Experiments and analysis', '실험·분석', 'تجربات اور تجزیہ', 'Tajriba va tahlil'], ['Literature and checking', '문헌·검증', 'مطالعہ اور جانچ', 'Adabiyot va tekshirish'], ['Writing and presenting', '집필·발표', 'تحریر اور پیشکش', 'Yozish va taqdimot']]],
];
const SURVEY = [
  [['The live captions are', '번역 자막은', 'لائیو سب ٹائٹل', 'Jonli subtitrlar'], [['too slow to follow', '느려서 수업을 따라가기 어렵다', 'اتنے سست ہیں کہ ساتھ چلنا مشکل ہے', 'juda sekin, ergashish qiyin'], ['a little slow, but useful', '조금 느리지만 도움이 된다', 'تھوڑے سست مگر مفید ہیں', 'biroz sekin, lekin foydali'], ['good', '좋다', 'اچھے ہیں', 'yaxshi'], ['I do not use them', '사용하지 않는다', 'میں استعمال نہیں کرتا/کرتی', 'men foydalanmayman']]],
  [['The theory lecture is', '이론 강의는', 'نظری لیکچر', 'Nazariy maʼruza'], [['too difficult', '너무 어렵다', 'بہت مشکل ہے', 'juda qiyin'], ['difficult, but I can follow', '어렵지만 따라갈 수 있다', 'مشکل ہے مگر سمجھ آ جاتا ہے', 'qiyin, lekin tushuna olaman'], ['right for me', '적절하다', 'میرے لیے مناسب ہے', 'menga mos'], ['too easy', '너무 쉽다', 'بہت آسان ہے', 'juda oson']]],
  [['Our team work is', '조 활동은', 'ہماری ٹیم کا کام', 'Jamoaviy ishimiz'], [['going well', '잘 되고 있다', 'ٹھیک چل رہا ہے', 'yaxshi ketyapti'], ['slow, but we can fix it', '느리지만 스스로 해결할 수 있다', 'سست ہے مگر ہم خود ٹھیک کر سکتے ہیں', 'sekin, lekin oʻzimiz hal qilamiz'], ['in trouble. We need help', '문제가 있어 도움이 필요하다', 'مشکل میں ہے۔ ہمیں مدد چاہیے', 'muammo bor. Yordam kerak']]]];
const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[k]}"/></svg>`;
const app = $('app');
const DEV = (() => { let d = get('dev', ''); if (!d) { d = [...crypto.getRandomValues(new Uint8Array(12))].map(x => x.toString(16).padStart(2, '0')).join(''); try { localStorage.setItem('cns.dev', d); } catch {} } return d; })();
const page = (h, body) => { app.innerHTML = `<section class="band"><h1>${h}</h1>${body}</section>`; };

if (!FIREBASE_CONFIG) { page(T('Class page', '수업 참여'), `<p>${T('This page is not open yet.', '아직 열리지 않았습니다.')}</p>`); }
else if (/[?&]view=tv\b/.test(location.search)) tv(); else start();

// TV용 공개 페이지: 영어, 메뉴와 로그인 없음. 로그인 정보를 읽지 않으므로 이름이나 교수 화면이 나올 수 없음
function tv() {
  document.body.classList.add('shell', 'tv'); app.hidden = true;
  const show = () => { const h = location.hash.replace(/^#(m-)?/, '').split('.')[0], l = [...document.querySelectorAll('#pub [data-in]')], k = l.some(e => e.dataset.in.split(' ').includes(h)) ? h : 'home'; l.forEach(e => { e.hidden = !e.dataset.in.split(' ').includes(k); }); scrollTo(0, 0); };
  addEventListener('hashchange', show); show();
}

function start() {
  const F = FBSDK, fb = F.initializeApp(FIREBASE_CONFIG), auth = F.getAuth(fb), db = F.getFirestore(fb);
  if (['localhost', '127.0.0.1'].includes(location.hostname)) { F.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); F.connectFirestoreEmulator(db, '127.0.0.1', 8080); window.TEST = { F, auth, db }; }
  const D = (c, i) => F.doc(db, c, i), C = c => F.collection(db, c), now = F.serverTimestamp;
  let stops = [], user, state, newTeam = null, pcOn = false;
  const off = () => { ticks.forEach(clearInterval); ticks = []; document.body.classList.remove('monitor'); stops.forEach(f => f()); stops = []; };
  const rows = s => s.docs.map(d => ({ ...d.data(), id: d.id }));
  const by = (k, d = 1) => (a, b) => (a[k] > b[k] ? 1 : a[k] < b[k] ? -1 : 0) * d;
  const time = x => x.at?.seconds ?? Infinity;
  const lost = e => { console.error(e); say('Could not load. Check your connection and reload the page.', '불러오지 못했습니다. 연결을 확인하고 새로고침해 주세요.', 1); };
  const watch = (q, f) => stops.push(F.onSnapshot(q, f, lost));
  // 10초가 지나도 서버가 답하지 않으면 기다리는 중이라고 알리고 단추를 풂. 같은 단추를 또 눌러도 두 번 보내지 않음
  const pend = new Set(), waitSay = () => say('Waiting for the connection. It will be sent automatically. Keep this page open.', '연결을 기다리고 있습니다. 연결되면 자동으로 전송됩니다. 창을 닫지 마세요.', 1, true);
  const run = async (btn, job, en = 'Saved.', ko = '저장했습니다.') => {
    const key = btn && (btn.form ? btn.form.id + (btn.form.dataset.t ?? '') : btn.id + (btn.dataset.q ?? JSON.stringify(btn.dataset)));
    if (key && pend.has(key)) { waitSay(); return false; }
    if (btn) btn.disabled = true; if (key) pend.add(key);
    const slow = setTimeout(() => { if (btn) btn.disabled = false; waitSay(); }, 10000);
    try { if (!navigator.onLine) throw Error('offline'); await job(); say(en, ko); return true; }
    catch (e) { console.error(e); say('Not saved. Check your connection and try again.', '저장하지 못했습니다. 연결을 확인한 뒤 다시 시도해 주세요.', 1); return false; }
    finally { clearTimeout(slow); pend.delete(key); if (btn) btn.disabled = false; }
  };
  const login = async () => {
    try { await F.signInWithPopup(auth, new F.GoogleAuthProvider()); }
    catch (e) { console.error(e); if (!/closed-by-user|cancelled/.test(e.code)) say('Sign-in did not work. Allow pop-ups and try again.', '로그인하지 못했습니다. 팝업을 허용한 뒤 다시 시도해 주세요.', 1); }
  };

  // 왼쪽 메뉴: 고른 항목만 본문에 보임. 접으면 아이콘만 남음
  const small = matchMedia('(max-width:860px)');
  const fold = shut => { document.body.classList.toggle('shut', shut); const b = $('fold'); b.setAttribute('aria-expanded', !shut); b.innerHTML = icon('menu') + `<span>${shut ? T('Open menu', '메뉴 펼치기') : T('Fold menu', '메뉴 접기')}</span>`; };
  const badge = (k, n) => { const b = document.querySelector(`#side [data-k="${k}"] .n`); if (b) { b.textContent = n || ''; b.hidden = !n; } };
  const secs = () => [...app.querySelectorAll('section[data-k]')];
  // 공개 항목(#pub)과 로그인 항목(#app)을 한 화면에 두고 고른 것만 보임. 그래서 메뉴와 로그인 상태가 그대로 남음
  const PUB = [['home', 'Course home', '강의 홈'], ['tour', 'At a glance', '한눈에 보기'], ['guide', 'Start here', '처음 오셨나요?'], ['route', 'Weeks', '주차'], ['class', 'Class and grading', '수업과 평가'], ['talks', 'Talks', '발표'], ['paper', 'Team paper', '조별 논문'], ['rules', 'Rules', '규칙'], ['check', 'Self-check', '자가 점검']];
  $('pub').before(app); // 지금 단계와 자막이 공개 항목에서도 맨 위에 오게 함
  let shown = '';
  const show = () => { const l = secs(); if (!l.length) return; const h = location.hash.replace(/^#(m-)?/, '').split('.')[0] || 'home', p = PUB.some(x => x[0] === h), now = p ? null : l.find(s => s.dataset.k === h) ?? l[0], k = p ? h : now.dataset.k;
    if ($('tvb')) $('tvb').hidden = !p; $('pub').hidden = !p; app.hidden = p && !$('now'); document.querySelectorAll('#pub [data-in]').forEach(e => { e.hidden = !e.dataset.in.split(' ').includes(h); });
    l.forEach(s => { s.hidden = s !== now; }); if ($('gate')) { $('gate').hidden = !!now?.dataset.open; if (now && !now.dataset.open) now.append($('gate')); } document.querySelectorAll('#side a[data-k], #top a').forEach(a => a.dataset.k === k ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); document.querySelector('#top [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); if (k !== shown) scrollTo(0, 0); shown = k; dispatchEvent(new Event('menu')); };
  const go = k => { history.pushState(null, '', '#m-' + k); show(); };
  addEventListener('hashchange', show); addEventListener('popstate', show);
  // guest: 로그인 전이거나 승인 전. 로그인이 필요한 항목에 자물쇠를 붙임
  const menu = (title, guest) => {
    const item = s => `<a href="#m-${s.dataset.k}" data-k="${s.dataset.k}">${icon(s.dataset.k)}<span>${s.querySelector('h2').innerHTML}</span><b class="n" hidden></b>${guest && !s.dataset.open && s.dataset.k !== 'start' ? `<i class="lock">${icon('lock')}</i>` : ''}</a>`;
    $('nav').innerHTML = title;
    // 공개 항목은 넓은 화면에서 위쪽 메뉴에, 좁은 화면에서는 왼쪽 메뉴에 나옴
    const pub = PUB.map(([k, en, ko]) => `<a href="#m-${k}" data-k="${k}">${icon(k)}<span>${T(en, ko)}</span></a>`).join('') + secs().filter(s => s.dataset.open).map(item).join('');
    $('top').innerHTML = pub;
    $('side').innerHTML = `<button type="button" id="fold"></button><div class="pub"><p>${T('Open to everyone', '전체 공개')}</p>${pub}<hr></div>`
      + `<p>${T('Sign-in needed', '로그인 필요')}</p>` + secs().filter(s => !s.dataset.open).map(item).join('')
      + (user ? `<button type="button" id="out">${icon('out')}<span>${T('Sign out', '로그아웃')}</span></button>` : '');
    document.body.classList.add('shell'); fold(small.matches || get('fold', '') === '1'); show();
    $('fold').onclick = () => { const shut = !document.body.classList.contains('shut'); fold(shut); if (!small.matches) try { localStorage.setItem('cns.fold', shut ? '1' : ''); } catch {} };
    $('top').onclick = $('side').onclick = e => { const a = e.target.closest('a[data-k]'); if (a) { e.preventDefault(); go(a.dataset.k); if (small.matches) fold(true); } };
    if (user) $('out').onclick = () => F.signOut(auth);
  };
  const recallSec = () => { const cw = COURSE.currentWeek || 1; return `<section class="band" data-k="recall" data-open="1"><h2>${T('Remember without notes', '배운 내용 떠올려 보기')}</h2><p>${T('Say each idea in your own words first. Then open the card and compare.', '먼저 자신의 말로 설명해 본 뒤 카드를 열어 비교해 보세요.')}</p><label class="row" for="kw">${T('Week', '주차')}${sel('kw', Object.keys(CARDS).map(k => [k, k]), CARDS[cw - 1] ? cw - 1 : CARDS[cw] ? cw : 1)}</label><div id="recall"></div></section>`; };
  const recall = () => { const w = +$('kw').value; $('recall').innerHTML = CARDS[w].map((_, i) => `<details class="card"><summary>${two(cardName(w, i))}</summary>${body(w, i)}</details>`).join(''); $('kw').onchange = recall; };
  // 로그인, 등록, 승인 대기 화면. 로그인이 필요한 항목을 누르면 그 항목 아래에 같은 안내가 나옴
  const brand = `<p><b>${T('Network Security', '네트워크보안')}</b></p>`;
  // 카카오톡 같은 앱 안의 브라우저에서는 Google 로그인이 막혀 바깥 브라우저로 보냄
  const UA = navigator.userAgent, iOS = /iPhone|iPad|iPod/.test(UA), kakao = /KAKAOTALK/i.test(UA), inApp = kakao || /FBAN|FBAV|Instagram|WhatsApp|Telegram|\bLine\/|NAVER\(|DaumApps|MicroMessenger|; wv\)/i.test(UA) || iOS && !/Safari\//.test(UA);
  const HOME = 'https://homyungkim.github.io/network-security-2027/', outside = kakao ? 'kakaotalk://web/openExternal?url=' + encodeURIComponent(HOME + '#m-start') : `intent://${HOME.slice(8)}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(HOME)};end`;
  const LOCKED = [['live', 'Follow the lecture', '강의 따라가기'], ['tr', 'Live translation', '실시간 번역'], ['teams', 'Teams and members', '조 편성'], ['talk', 'My talk', '내 발표'], ['approve', 'Topic and journal approval', '주제와 저널 승인'], ['quiz', 'Quiz', '퀴즈'], ['submit', 'Team hand-in', '조별 제출'], ['review', 'Peer review', '동료평가'], ['propose', 'Write a quiz question', '우리 조 퀴즈 출제'], ['changes', 'What we changed and why', '수정 내용과 사유'], ['ask', 'Ask the professor', '교수에게 질문']];
  { const nm = Object.fromEntries([...PUB, ...LOCKED, ['start', 'Sign in', '로그인'], ['recall', 'Remember without notes', '배운 내용 떠올려 보기']].map(([k, ...t]) => [k, t]));
    $('tours').innerHTML = TOUR.map(([h, l], i) => `<details ${small.matches ? `name="tours" ${i ? '' : 'open'}` : 'open'}><summary>${two(h)}</summary>${l.map(([k, t]) => `<a href="#m-${k}">${icon(k)}<b>${two(t)}</b><small>${T(...nm[k])}${LOCKED.some(x => x[0] === k) ? ` <i class="lock">${icon('lock')}</i>` : ''}</small></a>`).join('')}</details>`).join(''); }
  const gate = (h, html) => {
    app.innerHTML = `<section class="band" data-k="start"><h2>${h}</h2></section>` + LOCKED.map(([k, en, ko]) => `<section class="band" data-k="${k}"><h2>${T(en, ko)}</h2><p>${T('Only approved students can use this menu, so we know who wrote each entry.', '작성자를 확인할 수 있도록 승인받은 학생만 이용하는 메뉴입니다.')}</p><h3>${h}</h3></section>`).join('') + recallSec() + `<div id="gate">${html}</div>`;
    menu(brand, true); recall();
  };
  const busy = () => { app.innerHTML = LOCKED.map(([k, en, ko]) => `<section class="band" data-k="${k}"><h2>${T(en, ko)}</h2><p>${T('Loading', '불러오는 중')}</p></section>`).join('') + recallSec(); menu(brand); recall(); };
  busy();
  document.querySelectorAll('#links>*').forEach((e, i) => e.insertAdjacentHTML('afterbegin', `<em>${icon(['paper', 'quiz', 'submit', 'review'][i] ?? 'route')}</em>`));
  F.onAuthStateChanged(auth, async u => {
    off(); user = u; state = null; role = null; dirty.clear();
    if (!u) {
      gate(T('Sign in', '로그인'), `<p>${T('Take the quiz, hand in team work, review talks and ask the professor.', '퀴즈, 조별 제출, 동료평가, 교수에게 질문하기를 이용할 수 있습니다.')}</p>
        ${inApp ? `<div class="wait" id="inapp"><p><b>${T('You opened this page inside another app. Google does not allow sign-in here.', '다른 앱 안에서 이 페이지를 열었습니다. 여기서는 Google 로그인이 막힙니다.')}</b></p><p>${iOS ? T('Open this page in Safari. Copy the address below and paste it there.', 'Safari에서 여세요. 아래 주소를 복사해 Safari에 붙여 넣으면 됩니다.') : T('Open this page in Chrome, then sign in.', 'Chrome에서 연 뒤 로그인하세요.')}</p><div class="opts">${iOS && !kakao ? '' : `<a class="btn go" id="ext" href="${esc(outside)}">${T('Open in my browser', '브라우저로 열기')}</a>`}<button type="button" id="copy">${T('Copy the address', '주소 복사')}</button></div><p class="note" dir="ltr">${esc(HOME)}</p></div>` : ''}
        <button type="button" id="in" class="${inApp ? '' : 'go'}">${T('Sign in with Google', 'Google 계정으로 로그인')}</button><label class="row" for="pc"><input type="checkbox" id="pc"> <span>${two(['This is a classroom PC. Sign me out when the browser closes.', '강의실 PC입니다. 브라우저를 닫으면 로그아웃합니다.', 'یہ کلاس روم کا کمپیوٹر ہے۔ براؤزر بند ہونے پر مجھے سائن آؤٹ کر دیں۔', 'Bu auditoriya kompyuteri. Brauzer yopilganda hisobimdan chiqarilsin.'])}</span></label>${privacy}`);
      // 로그인 창이 막히지 않게, 누르는 순간이 아니라 고를 때 미리 바꿔 둠
      $('pc').onchange = e => F.setPersistence(auth, (pcOn = e.target.checked) ? F.browserSessionPersistence : F.indexedDBLocalPersistence).catch(lost);
      // 기본값(IndexedDB)과 다른 저장소를 쓰면 탭을 하나 더 열 때 앞 탭이 로그아웃되므로, 바꿨을 때만 되돌림
      if (pcOn) { pcOn = false; F.setPersistence(auth, F.indexedDBLocalPersistence).catch(console.error); }
      if (inApp) $('copy').onclick = () => navigator.clipboard.writeText(HOME).then(() => say('Address copied.', '주소를 복사했습니다.'), () => say('Press and hold the address to copy it.', '주소를 길게 눌러 복사해 주세요.', 1));
      $('in').onclick = login; askTr(false); return;
    }
    busy();
    try {
      if ((await F.getDoc(D('admins', u.uid))).exists()) return u === user && ({ monitor, screen }[new URLSearchParams(location.search).get('view')] ?? professor)();
      if (u !== user) return; askTr('other');
      watch(D('members', u.uid), s => {
        const m = s.data({ serverTimestamps: 'estimate' }), k = m ? m.status + m.name + m.sid + (m.status === 'ok' ? '' : m.team) : 'new';
        if (k === state) { if (m?.status === 'ok') newTeam?.(m); return absent(m); } state = k;
        // 승인, 조 변경, 취소로 화면을 다시 그리기 전에 앞 화면의 알림과 타이머를 멈춤 (맨 앞 하나는 이 알림)
        stops.splice(1).forEach(f => f()); ticks.forEach(clearInterval); ticks = [];
        !m ? join() : m.status === 'ok' ? (student(m), absent(m)) : waiting(m);
      });
    } catch (e) { lost(e); }
  });

  const privacy = `<p class="note">${T('We store your name, student number, email, team, what you send here, your attendance and when this page was last open. Only you and the professor can see your student number, quiz answers, reviews and questions. Approved students can see your name and team. Your team can also see work you send for the team.', '이름, 학번, 이메일, 조, 여기서 보낸 내용, 출석 기록, 이 화면을 마지막으로 연 시각을 저장합니다. 학번, 퀴즈 답, 동료평가, 질문은 본인과 교수만 볼 수 있습니다. 이름과 조는 승인된 학생이 볼 수 있습니다. 조 이름으로 제출한 내용은 같은 조원도 볼 수 있습니다.')}</p>`;
  // 수업 진행 단계: settings/now 에 주차, 단계, 시작 시각을 둠
  const plan = w => PLAN[w] ?? [];
  // 단계별 예정 시각: 50분 교시 사이의 쉬는 시간은 시작과 끝 시각에서 계산함 (18:00~20:40이면 5분씩)
  const clocks = (l, c) => { const m = t => +t.slice(0, 2) * 60 + +t.slice(3), s = m(c.start), rest = Math.max(0, Math.floor((m(c.end) - s - 150) / 2)); let at = 0; return l.map(p => { const k = Math.floor(at / 50), t = s + at + k * rest, first = at > 0 && at % 50 === 0; at += p.min; return { t: `${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`, rest: first ? rest : 0 }; }); };
  const mmss = s => `${s < 0 ? '+' : ''}${Math.floor(Math.abs(s) / 60)}:${String(Math.floor(Math.abs(s) % 60)).padStart(2, '0')}`;
  const leftOf = n => { const p = n?.on && plan(n.week)[n.step]; return p ? p.min * 60 - Math.max(0, Date.now() / 1000 - (n.at?.seconds ?? Date.now() / 1000)) : 0; };
  // 링크는 번역기를 켤 때마다 바뀌므로 12시간이 지나면 보이지 않음
  const httpsUrl = v => { try { const u = new URL(v); return u.protocol === 'https:' && !u.username ? u.href : ''; } catch { return ''; } };
  const trUrl = t => t?.url && t.at && Date.now() - t.at.toMillis() < 432e5 ? httpsUrl(t.url) : '';
  // 번역기가 #tr= 로 보낸 입장 링크. index.html 맨 앞에서 주소를 지우고 TRIN에만 둠. 교수가 확인해야 저장되고, 학생이 열면 버림
  const joinUrl = v => { try { const u = new URL(v), c = u.searchParams.get('c'), k = u.searchParams.get('k'); return u.protocol === 'https:' && !u.username && !u.password && !u.port && /^[a-z0-9-]+\.trycloudflare\.com$/.test(u.hostname) && u.pathname === '/join' && /^\d{6}$/.test(c) && /^\d{4}$/.test(k) ? `https://${u.hostname}/join?c=${c}&k=${k}` : ''; } catch { return ''; } };
  let role = null; // false 로그인 전, 'prof' 교수, 'other' 그 밖
  const askTr = who => { if (who !== undefined) role = who; const d = $('trask'); if (!TRIN || role === null) return; if (role === 'other') { TRIN = ''; return d.close(); }
    const u = joinUrl(TRIN); if (!u) TRIN = '';
    d.innerHTML = !u ? '<p><b>받은 번역기 링크의 모양이 맞지 않아 저장하지 않았습니다.</b></p><p>번역기에서 다시 누르거나, 실시간 번역 메뉴에 직접 붙여 넣어 주세요.</p><div class="opts"><button type="button" data-a="no">닫기</button></div>'
      : role === 'prof' ? `<p><b>이 번역기를 학생 화면에 연결할까요?</b></p><p dir="ltr">${esc(new URL(u).hostname)}</p><p class="note">방금 번역기에서 누른 것이 아니면 취소하세요.</p><div class="opts"><button type="button" class="go" data-a="yes">확인</button><button type="button" data-a="no">취소</button></div>`
      : '<p><b>번역기 링크를 받았습니다. 아직 저장하지 않았습니다.</b></p><p>교수 계정으로 로그인하면 이어서 확인할 수 있습니다. 로그인한 뒤 확인 창이 나오지 않으면 번역기에서 다시 눌러 주세요.</p><div class="opts"><button type="button" class="go" data-a="in">Google 계정으로 로그인</button><button type="button" data-a="no">취소</button></div>';
    if (!d.open) d.showModal(); };
  addEventListener('trin', () => askTr());
  $('trask').onclose = () => { TRIN = ''; };
  $('trask').onclick = async e => { const a = e.target.closest('button')?.dataset.a, u = joinUrl(TRIN); if (a === 'no') $('trask').close(); if (a === 'in') login();
    if (a === 'yes' && u && role === 'prof' && await saveTr(e.target, u)) { $('trask').close(); go('run'); } };
  const saveTr = (btn, u) => run(btn, () => F.setDoc(D('settings', 'translator'), { url: u, at: now() }), 'Saved.', '학생 화면에 번역기를 연결했습니다.');
  let ticks = []; const every = (ms, f) => { ticks.push(setInterval(f, ms)); f(); };
  // 단계를 바꾸면 요약 카드와 동료평가도 진행 순서에 맞춰 같이 열고 닫음
  const setNow = (n, o) => run(null, () => { const x = { on: true, week: n?.week ?? 1, step: n?.step ?? 0, at: now(), ...o }, p = x.on ? plan(x.week)[x.step] : { act: 'stop' }, b = F.writeBatch(db);
    b.set(D('settings', 'now'), x);
    if (p?.card != null) b.set(D('settings', 'live'), { on: true, week: x.week, step: p.card, look: false, note: '' }); else if (p?.act === 'stop') b.set(D('settings', 'live'), { on: false }, { merge: true });
    // 동료평가는 발표가 시작된 뒤의 모든 단계에서 열어 두고(정리 때 빠진 평가를 보냄, 단계를 되돌려도 다시 열림), 수업을 끝낼 때 닫음
    if (x.on && plan(x.week).slice(0, x.step + 1).some(s => s.act === 'openReviews')) b.set(D('settings', 'class'), { reviewWeek: x.week }, { merge: true }); if (!x.on) b.set(D('settings', 'class'), { reviewWeek: 0 }, { merge: true }); if (p?.act === 'openSkills') b.set(D('settings', 'class'), { skills: true }, { merge: true });
    return b.commit(); }, 'Done.', '진행 단계를 변경했습니다.');
  const stepInfo = p => `<p>${esc(p.note)}</p>${p.parts || p.slides ? `<p class="tag">${esc([p.parts, p.slides].filter(Boolean).join(' / '))}</p>` : ''}${p.q ? `<p class="tag">${two(p.q)}</p>` : ''}`;
  const stepBtns = n => { const l = plan(n.week); return `<div class="opts"><button type="button" data-step="${n.step - 1}" ${n.step ? '' : 'disabled'}>이전 단계</button><button type="button" class="go" data-step="${n.step + 1}" ${n.step < l.length - 1 ? '' : 'disabled'}>다음 단계</button><button type="button" data-step="end">수업 끝내기</button></div>`; };
  const isTest = m => /^TEST/i.test(m?.sid ?? '');
  const nine = Array.from({ length: COURSE.teams }, (_, i) => [i + 1, i + 1]);

  /* ---------- 발표 개요, 주제와 저널 승인: 학생과 교수 화면이 함께 씀 ---------- */
  const st = (c, t) => `<span class="st ${c}">${two(t)}</span>`, sec = x => (x?.seconds ?? Date.now() / 1000) * 1000;
  const leftTo = ms => { const h = Math.floor((ms - Date.now()) / 36e5), d = Math.floor(h / 24), k = h % 24; return ms <= Date.now() ? two(['deadline passed', '마감 지남', 'وقت گزر گیا', 'muddat oʻtdi']) : two([`${d} d ${k} h left`, `${d}일 ${k}시간 남음`, `${d} دن ${k} گھنٹے باقی`, `${d} kun ${k} soat qoldi`]); };
  const TS = { none: ['Not sent', '제출 전', 'نہیں بھیجا', 'Yuborilmagan'], wait: ['Waiting for the professor', '확인 중', 'پروفیسر کا انتظار', 'Professor tekshirmoqda'], ok: ['OK', '통과', 'ٹھیک ہے', 'Maʼqul'], yes: ['Approved', '승인', 'منظور', 'Tasdiqlandi'], fix: ['Fix and send again', '수정 후 재제출', 'درست کر کے دوبارہ بھیجیں', 'Tuzatib qayta yuboring'], no: ['Rejected', '반려', 'نامنظور', 'Rad etildi'] };
  const olState = (o, fb, due) => !o ? st(due && Date.now() > due ? 'bad' : '', TS.none) : !fb || sec(o.sent) > sec(fb.at) ? st('wait', TS.wait) : fb.state === 'ok' ? st('good', TS.ok) : st('bad', TS.fix);
  const apOf = (a, fb) => !a ? 'none' : !fb || sec(a.at) > sec(fb.at) ? 'wait' : fb.state, apState = (a, fb) => { const k = apOf(a, fb); return st({ none: '', wait: 'wait', ok: 'good' }[k] ?? 'bad', k === 'ok' ? TS.yes : TS[k]); };
  const subState = (x, due) => !x ? st(due && Date.now() > due ? 'bad' : '', TS.none) : due && sec(x.at) > due ? st('bad', ['Handed in late', '늦게 제출', 'دیر سے جمع', 'Kech topshirildi']) : st('good', ['Handed in', '제출함', 'جمع ہو گیا', 'Topshirildi']);
  const isMdpi = (n, p, u) => /\bmdpi\b/i.test(`${n} ${p}`) || /(^|[./])mdpi\.(com|org)/i.test(u) || /10\.3390\b/.test(`${n} ${u}`);
  // 발표자와 백업: 조 편성의 순번. 조원 수보다 큰 순번은 처음으로 돌아감
  const speakers = (x, doc) => { if (TALKS[x[3]].all) return [two(['Every member', '조원 모두', 'ہر رکن', 'Har bir aʼzo']), '']; const l = doc?.on && doc.ord?.[x[2]] ? doc.teams?.[x[2]] ?? [] : [], n = l.length; if (!n) return [x[5], x[6]].map(i => two([`Member ${i}`, `조원 ${i}번`, `رکن ${i}`, `${i}-aʼzo`])); const a = (x[5] - 1) % n; let b = (x[6] - 1) % n; if (b === a) b = (a + 1) % n; return [a, b].map(i => `<b dir="ltr">${esc(l[i].n)}</b>`); };
  const quizDue = w => { const d = talkDue(w); return d ? d.files.ms + 864e5 * 3 - (d.day.ms + 324e5) % 864e5 - 6e4 : 0; };
  const setupNote = `<p class="note">${two(['You cannot send this yet. It opens when the professor finishes the setup.', '아직 보낼 수 없습니다. 교수가 설정을 마치면 열립니다.', 'ابھی نہیں بھیج سکتے۔ پروفیسر کی ترتیب مکمل ہونے پر کھلے گا۔', 'Hozircha yuborib boʻlmaydi. Professor sozlashni tugatgach ochiladi.'])}</p>`;
  // 중간·기말 의견: 점수에 반영하지 않음. 동료평가와 같은 자리에 저장하고 s의 앞 두 칸만 씀(이해, 근거). 발표 조에는 교수가 이름을 뺀 것만 보냄
  const isExam = w => [8, 15].includes(w), OPQ = OPINION.q.slice(0, 2);
  /* ---------- 이번 주 수수께끼: 점수 없음. settings/riddle = {week, shown, counts} ---------- */
  const RT = { h: ["This week's riddle", '이번 주 수수께끼', 'اس ہفتے کی پہیلی', 'Shu haftaning jumbogʻi'], a: ['Answer', '정답', 'جواب', 'Javob'] };
  const ridBars = (q, c, f) => `<ol class="rdr">${q.o.map((o, i) => `<li class="${i === q.a ? 'ok' : ''}"><span>${i === q.a ? `<b>${f(o)}</b> ${st('good', RT.a)}` : f(o)}</span><b>${c?.[i] ?? 0}</b><i style="width:${(c?.[i] ?? 0) / Math.max(1, c?.reduce((x, y) => x + y, 0) ?? 1) * 100}%"></i></li>`).join('')}</ol>`;
  // 교수: 해당 단계에서만 나오는 단추
  const ridCtl = (p, rd, pic) => { const w = p?.ro ?? p?.rs; if (!w || !RIDDLES[w]) return ''; const open = rd?.week === w, done = p.rs ? open && rd.shown : open;
    return `<p><button type="button" data-rid="${p.rs ? 'show' : 'open'}" data-w="${w}" ${done ? 'disabled' : ''}>${two(p.rs ? done ? ['Answer shown', '정답 공개함', 'جواب دکھا دیا', 'Javob koʻrsatildi'] : ['Show the riddle answer', '수수께끼 정답 공개', 'پہیلی کا جواب دکھائیں', 'Jumboq javobini koʻrsatish'] : done ? ['Riddle open', '수수께끼 열림', 'پہیلی کھلی ہے', 'Jumboq ochiq'] : ['Open the next riddle', '다음 수수께끼 열기', 'اگلی پہیلی کھولیں', 'Keyingi jumboqni ochish'])}</button></p>${pic && p.rs && done && RIDDLES[w].p ? `<div data-pic="${RIDDLES[w].p}"></div>` : ''}`; };
  const ridAct = async b => { const w = +b.dataset.w; await run(b, async () => { const c = [0, 0, 0]; if (b.dataset.rid === 'show') (await F.getDocs(F.query(C('riddles'), F.where('week', '==', w)))).forEach(d => c[d.data().pick]++); await F.setDoc(D('settings', 'riddle'), { week: w, shown: b.dataset.rid === 'show', counts: c, at: now() }); }); };
  function join(m) {
    gate(T('Join the class', '수업 등록'), `<form id="jf" class="form"><label for="jn">${T('Your name in English', '영문 이름')}<input id="jn" maxlength="60" required value="${esc(m?.name ?? user.displayName ?? '')}"></label>
      <label for="js">${T('Student number', '학번')}<input id="js" minlength="4" maxlength="20" pattern="[0-9A-Za-z\\-]+" autocomplete="off" dir="ltr" required value="${esc(m?.sid)}"></label>
      <label for="jt">${T('My team', '우리 조')}${sel('jt', [[0, '-'], ...nine], m?.team ?? get('team', 0))}</label><p class="note">${T('Choose - if you have no team yet.', '조가 아직 정해지지 않았으면 - 를 선택합니다.')}</p><button class="go">${T('Send request', '등록 요청')}</button></form>${privacy}
      <p class="note">${esc(user.email)}</p><p class="note" dir="ltr">ID ${esc(user.uid)}</p>`);
    $('jf').onsubmit = e => { e.preventDefault(); const n = $('jn').value.trim(); if (!n) return; state = null;
      run(e.submitter, () => F.setDoc(D('members', user.uid), { name: n, sid: $('js').value.trim(), team: +$('jt').value, email: user.email, status: 'wait', at: now() }), 'Request sent.', '요청을 보냈습니다.'); };
  }
  function waiting(m) {
    gate(T('Waiting for approval', '승인을 기다리는 중'), `<p><b>${esc(m.name)}</b>, <span dir="ltr">${esc(m.sid)}</span>, ${tm(m.team)}</p><p>${T('The professor will approve your request. This page opens automatically.', '교수가 요청을 승인하면 이 화면이 자동으로 열립니다.')}</p><button type="button" id="again">${T('Change my details', '등록 정보 수정')}</button>`);
    $('again').onclick = () => join(m);
  }

  // 결석 경고: 교수 화면이 열릴 때 센 결석 주 수(members.absent)를 본인에게만 보여 줌. 6주부터 F(대학원 학칙: 3분의 1 초과 결석)
  function absent(m) {
    if (!$('absline')) return; const n = m?.absent || 0;
    const w = n >= 6 ? two([`You have missed ${n} weeks. 6 or more means an F, whatever your scores. Talk to the professor now.`, `${n}주 결석했습니다. 6주부터는 성적과 상관없이 F입니다. 지금 교수에게 연락하세요.`, `آپ ${n} ہفتے غیر حاضر رہے ہیں۔ 6 یا زیادہ کا مطلب F ہے، چاہے نمبر کچھ بھی ہوں۔ ابھی پروفیسر سے بات کریں۔`, `Siz ${n} hafta qoldirdingiz. 6 yoki undan koʻp boʻlsa, ballaringizdan qatʼi nazar F qoʻyiladi. Hozir professor bilan gaplashing.`])
      : n === 5 ? two(['Last warning: you have missed 5 weeks. One more absence means an F, whatever your scores.', '마지막 경고: 5주 결석했습니다. 한 번 더 결석하면 성적과 상관없이 F입니다.', 'آخری تنبیہ: آپ 5 ہفتے غیر حاضر رہے ہیں۔ ایک اور غیر حاضری کا مطلب F ہے، چاہے نمبر کچھ بھی ہوں۔', 'Oxirgi ogohlantirish: siz 5 hafta qoldirdingiz. Yana bitta qoldirsangiz, ballaringizdan qatʼi nazar F qoʻyiladi.'])
      : two([`Weeks missed: ${n}. Missing 6 or more weeks means an F, whatever your scores.`, `결석 ${n}주. 6주 이상 결석하면 성적과 상관없이 F입니다.`, `غیر حاضر ہفتے: ${n}۔ 6 یا زیادہ ہفتے غیر حاضری کا مطلب F ہے، چاہے نمبر کچھ بھی ہوں۔`, `Qoldirilgan haftalar: ${n}. 6 yoki undan koʻp hafta qoldirilsa, ballardan qatʼi nazar F qoʻyiladi.`]);
    const h = `<b>${w}</b> ${T('This count is from this website and is for checking only. The official record is in LMS.', '이 숫자는 이 홈페이지의 확인용 기록입니다. 공식 기록은 LMS에 있습니다.')}`;
    $('absline').innerHTML = n < 3 ? h : ''; $('absbar').hidden = n < 3; $('absbar').className = n >= 5 ? 'last' : ''; $('absbar').innerHTML = n < 3 ? '' : h;
  }
  /* ---------- 학생 ---------- */
  function student(m) {
    const cw = COURSE.currentWeek || 1;
    app.innerHTML = `<section class="band" data-k="live"><h2>${T('Follow the lecture', '강의 따라가기')}</h2><p id="absline"></p><div id="rid"></div><div id="ridpic"></div><div id="live" aria-live="polite"></div><p><button type="button" id="resync">${T('Update this screen', '현재 단계로 이동')}</button></p></section>
    <section class="band" data-k="tr"><h2>${T('Live translation', '실시간 번역')}</h2><div id="trmsg"></div></section>
    <section class="band" data-k="teams"><h2>${T('Teams and members', '조 편성')}</h2><div id="tms"></div></section>
    <section class="band" data-k="talk"><h2>${T('My talk', '내 발표')}</h2><div id="tkc"></div></section>
    <section class="band" data-k="approve"><h2>${T('Topic and journal approval', '주제와 저널 승인')}</h2><div id="apc"></div></section>
    <section class="band" data-k="quiz"><h2>${T('Quiz', '퀴즈')}</h2><div id="quiz"></div><button type="button" id="older" hidden>${T('Show older quizzes', '지난 퀴즈 모두 보기')}</button></section>
    <section class="band" data-k="submit"><h2>${T('Team hand-in', '조별 제출')}</h2><p>${T('Upload the file to Google Drive, allow anyone with the link to view it, then paste the link. A new link replaces the old one for that week.', 'Google Drive에 파일을 올리고 링크가 있는 사람이 볼 수 있게 한 뒤 링크를 붙여 넣습니다. 같은 주차에 다시 제출하면 새 링크로 바뀝니다.')}</p><p id="mailto" hidden></p>
      <form id="sf" class="form"><label for="sw">${T('Week', '주차')}${sel('sw', COURSE.weeks.map((_, i) => [i + 1, i + 1]), cw)}</label><label for="su">${T('Link (https)', '링크 (https)')}<input id="su" type="url" pattern="https://.+" maxlength="500" required dir="ltr"></label>
      <label for="sn">${T('Note (optional)', '메모 (선택)')}<input id="sn" maxlength="1000"></label><button class="go">${T('Hand in', '제출')}</button></form><div id="subs"></div></section>
    <section class="band" data-k="review"><h2>${T('Peer review', '동료평가')}</h2><div id="rev"></div></section>
    <section class="band" data-k="propose"><h2>${T('Write a quiz question', '우리 조 퀴즈 출제')}</h2><div id="pqs"></div>
      <form id="pf" class="form"><label for="pw">${T('Week', '주차')}<select id="pw"></select></label><label for="pq">${T('Question', '문제')}<textarea id="pq" rows="2" minlength="5" maxlength="500" required></textarea></label>
      ${[0,1,2,3].map(i => `<label for="po${i}">${i ? T('Wrong option: a real mistake', '오답: 실제로 흔히 하는 오해') : T('Correct answer', '정답')}<input id="po${i}" maxlength="300" required></label>`).join('')}
      <label for="pe">${T('Why is it correct? Name the slide or page.', '정답인 이유와 근거가 실린 쪽수')}<textarea id="pe" rows="2" minlength="10" maxlength="1000" required></textarea></label><button class="go">${T('Send question', '문제 보내기')}</button></form><div id="props"></div></section>
    <section class="band" data-k="changes"><h2>${T('What we changed and why', '수정 내용과 사유')}</h2><p>${T('After the reviews in weeks 7 and 13, write one change to your paper and the reason. The professor may ask about it after your talk.', '7주차와 13주차 리뷰 뒤에 원고에서 수정한 내용 한 가지와 그 이유를 적습니다. 발표 뒤 질의응답에서 물어볼 수 있습니다.')}</p>
      <form id="cf" class="form"><label for="cwk">${T('Week', '주차')}${sel('cwk', [[7, 7], [13, 13]], cw > 8 ? 13 : 7)}</label><label for="ca">${T('What did you change?', '무엇을 수정했나요?')}<textarea id="ca" rows="2" minlength="5" maxlength="1000" required></textarea></label>
      <label for="cb">${T('Why?', '왜 수정했나요?')}<textarea id="cb" rows="2" minlength="5" maxlength="1000" required></textarea></label><button class="go">${T('Save', '저장')}</button></form><div id="chg"></div></section>
    <section class="band" data-k="logs"><h2>${T('My weekly record', '나의 주간 기록')}</h2><p>${T('One minute each week: what you did for the team, the result, and what comes next. Only you and the professor can see it.', '매주 1분이면 충분합니다. 조를 위해 한 일, 결과물, 다음에 할 일을 적으세요. 본인과 교수만 볼 수 있습니다.')}</p><p id="lgoff">${T('This menu is closed now.', '지금은 닫혀 있습니다.')}</p>
      <form id="lgf" class="form" hidden><label for="lgw">${T('Week', '주차')}${sel('lgw', COURSE.weeks.map((_, i) => [i + 1, i + 1]), cw)}</label><label for="lg1">${T('What I did this week', '이번 주에 한 일')}<textarea id="lg1" rows="2" minlength="2" maxlength="500" required></textarea></label><label for="lg2">${T('Result: file, page or link (optional)', '산출물: 파일, 쪽수, 링크 (선택)')}<input id="lg2" maxlength="500"></label><label for="lg3">${T('What I will do next (optional)', '다음 할 일 (선택)')}<input id="lg3" maxlength="500"></label><button class="go">${T('Save', '저장')}</button></form><div id="lgs"></div></section>
    <section class="band" data-k="skills"><h2>${two(['Skills and topic survey', '역량·희망 주제 설문', 'مہارت اور موضوع کا سروے', 'Koʻnikma va mavzu soʻrovnomasi'])}</h2><p class="note">${two(['We use this to make the teams. It is not graded. Only you and the professor can see it.', '조를 편성할 때 참고합니다. 성적에 반영하지 않으며, 본인과 교수만 볼 수 있습니다.', 'یہ ٹیمیں بنانے کے لیے ہے۔ اس کے نمبر نہیں ہیں۔ صرف آپ اور پروفیسر دیکھ سکتے ہیں۔', 'Jamoalarni tuzish uchun. Baholanmaydi. Faqat siz va professor koʻra oladi.'])}</p><p id="skst"></p>
      <form id="skf" class="form" hidden>${SKILLS.map(([q, o], i) => `<fieldset><legend>${two(q)}</legend>${o.map((t, j) => `<label for="sk${i}_${j}"><input type="radio" id="sk${i}_${j}" name="sk${i}" value="${j}" required><span>${two(t)}</span></label>`).join('')}</fieldset>`).join('')}
      <fieldset><legend>${two(['Research methods you would like, in order', '희망하는 연구 방법 (순위별)', 'پسندیدہ تحقیقی طریقے، ترتیب سے', 'Xohlagan tadqiqot usullari, tartib bilan'])}</legend><p><a href="#m-paper.methods">${two(['Read about the methods', '연구 방법 안내 보기', 'طریقوں کے بارے میں پڑھیں', 'Usullar haqida oʻqish'])}</a></p>${[0, 1, 2].map(i => `<label for="skm${i}">${two([`Choice ${i + 1}`, `${i + 1}순위`, `انتخاب ${i + 1}`, `${i + 1}-tanlov`])}<select id="skm${i}" required></select></label>`).join('')}</fieldset>
      <label for="skx">${two(['A security topic you want to study (optional)', '연구해 보고 싶은 보안 주제 (선택)', 'سیکیورٹی کا موضوع جس پر کام کرنا چاہیں (اختیاری)', 'Oʻrganmoqchi boʻlgan xavfsizlik mavzusi (ixtiyoriy)'])}<textarea id="skx" rows="2" maxlength="500"></textarea></label><button class="go">${T('Send', '보내기')}</button></form></section>
      <section class="band" data-k="survey"><h2>${T('Anonymous survey', '익명 설문')}</h2><p id="svoff"></p>
      <form id="svf" class="form" hidden><p>${T('We do not save your name, number, team or the time. The professor cannot see who wrote what.', '이름, 학번, 조, 시각을 저장하지 않습니다. 작성자가 누구인지 교수도 알 수 없습니다.')}</p>${SURVEY.map(([q, o], i) => `<fieldset><legend>${two(q)}</legend>${o.map((t, j) => `<label for="sv${i}_${j}"><input type="radio" id="sv${i}_${j}" name="sv${i}" value="${j}" required><span>${two(t)}</span></label>`).join('')}</fieldset>`).join('')}<label for="svt">${T('One thing to change (optional)', '개선할 점 한 가지 (선택)')}<textarea id="svt" rows="2" maxlength="1000"></textarea></label><button class="go">${T('Send', '보내기')}</button></form></section>
    ${recallSec()}
    <section class="band" data-k="ask"><h2>${T('Ask the professor', '교수에게 질문')}</h2><p>${T('For the one-sentence summary at the end of class, start with "Summary:".', '수업을 마치며 쓰는 한 문장 요약은 "Summary:"로 시작하세요.')}</p><form id="qf" class="form"><label for="qt">${T('Your question. Any language is fine.', '질문. 어떤 언어로 써도 됩니다.')}<textarea id="qt" rows="3" maxlength="1000" required></textarea></label><button class="go">${T('Send', '보내기')}</button></form><div id="qs"></div></section>`;

    menu(`<p><b>${esc(m.name)}</b>, ${tm(m.team)}</p>`);
    app.insertAdjacentHTML('afterbegin', '<div id="now" hidden></div><div id="absbar" role="status" hidden></div><div id="attbar" hidden></div><div id="trbar" hidden></div>'); show();
    // 한 번에 기기 하나: 나중에 켠 쪽이 씀. 밀려난 기기는 화면만 가려 쓰던 글을 지키고, 자막 창은 없애 번역기 자리를 비움
    // 같은 브라우저의 탭 둘은 한 기기로 봄. 규칙이 아직 게시되지 않았으면 막지 않음. 교수는 해당 없음
    let seatOn = true, first = true; const seat = D('seats', user.uid), take = () => F.setDoc(seat, { dev: DEV, at: now() });
    app.insertAdjacentHTML('afterbegin', `<section class="band" id="seat" role="alert"><h2>${two(['You are using another device', '다른 기기에서 사용 중입니다', 'آپ دوسری ڈیوائس استعمال کر رہے ہیں', 'Boshqa qurilmadan foydalanyapsiz'])}</h2><p>${two(['You can use only one device at a time, a PC or a phone. If you continue here, the other device stops. Text you were writing stays on that device.', 'PC와 휴대폰은 한 번에 하나만 사용할 수 있습니다. 여기서 계속하면 다른 기기는 멈춥니다. 작성 중인 글은 그 기기에 남아 있습니다.', 'آپ ایک وقت میں صرف ایک ڈیوائس استعمال کر سکتے ہیں، کمپیوٹر یا فون۔ یہاں جاری رکھیں تو دوسری ڈیوائس رک جائے گی۔ آپ کی لکھی ہوئی تحریر اسی ڈیوائس پر رہے گی۔', 'Bir vaqtda faqat bitta qurilmadan foydalanish mumkin: kompyuter yoki telefon. Bu yerda davom etsangiz, boshqa qurilma toʻxtaydi. Yozayotgan matningiz oʻsha qurilmada qoladi.'])}</p><div class="opts"><button type="button" class="go" id="seatgo">${two(['Use this device', '여기서 계속하기', 'یہ ڈیوائس استعمال کریں', 'Shu qurilmadan foydalanish'])}</button><button type="button" id="seatout">${T('Sign out', '로그아웃')}</button></div></section>`);
    $('seatgo').onclick = e => run(e.target, take, 'This device is now in use.', '이제 이 기기에서 씁니다.'); $('seatout').onclick = () => F.signOut(auth);
    const setSeat = on => { if (on === seatOn) return; seatOn = on; document.body.classList.toggle('seatoff', !on); drawTr(true); };
    stops.push(() => document.body.classList.remove('seatoff'));
    const keyOf = n => n?.on ? `${n.week}-${n.step}` : 'off';
    // 번역기 자막 패널. 링크에는 비밀번호가 들어 있으므로 승인된 학생에게만, 주소 글자 없이 보여 줌.
    // iframe은 한 번만 만들고 옮기지 않음(다시 불러오면 학생이 입장을 또 눌러야 함). 접을 때는 가리기만 함
    $('trbar').innerHTML = `<p id="trno" hidden>${T('The translator has stopped. Please use the summary card and the English slides.', '번역기가 멈췄습니다. 요약 카드와 영어 슬라이드를 보세요.')}</p><div id="trtop"><button type="button" class="go" id="tron">${T('Turn on captions', '자막 켜기')}</button><span id="trsz" hidden>${[['big', 'Large', '크게'], ['half', 'Half', '절반'], ['fold', 'Hide', '접기']].map(([k, en, ko]) => `<button type="button" data-sz="${k}">${T(en, ko)}</button>`).join('')}</span><a id="trnew" target="_blank" rel="noopener noreferrer">${T('New window', '새 창으로 열기')}</a></div><p id="trdead" hidden>${two(['If you see no captions, the translator is not connected. Use the summary card and the English slides.', '자막이 보이지 않으면 번역기와 연결되지 않은 상태입니다. 요약 카드와 영어 슬라이드를 보세요.', 'اگر سب ٹائٹل نظر نہ آئیں تو مترجم سے رابطہ نہیں ہے۔ خلاصہ کارڈ اور انگریزی سلائیڈیں دیکھیں۔', 'Subtitrlar koʻrinmasa, tarjimon ulanmagan. Xulosa kartasi va inglizcha slaydlardan foydalaning.'])} <button type="button" id="tragain">${two(['Connect again', '다시 연결', 'دوبارہ جوڑیں', 'Qayta ulash'])}</button></p><div id="trbox" hidden></div>`;
    const wide = matchMedia('(min-width:1100px),(min-width:640px) and (max-height:500px)'); let tr = null, trOn = false, frame = null, cur = '', step0 = null, openQ = false, hand = null, size = '';
    const typing = () => document.activeElement?.matches?.('#app input,#app textarea,#app select');
    // 학생이 고른 크기는 그 단계 동안 지키고, 아니면 단계와 열린 퀴즈에 맞춤
    // 말할 차례(번역기의 lt-mic): 좁은 화면에서는 그동안만 크게. 학생이 크기를 누르면 그 선택을 따름
    let mic = false;
    const wantSize = () => { const k = keyOf(step0), p = step0?.on && plan(step0.week)[step0.step]; if (mic && !wide.matches) return 'big'; if (hand?.k === k) return hand.size; if (shown === 'tr') return 'big'; return openQ && !wide.matches || step0?.on && [8, 15].includes(step0.week) || ['submit', 'changes'].includes(p?.go) ? 'fold' : 'half'; };
    // 번역기에 언어와 이름을 넘김. # 뒤라서 서버 기록에 남지 않음. 이름이 같은 학생은 조 번호로 구분함
    // 번역기는 화면이 뜨면 lt-ready를 보냄. 8초 안에 오지 않으면 안내와 다시 연결 단추를 보임
    let deadT, syncTr = async () => {}; const trTag = () => `#l=${root.lang}&n=${encodeURIComponent(m.name + (m.team ? ` (${m.team})` : ''))}`, trAt = u => u.split('#')[0] + trTag();
    const sendLang = () => { if (frame && cur) frame.contentWindow?.postMessage({ type: 'lt-lang', lang: root.lang }, new URL(cur).origin); if ($('trnew')?.href) $('trnew').href = trAt($('trnew').href); };
    const load = u => { clearTimeout(deadT); $('trdead').hidden = true; frame.src = trAt(u); cur = u; deadT = setTimeout(() => { if (frame && $('trdead')) $('trdead').hidden = false; }, 8000); };
    const onTr = e => { if (!frame || e.source !== frame.contentWindow || e.origin !== new URL(cur).origin || !['lt-ready', 'lt-mic'].includes(e.data?.type)) return; if (e.data.type === 'lt-mic') { if (mic !== !!e.data.on) { mic = !!e.data.on; drawTr(true); } return; } if (mic) { mic = false; drawTr(true); } clearTimeout(deadT); $('trdead').hidden = true; sendLang(); };
    let lastLang = root.lang; const langOb = new MutationObserver(() => { if (root.lang !== lastLang) { lastLang = root.lang; sendLang(); document.querySelectorAll('#skf option[value]:not([value=""])').forEach(o => { o.textContent = METHODS[o.value].t[Math.max(0, LANGS.indexOf(root.lang))]; }); } }); langOb.observe(root, { attributeFilter: ['lang'] }); addEventListener('message', onTr); stops.push(() => { clearTimeout(deadT); langOb.disconnect(); removeEventListener('message', onTr); });
    $('tragain').onclick = async () => { $('trdead').hidden = true; try { await syncTr(); } catch (e) { console.error(e); } frame?.remove(); frame = null; cur = ''; $('trdead').hidden = true; drawTr(true); };
    const drawTr = force => { const u = seatOn ? trUrl(tr) : '', stopped = seatOn && !u && step0?.on && tr?.url === '' && tr.at && Date.now() - tr.at.toMillis() < 432e5;
      if (u && shown === 'tr') trOn = true; $('trbar').hidden = !u && !stopped;
      const msg = u ? `<p>${T('Captions are open above. The first time, press the enter button in the captions. Press Half to see the class page with them.', '화면 위쪽에 자막이 열렸습니다. 처음에는 자막 창의 입장 버튼을 누르세요. 절반 버튼을 누르면 수업 내용과 함께 볼 수 있습니다.')}</p>` : `<p><b>${T('The translator is not on yet.', '아직 번역기가 켜지지 않았습니다.')}</b></p><p>${T('When the professor turns it on, captions open here automatically.', '교수가 번역기를 켜면 여기에 자막이 자동으로 표시됩니다.')}</p>`; if ($('trmsg').dataset.m !== String(!!u)) { $('trmsg').dataset.m = !!u; $('trmsg').innerHTML = msg; } $('trno').hidden = !stopped; $('trtop').hidden = !u;
      if (!u) { mic = false; frame?.remove(); frame = null; cur = ''; clearTimeout(deadT); $('trdead').hidden = true; $('trnew').removeAttribute('href'); } else if ($('trnew').href !== trAt(u)) $('trnew').href = trAt(u);
      if (u && trOn && !frame) { frame = document.createElement('iframe'); frame.allow = 'microphone; autoplay; screen-wake-lock'; frame.referrerPolicy = 'no-referrer'; frame.title = 'Live translation'; $('trbox').append(frame); }
      if (frame && cur !== u) load(u);
      const w = wantSize(); if (force === true || !size || !typing()) size = w;
      $('trbar').dataset.size = frame ? size : ''; $('trbox').hidden = !frame || size === 'fold'; $('tron').hidden = trOn; $('trsz').hidden = !trOn;
      $('trsz').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.sz === size)); };
    $('tron').onclick = () => { trOn = true; hand = { k: keyOf(step0), size: 'half' }; drawTr(true); };
    $('trsz').onclick = e => { const b = e.target.closest('[data-sz]'); if (b) { mic = false; hand = { k: keyOf(step0), size: b.dataset.sz }; drawTr(true); } };
    // 글을 쓰는 동안 자막을 줄임. 누르는 도중에 단추가 밀리지 않게, 손을 뗀 뒤에 되돌림
    let down = false, blurT; const field = e => e?.matches?.('textarea,input:not([type=checkbox],[type=radio],[type=file])'), focus = e => { if (field(e.target)) { clearTimeout(blurT); document.body.classList.add('typing'); } };
    const blur = () => { clearTimeout(blurT); if (!down) blurT = setTimeout(() => { if (down || !$('trbar')) return; if (!field(document.activeElement)) document.body.classList.remove('typing'); drawTr(); }, 400); }, press = () => { down = true; clearTimeout(blurT); }, lift = () => { down = false; blur(); };
    const EV = [['focusin', focus], ['focusout', blur], ['pointerdown', press], ['pointerup', lift], ['pointercancel', lift]]; EV.forEach(([k, f]) => document.addEventListener(k, f, true));
    // 메뉴의 "실시간 번역"은 자막을 크게 열고, 다른 메뉴로 가면 수업 내용이 보이게 줄임
    const onMenu = () => { if (shown === 'tr' || hand?.size === 'big') hand = null; drawTr(true); }; addEventListener('menu', onMenu); wide.addEventListener('change', onMenu);
    stops.push(() => { clearTimeout(blurT); document.body.classList.remove('typing'); EV.forEach(([k, f]) => document.removeEventListener(k, f, true)); removeEventListener('menu', onMenu); wide.removeEventListener('change', onMenu); });
    watch(D('settings', 'translator'), s => { tr = s.data({ serverTimestamps: 'estimate' }); drawTr(); }); every(60000, drawTr);
    // 처음 켤 때 기록이 없거나 4시간이 지났으면 묻지 않고 이 기기를 씀
    stops.push(F.onSnapshot(seat, s => { if (s.metadata.fromCache && !s.exists()) return; const d = s.data({ serverTimestamps: 'estimate' }), old = first && (!d || Date.now() - d.at.toMillis() > 144e5); first = false; if (old) { take().catch(console.error); return setSeat(true); } setSeat(!d || d.dev === DEV); }, console.error));
    F.getDoc(D('settings', 'contact')).then(s => { const m = s.data()?.mail; if (m) { $('mailto').innerHTML = `${T('You can also send your work to the professor by e-mail:', '교수 이메일로 제출해도 됩니다:')} <a dir="ltr" href="mailto:${esc(m)}">${esc(m)}</a>`; $('mailto').hidden = false; } }).catch(console.error);
    attend();
    let seen = '', wasOn = false;
    // 강의실 PC는 여러 사람이 쓰므로 정리 단계와 수업이 끝난 뒤에 로그아웃을 권함. 휴대폰에는 나오지 않음
    const bye = () => `<div id="bye"><span>${two(['Are you on a classroom PC? Sign out before you leave.', '강의실 PC인가요? 나가기 전에 로그아웃하세요.', 'کیا آپ کلاس روم کے کمپیوٹر پر ہیں؟ جانے سے پہلے سائن آؤٹ کریں۔', 'Auditoriya kompyuteridamisiz? Ketishdan oldin hisobdan chiqing.'])}</span> <button type="button">${T('Sign out', '로그아웃')}</button></div>`, pcUse = matchMedia('(pointer:fine)').matches;
    $('now').onclick = e => { if (e.target.closest('#bye button')) F.signOut(auth); };
    const showNow = n => { const p = n?.on && plan(n.week)[n.step], end = pcUse && (p ? n.step === plan(n.week).length - 1 : wasOn); wasOn ||= !!p; seen = keyOf(n); step0 = n; drawTr(); $('now').hidden = !p && !end; if (!p) $('now').innerHTML = end ? bye() : '';
      if (p) $('now').innerHTML = `<b>${T('Now', '지금')}</b> ${two(p.t)}${p.q ? `<br>${two(p.q)}` : ''}${p.go ? ` <a href="#m-${p.go}">${T('Open', '열기')}</a>` : ''}${end ? bye() : ''}`; };
    watch(D('settings', 'now'), s => showNow(s.data({ serverTimestamps: 'estimate' })));
    // 실시간 알림이 끊겨도 뒤처지지 않게, 2분마다와 화면을 다시 볼 때 알림과 다른 길(REST)로 지금 단계를 확인해 맞춤
    const rest = async k => { const r = await fetch(`${window.TEST ? 'http://127.0.0.1:8080' : 'https://firestore.googleapis.com'}/v1/projects/${FIREBASE_CONFIG.projectId}/databases/(default)/documents/settings/${k}`, { headers: { Authorization: 'Bearer ' + await user.getIdToken() }, cache: 'no-store' });
      if (r.status === 404) return {}; // 아직 한 번도 수업을 시작하지 않음
      if (!r.ok) throw Error('sync ' + r.status); return Object.fromEntries(Object.entries((await r.json()).fields ?? {}).map(([a, v]) => [a, v.integerValue != null ? +v.integerValue : v.booleanValue ?? v.stringValue ?? v.timestampValue])); };
    // 자막 링크 알림을 놓쳤으면 같은 길로 다시 받음. 링크가 없거나 연결되지 않을 때만 읽음
    syncTr = async () => { const x = await rest('translator'); if (!x.url || x.url === tr?.url || !x.at) return; const t = Date.parse(x.at); if (tr?.at && t <= tr.at.toMillis()) return; tr = { url: x.url, at: F.Timestamp.fromMillis(t) }; drawTr(true); };
    let syncing = false; const sync = async () => { if (syncing || document.visibilityState !== 'visible' || !navigator.onLine) return false; syncing = true;
      try { if (step0?.on && (!trUrl(tr) || !$('trdead').hidden)) await syncTr(); const was = seen, n = await rest('now'); if (was !== seen || keyOf(n) === seen) return true;
        await new Promise(r => setTimeout(r, 2500)); if (was !== seen) return true;
        const l = await rest('live'); if (was !== seen) return true; showNow(n); live = l; drawLive(); console.warn('live update missed, resynced'); dispatchEvent(new Event('resync'));
        await F.disableNetwork(db); await F.enableNetwork(db); return true;
      } catch (e) { console.error(e); return false; } finally { syncing = false; } };
    every(new URLSearchParams(location.search).has('practice') ? 10000 : 120000, sync);
    document.addEventListener('visibilitychange', sync); addEventListener('online', sync); stops.push(() => { document.removeEventListener('visibilitychange', sync); removeEventListener('online', sync); });
    $('resync').onclick = async e => { const b = e.currentTarget; b.disabled = true; await sync() ? say('This screen is up to date.', '현재 단계로 이동했습니다.') : say('Could not load. Check your connection and reload the page.', '불러오지 못했습니다. 연결을 확인하고 새로고침해 주세요.', 1); b.disabled = false; };
    // 접속 표시: 화면을 보고 있을 때만 2분마다 한 번
    const here = () => { if (document.visibilityState === 'visible' && navigator.onLine) F.setDoc(D('presence', user.uid), { at: now() }).catch(console.error); };
    every(120000, here);
    let quizzes = [], mine = {}, keys = {};
    let pick = null; // 한 번 누른 보기 { q, i }. 마감되거나 답을 보내면 풀림
    const quiz = () => { if (pick && !(quizzes.find(q => q.id === pick.q)?.open && mine[pick.q] == null)) pick = null; badge('quiz', quizzes.filter(q => q.open && mine[q.id] == null).length); paint('quiz', quizzes.map(q => {
      const a = mine[q.id], k = keys[q.id]?.answer, ex = keys[q.id]?.ex, vid = !q.open && keys[q.id]?.vid;
      if (!q.open && k == null) return '';
      return `<article class="card"><p class="tag">${wk(q.week)}${q.open ? '' : ` ${T('Closed', '마감')}`}${selfQ(q) ? ` ${two(['Practice, not graded', '연습, 점수에 반영하지 않음', 'مشق، نمبر شامل نہیں', 'Mashq, baholanmaydi'])}` : ''}</p><h3 dir="auto">${esc(q.q)}</h3>${qpic(q)}<div class="opts">${q.options.map((o, i) =>
        `<button type="button" dir="auto" data-q="${q.id}" data-i="${i}" ${a != null || !q.open ? 'disabled' : ''} class="${a === i ? 'picked' : ''}${k === i ? ' right' : ''}">${esc(o)}${k === i ? ` <b>${T('Answer', '정답')}</b>` : ''}${a === i ? ` <b>${T('Your choice', '내 답')}</b>` : ''}${pick?.q === q.id && pick.i === i ? ` <b class="sure">${T('Press again to send', '한 번 더 누르면 제출')}</b>` : ''}</button>`).join('')}</div>${ex?.[0] || ex?.[1] ? `<p><b>${T('Why', '해설')}</b> ${two([ex[0] || ex[1], ex[1] || ex[0]])}</p>` : ''}${vid?.id ? `<p><a class="btn" href="${ytUrl(vid)}" target="_blank" rel="noopener">▶ ${two(['Watch on YouTube', 'YouTube에서 보기', 'YouTube پر دیکھیں', 'YouTube’da koʻrish'])}</a> <span dir="auto">${esc(vid.t || '')}</span></p>` : ''}</article>`;
    }).join('') || `<p>${T('No quiz is open now.', '지금 열린 퀴즈가 없습니다.')}</p>`); };
    $('quiz').onclick = e => { const b = e.target.closest('button[data-q]'); if (!b) return;
      const { q, i } = b.dataset; if (pick?.q !== q || pick.i !== +i) { pick = { q, i: +i }; quiz(); document.querySelector(`#quiz [data-q="${q}"][data-i="${i}"]`)?.focus({ preventScroll: true }); return; }
      run(b, () => F.setDoc(D('answers', b.dataset.q + '_' + user.uid), { quiz: b.dataset.q, uid: user.uid, choice: +b.dataset.i, at: now() }), 'Answer sent.', '답을 보냈습니다.'); };
    // 읽기 횟수를 아끼려고 최근 12문항만 먼저 읽음
    const listen = all => watch(all ? C('quizzes') : F.query(C('quizzes'), F.orderBy('at', 'desc'), F.limit(12)), s => { $('older').hidden = all || s.size < 12; quizzes = rows(s).sort((a, b) => b.open - a.open || time(b) - time(a)); openQ = quizzes.some(q => q.open); drawTr(); quiz();
      quizzes.forEach(q => { if (q.open) delete keys[q.id]; else if (keys[q.id] == null) F.getDoc(D('keys', q.id)).then(d => { if (d.exists()) { keys[q.id] = d.data(); quiz(); } }).catch(lost); }); });
    listen(false); $('older').onclick = () => listen(true);
    watch(F.query(C('answers'), F.where('uid', '==', user.uid)), s => { mine = {}; rows(s).forEach(a => mine[a.quiz] = a.choice); quiz(); });

    const drawSubs = l => { const subs = l.sort(by('week')); mySubs = subs; drawTalk(); paint('subs', subs.length ? `<ul class="list">${subs.map(x => `<li><b>${wk(x.week)}</b> <a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer" dir="ltr">${esc(x.url)}</a> <span dir="auto">${esc(x.note)}</span> <small dir="ltr">${esc(x.by)}, ${when(x.at)}</small></li>`).join('')}</ul>` : ''); };
    $('sf').onsubmit = async e => { e.preventDefault(); const w = +$('sw').value;
      if (await run(e.submitter, () => F.setDoc(D('submissions', `w${w}_t${m.team}`), { week: w, team: m.team, url: $('su').value.trim(), note: $('sn').value.trim(), by: m.name, uid: user.uid, at: now() }), 'Handed in.', '제출했습니다.')) { $('su').value = $('sn').value = ''; clean('su', 'sn'); } };

    let live = null, pulse = null;
    const drawLive = () => { const c = live?.on && CARDS[live.week]?.[live.step], key = c ? `${live.week}-${live.step}` : ''; badge('live', c ? '●' : '');
      paint('live', !c ? `<p>${T('When the lecture starts, the summary of each part appears here automatically.', '강의가 시작되면 지금 배우는 부분의 요약이 자동으로 표시됩니다.')}</p>` : live.look ? `<p class="look">${T('Please look at the front.', '앞을 봐 주세요.')}</p>` :
        `<p>${wk(live.week)}, ${live.step + 1} / ${CARDS[live.week].length}</p>${card(live.week, live.step)}${live.note ? `<p class="reply" dir="auto">${esc(live.note)}</p>` : ''}
        <div class="opts"><button type="button" data-p="1" aria-pressed="${pulse?.key === key && pulse.ok}">${T('I understand', '이해했습니다')}</button><button type="button" data-p="0" aria-pressed="${pulse?.key === key && !pulse.ok}">${T('Please explain again', '다시 설명해 주세요')}</button></div><p class="tag">${T('The professor’s screen shows only the numbers, not names.', '교수 화면에는 인원수만 표시되고 이름은 표시되지 않습니다.')}</p>`); };
    $('live').onclick = e => { const b = e.target.closest('button[data-p]'); if (b) run(b, () => F.setDoc(D('pulse', user.uid), { key: `${live.week}-${live.step}`, ok: b.dataset.p === '1', at: now() }), 'Sent.', '보냈습니다.'); };
    watch(D('settings', 'live'), s => { live = s.data(); drawLive(); });
    watch(D('pulse', user.uid), s => { pulse = s.data(); drawLive(); });

    let myProps = [], mySubs = []; const drawProps = l => { myProps = l; drawPq(); paint('props', l.sort(by('week', -1)).map(p => `<article class="card"><p class="tag">${wk(p.week)}, <span dir="auto">${esc(p.by)}</span></p><h3 dir="auto">${esc(p.q)}</h3><p dir="auto">${esc(p.options[p.answer])}</p></article>`).join('')); };
    $('pf').onsubmit = async e => { e.preventDefault(); const w = +$('pw').value, o = [0,1,2,3].map(i => $('po' + i).value.trim()), a = (w + m.team) % 4; // 정답이 늘 같은 번호에 오지 않게 주차와 조로 자리를 옮김
      const options = o.slice(1); options.splice(a, 0, o[0]);
      if (await run(e.submitter, () => F.setDoc(D('proposals', `w${w}_t${m.team}`), { week: w, team: m.team, q: $('pq').value.trim(), options, answer: a, why: $('pe').value.trim(), by: m.name, uid: user.uid, at: now() }), 'Question sent.', '문제를 보냈습니다.')) { const ids = ['pq', 'pe', 'po0', 'po1', 'po2', 'po3']; ids.forEach(i => $(i).value = ''); clean(...ids); } };

    const drawChg = l => paint('chg', l.sort(by('week')).map(c => `<article class="card"><p class="tag">${wk(c.week)}, <span dir="auto">${esc(c.by)}</span></p><p dir="auto">${esc(c.what)}</p><p class="reply" dir="auto">${esc(c.why)}</p></article>`).join(''));
    $('cf').onsubmit = async e => { e.preventDefault(); const w = +$('cwk').value;
      if (await run(e.submitter, () => F.setDoc(D('changes', `w${w}_t${m.team}`), { week: w, team: m.team, what: $('ca').value.trim(), why: $('cb').value.trim(), by: m.name, uid: user.uid, at: now() }))) { $('ca').value = $('cb').value = ''; clean('ca', 'cb'); } };

    recall();
    let tdoc = null; const drawTeam = () => { const d = tdoc, l = [1,2,3,4,5,6,7,8,9].filter(t => d?.teams?.[t]?.length).sort((a, b) => (b === m.team) - (a === m.team) || a - b);
      paint('tms', d?.on && l.length ? `<div class="board">${l.map(t => `<article class="card${t === m.team ? ' mine' : ''}"><h3>${tm(t)}${t === m.team ? ` <mark>${T('My team', '우리 조')}</mark>` : ''}</h3><ul class="list">${d.teams[t].map(x => `<li><span dir="ltr">${esc(x.n)}</span>${x.l ? ` <b class="done">${T('Leader', '조장')}</b>` : ''}</li>`).join('')}</ul></article>`).join('')}</div>` : `<p>${T('Teams are not announced yet.', '조 편성이 아직 발표되지 않았습니다.')}</p>`); };
    watch(D('settings', 'teams'), s => { tdoc = s.data(); drawTeam(); drawTalk(); });
    ['sf', 'pf', 'cf'].forEach(i => $(i).insertAdjacentHTML('beforebegin', `<p class="noteam"><b>${T('You can use this after your team is set.', '조가 정해진 뒤에 이용할 수 있습니다.')}</b></p>`));
    const forms = () => { ['sf', 'pf', 'cf'].forEach(i => { $(i).hidden = !m.team; }); app.querySelectorAll('.noteam').forEach(e => { e.hidden = !!m.team; }); };
    let tstops = []; const byTeam = () => { tstops.forEach(f => f()); tstops = [['submissions', drawSubs], ['proposals', drawProps], ['changes', drawChg]].map(([c, f]) => F.onSnapshot(F.query(C(c), F.where('team', '==', m.team)), s => f(rows(s)), lost)); };
    stops.push(() => { tstops.forEach(f => f()); newTeam = null; }); byTeam(); forms();
    newTeam = x => { if (x.team === m.team) return; m.team = x.team; $('nav').innerHTML = `<p><b>${esc(m.name)}</b>, ${tm(m.team)}</p>`; byTeam(); byTeam2(); forms(); drawTeam(); review(); say('Your team has changed.', '조가 바뀌었습니다.'); };

    // 이번 주 수수께끼: 공개 전에는 고른 것을 바꿀 수 있음. 규칙을 게시하기 전이면 카드가 나오지 않음
    let rd = null, picks = {}, ridOff = false; const drawRid = () => { const q = rd && RIDDLES[rd.week]; if (!q || ridOff) { paint('rid', ''); $('ridpic').innerHTML = ''; return; } const my = picks[rd.week];
      paint('rid', `<article class="card"><h3>${two(RT.h)}</h3><p>${two(q.q)}</p>${rd.shown ? `${ridBars(q, rd.counts, two)}<p>${two(q.r)}</p>` : `<div class="rdo" role="group">${q.o.map((o, i) => `<button type="button" data-rp="${i}" aria-pressed="${my === i}">${two(o)}</button>`).join('')}</div><p class="note">${two(['No marks and no names. You can change your choice until the answer is shown in class.', '점수와 이름이 없습니다. 수업에서 정답을 공개할 때까지 바꿀 수 있습니다.', 'نہ نمبر ہیں نہ نام۔ کلاس میں جواب دکھانے تک آپ انتخاب بدل سکتے ہیں۔', 'Ball ham, ism ham yoʻq. Darsda javob koʻrsatilguncha tanlovni oʻzgartirishingiz mumkin.'])}</p>`}</article>`);
      const p = rd.shown && q.p || ''; if ((($('ridpic').firstChild?.dataset.pic) ?? '') !== p) $('ridpic').innerHTML = p ? `<div data-pic="${p}"></div>` : ''; drawPics(); };
    $('rid').onclick = e => { const b = e.target.closest('[data-rp]'); if (b && picks[rd.week] !== +b.dataset.rp) run(b, () => F.setDoc(D('riddles', `w${rd.week}_${user.uid}`), { week: rd.week, uid: user.uid, pick: +b.dataset.rp, at: now() })); };
    watch(D('settings', 'riddle'), s => { rd = s.data() ?? null; drawRid(); });
    stops.push(F.onSnapshot(F.query(C('riddles'), F.where('uid', '==', user.uid)), s => { picks = Object.fromEntries(s.docs.map(d => [d.data().week, d.data().pick])); drawRid(); }, e => { console.warn(e.code); ridOff = true; drawRid(); }));
    // 우리 조 퀴즈 출제: 발표한 주만 고르고, 마감과 제출 상태를 보여 줌
    const pWeeks = () => COURSE.rota.filter(x => x[2].some(p => p[0] === m.team)).map(x => x[0]);
    const setPw = () => { const l = pWeeks(), c = COURSE.currentWeek || 1; $('pw').innerHTML = l.map(w => `<option value="${w}">${w}</option>`).join(''); $('pw').value = [...l].reverse().find(w => w <= c) ?? l[0] ?? ''; $('pw').onchange = () => drawPq(); drawPq(); };
    const drawPq = () => { if (!$('pw')?.value) return paint('pqs', ''); const q = TEAM_QUIZ, w = +$('pw').value, p = myProps.find(x => x.week === w), due = quizDue(w), op = $('pqs').querySelector('details')?.open;
      paint('pqs', `${talkKv([[['Deadline', '마감', 'آخری وقت', 'Muddat'], two(['Thursday 23:59, two days after your talk', '발표 이틀 뒤 목요일 23:59', 'پیشکش کے دو دن بعد، جمعرات 23:59', 'Taqdimotdan ikki kun keyin, payshanba 23:59'])], [['Who', '담당', 'کون', 'Kim'], q.who], [['Topic', '범위', 'موضوع', 'Mavzu'], q.topic]])}
        <p><b>${wk(w)}</b> ${p ? st('good', ['Sent', '보냄', 'بھیج دیا', 'Yuborildi']) : st(Date.now() > due ? 'bad' : '', TS.none)} ${p ? '' : leftTo(due)}</p>${p ? `<p>${two(['Sending again replaces this question.', '다시 제출하면 이전에 낸 문항이 새 문항으로 바뀝니다.', 'دوبارہ بھیجنے سے یہ سوال بدل جائے گا۔', 'Qayta yuborsangiz, bu savol almashadi.'])}</p>` : ''}
        <details><summary>${two(['How to write it, with an example', '작성 방법과 예시 보기', 'کیسے لکھیں، مثال کے ساتھ', 'Qanday yoziladi, misol bilan'])}</summary><ul>${q.write.map(t => `<li>${two(t)}</li>`).join('')}</ul><p><b>${two(['Avoid', '주의할 점', 'ان سے بچیں', 'Bulardan saqlaning'])}</b></p><ul>${q.avoid.map(t => `<li>${two(t)}</li>`).join('')}</ul><article class="card"><h3>${two(q.ex.q)}</h3><ul><li><b>${two(q.ex.yes)}</b> ${st('good', ['Correct', '정답', 'درست', 'Toʻgʻri'])}</li>${q.ex.no.map(t => `<li>${two(t)}</li>`).join('')}</ul><p>${two(q.ex.why)}</p></article><p class="note">${two(q.after)}</p></details>`); if (op) $('pqs').querySelector('details').open = true; };
    // 내 발표: 조의 발표 여섯 번 가운데 하나를 골라 준비함
    let tw = 0, outs = {}, fbs = {}, ap = null, shutTk = false;
    const mine6 = () => TALK_PLAN.filter(x => x[2] === m.team).sort((a, b) => a[0] - b[0]), oid = () => `w${tw}_t${m.team}`;
    const drawTalk = () => { const l = mine6(); if (!$('tkc')) return; if (!l.length) return paint('tkc', `<p><b>${T('You can use this after your team is set.', '조가 정해진 뒤에 이용할 수 있습니다.')}</b></p>`);
      if (!l.some(x => x[0] === tw)) tw = (l.find(x => (talkDue(x[0])?.day.ms ?? 0) + 144e5 > Date.now()) ?? l.at(-1))[0];
      const x = l.find(y => y[0] === tw), k = TALKS[x[3]], due = talkDue(tw), o = outs[oid()], fb = fbs[oid()], sp = speakers(x, tdoc), sub = mySubs.find(y => y.week === tw), own = (v, at, s) => `${at ? `${at.h} ` : ''}${s}`;
      badge('talk', l.filter(y => { const f = fbs[`w${y[0]}_t${m.team}`], q = outs[`w${y[0]}_t${m.team}`]; return f?.state === 'fix' && q && sec(q.sent) <= sec(f.at); }).length);
      paint('tkc', `<div class="stabs" role="group">${l.map(y => `<button type="button" data-tw="${y[0]}" aria-pressed="${y[0] === tw}">${wk(y[0])}</button>`).join('')}</div>
        <h3>${two(k.t)} ${DRAFT_MARK}</h3>${talkKv([[['Date', '발표일', 'تاریخ', 'Sana'], `${due ? due.day.h : T('No class this week', '이번 주는 휴강')}, ${two([`talk no. ${x[1]}`, `${x[1]}번째 순서`, `ترتیب ${x[1]}`, `${x[1]}-navbat`])}`], [['Speaker', '발표자', 'مقرر', 'Maʼruzachi'], sp[0]], ...(sp[1] ? [[['Backup speaker', '백업 발표자', 'متبادل مقرر', 'Zaxira maʼruzachi'], sp[1]]] : []),
          [['1. Outline', '1. 개요 마감', '1. خاکہ', '1. Reja'], own(0, due?.outline, olState(o, fb, due?.outline.ms))], [['2. Slides and summary', '2. 자료 마감', '2. سلائیڈیں اور خلاصہ', '2. Slayd va xulosa'], own(0, due?.files, `${subState(sub, due?.files.ms)} <a href="#m-submit">${T('Team hand-in', '조별 제출')}</a>`)]])}
        ${fb?.msg ? `<p class="reply"><b>${two(['From the professor', '교수 의견', 'پروفیسر کی رائے', 'Professor fikri'])}</b> <span dir="auto">${esc(fb.msg)}</span></p>` : ''}
        ${(o => o ? `<h3>${two(['What other teams said', '다른 조의 의견', 'دوسری ٹیموں کی رائے', 'Boshqa jamoalar fikri'])} <small>${o.n}</small></h3>${talkKv(OPQ.map((q, i) => [q, `${o.avg[i]} / 5`]))}<ul class="list">${o.lines.map(l => `<li dir="auto">${esc(l)}</li>`).join('')}</ul>` : '')(fbs['op_' + oid()])}
        ${talkHead(x[3])}<h3>${two(['Outline: write one sentence for each slide', '개요: 슬라이드마다 한 문장으로 작성', 'خاکہ: ہر سلائیڈ کے لیے ایک جملہ لکھیں', 'Reja: har slayd uchun bitta gap yozing'])}</h3>${shutTk ? setupNote : ''}
        <form id="tkf" class="form">${k.slides.map((y, i) => `<div>${talkSlide(y, i)}<label for="ol${tw}_${i}"><textarea id="ol${tw}_${i}" rows="2" maxlength="350" aria-label="${i + 1}" ${i ? '' : 'required'}>${esc(o?.lines?.[i])}</textarea></label></div>`).join('')}<button class="go" ${shutTk ? 'disabled' : ''}>${two(['Send outline', '개요 보내기', 'خاکہ بھیجیں', 'Rejani yuborish'])}</button>${o ? `<p class="note"><span dir="auto">${esc(o.by)}</span>, ${when(o.sent)}</p>` : ''}</form>
        <h3>${two(['Check before you hand in the slides', '자료 제출 전 확인 사항', 'سلائیڈیں جمع کرانے سے پہلے جانچیں', 'Slaydlarni topshirishdan oldin tekshiring'])}</h3>${o ? '' : `<p class="note">${two(['You can tick these after you send the outline.', '개요를 제출한 뒤에 체크할 수 있습니다.', 'خاکہ بھیجنے کے بعد نشان لگا سکتے ہیں۔', 'Rejani yuborgandan keyin belgilashingiz mumkin.'])}</p>`}
        <div class="form">${TALK_CHECK.map((t, i) => `<label><span><input type="checkbox" data-tc="${i}" ${o?.check?.includes(i) ? 'checked' : ''} ${o ? '' : 'disabled'}> ${two(t)}</span></label>`).join('')}</div>`); };
    $('tkc').onclick = e => { const b = e.target.closest('[data-tw]'); if (b) { tw = +b.dataset.tw; drawTalk(); } };
    const sendOl = (btn, lines, check, fresh, en, ko) => run(btn, () => F.setDoc(D('outlines', oid()), { week: tw, team: m.team, lines, check, sent: fresh ? now() : outs[oid()].sent, by: m.name, uid: user.uid, at: now() }), en, ko);
    $('tkc').onsubmit = async e => { e.preventDefault(); const n = TALKS[mine6().find(x => x[0] === tw)[3]].slides.length, ids = Array.from({ length: n }, (_, i) => `ol${tw}_${i}`); if (await sendOl(e.submitter, ids.map(i => $(i).value.trim()), outs[oid()]?.check ?? [], true, 'Outline sent.', '개요를 보냈습니다.')) clean(...ids); };
    $('tkc').onchange = e => { if (!e.target.dataset.tc) return; const o = outs[oid()], i = +e.target.dataset.tc, c = new Set(o.check); e.target.checked ? c.add(i) : c.delete(i); sendOl(null, o.lines, [...c], false).then(ok => ok || drawTalk()); };
    // 주제와 저널 승인 신청
    const JN = [['Journal name', '저널 이름', 'جرنل کا نام', 'Jurnal nomi'], ['Publisher', '출판사', 'ناشر', 'Nashriyot'], ['Journal web address (https)', '저널 주소 (https)', 'جرنل کا ویب پتہ (https)', 'Jurnal manzili (https)']];
    const drawAp = () => { if (!$('apc')) return; if (!m.team) return paint('apc', `<p><b>${T('You can use this after your team is set.', '조가 정해진 뒤에 이용할 수 있습니다.')}</b></p>`); const f = fbs['ap_t' + m.team], k = apOf(ap, f); badge('approve', ['fix', 'no'].includes(k) ? 1 : 0);
      paint('apc', `<p>${apState(ap, f)} ${DRAFT_MARK}</p>${f?.msg ? `<p class="reply"><b>${two(['From the professor', '교수 의견', 'پروفیسر کی رائے', 'Professor fikri'])}</b> <span dir="auto">${esc(f.msg)}</span></p>` : ''}${k === 'ok' ? `<p><b>${two(['Approved journal', '승인받은 저널', 'منظور شدہ جرنل', 'Tasdiqlangan jurnal'])}:</b> <span dir="auto">${esc(f.journal)}</span></p>` : ''}
        <p>${two(WRITING.rule)}</p><p>${two(['First hand-in: Friday 18:00 of week 3. Read the guide first:', '첫 제출 마감은 3주차 금요일 18:00입니다. 먼저 안내를 읽으세요:', 'پہلی بار جمع کرانا: ہفتہ 3 کا جمعہ 18:00۔ پہلے رہنمائی پڑھیں:', 'Birinchi topshirish: 3-hafta juma 18:00. Avval yoʻriqnomani oʻqing:'])} <a href="#m-paper.topic">${two(['Topic and journal', '주제와 저널', 'موضوع اور جرنل', 'Mavzu va jurnal'])}</a></p>${shutTk ? setupNote : ''}
        <form id="apf" class="form"><label for="ap0">${two(['Working title', '임시 제목', 'عارضی عنوان', 'Vaqtinchalik sarlavha'])}<input id="ap0" minlength="3" maxlength="300" required value="${esc(ap?.topic)}"></label><label for="ap1">${two(['Research question, one sentence', '연구 질문 한 문장', 'تحقیقی سوال، ایک جملہ', 'Tadqiqot savoli, bitta gap'])}<textarea id="ap1" rows="2" minlength="3" maxlength="500" required>${esc(ap?.q)}</textarea></label>
        <fieldset><legend>${two(['Where is the topic from?', '주제를 어디에서 선택했나요?', 'موضوع کہاں سے ہے؟', 'Mavzu qayerdan?'])}</legend>${[[1, WRITING.first], [2, WRITING.second]].map(([v, t]) => `<label><span><input type="radio" name="aps" value="${v}" required ${(ap?.scope ?? 0) === v ? 'checked' : ''}> ${two(t)}</span></label>`).join('')}</fieldset>
        <label for="ap2">${two(['If it is not in the textbook: why did no textbook topic work?', '교재 외 주제인 경우: 교재에서 찾지 못한 이유', 'اگر کتاب سے نہیں: کتاب کا کوئی موضوع کیوں مناسب نہ تھا؟', 'Darslikda boʻlmasa: nega darslikdagi mavzu mos kelmadi?'])}<textarea id="ap2" rows="2" maxlength="500">${esc(ap?.why)}</textarea></label>
        <fieldset><legend>${two(['Method', '연구 방법', 'طریقہ', 'Usul'])}</legend>${METHODS.map(x => `<label><span><input type="radio" name="apm" value="${x.id}" required ${ap?.method === x.id ? 'checked' : ''}> ${two(x.t)}</span></label>`).join('')}</fieldset>
        ${[0, 1].map(n => `<fieldset><legend>${two(n ? ['Second journal', '저널 2순위', 'دوسرا جرنل', 'Ikkinchi jurnal'] : ['First journal', '저널 1순위', 'پہلا جرنل', 'Birinchi jurnal'])}</legend>${JN.map((t, i) => `<label for="apj${n * 3 + i}">${two(t)}<input id="apj${n * 3 + i}" maxlength="300" required ${i === 2 ? 'type="url" pattern="https://.+" dir="ltr"' : ''} value="${esc(ap?.j?.[n * 3 + i])}"></label>`).join('')}</fieldset>`).join('')}<p class="warn" id="apw" hidden><b>${two(['MDPI journals are not accepted. Choose another journal.', 'MDPI 저널에는 투고할 수 없습니다. 다른 저널을 고르세요.', 'MDPI کے جرنل قبول نہیں۔ دوسرا جرنل چنیں۔', 'MDPI jurnallari qabul qilinmaydi. Boshqa jurnal tanlang.'])}</b></p>
        <label for="ap3">${two(['Link to the filled-in approval form with screenshots', '화면 캡처를 첨부한 승인 신청서 링크', 'اسکرین شاٹ کے ساتھ بھرے ہوئے فارم کا لنک', 'Skrinshotlar bilan toʻldirilgan shakl havolasi'])}<input id="ap3" type="url" pattern="https://.+" maxlength="500" dir="ltr" value="${esc(ap?.url)}"></label><p>${talkFile('Topic-and-Journal_Approval-Form.docx', ['Download the approval form', '승인 신청서 내려받기', 'منظوری کا فارم ڈاؤن لوڈ کریں', 'Tasdiqlash shaklini yuklab olish'])}</p>
        ${k === 'ok' ? `<p class="note">${two(['Already approved. If you send a change, you need a new approval.', '이미 승인받았습니다. 내용을 바꿔 다시 제출하면 새로 승인받아야 합니다.', 'پہلے سے منظور ہے۔ تبدیلی بھیجنے پر نئی منظوری چاہیے ہو گی۔', 'Allaqachon tasdiqlangan. Oʻzgartirib yuborsangiz, yangi tasdiq kerak.'])}</p>` : ''}<button class="go" ${shutTk ? 'disabled' : ''}>${two(['Send for approval', '승인 신청하기', 'منظوری کے لیے بھیجیں', 'Tasdiqlashga yuborish'])}</button></form>`); mdpi(); };
    const jv = () => [0, 1, 2, 3, 4, 5].map(i => $('apj' + i).value.trim()), mdpi = () => { const j = jv(), bad = isMdpi(j[0], j[1], j[2]) || isMdpi(j[3], j[4], j[5]); $('apw').hidden = !bad; return bad; };
    $('apc').oninput = e => { if (e.target.id?.startsWith('apj')) mdpi(); };
    $('apc').onsubmit = async e => { e.preventDefault(); const d = new FormData(e.target), v = i => $('ap' + i).value.trim(), scope = +d.get('aps');
      if (mdpi()) return say('MDPI journals are not accepted. Choose another journal.', 'MDPI 저널에는 투고할 수 없습니다. 다른 저널을 고르세요.', 1); if (scope === 2 && v(2).length < 10) return say('Write why no textbook topic worked.', '교재에서 주제를 찾지 못한 이유를 적어 주세요.', 1);
      if (await run(e.submitter, () => F.setDoc(D('approvals', 't' + m.team), { team: m.team, topic: v(0), q: v(1), scope, why: v(2), method: d.get('apm'), j: jv(), url: v(3), by: m.name, uid: user.uid, at: now() }), 'Sent for approval.', '승인을 신청했습니다.')) clean('ap0', 'ap1', 'ap2', 'ap3', ...[0, 1, 2, 3, 4, 5].map(i => 'apj' + i)); };
    // 새 접근 규칙을 게시하기 전에는 읽기가 막히므로, 오류 대신 아직 쓸 수 없다고 알림
    let kstops = []; const byTeam2 = () => { kstops.forEach(f => f()); outs = {}; fbs = {}; ap = null; shutTk = false; drawTalk(); drawAp(); setPw(); if (!m.team) return; const no = e => { console.warn(e.code); shutTk = true; drawTalk(); drawAp(); };
      const q = c => F.query(C(c), F.where('team', '==', m.team)), L = { serverTimestamps: 'estimate' }, map = s => Object.fromEntries(s.docs.map(d => [d.id, d.data(L)]));
      kstops = [F.onSnapshot(q('outlines'), s => { outs = map(s); drawTalk(); }, no), F.onSnapshot(q('teamfb'), s => { fbs = map(s); drawTalk(); drawAp(); }, no), F.onSnapshot(q('approvals'), s => { ap = s.docs[0]?.data(L) ?? null; drawAp(); }, no)]; };
    stops.push(() => kstops.forEach(f => f())); byTeam2();

    let week = 0, revs = {}, kept = [];
    const ITEMS = [['Link to theory', '이론 연결'], ['Evidence', '근거'], ['Critical review', '비판적 검토'], ['Answers', '질의 대응']];
    const review = () => {
      const r = COURSE.rota.find(x => x[0] === week), teams = (r ? r[2].map(p => p[0]).sort() : [8, 15].includes(week) ? nine.map(x => x[0]) : []).filter(t => t !== m.team);
      badge('review', teams.filter(t => !revs[`w${week}_t${t}`]).length);
      paint('rev', !teams.length ? `<p>${T('No review is open now.', '지금 열린 평가가 없습니다.')}</p>${kept.length ? `<div class="card"><p><b>${T('This review closed before you sent it. Your text is kept here until you close this page.', '보내기 전에 평가가 닫혔습니다. 작성 중인 글은 이 창을 닫을 때까지 여기에 남습니다.')}</b></p>${kept.filter(x => x.id.endsWith('_r')).map(x => `<p>${tm(+x.id.split('_')[1])}: <span dir="auto">${esc(x.v)}</span></p>`).join('')}</div>` : ''}` : `<p>${wk(week)}. ${isExam(week) ? [OPINION.when, OPINION.privacy, ['1 = no, 5 = yes.', '1은 전혀 그렇지 않다, 5는 매우 그렇다입니다.', '1 = نہیں، 5 = ہاں۔', '1 = yoʻq, 5 = ha.']].map(two).join(' ') : T('0 to 5 points for each item. Give one sentence of evidence.', '항목마다 0~5점입니다. 근거를 한 문장으로 적습니다.')}</p>` + teams.map(t => { const v = revs[`w${week}_t${t}`];
        return `<form class="card" data-t="${t}"><h3>${tm(t)} ${v ? `<small class="done">${T('Sent. You can still change it.', '제출했습니다. 마감 전까지 수정할 수 있습니다.')}</small>` : ''}</h3><div class="scores">${(isExam(week) ? OPQ : ITEMS).map((n, i) => `<label for="r${week}_${t}_${i}">${two(n)}${sel(`r${week}_${t}_${i}`, [['', '-'], ...[0,1,2,3,4,5].slice(isExam(week) ? 1 : 0).map(x => [x, x])], v?.s[i] ?? '').replace('<select', '<select required')}</label>`).join('')}</div>
        <label for="r${week}_${t}_r">${isExam(week) ? two([...OPINION.q[2].map(t => t + ' (10+)')]) : T('Reason (10 letters or more)', '근거 (10자 이상)')}<textarea id="r${week}_${t}_r" rows="2" minlength="10" maxlength="1000" required>${esc(v?.reason)}</textarea></label><button class="go">${isExam(week) ? two(['Send opinion', '의견 보내기', 'رائے بھیجیں', 'Fikrni yuborish']) : T('Send review', '평가 보내기')}</button></form>`; }).join(''));
    };
    $('rev').onsubmit = async e => { e.preventDefault(); const t = +e.target.dataset.t, w = week, id = i => `r${w}_${t}_${i}`, why = $(id('r')).value.trim();
      if (why.length < 10) return say('Write a longer reason.', '근거를 조금 더 자세히 적어 주세요.', 1);
      if (await run(e.submitter, () => F.setDoc(D('reviews', `w${w}_t${t}_${user.uid}`), { week: w, team: t, uid: user.uid, s: [0,1,2,3].map(i => +($(id(i))?.value ?? 0)), reason: why, at: now() }), 'Review sent.', '평가를 보냈습니다.')) clean(...[0,1,2,3,'r'].map(id).filter($)); };
    watch(D('settings', 'class'), s => { const d = s.data() ?? {}, w = d.reviewWeek || 0;
      if (w !== week) { const l = [...$('rev').querySelectorAll('select,textarea')].filter(e => dirty.has(e.id) && e.value).map(e => ({ id: e.id, v: e.value })); if (l.length) kept = l; }
      week = w; review(); if (w) { kept.forEach(x => { if ($(x.id)) { $(x.id).value = x.v; dirty.add(x.id); } }); if (kept.some(x => x.id.startsWith(`r${w}_`))) kept = []; }
      ['logs', 'survey', 'skills'].forEach(k => { const a = document.querySelector(`#side a[data-k=${k}]`); if (a) a.hidden = !d[k]; }); logs(!!d.logs); survey(!!d.survey); skills(!!d.skills); });
    // 주간 개인 기여 기록: 본인과 교수만 봄. 교수가 켠 동안에만 보임
    let logStop = null, mylogs = []; stops.push(() => logStop?.());
    const drawLog = () => paint('lgs', mylogs.sort(by('week', -1)).map(x => `<article class="card"><p class="tag">${wk(x.week)}</p><p dir="auto">${esc(x.did)}</p>${x.out ? `<p dir="auto"><b>${T('Result', '산출물')}</b> ${esc(x.out)}</p>` : ''}${x.next ? `<p dir="auto"><b>${T('Next', '다음 할 일')}</b> ${esc(x.next)}</p>` : ''}</article>`).join(''));
    const fillLog = () => { const x = mylogs.find(l => l.week === +$('lgw').value); [['lg1', 'did'], ['lg2', 'out'], ['lg3', 'next']].forEach(([i, k]) => { if (!dirty.has(i)) $(i).value = x?.[k] ?? ''; }); };
    const logs = on => { $('lgf').hidden = $('lgs').hidden = !on; $('lgoff').hidden = on; if (on && !logStop) logStop = F.onSnapshot(F.query(C('logs'), F.where('uid', '==', user.uid)), s => { mylogs = rows(s); drawLog(); fillLog(); }, e => { console.error(e); logStop = null; }); };
    $('lgw').onchange = () => { clean('lg1', 'lg2', 'lg3'); fillLog(); };
    $('lgf').onsubmit = async e => { e.preventDefault(); const w = +$('lgw').value, v = i => $(i).value.trim(); if (v('lg1').length < 2) return;
      if (await run(e.submitter, () => F.setDoc(D('logs', `w${w}_${user.uid}`), { week: w, uid: user.uid, did: v('lg1'), out: v('lg2'), next: v('lg3'), at: now() }))) { clean('lg1', 'lg2', 'lg3'); } };
    // 익명 설문: 답만 보내고 이름, uid, 조, 시각은 보내지 않음
    // 역량 설문: 열려 있을 때만 내 답을 한 번 읽음. 닫기 전까지 고칠 수 있음
    let skOn = null; const skills = async on => { if (on === skOn) return; skOn = on; $('skf').hidden = !on; $('skst').innerHTML = on ? '' : T('No survey is open now.', '지금 열린 설문이 없습니다.'); if (!on) return;
      let a = null; try { a = (await F.getDoc(D('skills', user.uid))).data(); } catch (e) { console.warn(e.code); } if (!$('skf')) return; const opt = METHODS.map((m, i) => `<option value="${i}">${esc(m.t[Math.max(0, LANGS.indexOf(root.lang))])}</option>`).join('');
      [0, 1, 2].forEach(i => { const e = $('skm' + i); e.innerHTML = '<option value="">-</option>' + opt; if (a) e.value = a.m[i]; }); if (a) { a.a.forEach((v, i) => { $('skf').elements['sk' + i].value = v; }); $('skx').value = a.text; skDone(); } };
    const skDone = () => { $('skst').innerHTML = `<b class="done">${two(['Sent. You can change your answers until the survey closes.', '제출했습니다. 마감 전까지 수정할 수 있습니다.', 'بھیج دیا گیا۔ سروے بند ہونے تک بدل سکتے ہیں۔', 'Yuborildi. Soʻrovnoma yopilguncha oʻzgartirishingiz mumkin.'])}</b>`; };
    $('skf').onsubmit = async e => { e.preventDefault(); const m = [0, 1, 2].map(i => +$('skm' + i).value); if (new Set(m).size < 3) return say('Choose three different methods.', '1, 2, 3순위를 서로 다르게 선택해 주세요.', 1);
      if (await run(e.submitter, () => F.setDoc(D('skills', user.uid), { uid: user.uid, a: SKILLS.map((_, i) => +$('skf').elements['sk' + i].value), m, text: $('skx').value.trim(), at: now() }), 'Sent.', '보냈습니다.')) { clean('skm0', 'skm1', 'skm2', 'skx'); skDone(); } };
    const survey = on => { const done = get('survey', '') === '1'; $('svf').hidden = !on || done; $('svoff').hidden = on && !done; $('svoff').innerHTML = done ? T('Thank you. Your answers were sent.', '고맙습니다. 답을 보냈습니다.') : T('No survey is open now.', '지금 열린 설문이 없습니다.'); };
    $('svf').onsubmit = async e => { e.preventDefault(); const a = SURVEY.map((_, i) => +$('svf').elements['sv' + i].value);
      if (await run(e.submitter, () => F.addDoc(C('survey'), { a, text: $('svt').value.trim() }), 'Sent.', '보냈습니다.')) { try { localStorage.setItem('cns.survey', '1'); } catch {} $('svf').reset(); clean('svt'); survey(true); $('svf').hidden = true; $('svoff').hidden = false; $('svoff').innerHTML = T('Thank you. Your answers were sent.', '고맙습니다. 답을 보냈습니다.'); } };
    watch(F.query(C('reviews'), F.where('uid', '==', user.uid)), s => { revs = {}; rows(s).forEach(r => revs[`w${r.week}_t${r.team}`] = r); review(); });

    watch(F.query(C('questions'), F.where('uid', '==', user.uid)), s => paint('qs', rows(s).sort((a, b) => time(b) - time(a)).map(q => `<article class="card"><p dir="auto">${esc(q.text)}</p>${q.reply ? `<p class="reply" dir="auto"><b>${T('Professor', '교수')}</b> ${esc(q.reply)}</p>` : `<p class="tag">${T('No reply yet', '아직 답이 없습니다')}</p>`}</article>`).join('')));
    $('qf').onsubmit = async e => { e.preventDefault(); const t = $('qt').value.trim(); if (t.length < 2) return; if (await run(e.submitter, () => F.addDoc(C('questions'), { uid: user.uid, text: t, at: now() }), 'Question sent.', '질문을 보냈습니다.')) { $('qt').value = ''; clean('qt'); } };
  }

  // 출석: 교수가 정한 수업 시간 안에 들어오면 한 번 기록. 출석 번호를 켠 날은 번호를 넣어야 기록됨
  function attend() {
    let cfg = null, done = {}, busy = false, shown = '';
    const bar = (k, h) => { if (k === shown) return; shown = k; $('attbar').hidden = !h; $('attbar').innerHTML = h; };
    const mark = (w, code) => F.setDoc(D('attendance', `w${w}_${user.uid}`), { week: w, uid: user.uid, at: now(), ...(code ? { code } : {}) });
    const check = async () => {
      const t = Date.now(), e = Object.entries(cfg?.weeks ?? {}).find(([, x]) => x.open.toMillis() <= t && t <= x.close.toMillis());
      if (!e) return bar('', ''); if (busy) return; busy = true; const w = +e[0];
      try {
        if (!done[w]) { const s = await F.getDoc(D('attendance', `w${w}_${user.uid}`)); if (s.exists()) done[w] = s.data(); }
        if (!done[w] && !cfg.codeOn && document.visibilityState === 'visible') { await mark(w); done[w] = { at: F.Timestamp.now() }; }
        if (done[w]) bar('ok' + w, `<b>${T('Attendance recorded', '출석이 기록되었습니다')}</b> ${wk(w)}, <span dir="ltr">${when(done[w].at)}</span> <span class="more">${T('For checking only. Official attendance is LMS Smart Attendance.', '확인용입니다. 공식 출석은 LMS 스마트출석입니다.')}</span>`);
        else if (cfg.codeOn) { bar('code' + w, `<form id="af"><label for="ac"><b>${T('Attendance: type the number on the classroom screen', '출석: 강의실 화면의 번호를 입력하세요')}</b><input id="ac" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="off" dir="ltr" required></label><button class="go">${T('Send', '보내기')}</button></form>`);
          $('af').onsubmit = async ev => { ev.preventDefault(); const b = ev.submitter; b.disabled = true;
            try { await mark(w, $('ac').value.trim()); done[w] = { at: F.Timestamp.now() }; check(); } catch (x) { console.error(x); x.code === 'permission-denied' ? say('The number is not right.', '번호가 맞지 않습니다.', 1) : say('Not saved. Check your connection and try again.', '저장하지 못했습니다. 연결을 확인한 뒤 다시 시도해 주세요.', 1); } finally { b.disabled = false; } }; }
      } catch (x) { console.error(x); } finally { busy = false; }
    };
    watch(D('settings', 'att'), s => { cfg = s.data(); if (cfg?.weeks) setSchedule({ ...cfg, weeks: Object.fromEntries(Object.entries(cfg.weeks).map(([w, x]) => [w, x.d])) }); shown = '-'; check(); });
    every(30000, check); const seen = () => document.visibilityState === 'visible' && check(); document.addEventListener('visibilitychange', seen); stops.push(() => document.removeEventListener('visibilitychange', seen));
  }

  /* ---------- 수강생 명단 파일 읽기 (xlsx, csv) ---------- */
  const readTable = async file => {
    if (file.size > 3e6) throw Error('size');
    const u = new Uint8Array(await file.arrayBuffer()), v = new DataView(u.buffer);
    if (!(u[0] === 0x50 && u[1] === 0x4b)) { let t; try { t = new TextDecoder('utf-8', { fatal: true }).decode(u); } catch { t = new TextDecoder('euc-kr').decode(u); }
      const sep = t.split('\n')[0].includes('\t') ? '\t' : ',', out = [[]]; let c = '', q = false; t = t.replace(/^\ufeff/, '').replace(/\r\n?/g, '\n') + '\n';
      for (let i = 0; i < t.length; i++) { const h = t[i]; if (q) { if (h === '"' && t[i + 1] === '"') { c += h; i++; } else if (h === '"') q = false; else c += h; } else if (h === '"') q = true; else if (h === sep) { out.at(-1).push(c); c = ''; } else if (h === '\n') { out.at(-1).push(c); c = ''; out.push([]); } else c += h; }
      return out; }
    let e = u.length - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw Error('zip');
    const files = {}, td = new TextDecoder(); let p = v.getUint32(e + 16, true);
    for (let i = v.getUint16(e + 10, true); i--;) { const n = v.getUint16(p + 28, true); files[td.decode(u.subarray(p + 46, p + 46 + n))] = [v.getUint16(p + 10, true), v.getUint32(p + 20, true), v.getUint32(p + 42, true)]; p += 46 + n + v.getUint16(p + 30, true) + v.getUint16(p + 32, true); }
    const xml = async n => { const f = files[n]; if (!f) return null; const s = f[2] + 30 + v.getUint16(f[2] + 26, true) + v.getUint16(f[2] + 28, true), d = u.subarray(s, s + f[1]);
      const t = f[0] ? await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : td.decode(d); return new DOMParser().parseFromString(t, 'text/xml'); };
    const all = (x, t) => [...x.getElementsByTagNameNS('*', t)], ss = await xml('xl/sharedStrings.xml'), str = ss ? all(ss, 'si').map(s => all(s, 't').map(t => t.textContent).join('')) : [];
    const sh = await xml(Object.keys(files).filter(n => /^xl\/worksheets\/sheet\d+\.xml$/.test(n)).sort((a, b) => a.length - b.length || (a > b ? 1 : -1))[0]);
    return all(sh, 'row').map(r => { const o = []; all(r, 'c').forEach(c => { const col = [...c.getAttribute('r').replace(/\d/g, '')].reduce((a, x) => a * 26 + x.charCodeAt(0) - 64, 0) - 1, t = c.getAttribute('t'), val = all(c, 'v')[0]?.textContent ?? ''; o[col] = t === 's' ? str[+val] : t === 'inlineStr' ? all(c, 't').map(x => x.textContent).join('') : val; }); return Array.from(o, x => x ?? ''); });
  };
  const toRoster = t => { const hi = t.findIndex(r => r.some(c => /이름|성명|name/i.test(c))); if (hi < 0) throw Error('head'); const h = t[hi].map(x => String(x).replace(/\s/g, '')), col = (...re) => { for (const x of re) { const i = h.findIndex(c => x.test(c)); if (i >= 0) return i; } return -1; };
    const ko = col(/(이름|성명).*한글|한글.*(이름|성명)/), en = col(/(이름|성명).*영문|영문.*(이름|성명)|english/i, /^name$/i, /^(이름|성명)$/), sid = col(/학번|student(id|no|number)/i), nat = col(/국적|nation/i), noc = col(/^번호$|^no\.?$/i), tc = col(/^조$|^조번호$|^team$/i), lc = col(/^조장$|leader/i), mc = col(/^비고$|추천이유|^memo$/i), g = (r, i) => i < 0 ? '' : String(r[i] ?? '').trim().slice(0, 80);
    return t.slice(hi + 1).map(r => ({ no: parseInt(g(r, noc)) || 0, sid: g(r, sid), name: g(r, en) || g(r, ko), ko: g(r, ko), nation: g(r, nat), ...(tc < 0 ? {} : { team: /^[1-9]조?$/.test(g(r, tc)) ? parseInt(g(r, tc)) : 0 }), ...(lc < 0 ? {} : { lead: /^(o|○|y|yes|1|조장)$/i.test(g(r, lc)) }), ...(mc < 0 ? {} : { memo: g(r, mc) }) })).filter(r => r.name).slice(0, 200).map((r, i) => ({ ...r, no: r.no || i + 1 })).sort((a, b) => a.no - b.no); };
  const norm = s => String(s ?? '').normalize('NFKD').toUpperCase().replace(/[^A-Z가-힣 ]/g, '').split(/ +/).filter(Boolean).sort().join(' ');
  const find1 = (l, f) => { const x = l.filter(f); return x.length === 1 ? x[0] : null; };

  /* ---------- 모니터링 창 (교수) ---------- */
  function monitor() {
    profLang(); document.body.classList.remove('shell'); $('side').innerHTML = ''; app.hidden = false; document.body.classList.add('monitor'); $('nav').innerHTML = '<h1>모니터링</h1><button type="button" id="veil"></button>';
    app.innerHTML = '<div id="mo"></div>';
    const S = { members: [], quizzes: [], questions: [], pulse: [], presence: [], answers: [], submissions: [], reviews: [], roster: [], attendance: [] };
    let n = null, rd = null, live = null, set = {}, cfg = null, secret = '', bare = false, week = 0, qkey = '', wstop = [], qstop = null;
    const total = () => S.members.filter(m => m.status === 'ok').sort(by('name'));
    const isOn = id => { const p = S.presence.find(x => x.id === id); return p && Date.now() / 1000 - (p.at?.seconds ?? Date.now() / 1000) < 210; };
    const tile = (h, big, more = '', c = '') => `<article class="tile ${c}"><h2>${h}</h2><p class="big">${big}</p>${more}</article>`;
    const bar = (a, b) => `<i class="meter"><i style="width:${b ? Math.min(100, a / b * 100) : 0}%"></i></i>`;
    const draw = () => {
      $('veil').textContent = bare ? '이름과 내용 가리기' : '이름과 내용 보이기'; $('veil').setAttribute('aria-pressed', bare);
      const all = total(), on = all.filter(m => isOn(m.id)), p = n?.on && plan(n.week)[n.step], open = S.quizzes.filter(q => q.open), tvL = tvList(set.tvq, n, open), done = q => S.answers.filter(a => a.quiz === q.id && all.some(m => m.id === a.uid)), key = `${live?.week}-${live?.step}`, pu = live?.on ? S.pulse.filter(x => x.key === key) : [], wait = S.questions.filter(q => !q.reply && !/^\s*summary\s*[:：]/i.test(q.text ?? '')).sort((a, b) => time(a) - time(b));
      const who = id => { const m = S.members.find(x => x.id === id); return m ? `${m.name} (${m.sid || '학번 없음'})` : '(삭제된 학생)'; };
      const talk = COURSE.rota.find(r => r[0] === week)?.[2].map(x => x[0]) ?? ([8, 15].includes(week) ? nine.map(x => x[0]) : []);
      const rev = set.reviewWeek ? COURSE.rota.find(r => r[0] === set.reviewWeek)?.[2].map(x => x[0]) ?? ([8, 15].includes(set.reviewWeek) ? nine.map(x => x[0]) : []) : [], need = all.reduce((s, m) => s + rev.filter(t => t !== m.team).length, 0);
      paint('mo', `<div class="tiles">
        ${tile(`${week}주차 진행`, p ? two(p.t) : '시작 전', p ? `<p class="left"></p>${bare ? stepInfo(p) : ''}${ridCtl(p, rd)}${stepBtns(n)}` : `<button type="button" class="go" data-step="start">수업 시작</button>`, 'wide dark')}
        ${cfg?.codeOn && secret ? tile('출석 번호', `<span class="code">${esc(secret)}</span>`, '<p>수업 참여 화면에 입력하세요.</p>') : ''}
        ${tile('출석', `${S.attendance.length} / ${S.roster.length || all.length}명`, bar(S.attendance.length, S.roster.length || all.length) + (bare && S.roster.length ? `<p class="tag">미출석: ${S.roster.filter(r => !S.members.some(m => m.rid === r.id && S.attendance.some(a => a.uid === m.id))).map(r => esc(r.name)).join(', ') || '없음'}</p>` : ''))}
        ${S.members.some(m => m.status !== 'ok') ? tile('승인 대기', `${S.members.filter(m => m.status !== 'ok').length}명`, '<p>수업이 끝나기 전에 승인해야 자동 출석이 됩니다.</p>', 'warn') : ''}
        ${tile('접속', `${on.length} / ${all.length}명`, bar(on.length, all.length))}
        ${tvL.ids.length > 1 ? tile('TV 퀴즈', `${tvL.ids.indexOf(tvL.id) + 1} / ${tvL.ids.length}`, tvBtns(tvL)) : ''}
        ${open.length ? open.map((q, i) => { const d = done(q), no = on.filter(m => !d.some(a => a.uid === m.id)); return tile(open.length > 1 ? `퀴즈 ${i + 1}` : '퀴즈', `${d.length} / ${all.length}명 응답`, bar(d.length, all.length) + (bare && q.kind !== 'r' ? `<p>${esc(q.ko?.q || q.q)}</p>${q.options.map((o, j) => `<p class="tag">${j + 1}. ${esc(q.ko?.o?.[j] || o)}: ${d.filter(a => a.choice === j).length}명</p>`).join('')}<p class="tag">접속했지만 아직 답하지 않음: ${no.map(m => esc(m.name)).join(', ') || '없음'}</p>` : '')); }).join('') : tile('퀴즈', '닫힘')}
        ${tile('이해도', live?.on ? `다시 설명 ${pu.filter(x => !x.ok).length}명` : '강의 전', live?.on ? `<p>이해했습니다 ${pu.filter(x => x.ok).length}명, ${live.step + 1}번째 카드</p>` : '', pu.filter(x => !x.ok).length >= 6 ? 'warn' : '')}
        ${tile('답하지 않은 질문', `${wait.length}건`, bare ? `<ul class="list">${wait.slice(0, 5).map(q => `<li><b>${esc(who(q.uid))}</b> <span dir="auto">${esc(q.text)}</span></li>`).join('')}</ul>` : '', wait.length ? 'warn' : '')}
        ${tile('동료평가', set.reviewWeek ? `${S.reviews.length} / ${need}건` : '닫힘', set.reviewWeek ? bar(S.reviews.length, need) : '')}
      </div><h2>조별 상황</h2><p class="tag">접속 인원과 ${week}주차 자료 제출 여부입니다.</p><div class="teams">${nine.map(([t]) => { const l = all.filter(m => m.team === t), sub = S.submissions.some(x => x.team === t);
        return `<article class="tile"><h3>${t}조 ${talk.includes(t) ? '<mark>발표</mark>' : ''}</h3><p>접속 ${l.filter(m => isOn(m.id)).length} / ${l.length}</p><p class="${sub ? 'yes' : 'no'}">${sub ? '제출함' : '제출 전'}</p>${bare ? `<ul class="list">${l.map(m => `<li class="${isOn(m.id) ? 'yes' : 'no'}">${esc(m.name)} <small>${isOn(m.id) ? '접속' : '없음'}</small></li>`).join('')}</ul>` : ''}</article>`; }).join('')}</div>`);
      tick();
    };
    const tick = () => { const e = document.querySelector('#mo .left'); if (e) { const l = leftOf(n); e.textContent = `${l < 0 ? '초과' : '남은 시간'} ${mmss(l)}`; e.classList.toggle('over', l < 0); } };
    const load = (c, q) => { S[c] = []; return F.onSnapshot(q, s => { S[c] = rows(s); draw(); }, lost); };
    // 읽기 횟수를 아끼려고 이번 주 것과 열린 퀴즈의 답만 읽음
    const byWeek = () => { const w = n?.on ? n.week : COURSE.currentWeek || 1; if (w === week) return; week = w; wstop[2]?.(); wstop[2] = load('attendance', F.query(C('attendance'), F.where('week', '==', w))); wstop[0]?.(); wstop[0] = load('submissions', F.query(C('submissions'), F.where('week', '==', w))); };
    const byReview = () => { wstop[1]?.(); S.reviews = []; wstop[1] = set.reviewWeek ? load('reviews', F.query(C('reviews'), F.where('week', '==', set.reviewWeek))) : null; };
    const byQuiz = () => { const ids = S.quizzes.filter(q => q.open).map(q => q.id).sort().slice(0, 30), k = ids.join(); if (k === qkey) return; qkey = k; qstop?.(); S.answers = []; qstop = ids.length ? load('answers', F.query(C('answers'), F.where('quiz', 'in', ids))) : null; };
    stops.push(() => { wstop.forEach(f => f?.()); qstop?.(); });
    byWeek();
    watch(D('settings', 'att'), s => { cfg = s.data(); draw(); }); watch(D('secrets', 'att'), s => { secret = s.data()?.code ?? ''; draw(); });
    ['members', 'pulse', 'presence', 'roster'].forEach(c => watch(C(c), s => { S[c] = rows(s); draw(); }));
    watch(F.query(C('quizzes'), F.where('open', '==', true)), s => { S.quizzes = rows(s); byQuiz(); draw(); });
    watch(F.query(C('questions'), F.orderBy('at', 'desc'), F.limit(40)), s => { S.questions = rows(s); draw(); });
    watch(D('settings', 'now'), s => { n = s.data({ serverTimestamps: 'estimate' }); byWeek(); draw(); });
    watch(D('settings', 'live'), s => { live = s.data(); draw(); });
    watch(D('settings', 'class'), s => { set = s.data() ?? {}; byReview(); draw(); });
    every(1000, tick); every(30000, draw);
    watch(D('settings', 'riddle'), s => { rd = s.data() ?? null; draw(); });
    $('veil').onclick = () => { bare = !bare; draw(); };
    app.onclick = e => { const rb = e.target.closest('[data-rid=open],[data-rid=show]'); if (rb) return ridAct(rb); const tb = e.target.closest('button[data-tvq]'); if (tb) return tvGo(tb, tvList(set.tvq, n, S.quizzes), n); const d = e.target.closest('button[data-step]')?.dataset.step; if (d) setNow(n, d === 'start' ? { week, step: 0 } : d === 'end' ? { on: false } : { step: +d }); };
  }

  /* ---------- 퀴즈 그림과 영상 ---------- */
  // 그림은 문항과 함께 DB에만 둠(공개 저장소에 두면 열기 전 문항이 드러남). 코드를 페이지에 넣지 않고 img로만 그려 스크립트가 돌지 않게 함
  const picUrls = new Map(), picUrl = p => { if (!p) return ''; if (picUrls.has(p)) return picUrls.get(p); let u = ''; try { const m = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(p); if (m) u = URL.createObjectURL(new Blob([Uint8Array.from(atob(m[2]), c => c.charCodeAt(0))], { type: m[1] })); else if (/^\s*(<\?xml[^>]*>\s*)?<svg[\s>]/i.test(p)) u = URL.createObjectURL(new Blob([p], { type: 'image/svg+xml' })); } catch (e) { console.error(e); } picUrls.set(p, u); return u; };
  const qpic = q => { const u = picUrl(q.pic); return u ? `<img class="qpic" src="${u}" alt="${esc(q.alt || '')}">` : ''; };
  // 영상은 YouTube만 받고 주소 대신 영상 번호를 저장함
  const ytId = u => { try { const x = new URL(u), h = x.hostname.replace(/^(www|m)\./, ''), i = h === 'youtu.be' ? x.pathname.slice(1) : h === 'youtube.com' || h === 'youtube-nocookie.com' ? x.searchParams.get('v') || /^\/(?:embed|shorts)\/([^/]+)/.exec(x.pathname)?.[1] : ''; return x.protocol === 'https:' && /^[\w-]{11}$/.test(i || '') ? i : ''; } catch { return ''; } };
  const ytUrl = v => `https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}${v.s ? `&t=${+v.s}s` : ''}`;
  const selfQ = q => q.kind === 'r' || q.kind === 'p';
  // TV에는 한 문항씩 보임. settings/class.tvq = { k: 수업 단계, ids: 보일 문항, id: 지금 문항 }. 교수가 이전/다음으로 넘김
  const keyNow = n => n?.on ? `${n.week}-${n.step}` : 'off', qord = (a, b) => (b.kind === 'o') - (a.kind === 'o') || (a.no ?? 999) - (b.no ?? 999) || (a.id < b.id ? -1 : 1);
  const tvList = (t, n, open) => { const on = open.filter(q => q.kind !== 'r' && (!n?.on || q.week === n.week)).sort(qord).map(q => q.id), old = t?.k === keyNow(n) ? t.ids ?? [] : [], ids = old.length && (!on.length || on.some(i => old.includes(i))) ? [...old, ...on.filter(i => !old.includes(i))] : on; return { ids, id: ids.includes(t?.id) ? t.id : on[0] ?? ids[0] }; };
  const tvBtns = l => { const i = l.ids.indexOf(l.id); return l.ids.length < 2 ? '' : `<div class="opts"><b>TV 문항 ${i + 1} / ${l.ids.length}</b><button type="button" data-tvq="${l.ids[i - 1] ?? ''}" ${i > 0 ? '' : 'disabled'}>TV 문항 이전</button><button type="button" class="go" data-tvq="${l.ids[i + 1] ?? ''}" ${i < l.ids.length - 1 ? '' : 'disabled'}>TV 문항 다음</button></div>`; };
  const tvGo = (b, l, n) => run(b, () => F.setDoc(D('settings', 'class'), { tvq: { k: keyNow(n), ids: l.ids, id: b.dataset.tvq } }, { merge: true }));

  /* ---------- 강의실 화면: 프로젝터용. 이름, 질문, 링크, 관리 버튼을 넣지 않음 ---------- */
  function screen() {
    root.lang = 'en'; root.dir = 'ltr'; document.body.classList.remove('shell'); document.body.classList.add('monitor', 'screen'); $('side').innerHTML = ''; app.hidden = false; app.innerHTML = '<div id="sc"></div><div id="vid" hidden></div><p id="door" hidden></p>';
    let rd = null, n = null, live = null, all = [], quiz = [], answers = [], keys = {}, total = 0, qkey = '', qstop = null;
    // 방금 마감한 퀴즈는 다음 단계로 넘어갈 때까지 정답과 함께 보여 줌. 슬라이드 화면에 다녀와도 남게 이 창에만 적어 둠
    const stepKey = () => n?.on ? `${n.week}-${n.step}` : 'off'; let last = {}; try { last = JSON.parse(sessionStorage.getItem('cns.lastq')) ?? {}; } catch {}
    const keep = () => { try { sessionStorage.setItem('cns.lastq', JSON.stringify(last)); } catch {} };
    // 정리 단계: 다음 주에 발표할 조와 마감. 이름은 넣지 않음
    const nextTalks = w => { const l = TALK_PLAN.filter(x => x[0] === w).sort((a, b) => a[1] - b[1]), d = talkDue(w); return `<article><h2>Next week: ${esc(TALKS[l[0][3]].t[0])}</h2><p>Order: ${l.map(x => `Team ${x[2]}`).join(', ')}</p>${d ? `<p>Outline by ${d.outline.h}</p><p>Slides and summary by ${d.files.h}</p>` : ''}<p class="sub">See "My talk" on the course website.</p></article>`; };
    // TV는 스크롤할 사람이 없으므로 문항이 화면보다 길면 글자를 조금씩 줄여 맞춤
    const fit = () => { const e = $('sc'); e.style.fontSize = ''; if (!quiz.length || e.hidden) return; const f = parseFloat(getComputedStyle(e).fontSize); for (let k = .96; k > .6 && document.documentElement.scrollHeight > innerHeight; k -= .04) e.style.fontSize = f * k + 'px'; };
    $('sc').addEventListener('load', fit, true); addEventListener('resize', fit); stops.push(() => removeEventListener('resize', fit));
    const draw = () => { if (n === null) return; const cur = quiz.find(q => q.id === at) ?? quiz[0], p = n.on && plan(n.week)[n.step], c = live?.on && !live.look && (!n.on || live.week === n.week) && CARDS[live.week]?.[live.step], rq = !quiz.length && !(live?.on && live.look) && p?.rs && rd?.week === p.rs && RIDDLES[p.rs];
      $('sc').classList.toggle('qz', quiz.length > 0); $('sc').innerHTML = `<header><p>${n.on ? wk(n.week) : T('Network Security', '네트워크보안')}</p><p class="left"></p></header>${rq ? '' : `<h1>${p ? esc(p.t[0]) : 'Welcome'}</h1>`}`
        + (quiz.length ? (quiz.length > 1 ? `<p class="qnav">${quiz.map((q, i) => `<span class="${q === cur ? 'on' : ''}">${i + 1}<small>${answers.filter(x => x.quiz === q.id).length} / ${total}</small></span>`).join('')}</p>` : '') + [cur].map(q => { const a = answers.filter(x => x.quiz === q.id), k = q.open ? null : keys[q.id]; const im = qpic(q); return `<article class="${im ? 'qp' : ''}${q.q.length > 180 ? ' long' : ''}"><h2 dir="auto">${esc(q.q)}</h2>${im}<ol>${q.options.map((o, i) => { const m = a.filter(x => x.choice === i).length; return `<li class="${k === i ? 'right' : ''}"><span dir="auto">${esc(o)}</span>${k != null ? `<b>${m}</b><i style="width:${a.length ? m / a.length * 100 : 0}%"></i>` : ''}</li>`; }).join('')}</ol><p class="count">${a.length} / ${total} answered</p></article>`; }).join('')
          : live?.on && live.look ? '<p class="see">Please look at the front.</p>' : rq ? (q => `<article class="${rd.shown && q.p ? 'two' : ''}"><div><h2>${esc(q.q[0])}</h2>${rd.shown ? ridBars(q, rd.counts, o => esc(o[0])) + `<p>${esc(q.r[0])}</p></div>${q.p ? `<div data-pic="${q.p}"></div>` : ''}` : `<ol>${q.o.map(o => `<li>${esc(o[0])}</li>`).join('')}</ol></div>`}</article>`)(rq) : c ? `<article><h2>${esc(cardName(live.week, live.step)[0])}</h2><p>${esc(c[0])}</p><p class="terms">${c[2].split(', ').map(t => `<b>${esc(t)}</b>`).join(' ')}</p></article>` : p && n.step === plan(n.week).length - 1 && TALK_PLAN.some(x => x[0] === n.week + 1) ? nextTalks(n.week + 1) : p?.q ? `<article><p>${esc(p.q[0])}</p></article>` : ''); drawPics(); tick(); fit(); };
    const tick = () => { const e = document.querySelector('#sc .left'); if (e && n?.on) { const l = leftOf(n); e.textContent = mmss(l); e.classList.toggle('over', l < 0); } };
    let seq = 0, tvq = null, at = null; const pick = async () => { const s = stepKey(); if (n === null) return; showVid(); const my = ++seq, l = tvList(tvq, n, all), has = i => all.find(q => q.id === i); let ids = l.ids;
      if (ids.length) { last = { s, ids }; keep(); } else if (last.s === s && last.ids) ids = last.ids;
      const old = quiz, next = (await Promise.all(ids.map(async i => { const q = has(i) ?? old.find(x => x.id === i); if (q) return { ...q, open: !!has(i) }; const d = await F.getDoc(D('quizzes', i)); return d.exists() ? { ...d.data(), id: i, open: false } : null; }))).filter(Boolean); if (my !== seq) return; quiz = next; at = l.id;
      for (const q of quiz) if (!q.open && keys[q.id] == null) keys[q.id] = (await F.getDoc(D('keys', q.id))).data()?.answer; if (my !== seq) return;
      const qi = quiz.map(q => q.id).sort().slice(0, 30), k = qi.join(); if (k !== qkey) { qkey = k; qstop?.(); answers = []; qstop = qi.length ? F.onSnapshot(F.query(C('answers'), F.where('quiz', 'in', qi)), x => { answers = rows(x); draw(); }, lost) : null; } draw(); };
    stops.push(() => qstop?.());
    watch(F.query(C('members'), F.where('status', '==', 'ok')), s => { total = s.size; draw(); });
    watch(F.query(C('quizzes'), F.where('open', '==', true)), s => { all = rows(s); pick().catch(lost); });
    // 참고 영상: 교수가 띄운 동안에만, 같은 단계에서만. 다시 그릴 때 영상이 처음으로 돌아가지 않게 따로 둠
    let vid = null, vkey = ''; const showVid = () => { const v = vid?.id && vid.k === stepKey() ? vid : null, k = v ? v.id + v.s + v.k : ''; if (k === vkey) return; vkey = k; $('vid').hidden = !v; $('sc').hidden = !!v; $('vid').innerHTML = v ? `<iframe title="Video" src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.id)}?autoplay=1&cc_load_policy=1&cc_lang_pref=en&hl=en&rel=0&start=${+v.s || 0}" allow="autoplay; encrypted-media; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><p dir="auto">${esc(v.t || '')}</p>` : ''; };
    watch(D('settings', 'class'), s => { vid = s.data()?.vid ?? null; tvq = s.data()?.tvq ?? null; pick().catch(lost); });
    watch(D('settings', 'now'), s => { n = s.data({ serverTimestamps: 'estimate' }) ?? {}; pick().catch(lost); });
    watch(D('settings', 'riddle'), s => { rd = s.data() ?? null; draw(); });
    watch(D('settings', 'live'), s => { live = s.data(); draw(); });
    let cfg = null, code = ''; watch(D('settings', 'att'), s => { cfg = s.data(); door(); }); watch(D('secrets', 'att'), s => { code = s.data()?.code ?? ''; door(); });
    // 출석 번호 확인을 켠 날의 출석 시간에만 번호를 띄움
    const door = () => { const t = Date.now(), on = cfg?.codeOn && code && Object.values(cfg.weeks ?? {}).some(x => x.open.toMillis() <= t && t <= x.close.toMillis()); $('door').hidden = !on; $('door').innerHTML = on ? `Attendance number <b>${esc(code)}</b>` : ''; };
    every(1000, tick); every(20000, door);
  }

  /* ---------- 교수 (한국어 화면) ---------- */
  // 강의실 화면 둘은 같은 창(nsScreen)을 써서 프로젝터 창을 바꾸지 않고 내용만 바꿈. noopener를 붙이면 새 창이 되므로 붙이지 않음
  // 교수 화면은 한국어로 적고, 다른 언어를 고르면 prof-lang.js로 바꿔 보임. 창을 새로 열면 늘 한국어로 시작
  const profLang = () => { let pk = 'ko'; try { pk = sessionStorage.getItem('cns.pick') ?? 'ko'; } catch {} setLang(pk); let on = true, ran = false; stops.push(() => { on = false; if (ran) profText(); }); const run = () => { if (on) { ran = true; profText(); } };
    // 번역 사전은 교수만 씀. 학생 휴대폰은 받지 않음
    if (typeof profText !== 'undefined') run(); else { const s = document.createElement('script'); s.src = 'prof-lang.js?v=' + VER; s.onload = run; document.body.append(s); } };
  const winBtns = '<button type="button" data-win="present">강의실 화면: 슬라이드와 자막</button><button type="button" data-win="screen">강의실 화면: 퀴즈와 요약</button>';
  const WIN = { teacher: ['http://localhost:3000/teacher', 'nsTeacher'], present: ['http://localhost:3000/present', 'nsScreen'], screen: ['./?view=screen', 'nsScreen'] };
  // 교수용 안내: 수업 순서대로 어느 메뉴를 누르는지
  const ORDER = [["수업 전", [["members", "학생 명단과 승인", "새로 등록한 학생을 확인하고 승인합니다."], ["sched", "수업 일정", "날짜, 시각, 강의실이 맞는지 확인합니다."], ["talk", "발표 점검", "이번 주 발표 조의 개요와 자료를 확인하고, 주제와 저널을 승인합니다."], ["quiz", "퀴즈", "이번 주 문항을 읽어 보고 필요한 것만 수정합니다."]]], ["수업 중", [["tr", "실시간 번역", "번역기를 켜고 오늘의 자막을 학생 화면에 연결합니다."], ["run", "수업 진행", "강의실 화면과 모니터링 창을 열고 수업을 시작합니다. 단계를 넘기면 학생 화면도 함께 바뀝니다."], ["live", "강의 따라가기", "요약 카드를 넘기며 학생이 이해했는지 봅니다."], ["quiz", "퀴즈", "퀴즈를 열고, 다 풀면 마감하고 정답을 공개합니다."], ["review", "동료평가", "조별 발표 때 학생들의 평가가 들어오는지 봅니다."]]], ["수업 뒤", [["att", "출석부", "LMS 공식 출석과 비교하고 다른 칸을 수정합니다."], ["quiz", "퀴즈", "학생별 퀴즈 점수를 펼쳐 결과를 확인합니다."], ["ask", "학생 질문", "학생 질문에 답합니다."], ["submit", "조별 제출", "조별 과제가 들어왔는지 확인합니다."], ["propose", "조별 출제 퀴즈", "발표한 조가 낸 문항을 확인하고 퀴즈로 가져옵니다."]]], ["필요할 때", [["teams", "조 편성", "조와 조장을 정하고 학생에게 공개합니다. 1주차 설문 결과도 여기에 있습니다."], ["changes", "수정 사유 기록", "조가 논문을 왜 수정했는지 확인합니다."], ["logs", "주간 기여 기록", "학생이 매주 한 일을 적게 하고 확인합니다."], ["survey", "익명 설문", "이름 없이 수업 의견을 받습니다."], ["csv", "내려받기", "성적 정리에 쓸 기록을 파일로 내려받습니다."]]]];
  function professor() {
    profLang();
    const S = { members: [], quizzes: [], keys: [], answers: [], submissions: [], reviews: [], questions: [], pulse: [], proposals: [], changes: [], roster: [], attendance: [], attfix: [] };
    const name = u => S.members.find(m => m.id === u)?.name ?? '(삭제된 학생)', sidOf = u => S.members.find(m => m.id === u)?.sid ?? '', who = x => x.uid ? `${name(x.uid)} (${sidOf(x.uid) || '학번 없음'})` : x.by, teamOf = u => S.members.find(m => m.id === u)?.team ?? '';
    app.innerHTML = `<section class="band" data-k="order"><h2>수업 순서 안내</h2><p>수업 순서대로 어느 메뉴를 쓰는지 정리했습니다. 누르면 그 메뉴가 열립니다.</p><div class="tours">${ORDER.map(([h, l], i) => `<details ${small.matches ? `name="order" ${i ? '' : 'open'}` : 'open'}><summary>${h}</summary>${l.map(([k, n, t]) => `<a href="#m-${k}">${icon(k)}<b>${n}</b><small>${t}</small></a>`).join('')}</details>`).join('')}</div></section>
    <section class="band" data-k="members"><h2>학생 명단과 승인</h2><div id="pm"></div><p class="note">수업이 끝난 뒤 승인하면 그날 자동 출석이 기록되지 않습니다. 그날 수업에 온 학생은 출석부에서 칸을 눌러 수정해 주세요.</p></section>
    <section class="band" data-k="run"><h2>수업 진행</h2><div class="opts"><button type="button" id="mon">모니터링 창 열기</button>${winBtns}</div><p class="note">모니터링 창은 이름과 내용을 가린 채 열립니다. 강의실 화면은 창 하나를 함께 사용하므로, TV 쪽에 한 번 옮겨 두면 이후에는 내용만 바뀝니다.</p><p class="note">TV에는 항상 영어로, 이 노트북에는 한국어로 표시됩니다. 시험 안내나 주차 같은 페이지는 그 페이지를 연 뒤 맨 위의 'TV에 영어로 띄우기'를 누르세요.</p><label class="row" for="rk">주차 ${sel('rk', COURSE.weeks.map((_, i) => [i + 1, `${i + 1}주차`]), COURSE.currentWeek || 1)}</label><p class="note" id="rkn" hidden>수업 중에는 주차를 바꿀 수 없습니다. 바꾸려면 먼저 수업을 끝내세요.</p><div id="pn"></div></section>
    <section class="band" data-k="tr"><h2>실시간 번역</h2><p id="trst"></p>
      <h3>수업 전에</h3><ol><li>이 노트북에서 번역기 프로그램을 켭니다.</li><li><b>번역기 교수 화면</b>을 엽니다.</li><li>번역기에서 입장 링크를 이 홈페이지로 보내거나 아래 칸에 직접 입력합니다.</li><li><b>강의실 화면</b>을 열어 TV 쪽으로 옮깁니다.</li></ol>
      <div class="opts"><button type="button" class="go" data-win="teacher">번역기 교수 화면</button>${winBtns}</div><p class="note">번역기 교수 화면과 슬라이드 화면은 번역기를 켠 이 노트북에서만 열립니다. 열리지 않으면 번역기 프로그램이 켜져 있는지 확인하세요.</p><form id="tf" class="form"><label for="tu">직접 입력: 오늘의 번역기 입장 링크<input id="tu" type="password" autocomplete="off" maxlength="1000" placeholder="https://" required></label><p class="note">번역기 연결이 끊기면 1분 정도 기다리고, 복구되지 않으면 요약 카드와 영어 PPT로 수업을 계속하세요. 쉬는 시간에 번역기를 다시 켜고 새 링크를 입력하면 학생 화면의 자막이 새 주소로 연결됩니다.</p><div class="opts"><button>학생 화면에 자막 연결</button><button type="button" id="tx" hidden>링크 삭제</button></div></form></section>
    <section class="band" data-k="sched"><h2>수업 일정</h2><div id="st"></div><form id="ap" class="form"><div class="scores"><label for="a0">첫 수업일<input id="a0" type="date" required></label><label for="a4">요일${sel('a4', ['일', '월', '화', '수', '목', '금', '토'].map((n, i) => [i, n + '요일']), 2)}</label><label for="a1">시작<input id="a1" type="time" required></label><label for="a2">끝<input id="a2" type="time" required></label></div><label for="a5">강의실<input id="a5" maxlength="60" placeholder="제2호관 322"></label><label for="a3">지각 기준: 수업 시작 후 몇 분부터<input id="a3" type="number" min="0" max="180" value="10" required></label>
      <h3>주차별 날짜</h3><p class="note">첫 수업일이나 요일을 바꾸면 15주 날짜가 모두 다시 입력됩니다. 휴강이나 보강이 있는 주는 그 뒤에 날짜만 따로 수정하세요. 날짜를 비워 두면 그 주는 출석을 받지 않습니다.</p><div class="dates">${COURSE.weeks.map((_, i) => `<label for="d${i + 1}"><span>${i + 1}주차 <small id="dw${i + 1}"></small></span><input id="d${i + 1}" type="date"></label>`).join('')}</div><button class="go">일정 저장</button></form><p class="note">수업 시작 15분 전부터 끝날 때까지 들어온 학생이 자동으로 출석 처리됩니다. 일정을 수정해도 이미 기록된 출석과 지각은 바뀌지 않습니다.</p></section>
    <section class="band" data-k="att"><h2>출석부</h2><p>확인용 기록입니다. 공식 출석은 LMS 스마트출석입니다.</p><div id="ab"></div>
      <details id="ar"><summary>수강생 명단 올리기</summary><div class="form"><label for="rf">엑셀(xlsx) 또는 CSV 파일. 첫 줄에 학번, 이름(영문), 이름(한글), 국적이 있어야 합니다.<input id="rf" type="file" accept=".xlsx,.csv,.txt"></label><div id="rp"></div></div></details>
      <div id="fx"></div><div id="ag"></div></section>
    <section class="band" data-k="live"><h2>강의 따라가기</h2><label class="row" for="lw">주차 ${sel('lw', Object.keys(CARDS).map(k => [k, k + '주차']), CARDS[COURSE.currentWeek] ? COURSE.currentWeek : 1)}</label><div id="pl"></div></section>
    <section class="band" data-k="quiz"><h2>퀴즈</h2><details id="nqd"><summary>문제 직접 추가</summary><form id="nq" class="form"><label for="nw">주차${sel('nw', COURSE.weeks.map((_, i) => [i + 1, i + 1]), COURSE.currentWeek || 1)}</label><label for="nk">구분${sel('nk', [['', '퀴즈'], ['o', '여는 문항'], ['p', '연습'], ['r', '복습']], '')}</label><p class="note">퀴즈만 학생별 점수에 들어갑니다.</p><label for="nt">문제 (영어 권장)<textarea id="nt" rows="2" maxlength="500" required></textarea></label>
      <label for="no">보기 (한 줄에 하나, 2~6개)<textarea id="no" rows="4" required></textarea></label><label for="na">정답 번호<input id="na" type="number" min="1" max="6" required></label><button class="go">문제 저장</button></form></details><details id="qup"><summary>퀴즈 파일 올리기</summary><div class="form"><label for="qfile">엑셀(xlsx) 또는 CSV 파일. 첫 줄에 주차, 구분, 문제, 보기1~보기4, 정답 번호, 해설(영어), 해설(한국어), 근거 슬라이드가 있어야 합니다. <span>그림과 영상 칸은 있으면 함께 읽습니다.</span><input id="qfile" type="file" accept=".xlsx,.csv,.txt"></label><div id="qp"></div></div></details><p class="note">저장한 문항은 열기 전까지 교수만 볼 수 있습니다. 퀴즈는 그 주 수업이 시작된 뒤에 열 수 있고, 주차마다 '미리 열기 허용'으로 변경할 수 있습니다.</p><details id="qsd"><summary>학생별 퀴즈 점수</summary><div id="qsx"></div><div id="qst"></div></details><div id="ptv"></div><div id="pq"></div></section>
    <section class="band" data-k="ask"><h2>학생 질문</h2><div id="psum"></div><div id="pa"></div><button type="button" id="pam" hidden>지난 질문 모두 보기</button></section>
    <section class="band" data-k="submit"><h2>조별 제출</h2><form id="mf" class="form"><label for="cmail">과제를 받을 이메일. 승인된 학생에게만 보입니다. 비워 두면 표시되지 않습니다.<input id="cmail" type="email" maxlength="120" autocomplete="off"></label><button class="go">이메일 저장</button></form><div id="ps"></div></section>
    <section class="band" data-k="review"><h2>동료평가</h2><label class="row" for="rw">평가를 열 주차 ${sel('rw', [[0, '닫음'], ...COURSE.weeks.map((_, i) => [i + 1, `${i + 1}주차`])], 0)}</label><label class="row" for="rvw">결과를 볼 주차 ${sel('rvw', [...new Set([...COURSE.rota.map(x => x[0]), 8, 15])].sort((a, b) => a - b).map(w => [w, `${w}주차`]), 3)}</label><div id="pr"></div></section>
    <section class="band" data-k="talk"><h2>${two(['Talk check', '발표 점검', 'پیشکش کی جانچ', 'Taqdimot tekshiruvi'])}</h2><div id="ptk"></div></section>
    <section class="band" data-k="propose"><h2>조별 출제 퀴즈</h2><div id="ppw"></div><div id="pp"></div></section>
    <section class="band" data-k="changes"><h2>수정 사유 기록</h2><div id="pc"></div></section>
    <section class="band" data-k="logs"><h2>주간 기여 기록</h2><div id="plog"></div></section>
    <section class="band" data-k="survey"><h2>익명 설문</h2><div id="psv"></div></section>
    <section class="band" data-k="teams"><h2>조 편성</h2><div id="sks"></div><div id="th"></div>
      <details id="td"><summary>추천 편성 파일 올리기</summary><div class="form"><label for="tfile">엑셀(xlsx) 또는 CSV 파일. 수강생 명단에 "조" 칸(1~9)을 더한 파일입니다. "조장"과 "비고" 칸도 읽습니다.<input id="tfile" type="file" accept=".xlsx,.csv,.txt"></label></div></details><div id="tp"></div><div id="tb"></div></section>
    <section class="band" data-k="csv"><h2>내려받기</h2><p>성적 정리와 보관용 CSV입니다. 학생 정보가 들어 있으니 공개된 곳에 올리지 마세요.</p><div class="opts">${[['members', '명단'], ['teams', '조 편성'], ['scores', '퀴즈 점수'], ['answers', '퀴즈 답'], ['submissions', '제출'], ['reviews', '동료평가'], ['questions', '질문'], ['proposals', '조별 출제 퀴즈'], ['changes', '수정 사유'], ['logs', '기여 기록']].map(([k, n]) => `<button type="button" data-csv="${k}">${n} CSV</button>`).join('')}</div></section>`;
    menu('<h1>교수 화면</h1><button type="button" id="tvb" hidden>TV에 영어로 띄우기</button>'); $('tvb').onclick = () => { const w = open(`./?view=tv&t=${Date.now()}${spot()}`, 'nsScreen'); if (!w) say('Allow pop-ups.', '팝업을 허용해 주세요.', 1); }; askTr('prof');
    let run1 = null;
    let tr = null; const drawTr = () => { const u = trUrl(tr); $('tx').hidden = !tr?.url; $('trst').textContent = u ? `학생 화면에 자막 켜기 버튼이 보입니다. 등록한 시각 ${when(tr.at)}` : tr?.url ? '12시간이 지나 버튼을 숨겼습니다. 새 링크를 등록해 주세요.' : '링크를 등록하면 승인된 학생에게만 자막 켜기 버튼이 표시됩니다. 비밀번호가 포함되어 있어 글자는 가려집니다.'; };
    watch(D('settings', 'translator'), s => { tr = s.data({ serverTimestamps: 'estimate' }); drawTr(); }); every(60000, drawTr);
    // 제출용 이메일은 공개 파일에 적지 않고 DB에만 둠. 승인된 학생만 읽음
    watch(D('settings', 'contact'), s => { if (document.activeElement !== $('cmail')) $('cmail').value = s.data()?.mail || ''; });
    $('mf').onsubmit = e => { e.preventDefault(); run(e.submitter, () => F.setDoc(D('settings', 'contact'), { mail: $('cmail').value.trim(), at: now() }), 'Saved.', '저장했습니다. 승인된 학생에게만 보입니다.'); };
    $('tf').onsubmit = async e => { e.preventDefault(); const u = httpsUrl($('tu').value.trim()); if (!u) return say('Use an https address.', 'https로 시작하는 주소를 입력해 주세요.', 1);
      if (await saveTr(e.submitter, u)) { $('tu').value = ''; clean('tu'); } };
    $('tx').onclick = e => run(e.target, () => F.setDoc(D('settings', 'translator'), { url: '', at: now() }), 'Removed.', '번역기 링크를 삭제했습니다. 수업 중이면 학생 화면에 번역기가 멈췄다는 안내가 표시됩니다.');
    let rd = null; watch(D('settings', 'riddle'), s => { rd = s.data() ?? null; drawRun(); });
    const drawRun = () => { const w = run1?.on ? run1.week : +$('rk').value; const ck = clocks(plan(w), cfg?.start && cfg?.end ? cfg : COURSE.schedule); paint('pn', `<ol class="steps">${plan(w).map((p, i) => `${ck[i].rest ? `<li class="rest">쉬는 시간 ${ck[i].rest}분</li>` : ''}<li${run1?.on && i === run1.step ? ' aria-current="step"' : ''}><time>${ck[i].t}</time> <span>${two(p.t)}</span> <small>${p.min}분</small>${run1?.on && i === run1.step ? ' <b class="left"></b>' + stepInfo(p) + ridCtl(p, rd, true) : ''}</li>`).join('')}</ol>` + tvBtns(tvNow()) + (run1?.on ? stepBtns(run1) : '<button type="button" class="go" data-step="start">수업 시작</button>')); drawPics(); };
    watch(D('settings', 'now'), s => { run1 = s.data({ serverTimestamps: 'estimate' }); if (run1?.on) { $('rk').value = run1.week; if (!dirty.has('nw')) $('nw').value = run1.week; } $('rk').disabled = !!run1?.on; $('rkn').hidden = !run1?.on; drawRun(); draw.quizzes(); });
    $('rk').onchange = drawRun;
    every(1000, () => { const e = document.querySelector('#pn .left'); if (e) { const l = leftOf(run1); e.textContent = `${l < 0 ? '초과' : '남은 시간'} ${mmss(l)}`; } });
    app.querySelectorAll('[data-win]').forEach(b => { b.onclick = () => { const w = open(...WIN[b.dataset.win]); if (w) w.focus(); else say('Allow pop-ups.', '팝업을 허용해 주세요.', 1); }; });
    $('mon').onclick = () => { if (!open('./?view=monitor', 'monitor', 'width=1200,height=800')) say('Allow pop-ups.', '팝업을 허용해 주세요.', 1); };
    const guess = m => { const free = S.roster.filter(r => !S.members.some(x => x.rid === r.id)); return (m.sid && find1(free, r => r.sid === m.sid)) || find1(free, r => !r.sid && norm(r.name) === norm(m.name)); };
    // 출결: 교수가 고친 값이 먼저, 없으면 로그인 기록
    let cfg = null, secret = '', pick = null; const ST = { o: ['○', '출석'], l: ['△', '지각'], x: ['×', '결석'], e: ['공', '공결'] };
    const state = (r, w) => { const f = S.attfix.find(x => x.id === `w${w}_${r.id}`); if (f) return f.state; const c = cfg?.weeks?.[w], m = S.members.find(x => x.rid === r.id), a = m && S.attendance.find(x => x.id === `w${w}_${m.id}`); return a ? (c && a.at && a.at.toMillis() > c.late.toMillis() ? 'l' : 'o') : c && Date.now() > c.close.toMillis() ? 'x' : ''; };
    const roster = () => S.roster.sort(by('no')), weeks15 = COURSE.weeks.map((_, i) => i + 1);
    const sum = r => { const l = weeks15.map(w => state(r, w)); return ['o', 'l', 'x', 'e'].map(k => l.filter(x => x === k).length); };
    // 결석 주 수를 학생 본인 문서에 적어 둠. 필요한 자료를 서버에서 모두 받은 뒤에만, 달라졌을 때만 씀
    const got = new Set(), sent = {}; let absT;
    const pushAbs = () => { clearTimeout(absT); absT = setTimeout(() => { if (!cfg?.weeks || !['roster', 'members', 'attendance', 'attfix'].every(c => got.has(c))) return;
      S.members.forEach(m => { const r = m.status === 'ok' && S.roster.find(x => x.id === m.rid); if (!r) return; const n = sum(r)[2]; if (n !== (m.absent || 0) && sent[m.id] !== n) { sent[m.id] = n; F.updateDoc(D('members', m.id), { absent: n }).catch(e => { delete sent[m.id]; console.error(e); }); } }); }, 1500); };
    const drawAtt = () => {
      pushAbs();
      const t = Date.now(), on = Object.entries(cfg?.weeks ?? {}).find(([, x]) => x.open.toMillis() <= t && t <= x.close.toMillis());
      paint('ab', `<p>${!cfg?.weeks || !Object.keys(cfg.weeks).length ? '수업 일정 메뉴에서 날짜를 입력하면 그날 로그인한 학생이 자동으로 출석 처리됩니다.' : on ? `<b>${on[0]}주차 출석을 받는 중입니다.</b>` : '지금은 출석 시간이 아닙니다.'}</p><div class="opts"><button type="button" data-code="toggle" aria-pressed="${!!cfg?.codeOn}">출석 번호 확인 ${cfg?.codeOn ? '켜짐' : '꺼짐'}</button>${cfg?.codeOn ? '<button type="button" data-code="new">새 번호 만들기</button>' : ''}</div><p class="note">${cfg?.codeOn ? '화면에 표시된 번호를 입력한 학생만 출석으로 처리됩니다. 수업마다 새 번호를 만드세요.' : '꺼져 있으면 강의실 밖에서 로그인해도 출석으로 처리됩니다.'}</p>${cfg?.codeOn && secret ? `<p class="code">${esc(secret)}</p>` : ''}`);
      const many = S.roster.map(r => [r, sum(r)[2]]).filter(x => x[1] >= 3).sort((a, b) => b[1] - a[1]);
      const warn = `<p><b>6주 이상 결석하면 성적과 상관없이 F입니다.</b> 공결은 결석 수에 포함하지 않습니다. LMS 공식 기록과 다르면 칸을 눌러 수정해 주세요.</p>${many.length ? `<p class="wait">${many.map(([r, n]) => `${esc(r.name)} ${n}주${n >= 6 ? ' (F)' : n === 5 ? ' (한 번 더 결석하면 F)' : ''}`).join(', ')}</p>` : ''}`;
      paint('ag', !S.roster.length ? '<p>수강생 명단을 올리면 출석부가 나옵니다.</p>' : `${warn}<p class="tag">○ 출석, △ 지각, × 결석, 공 공결. 칸을 누르면 수정할 수 있습니다. 직접 수정한 칸에는 밑줄이 표시됩니다.</p><div class="scroll"><table class="att"><thead><tr><th>번호</th><th>학번</th><th>이름</th><th>국적</th>${weeks15.map(w => `<th>${w}</th>`).join('')}<th>출석</th><th>지각</th><th>결석</th></tr></thead><tbody>${roster().map(r => { const n = sum(r); return `<tr><td>${r.no}</td><td>${esc(r.sid || '없음')}</td><td>${esc(r.name)}${S.members.some(m => m.rid === r.id) ? '' : ' <small>등록 전</small>'}</td><td>${esc(r.nation)}</td>${weeks15.map(w => { const s = state(r, w); return `<td><button type="button" data-cell="${w}_${r.id}" class="${S.attfix.some(x => x.id === `w${w}_${r.id}` && !x.auto) ? 'fixed' : ''} ${s}" aria-label="${esc(r.name)} ${w}주차 ${ST[s]?.[1] ?? '기록 없음'}">${ST[s]?.[0] ?? '·'}</button></td>`; }).join('')}<td>${n[0]}</td><td>${n[1]}</td><td>${n[2] >= 6 ? `<mark>${n[2]} F</mark>` : n[2] === 5 ? `<mark>${n[2]} 마지막 경고</mark>` : n[2] >= 3 ? `${n[2]} 주의` : n[2]}</td></tr>`; }).join('')}</tbody></table></div><div class="opts"><button type="button" data-csv="att">출석부 CSV</button></div>`);
      const r = pick && S.roster.find(x => x.id === pick.r); paint('fx', r ? `<div class="card"><p><b>${esc(r.name)}</b> ${pick.w}주차</p><div class="opts">${Object.entries(ST).map(([k, v]) => `<button type="button" data-fix="${k}">${v[1]}</button>`).join('')}<button type="button" data-fix="auto">자동 기록대로</button><button type="button" data-fix="close">닫기</button></div></div>` : '');
    };
    // 조 편성: 교수가 명단(roster)에 정한 조가 기준이고, 연결된 학생의 조도 같이 바뀜. 학생에게는 이름과 조장만 공개
    let draft = {}, tpub = null;
    // 순번이 1부터 빠짐없이 정해진 조만 순번대로 공개함. 발표자와 백업은 이 순번으로 정해짐
    const ordOk = (ros, t) => { const l = ros.filter(r => r.team === t).map(r => r.ord || 0).sort((a, b) => a - b); return l.length > 0 && l.every((x, i) => x === i + 1); };
    const pubDoc = (ros, mem) => { const teams = {}, ord = {}; const add = (t, n, l) => { if (t) (teams[t] ??= []).push({ n, l: !!l }); };
      for (const [t] of nine) ord[t] = ordOk(ros, t);
      [...ros].sort((a, b) => a.team === b.team && ord[a.team] ? a.ord - b.ord : !!b.lead - !!a.lead || a.no - b.no).forEach(r => add(r.team, r.name, r.lead)); for (const t in teams) if (ord[t]) teams[t] = ros.filter(r => r.team === +t).sort(by('ord')).map(r => ({ n: r.name, l: !!r.lead }));
      mem.filter(m => m.status === 'ok' && !isTest(m) && !ros.some(r => r.id === m.rid)).forEach(m => { add(m.team, m.name); ord[m.team] = false; }); return { on: true, teams, ord, at: now() }; };
    const commitTeams = (over, mOver = {}) => { const b = F.writeBatch(db), ros = S.roster.map(r => ({ ...r, ...over[r.id] })), mo = { ...mOver };
      const mem = S.members.map(m => { const x = { ...m, ...mo[m.id] }, r = ros.find(r => r.id === x.rid); if (x.status === 'ok' && r?.team != null && r.team !== x.team) { mo[m.id] = { ...mo[m.id], team: r.team }; x.team = r.team; } return x; });
      Object.entries(over).forEach(([i, o]) => Object.keys(o).length && b.update(D('roster', i), o)); Object.entries(mo).forEach(([i, o]) => b.update(D('members', i), o)); if (tpub?.on) b.set(D('settings', 'teams'), pubDoc(ros, mem)); return b.commit(); };
    const setDraft = (i, o) => { const r = S.roster.find(x => x.id === i), d = { ...draft[i], ...o }; for (const k in d) if ((r[k] ?? (k === 'team' ? 0 : k === 'lead' ? false : '')) === d[k]) delete d[k]; if (Object.keys(d).length) draft[i] = d; else delete draft[i]; };
    const drafted = () => S.roster.map(r => ({ ...r, team: r.team ?? 0, ...draft[r.id] })).sort(by('no'));
    const move = (i, t) => { if (drafted().find(x => x.id === i)?.team !== t) setDraft(i, { team: t, lead: false }); drawTeams(); };
    // 역량 설문 결과: 승인된 학생만. 새 접근 규칙을 게시하기 전에는 읽지 못함
    let sk = {}, skOff = false; stops.push(F.onSnapshot(C('skills'), s => { sk = Object.fromEntries(s.docs.map(d => [d.id, d.data()])); drawTeams(); }, e => { console.warn(e.code); skOff = true; drawSk(); }));
    const skLine = m => { const x = m && sk[m.id]; return x ? `<br><small class="sk"><span>코딩 ${x.a[0] + 1}/4, 영어 ${x.a[1] + 1}/4</span> ${two(SKILLS[2][1][x.a[2]] || ['', ''])}<br><span>희망 연구 방법 1순위</span>: ${two(METHODS[x.m[0]]?.t || ['', ''])}</small>` : ''; };
    const drawSk = () => { const ok = S.members.filter(m => m.status === 'ok'), l = ok.filter(m => sk[m.id]), no = ok.filter(m => !sk[m.id]);
      paint('sks', `<details id="skd"><summary>역량·희망 주제 설문: ${l.length} / ${ok.length}명 응답</summary>${skOff ? '<p>새 접근 규칙을 게시해야 설문을 받을 수 있습니다.</p>' : `<div class="opts"><button type="button" data-tog="skills" aria-pressed="${!!flags.skills}">${flags.skills ? '받는 중 (누르면 마감)' : '학생 화면에 열기'}</button><button type="button" data-csv="skills">설문 CSV</button></div><p class="note">1주차 수업에서 설문 단계로 넘어가면 자동으로 열립니다. 본인과 교수만 볼 수 있으며, 답은 아래 조 편성의 이름 밑에도 표시됩니다.</p>${no.length ? `<p>미응답: ${no.map(m => esc(m.name)).join(', ')}</p>` : ''}${SKILLS.map(([q, o], i) => `<h3>${two(q)}</h3>${o.map((t, j) => `<p class="tag">${two(t)} <span>${l.filter(m => sk[m.id].a[i] === j).length}명</span></p>`).join('')}`).join('')}<h3>희망하는 연구 방법</h3>${METHODS.map((t, j) => `<p class="tag">${two(t.t)} <span>1순위 ${l.filter(m => sk[m.id].m[0] === j).length}명, 2~3순위 ${l.filter(m => sk[m.id].m.indexOf(j) > 0).length}명</span></p>`).join('')}${l.some(m => sk[m.id].text) ? `<h3>연구해 보고 싶은 주제</h3><ul class="list">${l.filter(m => sk[m.id].text).map(m => `<li><b>${esc(m.name)}</b> <span dir="auto" data-raw>${esc(sk[m.id].text)}</span></li>`).join('')}</ul>` : ''}`}</details>`); };
    const drawTeams = () => { drawSk(); Object.keys(draft).forEach(i => S.roster.some(r => r.id === i) || delete draft[i]); const l = drafted(), n = Object.keys(draft).length, none = l.filter(r => !r.team).length; badge('teams', S.roster.length ? none : 0);
      if (!S.roster.length) { paint('th', '<p>출석부에서 수강생 명단을 먼저 올려 주세요.</p>'); return paint('tb', ''); }
      paint('th', `<p>모두 ${l.length}명${none ? `, 조가 없는 학생 ${none}명` : ''}. 이름을 끌어 다른 조에 놓거나 조 번호를 바꾸고 저장합니다.</p><div class="opts"><button type="button" class="go" data-team="save" ${n ? '' : 'disabled'}>${n ? `바꾼 ${n}명 저장` : '저장됨'}</button>${n ? '<button type="button" data-team="reset">변경 취소</button>' : ''}<button type="button" data-team="show" aria-pressed="${!!tpub?.on}" ${n ? 'disabled' : ''}>학생에게 ${tpub?.on ? '공개 중' : '공개하기'}</button><button type="button" data-csv="teams">조 편성 CSV</button></div><p class="note">학생에게는 조 번호, 이름, 조장만 보입니다. 이미 제출한 과제와 평가는 당시 조의 기록으로 남습니다.</p>`);
      paint('tb', `<div class="board">${[...(none ? [0] : []), 1, 2, 3, 4, 5, 6, 7, 8, 9].map(t => { const g = l.filter(r => r.team === t), nat = {}; g.forEach(r => nat[r.nation || '국적 없음'] = (nat[r.nation || '국적 없음'] ?? 0) + 1); const cap = t === 1 || t === 6 ? 4 : 3, top = Math.max(0, ...Object.values(nat)); const tips = !t || !g.length ? [] : [g.length !== cap && `권장 인원은 ${cap}명입니다`, nat['한국'] > 1 && '한국 학생이 2명 이상입니다', top > cap - 1 && `같은 국적은 ${cap - 1}명까지 권장합니다`, g.some(r => r.memo) && !g.some(r => /^컴퓨터/.test(r.memo ?? '')) && '컴퓨터 계열 학생이 없습니다'].filter(Boolean);
        const ex = S.members.filter(m => m.status === 'ok' && m.team === t && !S.roster.some(r => r.id === m.rid));
        return `<article class="card" data-drop="${t}"><h3>${t ? `${t}조` : '조 미정'} <small>${g.length}명</small></h3><p class="tag">${Object.entries(nat).map(([k, v]) => `${esc(k)} ${v}`).join(', ') || '비어 있음'}</p>${tips.length ? `<p class="done">확인: ${tips.join(', ')}</p>` : ''}<ul class="list">${g.map(r => `<li draggable="true" data-rid="${r.id}" class="${draft[r.id] ? 'moved' : ''}"><div><b>${esc(r.name)}</b>${r.ko ? ` <small>${esc(r.ko)}</small>` : ''}${r.lead ? ' <b class="done">조장</b>' : ''}<br><small>${esc([r.sid, r.nation].filter(Boolean).join(', '))}${r.memo ? `<br>${esc(r.memo)}` : ''}</small>${skLine(S.members.find(m => m.rid === r.id && m.status === 'ok'))}</div><div class="acts">${t ? `<button type="button" data-lead="${r.id}" aria-pressed="${!!r.lead}" aria-label="${esc(r.name)} 조장">조장</button>` : ''}${sel('tt' + r.id, [[0, '미정'], ...nine.map(([a]) => [a, a + '조'])], t).replace('<select', `<select aria-label="${esc(r.name)} 조"`)}</div></li>`).join('')}${ex.map(m => `<li><div>${esc(m.name)} <small>명단에 연결 안 됨</small></div></li>`).join('')}</ul></article>`; }).join('')}</div>`); };
    const match = list => { const used = new Set(), same = (x, r) => norm(x.name) === norm(r.name) && (!x.sid || !r.sid || x.sid === r.sid) && (!x.ko || !r.ko || x.ko === r.ko);
      list.forEach(r => { const free = S.roster.filter(x => !used.has(x.id)), old = (r.sid && find1(free, x => x.sid === r.sid)) || find1(free, x => same(x, r)) || find1(free, x => same(x, r) && x.no === r.no); if (old) { used.add(old.id); r.id = old.id; r.sid ||= old.sid; } }); return used; };
    $('tfile').onchange = async () => { const f = $('tfile').files[0]; if (!f) return; try { const list = toRoster(await readTable(f)); if (!list.some(r => r.team)) throw Error('team'); match(list); draft = {}; const hit = list.filter(r => r.id), miss = list.filter(r => !r.id), left = S.roster.filter(r => !hit.some(x => x.id === r.id));
        hit.forEach(r => setDraft(r.id, { team: r.team, lead: !!r.lead && !!r.team, ...(r.memo == null ? {} : { memo: r.memo }) })); $('td').open = false;
        $('tp').innerHTML = `<p><b>${hit.length}명의 편성을 읽었습니다.</b> 아래에서 확인하고 필요하면 수정한 뒤 저장하세요.</p>${miss.length ? `<p>명단에서 찾지 못한 이름: ${miss.map(r => esc(r.name)).join(', ')}</p>` : ''}${left.length ? `<p>파일에 없는 학생: ${left.map(r => esc(r.name)).join(', ')}</p>` : ''}`; drawTeams();
      } catch (x) { console.error(x); $('tp').innerHTML = '<p>파일을 읽지 못했습니다. 첫 줄에 "이름"과 "조" 칸이 있고 조가 1부터 9까지의 숫자인지 확인해 주세요.</p>'; } $('tfile').value = ''; };
    const newCode = () => String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, '0');
    const setAtt = (o, en, ko) => run(null, () => F.setDoc(D('settings', 'att'), { codeOn: false, weeks: {}, ...cfg, ...o }), en, ko);
    // 일정: 저장한 값이 없으면 course.js의 임시값을 넣어 둠
    const utc = d => new Date(d + 'T00:00:00Z'), addDays = (d, n) => new Date(+utc(d) + n * 864e5).toISOString().slice(0, 10), DOW = ['일', '월', '화', '수', '목', '금', '토'];
    const windows = (days, s, f, l) => { const W = {}; for (const w in days) { const d = days[w], a = +new Date(`${d}T${s}:00+09:00`); W[w] = { d, open: new Date(a - 9e5), late: new Date(a + l * 6e4), close: new Date(`${d}T${f}:00+09:00`) }; } return W; };
    const names = () => weeks15.forEach(w => { const v = $('d' + w).value; $('dw' + w).textContent = v ? `(${DOW[utc(v).getUTCDay()]})` : '휴강'; });
    const refill = v => { $('a4').value = utc(v).getUTCDay(); weeks15.forEach(w => { $('d' + w).value = addDays(v, 7 * (w - 1)); dirty.add('d' + w); }); dirty.add('a0'); names(); };
    const openDays = c => ({ start: c.start, end: c.end, temp: !!c.temp, room: c.room ?? COURSE.schedule.room, weeks: Object.fromEntries(Object.entries(c.weeks).map(([w, x]) => [w, x.d])) });
    // 로그인하지 않은 사람도 보는 날짜. 이 문서에는 일정만 들어감
    let pubErr = false; const publish = async c => { const json = JSON.stringify(openDays(c)); try { const o = await F.getDoc(D('public', 'schedule')); if (o.data()?.json !== json) await F.setDoc(D('public', 'schedule'), { json }); pubErr = false; } catch (e) { console.warn(e); pubErr = true; } drawSched(); };
    const drawSched = () => paint('st', `${cfg?.temp ? '<p><mark>임시값</mark> 첫 수업일은 아직 확인되지 않은 값입니다. 강의실도 임시로 입력한 값입니다. 맞으면 그대로 <b>일정 저장</b>을 누르세요.</p>' : ''}${pubErr ? '<p><b>로그인한 화면과 출석에만 반영됩니다.</b> 전체 공개 첫 화면의 날짜까지 바꾸려면 Firebase 규칙을 한 번 다시 게시해야 합니다.</p>' : ''}`);
    let seeded = false; watch(D('settings', 'att'), s => { cfg = s.data();
      // 임시값은 교수가 저장한 적이 없는 값이므로 course.js가 바뀌면 따라 바꿈
      const b0 = COURSE.schedule, stale = cfg?.temp && !seeded && ['start', 'end', 'room', 'temp'].some(k => cfg[k] !== b0[k]);
      if (stale || !cfg?.weeks || !Object.keys(cfg.weeks).length) { if (!seeded && !s.metadata.fromCache) { seeded = true; const b = COURSE.schedule; F.setDoc(D('settings', 'att'), { codeOn: false, ...cfg, start: b.start, end: b.end, room: b.room, lateMin: 10, temp: !!b.temp, weeks: windows(Object.fromEntries(weeks15.map(w => [w, addDays(b.first, 7 * (w - 1))])), b.start, b.end, 10) }).catch(lost); } drawAtt(); return; }
      ['start', 'end', 'lateMin'].forEach((k, i) => { if (cfg[k] != null && !dirty.has('a' + (i + 1))) $('a' + (i + 1)).value = cfg[k]; }); weeks15.forEach(w => { if (!dirty.has('d' + w)) $('d' + w).value = cfg.weeks[w]?.d ?? ''; });
      const d1 = $('d1').value || Object.values(cfg.weeks).map(x => x.d).sort()[0]; if (!dirty.has('a0')) { $('a0').value = d1; $('a4').value = utc(d1).getUTCDay(); } if (!dirty.has('a5')) $('a5').value = cfg.room ?? b0.room; names(); setSchedule(openDays(cfg)); drawRun(); if (!s.metadata.hasPendingWrites) publish(cfg); drawSched(); drawAtt(); draw.quizzes(); });
    watch(D('secrets', 'att'), s => { secret = s.data()?.code ?? ''; drawAtt(); });
    every(60000, drawAtt);
    $('a0').onchange = () => { if ($('a0').value) refill($('a0').value); };
    $('a4').onchange = () => { const v = $('a0').value; if (!v) return; const w = +$('a4').value, k = utc(v).getUTCDay(); $('a0').value = addDays(v, (w || 7) - (k || 7)); refill($('a0').value); };
    weeks15.forEach(w => { $('d' + w).onchange = names; });
    $('ap').onsubmit = async e => { e.preventDefault(); const s = $('a1').value, f = $('a2').value, l = +$('a3').value; if (f <= s) return say('Check the times.', '끝 시각이 시작보다 늦어야 합니다.', 1);
      const days = {}; weeks15.forEach(w => { const d = $('d' + w).value; if (d) days[w] = d; });
      const ds = Object.values(days); if (!ds.length) return say('Add dates.', '날짜를 하나 이상 입력해 주세요.', 1); if (new Set(ds).size < ds.length) return say('Dates repeat.', '같은 날짜가 두 번 들어 있습니다.', 1);
      const W = windows(days, s, f, l), old = cfg?.weeks ?? {};
      // 이미 기록된 출석은 고치기 전 기준의 출석/지각으로 굳혀 둠 (auto: 교수가 손으로 고친 것이 아님)
      const keep = S.attendance.flatMap(a => { const r = S.members.find(m => m.id === a.uid)?.rid; return r && S.roster.some(x => x.id === r) && +old[a.week]?.late?.toDate() !== +W[a.week]?.late && !S.attfix.some(x => x.id === `w${a.week}_${r}`) ? [[a.week, r, state({ id: r }, a.week)]] : []; });
      if (await run(e.submitter, async () => { for (let i = 0; i < Math.max(1, keep.length); i += 400) { const b = F.writeBatch(db); keep.slice(i, i + 400).forEach(([w, r, st]) => b.set(D('attfix', `w${w}_${r}`), { week: w, rid: r, state: st, auto: true, at: now() })); if (i + 400 >= keep.length) b.set(D('settings', 'att'), { codeOn: false, ...cfg, start: s, end: f, room: $('a5').value.trim(), lateMin: l, temp: false, weeks: W }); await b.commit(); } }, 'Saved.', '수업 일정을 저장했습니다.')) { clean('a0', 'a1', 'a2', 'a3', 'a4', 'a5', ...weeks15.map(w => 'd' + w)); } };
    let next = null;
    $('rf').onchange = async () => { const f = $('rf').files[0]; next = null; if (!f) return; try {
      const list = toRoster(await readTable(f)); if (!list.length) throw Error('empty'); const used = match(list);
      const gone = S.roster.filter(x => !used.has(x.id)), nat = {}; list.forEach(r => nat[r.nation || '국적 없음'] = (nat[r.nation || '국적 없음'] ?? 0) + 1); next = { list, gone };
      $('rp').innerHTML = `<p><b>${list.length}명</b>을 읽었습니다. ${Object.entries(nat).map(([k, v]) => `${esc(k)} ${v}명`).join(', ')}</p><p>학번이 빈 학생 ${list.filter(r => !r.sid).length}명, 새로 들어오는 학생 ${list.filter(r => !r.id).length}명</p>${gone.length ? `<p><b>명단에서 빠지는 학생 ${gone.length}명:</b> ${gone.map(x => esc(x.name)).join(', ')}</p>` : ''}<button type="button" class="go" id="rgo">이 명단으로 바꾸기</button>`;
      $('rgo').onclick = async ev => { const b = F.writeBatch(db), ros = next.list.map(({ id, ...r }) => { const o = S.roster.find(x => x.id === id); ['team', 'lead', 'memo', 'ord'].forEach(k => { if (r[k] == null && o?.[k] != null) r[k] = o[k]; }); const ref = id ? D('roster', id) : F.doc(C('roster')); b.set(ref, r); return { ...r, id: ref.id }; }); next.gone.forEach(x => b.delete(D('roster', x.id)));
        const mem = S.members.map(m => { const t = ros.find(r => r.id === m.rid)?.team; if (m.status === 'ok' && t != null && t !== m.team) { b.update(D('members', m.id), { team: t }); return { ...m, team: t }; } return m; }); if (tpub?.on) b.set(D('settings', 'teams'), pubDoc(ros, mem)); if (await run(ev.target, () => b.commit(), 'Saved.', '명단을 저장했습니다.')) { $('rp').innerHTML = ''; $('rf').value = ''; $('ar').open = false; } };
    } catch (x) { console.error(x); $('rp').innerHTML = '<p>파일을 읽지 못했습니다. 첫 줄에 "이름"과 "학번" 칸이 있는 xlsx나 CSV인지 확인해 주세요.</p>'; } };
    // 문항은 열기 전에는 keys에만 있고, 열 때 quizzes에 만들어짐
    let needAns = () => {}, needRev = () => {}, rvw = 0; const curW = () => (run1?.on ? run1.week : COURSE.currentWeek) || 1, qopenW = (w, l) => qshow[w] ?? (l.some(q => q.week === w && q.open) || w === [...new Set(l.map(q => q.week))].sort((a, b) => (b === curW()) - (a === curW()) || a - b)[0]);
    // 학생별 점수표: 펼쳤을 때만 마감한 문항의 답을 읽고, 한 번 읽은 문항은 다시 읽지 않음. 점수에는 퀴즈만 넣고 여는 문항은 따로 셈
    let sc = {}, scBusy = null, scAt = null, scErr = false;
    const scQ = () => allQ().filter(q => q.at0 && !q.open && S.keys.some(k => k.id === q.id && k.answer != null)).sort((a, b) => a.week - b.week || (b.kind === 'o') - (a.kind === 'o') || (a.no ?? 99) - (b.no ?? 99)), scMain = q => q.kind !== 'o' && !selfQ(q);
    const loadSc = () => scBusy ??= (async () => { await null; try { const ids = scQ().map(q => q.id).filter(i => !sc[i]); for (let i = 0; i < ids.length; i += 30) { const c = ids.slice(i, i + 30), l = rows(await F.getDocs(F.query(C('answers'), F.where('quiz', 'in', c)))), still = scQ().map(q => q.id); c.forEach(x => { if (still.includes(x)) sc[x] = Object.fromEntries(l.filter(a => a.quiz === x).map(a => [a.uid, a.choice])); }); } scErr = false; } catch (e) { scErr = true; lost(e); } finally { scBusy = null; } })();
    const scRows = () => { const ok = S.members.filter(m => m.status === 'ok'), at = new Set(S.roster.map(r => r.id)); return [...roster().map(r => { const m = ok.find(m => m.rid === r.id); return { id: r.id, r, m, no: r.no, sid: r.sid || m?.sid || '', name: r.name, team: r.team || m?.team || '', memo: m ? '' : '등록 전' }; }), ...ok.filter(m => !at.has(m.rid)).sort((a, b) => isTest(a) - isTest(b)).map(m => ({ id: m.id, m, no: '', sid: m.sid, name: m.name, team: m.team || '', memo: isTest(m) ? '연습 계정' : '명단 연결 안 됨' }))]; };
    const tally = (x, l) => { const a = l.map(q => [x.m ? sc[q.id]?.[x.m.id] : undefined, S.keys.find(k => k.id === q.id)?.answer]); return { n: l.length, ok: a.filter(y => y[0] != null && y[0] === y[1]).length, no: a.filter(y => y[0] == null).length }; }, pct = t => t.n ? Math.round(t.ok / t.n * 100) + '%' : '';
    const drawSc = () => { S.quizzes.forEach(q => { if (q.open) delete sc[q.id]; }); if (!$('qsd').open) return; const l = scQ(), wait = l.some(q => !sc[q.id]);
      if (wait && !scErr) loadSc().then(drawSc);
      if (!l.length || wait) { paint('qsx', ''); return paint('qst', !l.length ? '<p>아직 마감한 문항이 없습니다. 문항을 마감하면 여기에 점수가 나옵니다.</p>' : scErr ? '<p>불러오지 못했습니다.</p><button type="button" data-screload="1">다시 불러오기</button>' : '<p>불러오는 중입니다.</p>'); }
      const main = l.filter(scMain), op = l.filter(q => q.kind === 'o'), ws = [...new Set(l.map(q => q.week))], R = scRows(), AS = { x: '결석', e: '공결', l: '지각' };
      paint('qst', `<p class="tag">맞힌 수/문항 수입니다. 마감한 퀴즈만 점수에 넣고, 여는 문항은 따로 세며, 연습과 복습은 넣지 않습니다.</p><p class="note">정답률은 답하지 않은 문항까지 모두 넣어 계산합니다. 결석과 공결은 표시만 하고 점수는 조정하지 않습니다. 칸을 누르면 문항별 답이 보입니다.</p><div class="scroll"><table class="att sc"><thead><tr><th>번호</th><th>학번</th><th>이름</th><th>조</th>${ws.map(w => `<th>${w}주</th>`).join('')}<th>합계</th><th>정답률</th><th>미응답</th><th>여는 문항</th></tr></thead><tbody>${R.map(x => { const t = tally(x, main), o = tally(x, op); return `<tr><td>${x.no}</td><td>${esc(x.sid || '없음')}</td><td><span data-raw>${esc(x.name)}</span>${x.memo ? ` <small>${x.memo}</small>` : ''}</td><td>${x.team}</td>${ws.map(w => { const c = tally(x, main.filter(q => q.week === w)), a = x.r ? AS[state(x.r, w)] : ''; return `<td><button type="button" data-sc="${w}_${x.id}" aria-label="${esc(x.name)} ${w}주차"><b>${!c.n ? '·' : c.no === c.n ? '-' : `${c.ok}/${c.n}`}</b>${c.no && c.no < c.n ? `<small>미응답 ${c.no}</small>` : c.n && c.no === c.n && !a ? '<small>미응답</small>' : ''}${a ? `<small>${a}</small>` : ''}</button></td>`; }).join('')}<td><b>${t.ok}/${t.n}</b></td><td>${pct(t)}</td><td>${t.no}</td><td>${o.ok}/${o.n}</td></tr>`; }).join('')}</tbody></table></div><div class="opts"><button type="button" data-csv="scores">퀴즈 점수 CSV</button></div>`);
      const x = scAt && R.find(y => y.id === scAt.i); paint('qsx', !x ? '' : `<div class="card"><p><b data-raw>${esc(x.name)}</b> ${scAt.w}주차</p><ul class="list">${l.filter(q => q.week === scAt.w).map(q => { const a = x.m ? sc[q.id]?.[x.m.id] : undefined, k = S.keys.find(k => k.id === q.id), ot = i => esc(k.ko?.o?.[i] || q.options[i]); return `<li><small>${KN[q.kind] ?? '퀴즈'}</small> ${a == null ? '<mark>미응답</mark>' : a === k.answer ? '<b>맞음</b>' : '<mark>틀림</mark>'}<br><span data-raw>${esc(k.ko?.q || q.q)}</span>${a == null || a === k.answer ? '' : `<br><small>고른 답</small> <span data-raw>${a + 1}. ${ot(a)}</span>`}<br><small>정답</small> <span data-raw>${k.answer + 1}. ${ot(k.answer)}</span></li>`; }).join('')}</ul><button type="button" data-sc="">닫기</button></div>`); };
    $('qsd').addEventListener('toggle', drawSc);
    let moved = false; const qshow = {}, allQ = () => [...S.quizzes, ...S.keys.filter(k => k.q && !S.quizzes.some(q => q.id === k.id)).map(k => ({ ...k, open: false, at0: false }))].map(q => { const k = S.keys.find(x => x.id === q.id); return { ...q, kind: k?.kind, no: k?.no, orig: k?.orig, ed: k?.ed, kind: k?.kind ?? q.kind }; });
    // 여는 시점: 그 주 수업 시작 시각이 지났거나, 그 주 수업을 진행 중이거나, 교수가 미리 열기를 허용했을 때만 엶. 시작 시각은 출석을 여는 시각(15분 전)에서 셈함
    let qedit = '', qnew; const ZF = ['zq', 'zo', 'za', 'ze', 'zk', 'zr', 'zp', 'zt', 'zv', 'zn', 'zs'], KN = { o: '여는 문항', p: '연습', r: '복습' }, step1 = () => run1?.on ? `${run1.week}-${run1.step}` : 'off'; const qStart = w => { const t = cfg?.weeks?.[w]?.open?.toMillis?.(); return t ? t + 9e5 : 0; }, qFree = w => !!flags.early?.[w] || !!(run1?.on && run1.week === w) || !!qStart(w) && Date.now() >= qStart(w);
    const qWhen = w => qStart(w) ? new Date(qStart(w)).toLocaleString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Seoul' }) : '';
    const qStop = w => qFree(w) ? false : (say('Locked until class starts.', '수업이 시작되기 전이라 열지 않았습니다. 미리 열려면 그 주의 여는 시점을 변경해 주세요.', 1), draw.quizzes(), true);
    // 올린 그림은 가로 1000픽셀, 약 90KB 이하로 줄여 저장함. SVG는 작으면 그대로 둠
    const shrink = async f => { if (/svg/.test(f.type)) { const t = await f.text(); if (t.length <= 25000 && picUrl(t)) return t; } const u = URL.createObjectURL(f); try { const im = new Image(); im.src = u; await im.decode(); for (let w = Math.min(1000, im.naturalWidth || 1000), q = .85; ; w *= .85, q = Math.max(.6, q - .06)) { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(w * (im.naturalHeight || 1) / (im.naturalWidth || 1)); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); const d = c.toDataURL('image/jpeg', q); if (d.length < 120000 || w < 200) return d; } } finally { URL.revokeObjectURL(u); } };
    const tvNow = () => tvList(flags.tvq, run1, S.quizzes.filter(q => q.open)), tvSet = (x, ids, id) => x.set(D('settings', 'class'), { tvq: { k: step1(), ids, id } }, { merge: true });
    const vidOn = i => flags.vid?.q === i && flags.vid.k === step1();
    const openQs = l => { const x = F.writeBatch(db), t = l.filter(q => q.kind !== 'r' && (!run1?.on || q.week === run1.week)).sort(qord), on = S.quizzes.filter(q => q.open); if (t.length) { const a = tvList(flags.tvq, run1, on), ids = [...new Set([...(on.some(q => a.ids.includes(q.id)) ? a.ids : []), ...t.map(q => q.id)])]; tvSet(x, ids, t[0].id); } l.forEach(q => x.set(D('quizzes', q.id), { week: q.week, q: q.q, options: q.options, open: true, at0: true, at: now(), ...(q.kind ? { kind: q.kind } : {}), ...(q.no != null ? { no: q.no } : {}), ...(q.pic ? { pic: q.pic, alt: q.alt || '' } : {}), ...(q.ko?.q ? { ko: q.ko } : {}) })); return x.commit(); };
    const summary = q => /^\s*summary\s*[:：]/i.test(q.text ?? '');
    const draw = {
      members() { badge('members', S.members.filter(m => m.status !== 'ok').length); const w = S.members.filter(m => m.status !== 'ok'), o = S.members.filter(m => m.status === 'ok').sort(by('name')).sort(by('team'));
        const line = (m, ok) => { const g = !ok && guess(m), l = S.roster.find(r => r.id === m.rid); return `<li class="mem"><div><b>${esc(m.name)}</b> <span>${esc(m.sid || '학번 없음')}</span>${m.sid && S.members.some(x => x !== m && x.sid === m.sid) ? ' <mark>학번 중복</mark>' : ''}<br><small>${esc(m.email)}</small></div>
          <label for="mt${m.id}"><span>조</span>${sel('mt' + m.id, [[0, '미정'], ...nine], g?.team || m.team)}${g?.team && g.team !== m.team ? `<small>${m.team ? `학생이 선택한 조 ${m.team}` : '학생이 조를 선택하지 않음'}</small>` : ''}</label>
          <label for="ml${m.id}"><span>수강생 명단</span>${sel('ml' + m.id, [['', '연결 안 됨'], ...S.roster.filter(r => r.id === m.rid || !S.members.some(x => x.rid === r.id)).sort(by('no')).map(r => [r.id, esc(`${r.no}. ${r.name}`)])], m.rid ?? (ok ? '' : g?.id ?? ''))}${l?.sid && l.sid !== m.sid ? '<mark>학번 다름</mark>' : ''}</label>
          <div class="opts">${ok ? '' : `<button type="button" class="go" data-ok="${m.id}">승인</button>`}<button type="button" data-kick="${m.id}">${ok ? '명단에서 제외' : '거절'}</button>${isTest(m) ? `<button type="button" data-wipe="${m.id}">연습 기록까지 삭제</button>` : ''}</div></li>`; };
        const tab = (l, ok) => `<ul class="list">${l.map(m => line(m, ok)).join('')}</ul>`;
        paint('pm', `<h3>승인 대기 ${w.length}명</h3>${w.length ? tab(w) : '<p>기다리는 학생이 없습니다.</p>'}<details><summary>등록한 학생 ${o.length}명</summary>${tab(o, 1)}</details>`); },
      quizzes() { // 예전에 만든, 아직 열지 않은 문항은 학생이 읽을 수 없는 keys로 옮김
        const old = S.quizzes.filter(q => !q.open && !q.at0); if (old.length && got.has('quizzes') && got.has('keys') && !moved) { moved = true; const x = F.writeBatch(db); old.forEach(q => { x.set(D('keys', q.id), { week: q.week, q: q.q, options: q.options, at: q.at ?? now() }, { merge: true }); x.delete(D('quizzes', q.id)); }); x.commit().catch(e => { moved = false; console.error(e); }); }
        const l = allQ(), cur = curW(), ws = [...new Set(l.map(q => q.week))].sort((a, b) => (b === cur) - (a === cur) || a - b);
        needAns(); const ef = (q, k) => `<article class="card"><div class="form"><label for="zq${q.id}">문제<textarea id="zq${q.id}" rows="3" maxlength="500">${esc(q.q)}</textarea></label><label for="zo${q.id}">보기 (한 줄에 하나, 2~6개)<textarea id="zo${q.id}" rows="${q.options.length + 1}">${esc(q.options.join('\n'))}</textarea></label><label for="za${q.id}">정답 번호<input id="za${q.id}" type="number" min="1" max="6" value="${k.answer + 1}"></label><label for="ze${q.id}">해설 (영어)<textarea id="ze${q.id}" rows="2" maxlength="1000">${esc(k.ex?.[0])}</textarea></label><label for="zk${q.id}">해설 (한국어)<textarea id="zk${q.id}" rows="2" maxlength="1000">${esc(k.ex?.[1])}</textarea></label><label for="zr${q.id}">한국어 문제 (교수 화면용)<textarea id="zr${q.id}" rows="2" maxlength="500">${esc(k.ko?.q)}</textarea></label><label for="zp${q.id}">한국어 보기 (한 줄에 하나)<textarea id="zp${q.id}" rows="${q.options.length + 1}">${esc(k.ko?.o?.join('\n'))}</textarea></label>${qpic({ pic: qnew ?? k.pic, alt: k.alt })}<label for="zf${q.id}">그림 변경 (사진, PNG, SVG)<input id="zf${q.id}" type="file" accept="image/*"></label>${qnew ?? k.pic ? '<div class="opts"><button type="button" data-qnopic="1">그림 삭제</button></div>' : ''}<label for="zt${q.id}">그림 설명 (영어, 정답이 드러나지 않게)<input id="zt${q.id}" maxlength="300" value="${esc(k.alt)}"></label><label for="zv${q.id}">참고 영상 YouTube 주소 (마감한 뒤에만 보임)<input id="zv${q.id}" maxlength="300" value="${k.vid?.id ? esc('https://youtu.be/' + k.vid.id) : ''}"></label><label for="zn${q.id}">영상 제목<input id="zn${q.id}" maxlength="200" value="${esc(k.vid?.t)}"></label><label for="zs${q.id}">영상 시작 (초)<input id="zs${q.id}" type="number" min="0" value="${+k.vid?.s || 0}"></label></div><div class="opts"><button type="button" class="go" data-qsave="${q.id}">수정 내용 저장</button><button type="button" data-qedit="">취소</button></div></article>`;
        const one = q => { const a = S.answers.filter(x => x.quiz === q.id), k = S.keys.find(x => x.id === q.id), ka = k?.answer, free = q.open || qFree(q.week); if (qedit === q.id && k && !q.at0) return ef(q, k);
          return `<article class="card"><p class="tag">${q.kind === 'o' && k?.spare ? '예비 여는 문항, ' : KN[q.kind] ? KN[q.kind] + ', ' : ''}${q.open ? '응답 받는 중' : q.at0 ? '마감' : '열기 전'}, ${a.length}명 응답${k?.ed ? ' <span>수정한 문항</span>' : ''}</p><h3>${esc(q.q)}</h3>${k?.ko?.q ? `<p data-raw>${esc(k.ko.q)}</p>` : ''}${qpic(k?.pic ? k : q)}${q.options.map((o, i) => { const n = a.filter(x => x.choice === i).length; return `<div class="res"><span>${i + 1}. ${esc(o)}${k?.ko?.o?.[i] && k.ko.o[i] !== o ? ` <small data-raw>${esc(k.ko.o[i])}</small>` : ''}${i === ka ? ' <b>정답</b>' : ''}</span><i style="width:${a.length ? n / a.length * 100 : 0}%"></i><b>${n}</b></div>`; }).join('')}${k?.ex?.[1] || k?.ex?.[0] ? `<p class="tag">${T(esc(k.ex[0] || k.ex[1]), esc(k.ex[1] || k.ex[0]))}${k.src ? ` <span data-raw>(${esc(k.src)})</span>` : ''}</p>` : ''}${k?.vid?.id ? `<p><a href="${ytUrl(k.vid)}" target="_blank" rel="noopener">▶ <span data-raw>${esc(k.vid.t || 'YouTube')}</span></a></p>` : ''}
        <div class="opts"><button type="button" class="${q.open ? '' : 'go'}" data-open="${q.id}" ${free ? '' : 'disabled'}>${q.open ? '마감하고 정답 공개' : q.at0 ? '다시 열기' : '학생에게 열기'}</button>${k?.vid?.id && q.at0 && !q.open ? `<button type="button" data-qvid="${q.id}" aria-pressed="${vidOn(q.id)}">${vidOn(q.id) ? 'TV 영상 끄기' : 'TV에 영상 띄우기'}</button>` : ''}${k && !q.at0 ? `<button type="button" data-qedit="${q.id}">수정</button>` : ''}${a.length ? '' : `<button type="button" data-dq="${q.id}">삭제</button>`}</div></article>`; };
        drawSc(); paint('ptv', tvBtns(tvNow())); paint('pq', ws.map((w, i) => { const g = l.filter(q => q.week === w).sort((a, b) => (b.kind === 'o') - (a.kind === 'o') || (a.no ?? 99) - (b.no ?? 99) || time(a) - time(b)), n = g.filter(q => !q.open && !q.at0 && q.kind !== 'o' && !selfQ(q)).length, nr = g.filter(q => !q.open && !q.at0 && q.kind === 'r').length, o = g.filter(q => q.open).length;
          return `<details data-qw="${w}" ${qopenW(w, l) ? 'open' : ''}><summary>${w}주차 ${g.length}문항${o ? `, 응답 받는 중 ${o}` : ''}</summary><label class="row" for="zw${w}">여는 시점 ${sel('zw' + w, [[0, '수업이 시작된 뒤에만'], [1, '미리 열기 허용']], flags.early?.[w] ? 1 : 0)}</label>${qFree(w) ? '' : `<p class="note">${qStart(w) ? `<span>아직 열 수 없습니다. 열 수 있는 때:</span> <b>${qWhen(w)}</b>` : '이 주는 수업 날짜가 비어 있어, 수업을 시작한 뒤에 열 수 있습니다.'}</p>`}<div class="opts">${nr ? `<button type="button" data-qall="open" data-g="r" data-w="${w}" ${qFree(w) ? '' : 'disabled'}>복습 ${nr}문항 함께 열기</button>` : ''}${n > 1 ? `<button type="button" class="go" data-qall="open" data-w="${w}" ${qFree(w) ? '' : 'disabled'}>${n}문항 함께 열기</button>` : ''}${o > 1 ? `<button type="button" data-qall="close" data-w="${w}">${o}문항 함께 마감하고 정답 공개</button>` : ''}</div>${g.map(one).join('')}</details>`; }).join(''));
        $('pq').querySelectorAll('[data-qw]').forEach(e => { e.querySelector('summary').onclick = () => { qshow[e.dataset.qw] = !e.open; if (!e.open) needAns(); }; }); },
      questions() { badge('ask', S.questions.filter(q => !q.reply && !summary(q)).length); const sm = S.questions.filter(summary).sort((a, b) => time(b) - time(a)); paint('psum', sm.length ? `<details class="card"><summary>한 문장 요약 ${sm.length}건</summary><ul class="list">${sm.map(q => `<li><b>${esc(who(q))}</b> <small>${when(q.at)}</small><br><span dir="auto">${esc(q.text.replace(/^[^:：]*[:：]\s*/, ''))}</span></li>`).join('')}</ul></details>` : ''); paint('pa', S.questions.filter(q => !summary(q)).sort((a, b) => !!a.reply - !!b.reply || time(b) - time(a)).map(q => `<article class="card"><p class="tag">${esc(who(q))}, ${teamOf(q.uid)}조, ${when(q.at)}</p><p dir="auto">${esc(q.text)}</p><label for="a${q.id}">답<textarea id="a${q.id}" rows="2" maxlength="2000">${esc(q.reply)}</textarea></label><button type="button" class="go" data-re="${q.id}">${q.reply ? '답변 수정' : '답 보내기'}</button></article>`).join('') || '<p>아직 질문이 없습니다.</p>'); },
      submissions() { const w = [...new Set(S.submissions.map(x => x.week))].sort((a, b) => b - a);
        paint('ps', w.map(n => `<h3>${n}주차</h3><ul class="list">${nine.map(([t]) => { const x = S.submissions.find(y => y.week === n && y.team === t); return `<li><b>${t}조</b> ${x ? `<a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.url)}</a> ${esc(x.note)} <small>${esc(who(x))}, ${when(x.at)}</small>` : '<small>아직 없음</small>'}</li>`; }).join('')}</ul>`).join('') || '<p>아직 제출이 없습니다.</p>'); },
      reviews() { const g = {}; S.reviews.forEach(r => (g[r.week * 100 + r.team] ??= []).push(r));
        paint('pr', Object.keys(g).sort((a, b) => b - a).map(k => { const l = g[k], ew = Math.floor(k / 100), et = k % 100, av = i => (l.reduce((s, r) => s + r.s[i], 0) / l.length).toFixed(1), tot = (l.reduce((s, r) => s + r.s[0] + r.s[1] + r.s[2] + r.s[3], 0) / l.length).toFixed(1);
          if (isExam(ew)) return `<details class="card" id="op${k}"><summary><b>${wk(ew)} ${tm(et)}</b> <small>${l.length}</small></summary><p>${OPQ.map((q, i) => `${two(q)}: <b>${av(i)}</b>`).join('<br>')}</p><ul class="list">${l.map(r => `<li><b>${esc(who(r))}</b> ${r.s.slice(0, 2).join(', ')} <span dir="auto">${esc(r.reason)}</span></li>`).join('')}</ul><p><button type="button" data-op="${k}">${two(['Send to the team without names', '이름을 빼고 조에 보내기', 'نام ہٹا کر ٹیم کو بھیجیں', 'Ismsiz jamoaga yuborish'])}</button></p></details>`;
          return `<details class="card"><summary><b>${Math.floor(k / 100)}주차 ${k % 100}조</b> 평균 ${tot} / 20, ${l.length}명</summary><p class="tag">이론 연결 ${av(0)}, 근거 ${av(1)}, 비판적 검토 ${av(2)}, 질의 대응 ${av(3)}</p><ul class="list">${l.map(r => `<li><b>${esc(who(r))}</b> ${r.s.join(', ')} <span dir="auto">${esc(r.reason)}</span></li>`).join('')}</ul></details>`; }).join('') || '<p>아직 평가가 없습니다.</p>'); },
    };
    // 퀴즈 파일 올리기: 모두 열기 전 상태로, 교수만 읽는 keys에 저장
    let qnext = null; $('qfile').onchange = async () => { const f = $('qfile').files[0]; if (!f) return; try {
      const t = await readTable(f), hi = t.findIndex(x => x.some(c => /^문제/.test(String(c).trim())) && x.some(c => /정답/.test(c))); if (hi < 0) throw Error('head'); const h = t[hi].map(x => String(x).replace(/\s/g, '')), at = re => h.findIndex(c => re.test(c)), g = (x, i) => i < 0 ? '' : String(x[i] ?? '').trim();
      const c = { w: at(/^주차/), k: at(/^구분/), q: at(/^문제/), a: at(/정답/), e: at(/해설.*영어/), ko: at(/해설.*한국어/), s: at(/근거/), kq: at(/^한국어문제/), kx: at(/^한국어보기/), p: at(/^그림(\(?SVG\)?)?$/i), alt: at(/^그림설명/), v: at(/^영상주소/), vt: at(/^영상제목/), vs: at(/^영상시작/) }, oc = [1, 2, 3, 4, 5, 6].map(n => at(new RegExp('^보기' + n))).filter(i => i >= 0), bad = [], list = [], odd = [];
      t.slice(hi + 1).forEach((x, i) => { if (!g(x, c.q)) return; const o = oc.map(j => g(x, j)).filter(Boolean), w = parseInt(g(x, c.w)), a = parseInt(g(x, c.a)); if (!(w >= 1 && w <= 15) || o.length < 2 || !(a >= 1 && a <= o.length) || g(x, c.q).length > 500) return bad.push(hi + i + 2); const pic = g(x, c.p), vid = ytId(g(x, c.v)), ko = g(x, c.kx).split(/\r?\n/).map(z => z.trim()).filter(Boolean), kd = g(x, c.k), okp = !pic || pic.length <= 32000 && /^<(\?xml|svg)/i.test(pic); if (!okp || g(x, c.v) && !vid || ko.length && ko.length !== o.length) odd.push(hi + i + 2); list.push({ week: w, q: g(x, c.q), options: o, answer: a - 1, ...(pic && okp ? { pic, alt: g(x, c.alt).slice(0, 300) } : {}), ...(vid ? { vid: { id: vid, t: g(x, c.vt).slice(0, 200), s: parseInt(g(x, c.vs)) || 0 } } : {}), ...(g(x, c.kq) ? { ko: { q: g(x, c.kq), o: ko.length === o.length ? ko : [] } } : {}), kind: /여는|open/i.test(kd) ? 'o' : /복습|review/i.test(kd) ? 'r' : /연습|practice/i.test(kd) ? 'p' : 'q', spare: /예비/.test(g(x, c.k)), no: i, ex: [g(x, c.e), g(x, c.ko)], src: g(x, c.s) }); });
      if (!list.length) throw Error('empty'); const same = q => allQ().find(z => z.week === q.week && (z.q === q.q || z.orig === q.q)), fresh = list.filter(q => !same(q)?.at0 && !same(q)?.ed), kept = list.filter(q => !same(q)?.at0 && same(q)?.ed).length, shut = list.filter(q => same(q)?.at0).length;
      // 예전에 올린 파일에만 있고 이번 파일에는 없는 문항. 직접 넣은 문항, 수정한 문항, 이미 연 문항은 세지 않음
      const hit = new Set(list.map(q => same(q)?.id)), stale = allQ().filter(z => z.no != null && !z.ed && !z.at0 && !hit.has(z.id) && list.some(q => q.week === z.week)); qnext = fresh.map(q => [same(q)?.id, q]);
      $('qp').innerHTML = `<p><b>${list.length}문항</b>을 읽었습니다. ${[...new Set(list.map(q => q.week))].map(w => `${w}주차 ${list.filter(q => q.week === w).length}`).join(', ')}</p>${bad.length ? `<p><b>읽지 못한 행:</b> ${bad.join(', ')}. 주차, 보기, 정답 번호를 확인해 주세요.</p>` : ''}${odd.length ? `<p><b>그림, 영상, 한국어 보기 가운데 누락된 항목이 있는 행:</b> ${odd.join(', ')}</p>` : ''}${list.some(q => q.pic || q.vid) ? `<p>그림 ${list.filter(q => q.pic).length}개, 영상 ${list.filter(q => q.vid).length}개가 들어 있습니다.</p>` : ''}${shut ? `<p>이미 학생에게 공개한 ${shut}문항은 바꾸지 않습니다.</p>` : ''}${kept ? `<p>직접 수정한 ${kept}문항은 그대로 둡니다.</p>` : ''}${stale.length ? `<label class="row" for="qold"><input type="checkbox" id="qold"> <span>이전 파일에만 있는 ${stale.length}문항 삭제 (되돌릴 수 없음)</span></label>` : ''}<button type="button" class="go" id="qgo" ${fresh.length ? '' : 'disabled'}>${fresh.length}문항 저장 (학생에게는 안 보임)</button>`;
      $('qgo').onclick = async ev => { const gone = $('qold')?.checked ? stale.filter(z => !S.quizzes.some(q => q.id === z.id)) : []; if (await run(ev.target, async () => { for (let i = 0; i < qnext.length; i += 100) { const x = F.writeBatch(db); qnext.slice(i, i + 100).forEach(([id, q]) => x.set(id ? D('keys', id) : F.doc(C('keys')), { ...q, at: now() })); await x.commit(); } for (let i = 0; i < gone.length; i += 300) { const x = F.writeBatch(db); gone.slice(i, i + 300).forEach(z => x.delete(D('keys', z.id))); await x.commit(); } }, 'Saved.', '문항을 저장했습니다.')) { $('qp').innerHTML = ''; $('qfile').value = ''; $('qup').open = false; } };
    } catch (x) { console.error(x); $('qp').innerHTML = '<p>파일을 읽지 못했습니다. 첫 줄에 주차, 문제, 보기1, 보기2, 정답 번호가 있는 xlsx나 CSV인지 확인해 주세요.</p>'; } };
    let live = null;
    draw.pulse = () => { const c = live?.on && CARDS[live.week], p = S.pulse.filter(x => x.key === `${live?.week}-${live?.step}`);
      paint('pl', !c ? `<p>시작하면 학생 화면에 그 주 요약 카드가 나옵니다.</p><button type="button" class="go" data-live="start">시작</button>` : `<p>${live.week}주차, ${live.step + 1} / ${c.length}</p>${card(live.week, live.step)}
        <p><b>이해했습니다 ${p.filter(x => x.ok).length}명, 다시 설명해 주세요 ${p.filter(x => !x.ok).length}명</b></p>
        <div class="opts"><button type="button" data-live="prev" ${live.step ? '' : 'disabled'}>이전</button><button type="button" class="go" data-live="next" ${live.step < c.length - 1 ? '' : 'disabled'}>다음</button><button type="button" data-live="look" aria-pressed="${!!live.look}">${live.look ? '카드 다시 보이기' : '화면 주목 안내'}</button><button type="button" data-live="stop">끝내기</button></div>
        <form id="lf" class="form"><label for="ln">학생 화면에 한 줄 메시지 보내기 (영어 권장)<input id="ln" maxlength="300" value="${esc(live.note)}"></label><button>보내기</button></form>`);
      if ($('lf')) $('lf').onsubmit = e => { e.preventDefault(); setLive({ note: $('ln').value.trim() }).then(() => clean('ln')); }; };
    // 학생 화면이 '아직 없는 문서'를 기다리지 않도록 첫 접속 때 꺼진 상태로 만들어 둠
    ['live', 'now', 'teams'].forEach(k => F.getDoc(D('settings', k)).then(x => x.exists() || F.setDoc(D('settings', k), { on: false })).catch(e => console.error(e)));
    watch(D('settings', 'teams'), s => { tpub = s.data(); drawTeams(); drawTk(); });
    const setLive = o => run(null, () => F.setDoc(D('settings', 'live'), { on: true, week: 1, step: 0, look: false, note: '', ...live, ...o }), 'Done.', '학생 화면에 반영했습니다.');
    watch(D('settings', 'live'), s => { live = s.data(); if (live?.on) $('lw').value = live.week; draw.pulse(); });
    $('lw').onchange = () => { if (live?.on) { clean('ln'); setLive({ week: +$('lw').value, step: 0, note: '', look: false }); } };
    draw.proposals = () => paint('pp', S.proposals.sort(by('team')).sort(by('week', -1)).map(p => `<article class="card"><p class="tag">${p.week}주차 ${p.team}조, ${esc(who(p))}</p><h3>${esc(p.q)}</h3><ul>${p.options.map((o, i) => `<li>${esc(o)}${i === p.answer ? ' <b>(정답)</b>' : ''}</li>`).join('')}</ul><p>${esc(p.why)}</p><button type="button" data-use="${p.id}">퀴즈 입력란으로 가져오기</button></article>`).join('') || '<p>아직 없습니다.</p>');
    // 발표 점검: 승인 상태, 주차별 개요와 자료, 조원 순번
    const TW = [...new Set(TALK_PLAN.map(x => x[0]))].sort((a, b) => a - b); let tkw = TW.find(w => w >= (COURSE.currentWeek || 1)) ?? 15, outs = {}, aps = {}, tfb = {}, tkOff = false, tkStop = [];
    const say1 = (id, ph) => `<label for="${id}">${two(['One line to the team', '조에 전달할 의견', 'ٹیم کے لیے ایک سطر', 'Jamoaga bitta izoh'])}<input id="${id}" maxlength="300" dir="auto" value="${esc(ph)}"></label>`, lnk = u => httpsUrl(u) ? `<a href="${esc(httpsUrl(u))}" target="_blank" rel="noopener noreferrer" dir="ltr">${esc(u)}</a>` : esc(u);
    const drawTk = () => { const box = $('ptk'), first = !box.firstChild, open = [...box.querySelectorAll('details[open]')].map(d => d.id), due = talkDue(tkw), rows1 = TALK_PLAN.filter(x => x[0] === tkw).sort((a, b) => a[1] - b[1]), ok9 = nine.filter(([t]) => apOf(aps['t' + t], tfb['ap_t' + t]) === 'ok').length, doc = pubDoc(S.roster, S.members);
      badge('talk', nine.filter(([t]) => apOf(aps['t' + t], tfb['ap_t' + t]) === 'wait').length + rows1.filter(x => { const i = `w${tkw}_t${x[2]}`; return outs[i] && (!tfb[i] || sec(outs[i].sent) > sec(tfb[i].at)); }).length);
      paint('ptk', `${tkOff ? `<p class="wait"><b>${two(['Publish the new access rules in the Firebase console once. Until then students cannot send outlines or approval forms.', 'Firebase 콘솔에서 새 접근 규칙을 한 번 게시해야 합니다. 그 전에는 학생이 개요와 승인 신청을 보낼 수 없습니다.', 'Firebase کنسول میں نئے قواعد ایک بار شائع کریں۔ اس سے پہلے طلبہ خاکہ یا منظوری فارم نہیں بھیج سکتے۔', 'Firebase konsolida yangi qoidalarni bir marta eʼlon qiling. Ungacha talabalar reja va shakl yubora olmaydi.'])}</b></p>` : ''}
        <h3>${two(['Talks this week', '주차별 발표 준비', 'ہفتے کی پیشکشیں', 'Hafta taqdimotlari'])} ${DRAFT_MARK}</h3><label class="row" for="tkwk">${T('Week', '주차')} ${sel('tkwk', TW.map(w => [w, w]), tkw)}</label>${due ? `<p>${two(['Outline', '개요', 'خاکہ', 'Reja'])}: ${due.outline.h}<br>${two(['Slides', '자료', 'سلائیڈیں', 'Slaydlar'])}: ${due.files.h}</p>` : ''}
        ${rows1.map(x => { const t = x[2], i = `w${tkw}_t${t}`, o = outs[i], f = tfb[i], sp = speakers(x, doc), sub = S.submissions.find(y => y.week === tkw && y.team === t), pr = S.proposals.some(y => y.week === tkw && y.team === t), k = TALKS[x[3]];
          return `<details class="rowd" id="do${i}"><summary><b>${tm(t)}</b> ${sp[0]} ${olState(o, f, due?.outline.ms)} <small>${two(['Slides', '자료', 'سلائیڈیں', 'Slaydlar'])}</small> ${subState(sub, due?.files.ms)}${o ? ` <small>${two(['Checklist', '점검표', 'چیک لسٹ', 'Tekshiruv roʻyxati'])} ${o.check.length} / ${TALK_CHECK.length}</small>` : ''}${COURSE.rota.some(y => y[0] === tkw) ? ` <small>${T('Quiz', '퀴즈')}</small> ${pr ? st('good', ['Sent', '보냄', 'بھیج دیا', 'Yuborildi']) : st(Date.now() > quizDue(tkw) ? 'bad' : '', TS.none)}` : ''}</summary><div><p>${two(['Speaker', '발표자', 'مقرر', 'Maʼruzachi'])}: ${sp[0]}${sp[1] ? `, ${two(['backup', '백업', 'متبادل', 'zaxira'])}: ${sp[1]}` : ''}</p>${sub ? `<p>${lnk(sub.url)}</p>` : ''}${o ? `<ol>${k.slides.map((y, n) => `<li><small>${two(y.t)}</small><br><span dir="auto">${esc(o.lines[n] || '-')}</span></li>`).join('')}</ol><div class="form">${say1('fo' + i, f?.msg)}</div><div class="opts"><button type="button" class="go" data-ol="ok" data-i="${i}">${two(TS.ok)}</button><button type="button" data-ol="fix" data-i="${i}">${two(TS.fix)}</button></div>` : `<p>${two(['No outline yet.', '아직 개요가 없습니다.', 'ابھی خاکہ نہیں آیا۔', 'Hali reja yoʻq.'])}</p>`}</div></details>`; }).join('')}
        <h3>${two(['Topic and journal approval', '주제와 저널 승인', 'موضوع اور جرنل کی منظوری', 'Mavzu va jurnalni tasdiqlash'])} <small>${ok9} / ${nine.length}</small></h3>
        ${nine.map(([t]) => { const a = aps['t' + t], f = tfb['ap_t' + t], bad = a && [0, 3].some(n => isMdpi(a.j[n], a.j[n + 1], a.j[n + 2])); return `<details class="rowd" id="da${t}"><summary><b>${tm(t)}</b> ${apState(a, f)}${bad ? ` ${st('bad', ['MDPI', 'MDPI', 'MDPI', 'MDPI'])}` : ''} <span dir="auto">${esc(a?.topic)}</span></summary><div>${!a ? `<p>${two(TS.none)}</p>` : `<p dir="auto">${esc(a.q)}</p><p>${two(a.scope === 1 ? WRITING.first : WRITING.second)}${a.why ? `<br><span dir="auto">${esc(a.why)}</span>` : ''}</p><p>${two(METHODS.find(x => x.id === a.method)?.t ?? [a.method])}</p><ol>${[0, 3].map(n => `<li><b dir="auto">${esc(a.j[n])}</b>, <span dir="auto">${esc(a.j[n + 1])}</span><br>${lnk(a.j[n + 2])}</li>`).join('')}</ol>${a.url ? `<p>${two(['Form', '신청서', 'فارم', 'Shakl'])}: ${lnk(a.url)}</p>` : ''}<p class="note">${esc(who(a))}, ${when(a.at)}</p><div class="form"><label for="fj${t}">${two(['Journal to approve', '승인할 저널', 'منظور کرنے والا جرنل', 'Tasdiqlanadigan jurnal'])}${sel('fj' + t, [[0, esc(a.j[0])], [3, esc(a.j[3])]], f?.j ?? 0)}</label>${say1('fa' + t, f?.msg)}</div><div class="opts"><button type="button" class="go" data-ap="ok" data-i="${t}">${two(TS.yes)}</button><button type="button" data-ap="fix" data-i="${t}">${two(TS.fix)}</button><button type="button" data-ap="no" data-i="${t}">${two(TS.no)}</button></div>`}</div></details>`; }).join('')}
        <h3>${two(['Member numbers', '조원 순번', 'ارکان کے نمبر', 'Aʼzolar raqami'])}</h3><details class="rowd" id="dord"><summary>${two(['Set the numbers. They decide the speaker and backup of all six talks.', '순번 정하기. 이 순번으로 여섯 번의 발표자와 백업이 정해집니다.', 'نمبر طے کریں۔ ان سے چھ پیشکشوں کے پیش کرنے والے اور متبادل طے ہوتے ہیں۔', 'Raqamlarni belgilang. Oltita taqdimotning maʼruzachisi va zaxirasi shunga bogʻliq.'])}</summary><div>${tpub?.on ? '' : `<p class="note">${two(['Students see names after you publish the teams.', '조 편성을 공개하면 학생에게 이름이 보입니다.', 'ٹیمیں شائع کرنے کے بعد طلبہ کو نام نظر آئیں گے۔', 'Jamoalarni eʼlon qilganingizdan keyin talabalar ismlarni koʻradi.'])}</p>`}<div class="board">${nine.map(([t]) => { const g = S.roster.filter(r => r.team === t).sort((a, b) => (a.ord || 99) - (b.ord || 99) || a.no - b.no); return g.length ? `<article class="card"><h3>${tm(t)} ${ordOk(S.roster, t) ? st('good', ['Set', '지정 완료', 'طے ہو گیا', 'Belgilandi']) : ''}</h3>${g.map(r => `<label class="row" for="od${r.id}"><span dir="auto">${esc(r.name)}</span> ${sel('od' + r.id, [[0, '-'], ...g.map((_, i) => [i + 1, i + 1])], r.ord || 0)}</label>`).join('')}</article>` : ''; }).join('') || `<p>${two(['Set the teams first.', '조 편성을 먼저 해 주세요.', 'پہلے ٹیمیں بنائیں۔', 'Avval jamoalarni tuzing.'])}</p>`}</div><div class="opts"><button type="button" class="go" data-ord="save">${two(['Save numbers', '순번 저장', 'نمبر محفوظ کریں', 'Raqamlarni saqlash'])}</button></div></div></details>`);
      open.forEach(i => { if ($(i)) $(i).open = true; }); $('tkwk').onchange = () => { tkw = +$('tkwk').value; clean('tkwk'); needTk(); drawTk(); }; drawPpw(); };
    const needTk = () => { tkStop.forEach(f => f()); outs = {}; const L = { serverTimestamps: 'estimate' }, map = s => Object.fromEntries(s.docs.map(d => [d.id, d.data(L)])), no = e => { console.warn(e.code); tkOff = true; drawTk(); };
      tkStop = [F.onSnapshot(F.query(C('outlines'), F.where('week', '==', tkw)), s => { outs = map(s); drawTk(); }, no), F.onSnapshot(F.query(C('teamfb'), F.where('week', 'in', [0, tkw])), s => { tfb = map(s); drawTk(); }, no), F.onSnapshot(C('approvals'), s => { aps = map(s); drawTk(); }, no)]; };
    stops.push(() => tkStop.forEach(f => f()));
    const drawPpw = () => { const w = [...COURSE.rota.map(x => x[0])].reverse().find(w => w <= (COURSE.currentWeek || 1)); paint('ppw', !w ? '' : `<p><b>${wk(w)}</b> ${two(['deadline Thursday 23:59', '마감 목요일 23:59', 'آخری وقت جمعرات 23:59', 'muddat payshanba 23:59'])}</p><p>${COURSE.rota.find(x => x[0] === w)[2].map(([t]) => `${tm(t)} ${S.proposals.some(p => p.week === w && p.team === t) ? st('good', ['Sent', '보냄', 'بھیج دیا', 'Yuborildi']) : st(Date.now() > quizDue(w) ? 'bad' : '', TS.none)}`).join(' &nbsp; ')}</p>`); };
    const tkClick = async (b, d) => {
      if (d.ol) { const id = 'fo' + d.i, msg = $(id).value.trim(), [w, t] = d.i.slice(1).split('_t').map(Number); if (d.ol === 'fix' && !msg) return say('Write one line to the team.', '수정할 점을 한 줄로 적어 주세요.', 1); if (await run(b, () => F.setDoc(D('teamfb', d.i), { week: w, team: t, state: d.ol, msg, at: now() }))) clean(id); }
      if (d.ap) { const t = +d.i, a = aps['t' + t], msg = $('fa' + t).value.trim(), j = +$('fj' + t).value; if (d.ap !== 'ok' && !msg) return say('Write one line to the team.', '수정할 점을 한 줄로 적어 주세요.', 1); if (d.ap === 'ok' && isMdpi(a.j[j], a.j[j + 1], a.j[j + 2])) return say('This is an MDPI journal.', 'MDPI 저널이라 승인할 수 없습니다.', 1);
        if (await run(b, () => F.setDoc(D('teamfb', 'ap_t' + t), { week: 0, team: t, state: d.ap, msg, j, topic: a.topic, journal: a.j[j], at: now() }))) clean('fa' + t, 'fj' + t); }
      if (d.ord) { const over = {}; for (const [t] of nine) { const g = S.roster.filter(r => r.team === t), v = g.map(r => +$('od' + r.id).value), f = v.filter(Boolean); if (new Set(f).size < f.length) return say('Two members have the same number.', `${t}조에 같은 순번이 있습니다.`, 1); g.forEach((r, i) => { if ((r.ord || 0) !== v[i]) over[r.id] = { ord: v[i] }; }); } if (await run(b, () => commitTeams(over))) clean(...S.roster.map(r => 'od' + r.id)); } };
    draw.changes = () => paint('pc', S.changes.sort(by('team')).sort(by('week', -1)).map(c => `<article class="card"><p class="tag">${c.week}주차 ${c.team}조, ${esc(who(c))}</p><p>${esc(c.what)}</p><p class="reply">${esc(c.why)}</p></article>`).join('') || '<p>아직 없습니다.</p>');
    draw.roster = () => { draw.members(); drawAtt(); drawTeams(); drawTk(); }; draw.attendance = draw.attfix = drawAtt;
    draw.keys = draw.answers = draw.quizzes;
    // 답, 평가, 질문, 기여 기록은 학기 말에 수천 건이라 고른 주차만 읽음. 전체는 CSV를 누를 때만 읽음 (무료 읽기 한도)
    const BIG = ['answers', 'reviews', 'questions', 'logs'], part = {}; stops.push(() => Object.values(part).forEach(x => x.stop.forEach(f => f())));
    const need = (c, key, qs, then) => { if (part[c]?.key === key) return; part[c]?.stop.forEach(f => f()); const got1 = {}; const x = part[c] = { key, stop: [] }; if (!qs.length) { S[c] = []; return; } x.stop = qs.map((q, i) => F.onSnapshot(q, s => { got1[i] = rows(s); S[c] = Object.values(got1).flat(); then(); }, lost)); };
    needAns = () => { const l = allQ(), cur = curW(), ids = l.filter(q => q.at0 && qopenW(q.week, l)).map(q => q.id).sort(), cut = []; for (let i = 0; i < ids.length; i += 30) cut.push(F.query(C('answers'), F.where('quiz', 'in', ids.slice(i, i + 30)))); need('answers', ids.join(), cut, () => draw.quizzes()); };
    needRev = () => { const w = rvw || revWeek || [...COURSE.rota.map(x => x[0]), 8, 15].sort((a, b) => a - b).filter(x => x <= curW()).pop() || 3; if ($('rvw')) $('rvw').value = w; need('reviews', String(w), [F.query(C('reviews'), F.where('week', '==', w))], () => draw.reviews()); };
    let allAsk = false; const needAsk = () => need('questions', String(allAsk), [allAsk ? C('questions') : F.query(C('questions'), F.orderBy('at', 'desc'), F.limit(100))], () => { draw.questions(); $('pam').hidden = allAsk || S.questions.length < 100; });
    $('pam').onclick = () => { allAsk = true; needAsk(); }; needAsk(); $('rvw').onchange = () => { rvw = +$('rvw').value; needRev(); };
    Object.keys(S).filter(c => !BIG.includes(c)).forEach(c => watch(C(c), s => { S[c] = rows(s); if (!s.metadata.fromCache) got.add(c); draw[c](); if (c === 'members') { draw.questions(); draw.reviews(); draw.submissions(); draw.proposals(); draw.changes(); drawAtt(); } if (['submissions', 'proposals', 'members'].includes(c)) drawTk(); if (['members', 'roster', 'attendance', 'attfix'].includes(c)) drawSc(); }));
    needTk(); let revWeek = 0, flags = {}; S.logs = [];
    watch(D('settings', 'class'), s => { flags = s.data() ?? {}; $('rw').value = revWeek = flags.reviewWeek || 0; needRev(); extra(); draw.quizzes(); drawRun(); drawSk(); });
    let qlock = ''; every(15000, () => { const k = weeks15.map(w => +qFree(w)).join(''); if (k !== qlock) { qlock = k; draw.quizzes(); } });
    // 기여 기록과 익명 설문: 켠 동안에만 읽음. 새 접근 규칙을 게시하기 전에는 켜지지 않음
    const needLog = () => { if (flags.logs) { const w = lw || curW(); need('logs', String(w), [F.query(C('logs'), F.where('week', '==', w))], () => drawLogs()); } };
    let survN = 0, surv = [], survStop = null, lw = 0;
    const extra = () => { needLog();
      if (flags.survey && !survStop) { survStop = F.onSnapshot(C('survey'), s => { survN = s.size; surv = rows(s); drawSurvey(); }, console.error); stops.push(survStop); } drawLogs(); drawSurvey(); };
    const tog = (k, on, off) => `<div class="opts"><button type="button" data-tog="${k}" aria-pressed="${!!flags[k]}">${flags[k] ? on : off}</button></div>`;
    const drawLogs = () => { const cur = lw || (run1?.on ? run1.week : COURSE.currentWeek) || 1, ok = S.members.filter(m => m.status === 'ok').sort(by('name')).sort(by('team')), l = S.logs.filter(x => x.week === cur);
      paint('plog', `${tog('logs', '학생 화면에 켜짐', '학생 화면에 켜기')}<p class="note">학생이 매주 한 일, 산출물, 다음에 할 일을 적습니다. 본인과 교수만 볼 수 있습니다. 끄면 학생 메뉴에서 사라지지만 기록은 남습니다.</p>${S.logs.length || flags.logs ? `<label class="row" for="lgw">주차 ${sel('lgw', COURSE.weeks.map((_, i) => [i + 1, `${i + 1}주차`]), cur)}</label><p>${l.length} / ${ok.length}명이 적었습니다.${ok.length > l.length ? ` 아직: ${ok.filter(m => !l.some(x => x.uid === m.id)).map(m => esc(m.name)).join(', ')}` : ''}</p><ul class="list">${ok.map(m => [m, l.find(x => x.uid === m.id)]).filter(x => x[1]).map(([m, x]) => `<li><b>${m.team || '-'}조 ${esc(m.name)}</b> <small>${esc(m.sid)}, ${when(x.at)}</small><br><b>한 일</b> <span dir="auto">${esc(x.did)}</span>${x.out ? `<br><b>산출물</b> <span dir="auto">${esc(x.out)}</span>` : ''}${x.next ? `<br><b>다음</b> <span dir="auto">${esc(x.next)}</span>` : ''}</li>`).join('')}</ul><button type="button" data-csv="logs">기여 기록 CSV</button>` : ''}`);
      if ($('lgw')) $('lgw').onchange = () => { lw = +$('lgw').value; dirty.delete('lgw'); needLog(); drawLogs(); }; };
    const drawSurvey = () => paint('psv', `${tog('survey', '받는 중 (누르면 마감)', '학생 화면에 열기')}<p class="note">4주차에 사용합니다. 이름, 학번, 조, 시각을 저장하지 않아 작성자가 누구인지 교수도 알 수 없습니다. 그래서 한 사람이 두 번 응답하는 것을 완전히 막을 수는 없습니다. 결과는 마감한 뒤에 보입니다.</p>${flags.survey ? `<p><b>${survN}명</b>이 제출했습니다.</p>` : `<button type="button" data-surv="show">결과 보기</button>${surv.length ? SURVEY.map(([q, o], i) => `<h3>${esc(q[1])}</h3>${o.map((t, j) => { const n = surv.filter(x => x.a?.[i] === j).length; return `<div class="res"><span>${esc(t[1])}</span><i style="width:${n / surv.length * 100}%"></i><b>${n}</b></div>`; }).join('')}`).join('') + `<h3>개선할 점</h3><ul class="list">${surv.filter(x => x.text).sort(by('id')).map(x => `<li dir="auto">${esc(x.text)}</li>`).join('') || '<li>없음</li>'}</ul><p class="tag">${surv.length}명</p>` : ''}`}`);
    $('rw').onchange = () => { const w = +$('rw').value; if (w && ![8, 15].includes(w) && !COURSE.rota.some(x => x[0] === w)) { $('rw').value = revWeek; return say('No talks this week.', '이 주에는 평가할 발표가 없습니다.', 1); } run(null, () => F.setDoc(D('settings', 'class'), { reviewWeek: w }, { merge: true })); };
    $('nq').onsubmit = async e => { e.preventDefault(); const o = $('no').value.split('\n').map(x => x.trim()).filter(Boolean), a = +$('na').value;
      if (o.length < 2 || o.length > 6 || a < 1 || a > o.length) return say('Check the options and the answer number.', '보기는 2~6개, 정답 번호는 보기 번호 중에서 입력해 주세요.', 1);
      qshow[+$('nw').value] = true; if (await run(e.submitter, () => F.setDoc(F.doc(C('keys')), { answer: a - 1, week: +$('nw').value, q: $('nt').value.trim(), options: o, ...($('nk').value ? { kind: $('nk').value } : {}), at: now() }))) { ['nt', 'no', 'na', 'nk'].forEach(i => $(i).value = ''); clean('nt', 'no', 'na', 'nw', 'nk'); if (run1?.on) $('nw').value = run1.week; } };
    // 학번이 TEST로 시작하는 연습 계정만 기록까지 한 번에 지울 수 있음
    const wipe = async i => { const x = F.writeBatch(db); for (const c of ['answers', 'submissions', 'reviews', 'proposals', 'changes', 'attendance', 'questions']) (await F.getDocs(F.query(C(c), F.where('uid', '==', i)))).forEach(s => x.delete(s.ref)); if (flags.logs) (await F.getDocs(F.query(C('logs'), F.where('uid', '==', i)))).forEach(s => x.delete(s.ref)); for (const c of ['outlines', 'approvals', 'riddles', 'skills']) try { (await F.getDocs(F.query(C(c), F.where('uid', '==', i)))).forEach(s => x.delete(s.ref)); } catch (e) { console.warn(e.code); } ['pulse', 'presence', 'members'].forEach(c => x.delete(D(c, i))); await x.commit(); };
    // 한 번 더 누르면 실행: 첫 누름을 변수에 두어, 그 사이 칸이 다시 그려져도 4초 동안 이어짐
    const sureKey = b => { const { sure, ...d } = b.dataset; return JSON.stringify(d); };
    const sureOn = b => { b.sureOld = [...b.childNodes]; b.dataset.sure = '1'; b.replaceChildren(armed.t); };
    const disarm = () => { if (!armed) return; clearTimeout(armed.timer); armed = null; app.querySelectorAll('button[data-sure]').forEach(b => { delete b.dataset.sure; if (b.sureOld) b.replaceChildren(...b.sureOld); }); };
    rearm = e => { if (armed) e.querySelectorAll('button[data-' + armed.a + ']').forEach(b => { if (!b.dataset.sure && sureKey(b) === armed.k) sureOn(b); }); };
    const twice = (b, t) => { const k = sureKey(b); if (armed?.k === k) { disarm(); return true; } disarm(); armed = { k, t, a: Object.keys(b.dataset)[0].replace(/[A-Z]/g, c => '-' + c.toLowerCase()), timer: setTimeout(disarm, 4000) }; sureOn(b); return false; };
    app.onchange = e => { const id = e.target.id, i = id.slice(2), v = e.target.value, m = S.members.find(x => x.id === i);
      if (/^zf/.test(id)) { const f = e.target.files[0]; if (!f) return; shrink(f).then(p => { if (qedit !== i) return; qnew = p; clean(id); draw.quizzes(); }).catch(x => { console.error(x); say('Could not read the picture.', '그림을 읽지 못했습니다. PNG나 JPG로 다시 골라 주세요.', 1); }); return; }
      if (/^zw\d+$/.test(id)) { clean(id); return run(null, () => F.setDoc(D('settings', 'class'), { early: { [i]: v === '1' } }, { merge: true }), 'Done.', v === '1' ? '이 주의 퀴즈를 미리 열 수 있습니다.' : '이 주의 퀴즈는 수업이 시작된 뒤에만 열 수 있습니다.').then(ok => { if (!ok) draw.quizzes(); }); }
      if (id.startsWith('ml')) { const r = S.roster.find(x => x.id === v);
        if (m?.status === 'ok') { clean(id); run(null, () => commitTeams(r ? { [v]: { ...(r.sid || !m.sid ? {} : { sid: m.sid }), ...(r.team == null ? { team: m.team } : {}) } } : {}, { [i]: { rid: v } }), 'Saved.', '명단 연결을 변경했습니다.'); }
        else if (r?.team) { $('mt' + i).value = r.team; dirty.add('mt' + i); } }
      if (id.startsWith('mt') && m?.status === 'ok') { clean(id); run(null, () => commitTeams(S.roster.some(r => r.id === m.rid) ? { [m.rid]: { team: +v, lead: false } } : {}, { [i]: { team: +v } }), 'Saved.', '조를 변경했습니다.'); }
      if (id.startsWith('tt')) { clean(id); move(i, +v); } };
    app.ondragstart = e => { const l = e.target.closest?.('[data-rid]'); if (l) e.dataTransfer.setData('text/plain', l.dataset.rid); };
    app.ondragover = e => { if (e.target.closest?.('[data-drop]')) e.preventDefault(); };
    app.ondrop = e => { const c = e.target.closest?.('[data-drop]'), r = e.dataTransfer.getData('text/plain'); if (c && S.roster.some(x => x.id === r)) { e.preventDefault(); move(r, +c.dataset.drop); } };
    app.onclick = async e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; tkClick(b, d);
      if (d.ok) { const m = S.members.find(x => x.id === d.ok), rid = $('ml' + d.ok).value, r = S.roster.find(x => x.id === rid), t = +$('mt' + d.ok).value; clean('ml' + d.ok, 'mt' + d.ok);
        run(b, () => commitTeams(r ? { [rid]: { team: t, ...(r.sid ? {} : { sid: m.sid }) } } : {}, { [d.ok]: { status: 'ok', team: t, rid } }), 'Approved.', rid ? '승인하고 출석부와 연결했습니다.' : '승인했습니다. 수강생 명단과는 연결되지 않았습니다.'); }
      if (d.lead) { const r = drafted().find(x => x.id === d.lead), on = !r.lead; drafted().filter(x => x.team === r.team && x.lead).forEach(x => setDraft(x.id, { lead: false })); setDraft(r.id, { lead: on }); drawTeams(); }
      if (d.team === 'save') { const o = draft; if (await run(b, () => commitTeams(o), 'Saved.', '조 편성을 저장했습니다.')) { draft = {}; $('tp').innerHTML = ''; drawTeams(); } }
      if (d.team === 'reset') { draft = {}; $('tp').innerHTML = ''; $('tfile').value = ''; drawTeams(); }
      if (d.team === 'show') { const on = !tpub?.on; run(b, () => F.setDoc(D('settings', 'teams'), on ? pubDoc(S.roster, S.members) : { on: false }), 'Done.', on ? '승인된 학생에게 조 편성을 공개했습니다.' : '학생 화면에서 조 편성을 숨겼습니다.'); }
      if (d.wipe && isTest(S.members.find(x => x.id === d.wipe)) && twice(b, '한 번 더 누르면 모두 삭제')) run(b, () => wipe(d.wipe), 'Deleted.', '연습 계정과 기록을 모두 삭제했습니다.');
      if (d.kick && twice(b, '한 번 더 누르면 처리')) run(b, () => F.deleteDoc(D('members', d.kick)), 'Done.', '명단에서 제외했습니다. 제출 기록은 남아 있습니다.');
      if (d.qedit != null) { ZF.forEach(p => clean(p + qedit, p + d.qedit)); qedit = d.qedit; qnew = undefined; draw.quizzes(); if (qedit) $('zq' + qedit)?.focus(); return; }
      if (d.tvq) return tvGo(b, tvNow(), run1);
      if (d.qnopic) { qnew = ''; draw.quizzes(); return; }
      if (d.qvid) { const v = S.keys.find(x => x.id === d.qvid)?.vid; if (v) run(b, () => F.setDoc(D('settings', 'class'), { vid: vidOn(d.qvid) ? null : { q: d.qvid, id: v.id, t: v.t || '', s: +v.s || 0, k: step1() } }, { merge: true }), 'Done.', vidOn(d.qvid) ? 'TV 영상을 껐습니다.' : '강의실 화면에 영상을 띄웠습니다. 바로 재생되지 않으면 TV 창에서 재생을 누르세요.'); return; }
      if (d.qsave) { const i = d.qsave, k = S.keys.find(x => x.id === i), v = p => $(p + i).value.trim(), o = v('zo').split('\n').map(x => x.trim()).filter(Boolean), a = +v('za'); if (!k || S.quizzes.some(x => x.id === i)) return say('Already opened.', '이미 학생에게 공개한 문항은 수정할 수 없습니다.', 1);
        if (!v('zq') || o.length < 2 || o.length > 6 || !Number.isInteger(a) || a < 1 || a > o.length) return say('Check the options and the answer number.', '보기는 2~6개, 정답 번호는 보기 번호 중에서 입력해 주세요.', 1);
        const ko = v('zp').split('\n').map(x => x.trim()).filter(Boolean); if (ko.length && ko.length !== o.length) return say('Match the Korean options.', '한국어 보기는 비워 두거나 영어 보기와 같은 개수로 입력해 주세요.', 1);
        const yt = ytId(v('zv')); if (v('zv') && !yt) return say('Use a YouTube address.', 'https로 시작하는 YouTube 주소를 입력해 주세요.', 1);
        const ex = [v('ze'), v('zk')]; run(b, () => F.updateDoc(D('keys', i), { q: v('zq'), options: o, answer: a - 1, ...(ex[0] || ex[1] ? { ex } : k.ex ? { ex } : {}), ko: { q: v('zr'), o: ko }, pic: qnew ?? k.pic ?? '', alt: v('zt'), vid: yt ? { id: yt, t: v('zn'), s: +v('zs') || 0 } : null, ed: true, orig: k.orig ?? k.q }), 'Saved.', '문항을 저장했습니다.').then(ok => { if (ok) { ZF.forEach(p => clean(p + i)); if (qedit === i) { qedit = ''; qnew = undefined; } draw.quizzes(); } }); return; }
      if (d.open) { const q = allQ().find(x => x.id === d.open); if (!q) return; if (!q.open && qStop(q.week)) return; if (!q.at0) return run(b, () => openQs([q]), 'Done.', '열었습니다.'); if (!q.open && q.at0 && !twice(b, '정답이 이미 공개됨. 그래도 열기')) return; if (!q.open) return run(b, () => openQs([q]), 'Done.', '열었습니다.'); run(b, () => { const x = F.writeBatch(db), t = tvNow(); x.update(D('quizzes', d.open), { open: false, at0: true }); if (t.ids.includes(q.id)) tvSet(x, t.ids, q.id); return x.commit(); }, 'Done.', '마감했습니다.'); }
      if (d.dq && twice(b, '한 번 더 누르면 삭제')) run(b, () => { const x = F.writeBatch(db); x.delete(D('quizzes', d.dq)); x.delete(D('keys', d.dq)); return x.commit(); }, 'Deleted.', '삭제했습니다.');
      if (d.re) { const v = $('a' + d.re).value.trim(); if (v && await run(b, () => F.updateDoc(D('questions', d.re), { reply: v }), 'Reply sent.', '답을 보냈습니다.')) clean('a' + d.re); }
      if (d.op) { const w = Math.floor(d.op / 100), t = d.op % 100, l = S.reviews.filter(x => x.week === w && x.team === t); run(b, () => F.setDoc(D('teamfb', `op_w${w}_t${t}`), { week: w, team: t, n: l.length, avg: [0, 1].map(i => +(l.reduce((s, x) => s + x.s[i], 0) / l.length).toFixed(1)), lines: l.map(x => x.reason).sort(), at: now() }), 'Sent to the team.', '조에 보냈습니다.'); } if (d.rid && d.w) ridAct(b); if (d.step) setNow(run1, d.step === 'start' ? { week: +$('rk').value, step: 0 } : d.step === 'end' ? { on: false } : { step: +d.step });
      if (d.live) { clean('ln'); const g = { start: { on: true, week: +$('lw').value, step: 0 }, stop: { on: false }, prev: { step: live?.step - 1 }, next: { step: live?.step + 1 }, look: { look: !live?.look, note: live?.note ?? '' } }[d.live]; setLive({ look: false, note: '', ...g }); }
      if (d.use) { const p = S.proposals.find(x => x.id === d.use); $('nw').value = Math.min(15, p.week + 1); $('nk').value = 'o'; $('nt').value = p.q; $('no').value = p.options.map(o => o.replace(/\s*\n\s*/g, ' ')).join('\n'); $('na').value = p.answer + 1; ['nw', 'nk', 'nt', 'no', 'na'].forEach(i => dirty.add(i)); go('quiz'); $('nqd').open = true; $('nt').focus(); say('Copied.', '다음 주의 여는 문항으로 옮겼습니다. 확인한 뒤 저장해 주세요.'); }
      if (d.code === 'toggle') { const v = !cfg?.codeOn; if (v && !secret) await F.setDoc(D('secrets', 'att'), { code: newCode() }).catch(lost); setAtt({ codeOn: v }, 'Saved.', v ? '출석 번호 확인을 켰습니다.' : '출석 번호 확인을 껐습니다.'); }
      if (d.code === 'new') run(b, () => F.setDoc(D('secrets', 'att'), { code: newCode() }), 'Saved.', '새 번호를 만들었습니다.');
      if (d.cell) { const [w, ...r] = d.cell.split('_'); pick = { w: +w, r: r.join('_') }; drawAtt(); $('fx').scrollIntoView({ block: 'nearest' }); }
      if (d.fix) { const p = pick, id = `w${p.w}_${p.r}`; pick = null; drawAtt(); if (d.fix !== 'close') run(null, () => d.fix === 'auto' ? F.deleteDoc(D('attfix', id)) : F.setDoc(D('attfix', id), { week: p.w, rid: p.r, state: d.fix, at: now() }), 'Saved.', '출결을 수정했습니다.'); }
      if (d.tog) run(b, async () => { const v = !flags[d.tog]; if (v) try { await F.getDocs(F.query(C(d.tog), F.limit(1))); } catch (x) { console.error(x); setTimeout(() => say('Publish the new rules first.', '먼저 새 접근 규칙을 게시해 주세요. 지금은 켜지 않았습니다.', 1), 50); return; } await F.setDoc(D('settings', 'class'), { [d.tog]: v }, { merge: true }); }, 'Done.', '변경했습니다.');
      if (d.surv) run(b, async () => { surv = rows(await F.getDocs(C('survey'))); drawSurvey(); }, 'Done.', '불러왔습니다.');
      if (d.qall) { if (d.qall === 'open' && qStop(+d.w)) return; const l = allQ().filter(q => q.week === +d.w && (d.qall === 'open' ? !q.open && !q.at0 && (d.g ? q.kind === d.g : q.kind !== 'o' && !selfQ(q)) : q.open)); if (d.qall === 'open') run(b, () => openQs(l), 'Done.', `${l.length}문항을 열었습니다.`); else if (twice(b, '한 번 더 누르면 마감하고 정답 공개')) run(b, () => { const x = F.writeBatch(db), t = tvNow(), c = t.ids.filter(i => l.some(q => q.id === i)); l.forEach(q => x.update(D('quizzes', q.id), { open: false })); if (c.length) tvSet(x, t.ids, c[0]); return x.commit(); }, 'Done.', `${l.length}문항을 마감했습니다.`); }
      if (d.sc != null) { const i = d.sc.indexOf('_'); scAt = d.sc ? { w: +d.sc.slice(0, i), i: d.sc.slice(i + 1) } : null; drawSc(); if (scAt) $('qsx').scrollIntoView({ block: 'nearest' }); return; }
      if (d.screload) { scErr = false; return drawSc(); }
      if (d.csv === 'scores') { b.disabled = true; scErr = false; await loadSc(); b.disabled = false; if (scErr) return; if (scQ().some(q => !sc[q.id])) return say('Try again.', '문항 상태가 바뀌었습니다. 다시 눌러 주세요.', 1); return csv('scores', scRows()); }
      if (d.csv) { if (BIG.includes(d.csv)) { b.disabled = true; try { const x = rows(await F.getDocs(C(d.csv))); csv(d.csv, x); } catch (x) { lost(x); } finally { b.disabled = false; } } else csv(d.csv); } };
    const csv = (k, all) => { const q = i => S.quizzes.find(x => x.id === i), day = x => x.at?.toDate?.().toLocaleString('sv-SE', { timeZone: 'Asia/Seoul' }) ?? '';
      const sl = k === 'scores' ? scQ() : [], sm = sl.filter(scMain), so = sl.filter(q => q.kind === 'o'), sw = [...new Set(sm.map(q => q.week))];
      const M = { scores: [['번호', '학번', '이름', '이름(한글)', '조', '비고', ...sw.flatMap(w => [`${w}주 맞음`, `${w}주 문항`, `${w}주 미응답`, `${w}주 출결`]), '맞음 합계', '문항 합계', '미응답 합계', '정답률(%)', '여는 문항 맞음', '여는 문항 수'], x => { const t = tally(x, sm), o = tally(x, so); return [x.no, x.sid, x.name, x.r?.ko ?? '', x.team, x.memo, ...sw.flatMap(w => { const c = tally(x, sm.filter(q => q.week === w)); return [c.ok, c.n, c.no, x.r ? ST[state(x.r, w)]?.[1] ?? '' : '']; }), t.ok, t.n, t.no, t.n ? Math.round(t.ok / t.n * 1000) / 10 : '', o.ok, o.n]; }], teams: [['조', '조장', '번호', '학번', '이름', '이름(한글)', '국적', '비고'], r => [r.team || '', r.lead ? 'O' : '', r.no, r.sid, r.name, r.ko, r.nation, r.memo ?? '']], att: [['번호', '학번', '이름', '이름(한글)', '국적', ...weeks15.map(w => `${w}주`), '출석', '지각', '결석', '공결'], r => [r.no, r.sid, r.name, r.ko, r.nation, ...weeks15.map(w => ST[state(r, w)]?.[1] ?? ''), ...sum(r)]],
        members: [['이름', '학번', '조', '이메일', '상태'], m => [m.name, m.sid, m.team, m.email, m.status === 'ok' ? '승인' : '대기']],
        answers: [['주차', '문제', '이름', '학번', '조', '답', '맞음', '시각', '구분'], a => [q(a.quiz)?.week, q(a.quiz)?.q, name(a.uid), sidOf(a.uid), teamOf(a.uid), a.choice + 1, S.keys.find(x => x.id === a.quiz)?.answer === a.choice ? 1 : 0, day(a), KN[S.keys.find(x => x.id === a.quiz)?.kind] ?? '퀴즈']],
        submissions: [['주차', '조', '링크', '메모', '제출자', '학번', '시각'], x => [x.week, x.team, x.url, x.note, x.by, sidOf(x.uid), day(x)]],
        reviews: [['주차', '발표 조', '평가자', '학번', '평가자 조', '이론 연결', '근거', '비판적 검토', '질의 대응', '합계', '이유', '시각'], r => [r.week, r.team, name(r.uid), sidOf(r.uid), teamOf(r.uid), ...(isExam(r.week) ? [`이해 ${r.s[0]}`, `근거 ${r.s[1]}`, '', '', '성적에 반영하지 않음'] : [...r.s, r.s.reduce((a, b) => a + b)]), r.reason, day(r)]],
        questions: [['이름', '학번', '조', '질문', '답', '시각'], x => [name(x.uid), sidOf(x.uid), teamOf(x.uid), x.text, x.reply, day(x)]],
        proposals: [['주차', '조', '문제', '보기1', '보기2', '보기3', '보기4', '정답 번호', '근거', '작성자', '학번', '시각'], p => [p.week, p.team, p.q, ...p.options, p.answer + 1, p.why, p.by, sidOf(p.uid), day(p)]],
        skills: [['이름', '학번', '조', ...SKILLS.map(x => x[0][1]), '1순위', '2순위', '3순위', '연구해 보고 싶은 주제', '시각'], x => [name(x.uid), sidOf(x.uid), teamOf(x.uid), ...x.a.map((v, i) => SKILLS[i][1][v]?.[1]), ...x.m.map(i => METHODS[i]?.t[1]), x.text, day(x)]],
        logs: [['주차', '이름', '학번', '조', '한 일', '산출물', '다음 할 일', '시각'], x => [x.week, name(x.uid), sidOf(x.uid), teamOf(x.uid), x.did, x.out, x.next, day(x)]],
        changes: [['주차', '조', '수정 내용', '이유', '작성자', '학번', '시각'], c => [c.week, c.team, c.what, c.why, c.by, sidOf(c.uid), day(c)]] }[k];
      // 엑셀이 수식으로 읽지 않도록 = + - @ 로 시작하는 글 앞에 '를 붙임
      const cell = v => { let s = String(v ?? ''); if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + [M[0], ...(k === 'att' ? roster() : k === 'teams' ? [...S.roster].sort(by('no')).sort((a, b) => (a.team || 99) - (b.team || 99)) : k === 'skills' ? Object.values(sk) : all ?? S[k]).map(M[1])].map(r => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv' })); a.download = `network-security-${k}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); };
  }
}
}
