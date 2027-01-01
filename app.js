{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const LANGS = ['en', 'ko', 'ur', 'uz'];
const NOT_WRITTEN = ['Not a written test: team paper, talk and questions','지필고사 아님: 조 논문, 발표, 질의응답','تحریری امتحان نہیں: ٹیم کا مقالہ، پیشکش اور سوال جواب','Yozma imtihon emas: jamoa maqolasi, taqdimot va savol-javob'], examLink = k => `<a class="gl" href="#m-class.${k}">${two(['Exam guide', '시험 안내', 'امتحان کی رہنمائی', 'Imtihon haqida'])}</a>`;
const span = (l, t, own) => `<span data-l="${l}" lang="${own ? l : 'en'}"${own ? '' : ' dir="ltr"'}>${esc(t)}</span>`;
// p = [영어, 한국어, 우르두어?, 우즈베크어?]. 뒤 둘이 없으면 lang.js에서 찾고, 거기에도 없으면 영어를 보여 줍니다.
const two = p => LANGS.map((l, i) => { const t = p[i] ?? (i > 1 ? TR[p[0]]?.[i - 2] : null); return span(l, t ?? p[0], t != null); }).join('');
const get = (k, d) => { try { return localStorage.getItem('cns.' + k) ?? d; } catch { return d; } };
const put = (k, v) => { try { localStorage.setItem('cns.' + k, v); } catch {} };
const C = COURSE, root = document.documentElement;

const setLang = l => { root.lang = LANGS.includes(l) ? l : 'en'; root.dir = root.lang === 'ur' ? 'rtl' : 'ltr'; $('lang').value = root.lang; };
setLang(TV ? 'en' : get('lang', 'en'));
$('lang').onchange = () => { setLang($('lang').value); put('lang', root.lang); };
// 화면 테마: 색과 분위기만 바뀌고 메뉴 자리와 기능은 같음. 이 기기에만 저장
const LOOKS = [['light', ['Light', '밝은 기본']], ['dark', ['Dark', '어두운 화면']], ['warm', ['Warm, easy on the eyes', '눈이 편한 따뜻한 색']], ['blue', ['Calm blue', '차분한 파랑']], ['high', ['Large text, high contrast', '큰 글자와 높은 대비']]];
const drawLooks = () => { $('looks').innerHTML = `<p>${two(['Screen style', '화면 테마'])}</p>` + LOOKS.map(([k, t]) => `<button type="button" data-look="${k}" aria-pressed="${root.dataset.theme === k}"><i data-theme="${k}"><b></b></i><span>${two(t)}</span></button>`).join('');
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--bg').trim(); };
const looks = on => { if ($('looks').hidden !== on) return; $('looks').hidden = !on; $('look').setAttribute('aria-expanded', on); };
$('look').onclick = () => looks($('looks').hidden);
$('looks').onclick = e => { const b = e.target.closest('[data-look]'); if (!b) return; root.dataset.theme = b.dataset.look; put('theme', b.dataset.look); drawLooks(); looks(false); $('look').focus(); };
addEventListener('click', e => { if (!e.target.closest('#look,#looks')) looks(false); }); addEventListener('keydown', e => { if (e.key === 'Escape' && !$('looks').hidden) { looks(false); $('look').focus(); } });
drawLooks();
document.querySelectorAll('span[data-l=en]').forEach(e => { const n = e.nextElementSibling; n.outerHTML = two([e.textContent, n.textContent]); e.remove(); });
$('draft').hidden = !C.draft;

// 주차 노선: 5개씩 세 줄, 가운데 줄은 거꾸로
C.weeks.forEach((w, i) => {
  const row = Math.floor(i / 5), col = row === 1 ? 5 - i % 5 : i % 5 + 1;
  const b = document.createElement('button');
  b.type = 'button'; b.id = 'w' + (i + 1); b.style.gridArea = `${row + 1}/${col}`;
  if (w.exam) b.className = 'exam';
  b.innerHTML = `<b>${i + 1}</b><small>${two(w.t)}</small>`;
  b.onclick = () => show(picked = i + 1);
  $('map').append(b);
});
// 첫 시간 안내: 한 단계씩 펼치고, 마쳤다고 표시하면 다음 단계가 열림
{
  const link = (u, t) => `<p><a class="gl" href="${esc(u)}"${u[0] === '#' ? '' : ' target="_blank" rel="noopener noreferrer"'}>${two(t)}</a></p>`;
  const draw = x => x.when ? '<p class="whenhere"></p>' : x.p ? `<p>${two(x.p)}</p>` : x.ol ? `<ol>${x.ol.map(t => `<li>${two(t)}</li>`).join('')}</ol>` : x.ul ? `<ul>${x.ul.map(t => `<li>${two(t)}</li>`).join('')}</ul>`
    : x.h ? `<h4>${two(x.h)}</h4>`
    : x.a ? link(...x.a) : x.wait ? `<p class="wait"><mark>${two(['Not final', '확정 전'])}</mark> ${two(x.wait)}</p>`
    : x.key ? `<p class="keyp"><b>${two(x.key)}</b></p>` : x.warn ? `<p class="warn"><b>${two(x.warn)}</b></p>`
    : x.ai ? `<ul class="ai">${AI_RULES.map(([t, u, r]) => `<li><b>${two(t)}</b> <mark>${two(u)}</mark><br>${two(r)}</li>`).join('')}</ul>`
    : x.src ? `<p class="note"><a href="${esc(x.src)}" target="_blank" rel="noopener noreferrer">${two(['Source: Kyungwoon University website, checked 31 December 2026', '출처: 경운대학교 공식 홈페이지, 2026년 12월 31일 확인', 'ماخذ: کیونگ وون یونیورسٹی کی ویب سائٹ، 31 دسمبر 2026 کو دیکھا گیا', 'Manba: Kyungwoon universiteti sayti, 2026-yil 31-dekabrda tekshirilgan'])}</a></p>`
    : x.grades ? `<ul class="gg">${C.grades.map(g => `<li><b>${g.p}</b> ${two(g.n)}${g.x ? `<br><small>${two(NOT_WRITTEN)}</small> ${examLink(g.x)}` : ''}</li>`).join('')}</ul>`
    : x.tel ? `<ul class="tel">${x.tel.map(([n, at, t]) => `<li><b>${two(n)}</b>${at ? `<span>${two(at)}</span>` : ''}<a dir="ltr" href="tel:+82${t.slice(1).replace(/-/g, '')}">${t}</a></li>`).join('')}</ul>`
    : x.faq.map(([q, a]) => `<h4>${two(q)}</h4><p>${two(a)}</p>`).join('');
  $('steps').innerHTML = GUIDE.map((g, i) => `<details id="g-${g.k}" name="guide"><summary><i>${i + 1}</i><b>${two(g.t)}</b></summary><div>${g.b.map(draw).join('')}<label for="gc-${g.k}"><input type="checkbox" id="gc-${g.k}">${two(['I have done this step', '이 단계를 마쳤습니다', 'میں نے یہ مرحلہ مکمل کر لیا', 'Bu qadamni bajardim'])}</label></div></details>`).join('');
  const open = k => { const d = $('g-' + k); if (d) { GUIDE.forEach(g => { $('g-' + g.k).open = g.k === k; }); setTimeout(() => d.scrollIntoView({ block: 'start' }), 60); } };
  const mark = () => { const n = GUIDE.filter(g => $('gc-' + g.k).checked).length, m = GUIDE.length; GUIDE.forEach(g => $('g-' + g.k).classList.toggle('ok', $('gc-' + g.k).checked));
    $('gdone').innerHTML = two([`${n} of ${m} steps done`, `${m}단계 중 ${n}단계 완료`, `${m} میں سے ${n} مراحل مکمل`, `${m} qadamdan ${n} tasi bajarildi`]); };
  GUIDE.forEach((g, i) => { const c = $('gc-' + g.k); c.checked = get('g.' + g.k, '') === '1'; c.onchange = () => { put('g.' + g.k, c.checked ? '1' : ''); mark(); if (c.checked && GUIDE[i + 1]) open(GUIDE[i + 1].k); }; });
  mark(); const first = GUIDE.find(g => !$('gc-' + g.k).checked); if (first) $('g-' + first.k).open = true;
  // 주소 #m-guide.lms 처럼 단계를 적으면 그 단계를 펼침
  const at = () => { const m = location.hash.match(/^#m-guide\.(\w+)$/); if (m) open(m[1]); }; addEventListener('hashchange', at); at();
}
// 수업 일정: 요일과 날짜를 네 언어로 보여 줌
const LOC = { en: 'en-GB', ko: 'ko-KR', ur: 'ur-PK-u-nu-latn' }, DAY = 864e5;
// 우즈베크어 날짜 이름은 브라우저에 없는 경우가 많아 직접 적음
const UZ_D = ['yakshanba', 'dushanba', 'seshanba', 'chorshanba', 'payshanba', 'juma', 'shanba'], UZ_M = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
const uz = (d, o) => { const x = new Date(d + 'T00:00:00Z'), day = UZ_D[x.getUTCDay()], m = `${x.getUTCDate()}-${UZ_M[x.getUTCMonth()]}`; return !o.month ? day : o.weekday ? `${m}, ${day}` : m; };
const fmt = (d, o) => LANGS.map(l => l === 'uz' ? uz(d, o) : new Intl.DateTimeFormat(LOC[l], { timeZone: 'UTC', ...o }).format(new Date(d + 'T00:00:00Z')));
const base = C.schedule, fixed = C.currentWeek; let sched, picked = 0;
const plus = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * DAY).toISOString().slice(0, 10);
const setSchedule = s => {
  const hm = /^\d\d:\d\d$/, weeks = {}; for (const w in s.weeks) if (+w >= 1 && +w <= 15 && /^\d{4}-\d\d-\d\d$/.test(s.weeks[w])) weeks[w] = s.weeks[w];
  if (!hm.test(s.start) || !hm.test(s.end) || !Object.keys(weeks).length) return;
  sched = { start: s.start, end: s.end, temp: !!s.temp, weeks, room: String(s.room ?? base.room ?? '').slice(0, 60) };
  // 오늘이 든 주(월~일)의 주차. 개강 전은 0
  const today = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10), mon = plus(today, -((new Date(today + 'T00:00:00Z').getUTCDay() + 6) % 7)), end = plus(mon, 6);
  C.currentWeek = fixed || +((l => (l.find(w => weeks[w] >= today) ?? l.pop()))(Object.keys(weeks).filter(w => weeks[w] >= mon && weeks[w] <= end).sort((a, b) => weeks[a] < weeks[b] ? -1 : 1)) ?? Object.keys(weeks).filter(w => weeks[w] < mon).pop() ?? 0);
  const count = {}; Object.values(weeks).forEach(d => { const k = new Date(d + 'T00:00:00Z').getUTCDay(); (count[k] ??= []).push(d); }); const top = Object.values(count).sort((a, b) => b.length - a.length)[0][0], first = Object.values(weeks).sort()[0];
  // '제2호관 322' 꼴이면 다른 언어로도 바꿔 보이고, 아니면 적은 그대로 보임
  const r = esc(sched.room), m = sched.room.match(/^제?\s*(\d+)\s*호관\s*([\w-]+)호?$/), room = m ? [`Building ${m[1]}, Room ${m[2]}`, r, `عمارت ${m[1]}، کمرہ ${m[2]}`, `${m[1]}-bino, ${m[2]}-xona`] : [r, r, r, r];
  const a = fmt(top, { weekday: 'long' }), b = fmt(first, { month: 'long', day: 'numeric' }), t = `${s.start}\u2013${s.end}`;
  $('when').innerHTML = `<b>${two(['Class time', '수업 시간'])}</b> ${two([`Every ${a[0]} ${t}, from ${b[0]}`, `매주 ${a[1]} ${t}, ${b[1]} 시작`, `ہر ${a[2]} \u2066${t}\u2069، ${b[2]} سے`, `Har ${a[3]} ${t}, ${b[3]}dan boshlab`])}${r ? ` <span class="room">${two(room)}</span>` : ''}${s.temp ? ` <mark>${two(['Not final', '확정 전'])}</mark>` : ''}`;
  document.querySelectorAll('.whenhere').forEach(e => { e.innerHTML = $('when').innerHTML; });
  show(picked || C.currentWeek || 1); dispatchEvent(new Event('sched'));
};
globalThis.setSchedule = setSchedule;
// 혼자 따라오는 길잡이: 한 주를 할 일, 읽기, 용어, 확인 문제로 나눠 보여 줌
const S4 = {
  tabs: [['todo', ['To do', '할 일', 'کرنے کے کام', 'Vazifalar']], ['read', ['Read', '읽기', 'پڑھیں', 'Oʻqish']], ['terms', ['Words', '용어', 'الفاظ', 'Atamalar']], ['check', ['Check yourself', '확인 문제', 'خود کو جانچیں', 'Oʻzingizni tekshiring']]],
  wait: ['Loading the guide.', '안내를 불러오는 중입니다.', 'رہنمائی لوڈ ہو رہی ہے۔', 'Qoʻllanma yuklanmoqda.'],
  soon: ['This part is being written.', '준비 중입니다.', 'یہ حصہ لکھا جا رہا ہے۔', 'Bu qism yozilmoqda.'],
  before: [[['Read the summary cards in your language', '요약 카드를 자기 언어로 읽기', 'خلاصہ کارڈ اپنی زبان میں پڑھیں', 'Xulosa kartalarini oʻz tilingizda oʻqing'], '#m-recall']],
  first: [['Sign in to this website', '이 홈페이지에 로그인하기', 'اس ویب سائٹ میں سائن ان کریں', 'Shu saytga kiring'], '#m-live'],
  lms: [['Do Smart Attendance in LMS. This is the official attendance', 'LMS에서 스마트출석 하기. 이것이 공식 출석입니다', 'LMS میں Smart Attendance لگائیں۔ یہی سرکاری حاضری ہے', 'LMS da Smart Attendance dan oʻting. Bu rasmiy davomat'], 'https://lms.ikw.ac.kr/ilos/main/main_form.acl'],
  cap: [['Turn on captions', '번역 자막 켜기', 'ترجمہ چلائیں', 'Subtitrni yoqing'], '#m-tr'],
  sig: [['Listen to the lecture and send a signal when you are lost', '강의 중 이해되지 않으면 신호 보내기', 'لیکچر سنیں اور سمجھ نہ آئے تو اشارہ بھیجیں', 'Maʼruzani tinglang va tushunmasangiz signal yuboring'], '#m-live'],
  quiz: [['Take the quiz', '퀴즈 풀기', 'کوئز حل کریں', 'Testni yeching'], '#m-quiz'],
  talk: [['Score each talk and write one sentence of evidence', '발표마다 점수와 근거 한 문장 쓰기', 'ہر پیشکش کو نمبر دیں اور ثبوت کا ایک جملہ لکھیں', 'Har bir taqdimotni baholang va bitta dalil jumla yozing'], '#m-review'],
  after: [[['Say this week\u2019s ideas without notes, then open the cards', '자료를 보지 않고 이번 주 내용을 설명해 본 뒤 카드 열기', 'اس ہفتے کی باتیں نوٹس کے بغیر دہرائیں، پھر کارڈ کھولیں', 'Hafta mavzularini qaramasdan aytib bering, keyin kartalarni oching'], '#m-recall']],
  missed: [
    [['Tell the professor why you were absent and give the documents', '교수에게 결석 사유를 알리고 증빙 서류 제출하기', 'پروفیسر کو غیر حاضری کی وجہ بتائیں اور کاغذات دیں', 'Professorga nega kelmaganingizni ayting va hujjatlarni bering'], '#m-ask'],
    [['Read the Read tab from top to bottom', '읽기 탭을 처음부터 끝까지 읽기', 'پڑھیں والا حصہ شروع سے آخر تک پڑھیں', 'Oʻqish boʻlimini boshidan oxirigacha oʻqing'], '@read'],
    [['Answer the questions in Check yourself', '확인 문제 풀기', 'خود کو جانچیں والے سوالوں کے جواب دیں', 'Oʻzingizni tekshiring savollariga javob bering'], '@check'],
    [['Ask your team what they decided and what to hand in', '조원에게 결정 사항과 제출물 확인하기', 'اپنی ٹیم سے پوچھیں کہ کیا طے ہوا اور کیا جمع کرانا ہے', 'Jamoangizdan nima qaror qilingani va nima topshirishni soʻrang'], '#m-teams'],
    [['Send what you still do not understand, in your language', '그래도 이해되지 않는 내용은 자기 언어로 질문하기', 'جو اب بھی سمجھ نہ آئے وہ اپنی زبان میں پوچھیں', 'Hali ham tushunmaganingizni oʻz tilingizda soʻrang'], '#m-ask']] };
/* ---------- 강의 PDF: 교수가 승인한 주차만 받을 수 있음 ----------
   파일은 잠긴 채(slides/*.bin) 올려 두어, 주소를 알아도 열 수 없음. 승인하면 그 주차의 열쇠가 public/slides에 들어가고, 받을 때 이 브라우저에서 풂.
   열쇠는 genpdf.mjs가 만든 열쇠 파일 하나에서 나옴. 교수만 읽는 secrets/slides에 둠 */
const DL = { pdf: ['Download PDF', 'PDF 내려받기', 'PDF ڈاؤن لوڈ کریں', 'PDF yuklab olish'], wait: ['Not approved yet', '승인 전', 'ابھی منظور نہیں', 'Hali tasdiqlanmagan'],
  no: ['This course file has not been approved for download yet.', '아직 다운로드가 승인되지 않은 수업자료입니다.', 'اس تدریسی مواد کو ڈاؤن لوڈ کرنے کی منظوری ابھی نہیں ملی۔', 'Bu dars materialini yuklab olishga hali ruxsat berilmagan.'],
  err: ['Could not download the file. Check your connection and try again.', '파일을 받지 못했습니다. 연결을 확인하고 다시 시도해 주세요.', 'فائل ڈاؤن لوڈ نہیں ہو سکی۔ کنکشن دیکھ کر دوبارہ کوشش کریں۔', 'Fayl yuklab olinmadi. Ulanishni tekshirib, qayta urinib koʻring.'],
  get: ['Downloading', '받는 중', 'ڈاؤن لوڈ ہو رہا ہے', 'Yuklab olinmoqda'] };
const REL = globalThis.REL = { keys: {}, own: null, err: false }, b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
REL.key = async w => { const k = await crypto.subtle.importKey('raw', REL.own, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), r = new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode('week' + w))); return btoa(String.fromCharCode(...r)); };
const pdfBtn = (n, i, [, , , mb]) => `<button type="button" class="see" data-pdf="${n}_${i}"><span class="lg">${two(DL.pdf)}</span><span class="sm">PDF</span> <small class="on" dir="ltr">${mb} MB</small><small class="no">${two(DL.wait)}</small></button>`;
REL.paint = () => document.querySelectorAll('[data-pdf]').forEach(b => b.classList.toggle('shut', !REL.keys[b.dataset.pdf.split('_')[0]]));
// 로그인하지 않은 사람도 보므로 REST로 읽음. 강의자료나 주차 화면을 열 때 한 번, 잠긴 것을 누를 때 다시
const local = ['localhost', '127.0.0.1'].includes(location.hostname);
REL.load = async () => { if (REL.live) return true; try { const r = await fetch(`${local ? 'http://127.0.0.1:8080' : 'https://firestore.googleapis.com'}/v1/projects/${local ? 'demo-ns' : 'network-security-2027'}/databases/(default)/documents/public/slides`, { cache: 'no-store' });
  if (r.ok) REL.keys = Object.fromEntries(Object.entries((await r.json()).fields?.k?.mapValue?.fields ?? {}).map(([w, v]) => [w, v.stringValue])); else if (![403, 404].includes(r.status)) return false; else REL.keys = {}; REL.paint(); return true; } catch { return false; } };
let relAsked = false; const relOpen = () => { if (!relAsked && /^#m-(files|route)/.test(location.hash)) { relAsked = true; REL.load(); } }; addEventListener('menu', relOpen); setTimeout(relOpen);
document.addEventListener('click', async e => { const b = e.target.closest?.('[data-pdf]'); if (!b || b.disabled) return; const [w, i] = b.dataset.pdf.split('_'), [f] = C.slides[w][i], toast = globalThis.toast ?? (() => {});
  b.disabled = true; try {
    if (!REL.keys[w] && !REL.own && !await REL.load()) return toast(two(DL.err), 1);
    const key = REL.own ? await REL.key(w) : REL.keys[w]; if (!key) return toast(two(DL.no), 1);
    toast(two(DL.get)); const r = await fetch(`slides/${f}.bin?v=${VER}`); if (!r.ok) throw Error(r.status); const d = new Uint8Array(await r.arrayBuffer());
    const k = await crypto.subtle.importKey('raw', b64(key), 'AES-GCM', false, ['decrypt']), p = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: d.slice(0, 12) }, k, d.slice(12));
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([p], { type: 'application/pdf' })); a.download = f + '.pdf'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
  } catch (x) { console.error(x); toast(two(DL.err), 1); } finally { b.disabled = false; } });
// 강의자료: 15주 파일을 한 화면에 모음
$('flist').innerHTML = C.weeks.map((w, i) => { const n = i + 1, l = C.slides[n] || []; return `<div class="frow"><a href="#m-route.${n}"><b>${two([`Week ${n}`, `${n}주차`, `ہفتہ ${n}`, `${n}-hafta`])}</b> <span>${two(w.t)}</span></a><div>${l.map((x, i) => `<span class="fl">${l.length > 1 ? `<small>${two([`Chapter ${x[1]}`, `${x[1]}장`, `باب ${x[1]}`, `${x[1]}-bob`])}</small>` : ''}${pdfBtn(n, i, x)}</span>`).join('') || `<small>${two(w.exam ? ['Exam week, no lecture slides', '시험 주라 강의자료 없음', 'امتحان کا ہفتہ، لیکچر سلائیڈیں نہیں', 'Imtihon haftasi, maʼruza slaydi yoʻq'] : ['Not released yet', '아직 공개 전', 'ابھی جاری نہیں', 'Hali chiqarilmagan'])}</small>`}</div>${l.length ? `<div class="rel" data-w="${n}" hidden></div>` : ''}</div>`; }).join(''); REL.paint();
let tab = get('st', 'todo');
function study(n) {
  const el = $('study'), w = C.weeks[n - 1], s = STUDY[n], plan = PLAN[n] || [], has = go => plan.some(p => p.go === go), soon = `<p class="note">${two(S4.soon)}</p>`;
  const during = [S4.lms, S4.first, ...(has('live') || n === 1 ? [S4.cap] : []), ...(plan.some(p => p.card !== undefined || p.go === 'live') ? [S4.sig] : []), ...(has('quiz') ? [S4.quiz] : []), ...(has('review') ? [S4.talk] : [])];
  const it = x => Array.isArray(x) ? x : [x.t, x.g ?? '', x.m];
  const list = (k, h, a) => `<h4>${two(h)}</h4><ul class="todo">${a.map(it).map(([t, go, m]) => { const id = `s${n}.${k}.${t[0].length}${t[0].replace(/\W/g, '').slice(0, 24)}`; return `<li><label><input type="checkbox" data-s="${esc(id)}"${get(id, '') ? ' checked' : ''}><span>${two(t)}${m ? ` <small>${two([`${m} min`, `${m}분`, `${m} منٹ`, `${m} daqiqa`])}</small>` : ''}</span></label>${go ? `<a ${go[0] === '@' ? `href="#" data-t="${go.slice(1)}"` : `href="${go}"${go[0] === '#' ? '' : ' target="_blank" rel="noopener noreferrer"'}`}>${two(['Open', '열기', 'کھولیں', 'Ochish'])}</a>` : ''}</li>`; }).join('')}</ul>`;
  const file = (C.slides || {})[n] || [], pic = RIDDLES[n]?.p && (d => d && Date.now() > d.day.ms + 96e5)(talkDue(n)) ? RIDDLES[n].p : ''; // 그림은 그 주 수업이 끝난 뒤(시작 2시간 40분 뒤)부터
  const body = {
    todo: () => (w.exam ? `<p>${two(NOT_WRITTEN)}. ${examLink(n === 8 ? 'mid' : 'final')}</p>` : '') + list('b', ['Before class', '수업 전', 'کلاس سے پہلے', 'Darsdan oldin'], s ? s.before : S4.before) + list('d', ['In class', '수업 중', 'کلاس کے دوران', 'Dars paytida'], during)
      + list('a', ['After class', '수업 뒤', 'کلاس کے بعد', 'Darsdan keyin'], s ? s.after : S4.after) + `<p><b>${two(['Hand in', '제출물'])}</b> ${two(w.d)}</p>`
      + `<details class="miss"><summary>${two(['Did you miss this class? Catch up in this order', '결석했다면 이 순서로 보충하세요', 'کیا یہ کلاس رہ گئی؟ اس ترتیب سے پوری کریں', 'Darsni qoldirdingizmi? Shu tartibda yetib oling'])}</summary>${list('m', ['Catch up', '결석 보충', 'پیچھے رہ گیا کام', 'Yetib olish'], [...S4.missed.slice(0, 3), ...(s ? s.missed : []), ...S4.missed.slice(3)])}</details>`,
    read: () => `<p class="files">${file.length ? file.map((x, i) => `<span class="file"><b>${two([`English slides, chapter ${x[1]}`, `영어 강의 슬라이드 ${x[1]}장`, `انگریزی سلائیڈیں، باب ${x[1]}`, `Inglizcha slaydlar, ${x[1]}-bob`])}</b> <small>${two([`Updated ${x[2]}`, `${x[2]} 수정`, `تازہ کاری ${x[2]}`, `Yangilangan: ${x[2]}`])}</small><span class="fl">${pdfBtn(n, i, x)}</span></span>`).join(' ') : `<span>${two(w.exam ? ['There is no lecture this week, so there are no slides.', '이번 주는 시험이라 강의 슬라이드가 없습니다.', 'اس ہفتے لیکچر نہیں ہے، اس لیے سلائیڈیں بھی نہیں ہیں۔', 'Bu hafta maʼruza yoʻq, shuning uchun slaydlar ham yoʻq.'] : ['Slides are not released yet.', '강의 슬라이드는 아직 공개 전입니다.', 'سلائیڈیں ابھی جاری نہیں ہوئیں۔', 'Slaydlar hali chiqarilmagan.'])}</span>`} <a class="gl" href="https://lms.ikw.ac.kr/ilos/main/main_form.acl" target="_blank" rel="noopener noreferrer">${two(['The same material on LMS', 'LMS에서 같은 자료 보기', 'یہی مواد LMS پر', 'Shu material LMS da'])}</a></p>`
      + (s ? s.explain.map((e, i) => `<details${i ? '' : ' open'}><summary>${two(e.h)}</summary>${e.p.map(p => `<p>${two(p)}</p>`).join('')}</details>`).join('')
      + s.read.map(r => `<p class="note">${two([`Textbook: ${r.ap ? `appendix ${r.ap}` : `chapter ${r.ch}`}${r.s.length ? `, sections ${r.s.join(', ')}` : ''}${r.n.length ? `. Slides ${r.n.join(', ')}` : ''}`, `교재 ${r.ap ? `부록 ${r.ap}` : `${r.ch}장`}${r.s.length ? ` ${r.s.join(', ')}절` : ''}${r.n.length ? `, 슬라이드 ${r.n.join(', ')}` : ''}`, `کتاب: ${r.ap ? `ضمیمہ ${r.ap}` : `باب ${r.ch}`}${r.s.length ? `، حصے ${r.s.join('، ')}` : ''}${r.n.length ? `۔ سلائیڈیں ${r.n.join('، ')}` : ''}`, `Darslik: ${r.ap ? `${r.ap} ilova` : `${r.ch}-bob`}${r.s.length ? `, ${r.s.join(', ')}-boʻlimlar` : ''}${r.n.length ? `. Slaydlar ${r.n.join(', ')}` : ''}`])}${r.note ? `. ${two(r.note)}` : ''}</p>`).join('') : soon),
    pic: () => `<div data-pic="${pic}"></div>`,
    terms: () => s ? `<dl class="terms">${s.terms.map(([d, en, ko]) => `<dt><b lang="en" dir="ltr">${esc(en)}</b> <span lang="ko">${esc(ko)}</span></dt><dd>${two(d)}</dd>`).join('')}</dl>` : soon,
    check: () => s ? `<p>${two(['Answer in your own words first. Then open the answer. This is not graded.', '먼저 자신의 말로 답해 본 뒤 정답을 확인하세요. 채점하지 않습니다.', 'پہلے اپنے الفاظ میں جواب دیں، پھر جواب کھولیں۔ اس کے نمبر نہیں ہیں۔', 'Avval oʻz soʻzingiz bilan javob bering, keyin javobni oching. Bu baholanmaydi.'])}</p>` + s.checks.map(([q, a]) => `<details><summary>${two(q)}</summary><p>${two(a)}</p></details>`).join('') : soon };
  const tabs = [...S4.tabs.filter(([k]) => k !== 'terms' || !s || s.terms.length), ...(pic ? [['pic', ['Try it', '직접 해 보기', 'خود آزمائیں', 'Sinab koʻring']]] : [])], cur = tabs.some(([k]) => k === tab) ? tab : 'todo';
  el.innerHTML = `<h3>${two([`Study week ${n} on your own`, `${n}주차 혼자 공부하기`, `ہفتہ ${n} خود پڑھیں`, `${n}-haftani mustaqil oʻrganing`])}</h3>`
    + (s ? `<p>${two([`About ${s.min} minutes. After this week you can:`, `약 ${s.min}분. 이번 주를 마치면 할 수 있는 것:`, `تقریباً ${s.min} منٹ۔ اس ہفتے کے بعد آپ یہ کر سکیں گے:`, `Taxminan ${s.min} daqiqa. Shu haftadan keyin siz:`])}</p><ul class="goals">${s.goals.map(g => `<li>${two(g)}</li>`).join('')}</ul>` : '')
    + `<div class="stabs" role="group">${tabs.map(([k, t]) => `<button data-t="${k}" aria-pressed="${k === cur}">${two(t)}</button>`).join('')}</div><div class="sbody">${body[cur]()}</div>` + (s?.next ? `<p class="note">${two(s.next)}</p>` : '');
  drawPics();
  el.onclick = e => { const b = e.target.closest('[data-t]'); if (b) { e.preventDefault(); put('st', tab = b.dataset.t); study(n); } };
  el.onchange = e => { if (e.target.dataset.s) put(e.target.dataset.s, e.target.checked ? '1' : ''); };
  REL.paint();
}
// 주소 #m-route.3 처럼 주차를 적으면 그 주차를 보여 줌
const weekAt = () => { const m = location.hash.match(/^#m-route\.(\d+)$/); if (m && C.weeks[m[1] - 1]) { show(picked = +m[1]); setTimeout(() => $('study').scrollIntoView({ block: 'start' }), 80); } };
addEventListener('hashchange', weekAt);
function show(n) {
  const w = C.weeks[n - 1];
  document.querySelectorAll('#map button').forEach((b, i) => b.setAttribute('aria-pressed', i + 1 === n));
  const day = sched?.weeks[n], when = day ? `<p class="day">${two(fmt(day, { month: 'long', day: 'numeric', weekday: 'short' }))} <span dir="ltr">${sched.start}\u2013${sched.end}</span></p>` : `<p class="day">${two(sched && Object.keys(sched.weeks).some(w => +w < n) && Object.keys(sched.weeks).some(w => +w > n) ? ['No class this week', '이번 주는 휴강', 'اس ہفتے کلاس نہیں ہے', 'Bu hafta dars yoʻq'] : ['No class date yet', '수업 날짜 미정'])}</p>`;
  $('week').innerHTML = `<p>${two([`Week ${n}`, `${n}주차`, `ہفتہ ${n}`, `${n}-hafta`])}${n === C.currentWeek ? `<mark>${two(['This week', '이번 주'])}</mark>` : ''}</p>
    <h2>${two(w.t)}</h2>${when}<ul>${w.c.map(x => `<li>${two(x)}</li>`).join('')}</ul>
    <dl><dt>${two(['In class', '학생 활동'])}</dt><dd>${two(w.s)}</dd><dt>${two(['Hand in', '제출물'])}</dt><dd>${two(w.d)}</dd>
    ${w.ch ? `<dt>${two(['Textbook', '교재'])}</dt><dd>${two([`Chapter ${w.ch}${w.ap ? ', Appendix A' : ''}`, `${w.ch}장${w.ap ? ', 부록 A' : ''}`,
      `باب ${w.ch.replace(', ', '، ')}${w.ap ? '، ضمیمہ A' : ''}`, `${w.ch}-bob${w.ap ? ', A ilova' : ''}`])}</dd>` : ''}</dl><a class="gl own" href="#m-route.${n}">${two(['Study this week on your own', '이 주차 혼자 공부하기', 'یہ ہفتہ خود پڑھیں', 'Shu haftani mustaqil oʻrganing'])}</a>`;
  study(n);
}
setSchedule({ ...base, weeks: Object.fromEntries(C.weeks.map((_, i) => [i + 1, plus(base.first, 7 * i)])) });
// 교수 화면에서 저장한 일정이 있으면 그것으로 바꿈
weekAt();
fetch('https://firestore.googleapis.com/v1/projects/network-security-2027/databases/(default)/documents/public/schedule').then(r => r.ok ? r.json() : null).then(d => { if (d && ['localhost', '127.0.0.1'].indexOf(location.hostname) < 0) setSchedule(JSON.parse(d.fields.json.stringValue)); }).catch(() => {});

/* 홈페이지 사용법 영상: 재생을 누를 때만 YouTube를 불러오고, 닫으면 지움. 자막은 고른 언어로 시작 */
{ const V = C.videos.filter(v => /^[\w-]{11}$/.test(v.id)), len = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, box = $('vbox'), tri = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.500v13l11-6.500z"/></svg>';
  const H = ['How to use this website', '홈페이지 사용법 영상', 'یہ ویب سائٹ کیسے استعمال کریں', 'Saytdan qanday foydalaniladi'], SUB = ['Short videos with English voice. Captions in four languages.', '영어 음성의 짧은 영상입니다. 자막은 네 언어로 볼 수 있습니다.', 'انگریزی آواز میں مختصر ویڈیوز۔ سب ٹائٹل چار زبانوں میں۔', 'Ingliz tilidagi qisqa videolar. Subtitrlar toʻrt tilda.'];
  const el = $('vids'); el.hidden = !V.length; el.classList.toggle('one', V.length === 1);
  el.innerHTML = `<h2>${two(H)}</h2><p>${two(SUB)}</p><div class="vgrid" style="max-width:${V.length < 2 ? 820 : V.length * 410}px">${V.map((v, i) => `<button type="button" class="vcard" data-vid="${i}"><span class="vimg"><img src="vid/${v.n}.jpg" width="960" height="540" alt="" loading="lazy"><i>${tri}</i><small dir="ltr">${len(v.s)}</small></span><span class="vtx"><b>${v.n}. ${two(v.name)}</b><span>${two(v.note)}</span></span></button>`).join('')}</div>`;
  const play = i => { const v = V[i], l = document.documentElement.lang; if (!v) return;
    box.innerHTML = `<div class="vhead"><h2 id="vbt">${v.n}. ${two(v.name)}</h2><button type="button" data-vx>${two(['Close', '닫기', 'بند کریں', 'Yopish'])}</button></div><iframe src="https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0&playsinline=1&cc_load_policy=1&cc_lang_pref=${l}&hl=${l}" title="${v.name[0]}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
      <div class="vfoot">${V.length > 1 ? `<div class="opts">${V.map((x, n) => `<button type="button" data-vid="${n}" aria-pressed="${n === i}">${x.n}. ${two(x.name)}</button>`).join('')}</div>` : ''}<a href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener">${two(['If it does not play, open it on YouTube', '재생되지 않으면 YouTube에서 보기', 'اگر نہ چلے تو YouTube پر دیکھیں', 'Ijro etilmasa, YouTube’da oching'])}</a></div>`;
    if (!box.open) box.showModal(); box.querySelector('[data-vx]').focus(); };
  box.addEventListener('close', () => { box.innerHTML = ''; }); box.addEventListener('click', e => { if (e.target === box || e.target.closest('[data-vx]')) box.close(); });
  document.addEventListener('click', e => { const b = e.target.closest('[data-vid]'); if (b) play(+b.dataset.vid); }); }
$('links').innerHTML = C.links.map(l => {
  const ok = /^(https:\/\/|#m-)/.test(l.url), body = `<b>${two(l.name)}</b><span>${two(l.note)}</span>`;
  return ok ? `<a href="${esc(l.url)}">${body}<i>${two(['Open', '열기'])}${l.url.startsWith('#m-') && l.url !== '#m-route' ? ` (${two(['Sign-in needed', '로그인 필요'])})` : ''}</i></a>` : `<div>${body}<i>${two(['Not open yet', '아직 열리지 않음'])}</i></div>`;
}).join('');
$('notices').innerHTML = C.notices.map(n => `<li>${two(n)}</li>`).join('');
// 교수가 올린 공지: 첫 화면과 로그인한 화면 맨 위에 보임. 로그인하지 않은 사람도 보므로 REST로 읽음. 끝나는 날이 지나면 사라짐
const kday = () => new Date(Date.now() + 324e5).toISOString().slice(0, 10), NOTE = globalThis.NOTE = { list: [], live: false, at: 0 };
NOTE.paint = () => { const e = $('nbar'), l = NOTE.list.filter(n => !n.until || n.until >= kday()); e.innerHTML = l.length ? `<h2>${two(['Notice', '공지', 'اعلان', 'Eʼlon'])}</h2><ul>${l.map(n => `<li><small dir="ltr">${new Date(n.at + 324e5).toISOString().slice(0, 10)}</small><p dir="auto">${two(n.t.map(x => x.replace(/\n/g, ' ')))}</p></li>`).join('')}</ul>` : ''; NOTE.place(); };
NOTE.place = () => { $('nbar').hidden = !$('nbar').innerHTML || !(/^(#m-(home|start|live))?$/.test(location.hash.split('.')[0])); };
NOTE.set = json => { try { NOTE.list = JSON.parse(json || '[]'); } catch { NOTE.list = []; } NOTE.paint(); };
NOTE.load = async () => { if (NOTE.live || Date.now() - NOTE.at < 6e5) return; NOTE.at = Date.now(); const lo = ['localhost', '127.0.0.1'].includes(location.hostname); try { const r = await fetch(`${lo ? 'http://127.0.0.1:8080' : 'https://firestore.googleapis.com'}/v1/projects/${lo ? 'demo-ns' : 'network-security-2027'}/databases/(default)/documents/public/notices`, { cache: 'no-store' }); if (r.ok) NOTE.set((await r.json()).fields?.json?.stringValue); } catch { /* 공지를 못 읽어도 나머지 화면은 그대로 씀 */ } };
if (!new URLSearchParams(location.search).has('view')) { NOTE.load(); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') NOTE.load(); }); addEventListener('menu', () => { NOTE.place(); NOTE.load(); }); addEventListener('hashchange', NOTE.place); }
$('grades').innerHTML = C.grades.map(g => `<div><b>${g.p}</b><div><strong>${two(g.n)}</strong><span>${two(g.d)}</span>${g.x ? `<p class="note">${two(NOT_WRITTEN)}. ${examLink(g.x)}</p>` : ''}<i style="width:${g.p / 40 * 100}%"></i></div></div>`).join('');

// 발표 배정
$('team').innerHTML = '<option value="0">-</option>' + [1,2,3,4,5,6,7,8,9].map(n => `<option value="${n}">${n}</option>`).join('');
$('team').value = get('team', '0');
$('team').onchange = () => { put('team', $('team').value); rota(); };
function rota() {
  const t = +$('team').value, talk = [], ask = [];
  $('rota').innerHTML = C.rota.map(([w, g, s]) => `<tr><th class="name">${two([`${w} (${g})`, `${w}주 (${g})`, `${w} (${g})`, `${w} (${g})`])}</th>${[0,1,2,3,4].map(i => {
    const p = s[i]; if (!p) return '<td></td>';
    if (p[0] === t) talk.push(w); if (p[1] === t && !ask.includes(w)) ask.push(w);
    return `<td class="${p[0] === t ? 'talk' : p[1] === t ? 'ask' : ''}"><b>${p[0]}</b> <small>${p[1]}</small></td>`; }).join('')}</tr>`).join('');
  $('mine').innerHTML = t ? two([`Team ${t} speaks in weeks ${talk.join(', ')} and challenges in weeks ${ask.join(', ')}.`, `${t}조는 ${talk.join(', ')}주차에 발표하고 ${ask.join(', ')}주차에 지정 토론을 맡습니다.`,
    `ٹیم ${t} ہفتہ ${talk.join('، ')} میں پیشکش دے گی اور ہفتہ ${ask.join('، ')} میں سوال کرے گی۔`, `${t}-jamoa ${talk.join(', ')}-haftalarda taqdimot qiladi, ${ask.join(', ')}-haftalarda opponent boʻladi.`]) : two(['Choose your team to see your weeks.', '조를 선택하면 담당 주차가 표시됩니다.']);
}
rota();

// 발표 안내와 논문 방법 (talks.js). 로그인한 화면(room.js)도 같은 함수를 씀
const DRAFT = `<mark>${two(['Draft', '초안', 'مسودہ', 'Qoralama'])}</mark>`;
const mins = n => two([`${n} min`, `${n}분`, `${n} منٹ`, `${n} daqiqa`]);
const kv = l => `<dl class="kv">${l.map(([a, b]) => `<dt>${two(a)}</dt><dd>${Array.isArray(b) ? two(b) : b}</dd>`).join('')}</dl>`;
const fileBtn = (f, t) => `<a class="btn" href="templates/${esc(f)}" download>${two(t)}</a>`;
const talkHead = k => { const x = TALKS[k]; return `<p>${two(x.goal)}</p>${x.all ? `<p><b>${two(EXAM_TALK)}</b></p>` : ''}${kv([[['Length', '시간', 'وقت', 'Vaqt'], mins(x.min)], [['Hand in with the slides', '함께 제출할 자료', 'سلائیڈوں کے ساتھ جمع کریں', 'Slaydlar bilan topshiring'], x.attach], [['Common mistake', '흔한 실수', 'عام غلطی', 'Koʻp uchraydigan xato'], x.avoid]])}<p>${fileBtn(x.file, ['Download the slide template', '발표 양식 내려받기', 'سلائیڈ کا سانچہ ڈاؤن لوڈ کریں', 'Slayd shablonini yuklab olish'])}</p>`; };
const talkSlide = (x, i) => `<b>${i + 1}. ${two(x.t)}</b> <small>${mins(x.m)}</small><ul>${x.w.map(t => `<li>${two(t)}</li>`).join('')}</ul>`;
// 수업일에서 계산한 마감: 개요는 4일 전 18:00, 자료는 24시간 전
function talkDue(w) { const d = sched?.weeks[w]; if (!d) return null; const at = (x, t) => ({ ms: Date.parse(`${x}T${t}:00+09:00`), h: `${two(fmt(x, { month: 'long', day: 'numeric', weekday: 'short' }))} <span dir="ltr">${t}</span>` }); return { day: at(d, sched.start), outline: at(plus(d, -4), '18:00'), files: at(plus(d, -1), sched.start), quiz: at(plus(d, 2), '23:59'), on: n => two(fmt(plus(d, n), { month: 'long', day: 'numeric', weekday: 'short' })) }; }
// 움직여 보는 그림: data-pic가 있는 자리에 넣고, 언어를 바꾸면 다시 그림
function drawPics() { document.querySelectorAll('[data-pic]').forEach(e => { const k = e.dataset.pic + root.lang; if (e.dataset.on !== k) { e.dataset.on = k; PICTURES.mount(e, e.dataset.pic, ['en', 'ko', 'ur', 'uz'].indexOf(root.lang)); } }); }
new MutationObserver(drawPics).observe(root, { attributeFilter: ['lang'] });
const key = t => two(t).replaceAll('{drive.google.com}', '<a href="https://drive.google.com" target="_blank" rel="noopener noreferrer" dir="ltr">drive.google.com</a>').replace(/\{(.+?)\}/g, '<b dir="ltr">$1</b>'); // {단추 이름}은 굵게
const driveGuide = () => `<ol class="drv">${DRIVE.map(x => `<li><b>${two(x.t)}</b><ul>${x.l.map(t => `<li>${key(t)}</li>`).join('')}</ul></li>`).join('')}</ol><h4>${two(['If something goes wrong', '막혔을 때', 'اگر کوئی مسئلہ ہو', 'Muammo chiqsa'])}</h4><dl class="drvq">${DRIVE_HELP.map(([q, a]) => `<dt>${key(q)}</dt><dd>${key(a)}</dd>`).join('')}</dl>`;
Object.assign(globalThis, { driveGuide, PV: { two, esc, mins, kv, fileBtn, driveGuide }, drawPics, talkHead, talkSlide, talkDue, talkFile: fileBtn, talkKv: kv, DRAFT_MARK: DRAFT });
let tk = 'R1';
const pubTalk = () => { $('tkpub').innerHTML = `<h3>${two(['What to present', '발표 내용', 'کیا پیش کرنا ہے', 'Nimani taqdim etish kerak'])} ${DRAFT}</h3><div class="stabs" role="group">${Object.entries(TALKS).map(([k, x]) => `<button data-tk="${k}" aria-pressed="${k === tk}">${two(x.t.map(t => t.split(/[:：]/)[0]))}</button>`).join('')}</div><h4>${two(TALKS[tk].t)}</h4>${globalThis.STEPS ? prepView(tk) : `<p class="note">${two(S4.wait)}</p>`}`; };
const prepOpen = () => { if (/^#m-talks/.test(location.hash) && !globalThis.STEPS) loadSteps().then(pubTalk, () => {}); }; addEventListener('menu', prepOpen); setTimeout(prepOpen);
$('tkpub').onclick = e => { const b = e.target.closest('[data-tk]'); if (b) { tk = b.dataset.tk; pubTalk(); } }; pubTalk();

// 수업과 평가: 수업 시간과 배점, 시험 방식, 중간고사, 기말고사, 채점 방법을 탭으로 나눔
let ct = 'time';
const CT = [['time', ['Class and points', '수업과 배점', 'کلاس اور نمبر', 'Dars va ballar']], ['how', ['How the exams work', '시험 방식', 'امتحان کا طریقہ', 'Imtihon tartibi']], ['mid', ['Midterm', '중간고사', 'مڈٹرم', 'Oraliq nazorat']], ['final', ['Final', '기말고사', 'فائنل', 'Yakuniy nazorat']], ['score', ['How points are given', '채점 방법', 'نمبر کیسے دیے جاتے ہیں', 'Ball qanday qoʻyiladi']]];
const examPage = k => { const e = EXAM[k]; return `<p>${two(EXAM.intro)}</p>` + e.parts.map(p => `<h3>${two(p.n)} <b class="pt">${p.p}</b> <small>${two(p.team ? ['Same for the whole team', '조원 모두 같은 점수', 'پوری ٹیم کے لیے ایک جیسے', 'Butun jamoa uchun bir xil'] : ['Each person', '개인별 점수', 'ہر فرد کے الگ', 'Har kimga alohida'])}</small></h3>` + (p.items ? `<ul class="list">${p.items.map(([n, v, t, h]) => `<li><b>${two(n)} ${v}</b><br>${two(t)}${h ? `<br><small>${two(h)}</small>` : ''}</li>`).join('')}</ul>` : `<p>${two(p.rule)}</p><ul>${p.list.map(t => `<li>${two(t)}</li>`).join('')}</ul>`)).join('') + `<p><a class="gl" href="#m-route.${e.w}">${two([`Week ${e.w}: prepare`, `${e.w}주차 준비하기`, `ہفتہ ${e.w} کی تیاری`, `${e.w}-haftaga tayyorlanish`])}</a></p>`; };
const CB = { mid: () => examPage('mid'), final: () => examPage('final'),
  how: () => `<p>${two(EXAM.intro)}</p><p><b>${two(EXAM.theory)}</b></p><p>${two(EXAM.day)}</p><h3>${two(['What to do and when', '진행 일정', 'کب کیا کرنا ہے', 'Qachon nima qilish kerak'])}</h3><ol class="sl">${EXAM.time.map(([w, d]) => `<li><b>${two(w)}</b><br>${two(d)}</li>`).join('')}</ol><h3>${two(EXAM.abs[0])}</h3><p>${two(EXAM.abs[1])}</p>`,
  score: () => `<p>${two(EXAM.who)}</p><ul class="list">${EXAM.levels.map(([p, n, t]) => `<li><b>${two(n)} ${p}%</b><br>${two(t)}</li>`).join('')}</ul><h3>${two(['Example', '계산 예시', 'مثال', 'Misol'])}</h3><p>${two(EXAM.ex)}</p><h3>${two(['What does not change your score', '점수에 반영하지 않는 항목', 'کن چیزوں سے نمبر نہیں بدلتے', 'Ballga taʼsir qilmaydigan narsalar'])}</h3>${ul(EXAM.not)}` };
const classTabs = () => { $('ctabs').innerHTML = CT.map(([k, t]) => `<button data-ct="${k}" aria-pressed="${k === ct}">${two(t)}</button>`).join(''); $('ctime').hidden = ct !== 'time'; $('cbody').innerHTML = ct === 'time' ? '' : `<p class="note">${DRAFT} ${two(['Points may still change.', '배점과 세부 점수는 바뀔 수 있습니다.', 'نمبر ابھی بدل سکتے ہیں۔', 'Ballar hali oʻzgarishi mumkin.'])}</p>` + CB[ct](); };
const talkAt = () => { const m = location.hash.match(/^#m-talks\.(\w+)$/); if (m && TALKS[m[1]]) { tk = m[1]; pubTalk(); } }; addEventListener('hashchange', talkAt); talkAt();
// 지금 보는 공개 페이지의 자리. 교수가 같은 자리를 TV에 띄울 때 씀
globalThis.spot = () => { const h = location.hash.replace(/^#(m-)?/, '').split('.')[0] || 'home', x = { class: ct, paper: pt, talks: tk, route: picked, guide: document.querySelector('#steps details[open]')?.id.slice(2) }[h]; return '#m-' + h + (x ? '.' + x : ''); };
const classAt = () => { const m = location.hash.match(/^#m-class(?:\.(\w+))?$/); if (m) { ct = CB[m[1]] ? m[1] : 'time'; classTabs(); } };
$('ctabs').onclick = e => { const b = e.target.closest('[data-ct]'); if (b) { ct = b.dataset.ct; classTabs(); } };

// 조별 논문: 승인, 주제와 저널, 방법, 작성 방법, 주차별 할 일을 탭으로 나눔
const ul = l => `<ul>${l.map(t => `<li>${two(t)}</li>`).join('')}</ul>`;
const PT = [['plan', ['Approval first', '먼저 승인받기', 'پہلے منظوری', 'Avval tasdiq']], ['topic', ['Topic and journal', '주제와 저널', 'موضوع اور جرنل', 'Mavzu va jurnal']], ['method', ['Method', '연구 방법', 'طریقہ', 'Usul']], ['write', ['How to write', '작성 방법', 'کیسے لکھیں', 'Qanday yozish']], ['authors', ['Author order', '저자 순서', 'مصنفین کی ترتیب', 'Mualliflar tartibi']], ['weeks', ['Week by week', '주차별 할 일', 'ہفتہ وار کام', 'Haftalik ishlar']]];
let pt = 'plan', mt = get('method', 'dns'); if (!METHODS.some(x => x.id === mt)) mt = 'dns';
const wkn = w => two([`Week ${w}`, `${w}주차`, `ہفتہ ${w}`, `${w}-hafta`]);
const PB = {
  plan: () => `<p><b>${two(WRITING.rule)}</b></p><ol class="sl">${WRITING.when.map(([a, b]) => `<li><b>${two(a)}</b><br>${two(b)}</li>`).join('')}</ol><p class="opts">${fileBtn('Topic-and-Journal_Approval-Form.docx', ['Download the approval form', '승인 신청서 내려받기', 'منظوری کا فارم ڈاؤن لوڈ کریں', 'Tasdiqlash shaklini yuklab olish'])} <a class="btn" href="#m-approve">${two(['Send it here (sign-in needed)', '여기서 신청하기 (로그인 필요)', 'یہاں بھیجیں (سائن اِن ضروری)', 'Shu yerda yuborish (kirish kerak)'])}</a></p>`,
  topic: () => `<h3>${two(['Choose a topic in this order', '주제를 찾는 순서', 'موضوع اس ترتیب سے چنیں', 'Mavzuni shu tartibda tanlang'])}</h3><ol><li><b>${two(WRITING.first)}</b></li><li>${two(WRITING.second)}</li></ol><h3>${two(['Examples from the textbook', '교재 안의 주제 예시', 'کتاب سے مثالیں', 'Darslikdan misollar'])}</h3><ul class="list">${WRITING.topics.map(([c, t, d]) => `<li><small>${two([`Chapter ${c}`, `${c}장`, `باب ${c}`, `${c}-bob`])}</small> <b>${two(t)}</b><br>${two(d)}</li>`).join('')}</ul><h3>${two(['Check each journal', '저널별 확인 사항', 'ہر جرنل جانچیں', 'Har bir jurnalni tekshiring'])}</h3><p class="warn"><b>${two(['MDPI journals are not accepted.', 'MDPI 저널에는 투고할 수 없습니다.', 'MDPI کے جرنل قبول نہیں۔', 'MDPI jurnallari qabul qilinmaydi.'])}</b></p>${ul(WRITING.journal)}`,
  method: () => { const x = METHODS.find(x => x.id === mt); return `<p>${two(METHOD_SIZE)}</p><div class="stabs" role="group">${METHODS.map(m => `<button data-mt="${m.id}" aria-pressed="${m.id === mt}">${two(m.t)}</button>`).join('')}</div><h3>${two(x.t)}</h3>${kv([[['Example question', '질문 예시', 'سوال کی مثال', 'Savol misoli'], x.q], [['Data', '자료', 'ڈیٹا', 'Maʼlumot'], x.data], [['Tool', '도구', 'ٹول', 'Vosita'], x.tool], [['Minimum size', '최소 분량', 'کم از کم مقدار', 'Eng kam hajm'], x.least]])}<h4>${two(['Steps', '순서', 'قدم', 'Qadamlar'])}</h4><ol>${x.steps.map(t => `<li>${two(t)}</li>`).join('')}</ol>${kv([[['Tables and figure', '표와 그림', 'جدول اور تصویر', 'Jadvallar va rasm'], x.out], [['Limit to write', '한계로 제시할 내용', 'لکھنے کی حد', 'Yoziladigan cheklov'], x.limit], [['Ethics', '연구윤리', 'اخلاقیات', 'Etika'], x.ethics]])}`; },
  authors: () => `${ul(AUTHORSHIP.rules)}<h3>${two(['Contribution points', '기여 점수', 'شراکت کے پوائنٹس', 'Hissa ballari'])} <small>100</small></h3><ul class="list">${AUTHORSHIP.areas.map(([n, p, w]) => `<li><b>${two(n)} ${p}</b><br>${two(w)}</li>`).join('')}</ul><h3>${two(['When', '시기', 'کب', 'Qachon'])}</h3><ol class="sl">${AUTHORSHIP.steps.map(([w, h, t]) => `<li><b>${two([`Week ${w}`, `${w}주차`, `ہفتہ ${w}`, `${w}-hafta`])}, ${two(h)}</b><br>${two(t)}</li>`).join('')}</ol><p>${fileBtn('Authorship-Agreement.docx', ['Download the authorship agreement', '저자 순서 합의서 내려받기', 'مصنفین کا معاہدہ ڈاؤن لوڈ کریں', 'Mualliflik kelishuvini yuklab olish'])}</p>`,
  write: () => `<div class="cols"><div><h3>${two(['You may use AI to', 'AI를 사용해도 되는 작업', 'AI سے یہ کر سکتے ہیں', 'AI bilan mumkin'])}</h3>${ul(WRITING.yes)}</div><div><h3>${two(['You may not use AI to', 'AI를 사용하면 안 되는 작업', 'AI سے یہ نہیں کر سکتے', 'AI bilan mumkin emas'])}</h3>${ul(WRITING.no)}</div></div><h3>${two(['Write in this order', '작성 순서', 'اس ترتیب سے لکھیں', 'Shu tartibda yozing'])}</h3>${[...WRITING.parts].sort((a, b) => a.w - b.w).map(p => `<details><summary><b>${two(p.t)}</b> <small>${two([`first draft week ${p.w}, about ${p.n} words`, `${p.w}주차 초안, 영어 약 ${p.n}단어`, `پہلا مسودہ ہفتہ ${p.w}، تقریباً ${p.n} الفاظ`, `birinchi qoralama ${p.w}-hafta, taxminan ${p.n} soʻz`])}</small></summary>${ul(p.l)}</details>`).join('')}<p>${fileBtn('Writing-Record.docx', ['Download the writing record', '작성 기록 양식 내려받기', 'تحریر کے ریکارڈ کا فارم ڈاؤن لوڈ کریں', 'Yozish qaydi shaklini yuklab olish'])}</p>`,
  weeks: () => `<ul class="list">${STAGES.map(x => `<li${x.w === C.currentWeek ? ' class="cur"' : ''}><b>${wkn(x.w)}</b>${x.w === C.currentWeek ? ` <mark>${two(['This week', '이번 주'])}</mark>` : ''} ${two(x.d)}<br><small>${two(['Show', '준비할 내용', 'دکھائیں', 'Koʻrsating'])}: ${two(x.s)}</small></li>`).join('')}</ul>` };
const paper = () => { $('ptabs').innerHTML = PT.map(([k, t]) => `<button data-pt="${k}" aria-pressed="${k === pt}">${two(t)}</button>`).join(''); $('pbody').innerHTML = `<p class="note">${DRAFT} ${two(['Dates and details may still change.', '날짜와 세부 내용은 바뀔 수 있습니다.', 'تاریخیں اور تفصیل بدل سکتی ہیں۔', 'Sanalar va tafsilotlar oʻzgarishi mumkin.'])}</p>` + PB[pt](); };
$('paper').onclick = e => { const a = e.target.closest('[data-pt]'), b = e.target.closest('[data-mt]'); if (a) { pt = a.dataset.pt; paper(); } if (b) { put('method', mt = b.dataset.mt); paper(); } };
const paperAt = () => { const m = location.hash.match(/^#m-paper\.(\w+)$/); if (m && PB[m[1]]) { pt = m[1]; paper(); } }; addEventListener('hashchange', paperAt); paper(); paperAt(); addEventListener('hashchange', classAt); classTabs(); classAt();

// 자가 점검
for (const k of ['mid', 'fin']) {
  const box = $(k), list = C.checks[k];
  box.insertAdjacentHTML('beforeend', `<output></output>` + list.map(([id, en, ko]) => `<label for="${id}"><input type="checkbox" id="${id}"><span>${two([en, ko])}</span></label>`).join(''));
  const count = () => { const n = list.filter(c => $(c[0]).checked).length; box.querySelector('output').innerHTML = two([`${n} of ${list.length} done`, `${list.length}개 중 ${n}개 완료`, `${list.length} میں سے ${n} مکمل`, `${list.length} tadan ${n} tasi bajarildi`]); };
  list.forEach(([id]) => { $(id).checked = get(id, '') === '1'; $(id).onchange = () => { put(id, $(id).checked ? '1' : ''); count(); }; });
  count();
}
}
