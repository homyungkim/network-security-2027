{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const LANGS = ['en', 'ko', 'ur', 'uz'];
const span = (l, t, own) => `<span data-l="${l}" lang="${own ? l : 'en'}"${own ? '' : ' dir="ltr"'}>${esc(t)}</span>`;
// p = [영어, 한국어, 우르두어?, 우즈베크어?]. 뒤 둘이 없으면 lang.js에서 찾고, 거기에도 없으면 영어를 보여 줍니다.
const two = p => LANGS.map((l, i) => { const t = p[i] ?? (i > 1 ? TR[p[0]]?.[i - 2] : null); return span(l, t ?? p[0], t != null); }).join('');
const get = (k, d) => { try { return localStorage.getItem('cns.' + k) ?? d; } catch { return d; } };
const put = (k, v) => { try { localStorage.setItem('cns.' + k, v); } catch {} };
const C = COURSE, root = document.documentElement;

const setLang = l => { root.lang = LANGS.includes(l) ? l : 'en'; root.dir = root.lang === 'ur' ? 'rtl' : 'ltr'; $('lang').value = root.lang; };
setLang(get('lang', 'en'));
$('lang').onchange = () => { setLang($('lang').value); put('lang', root.lang); };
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
    : x.a ? link(...x.a) : x.wait ? `<p class="wait"><mark>${two(['Not final', '확정 전'])}</mark> ${two(x.wait)}</p>`
    : x.src ? `<p class="note"><a href="${esc(x.src)}" target="_blank" rel="noopener noreferrer">${two(['Source: Kyungwoon University website, checked 31 December 2026', '출처: 경운대학교 공식 홈페이지, 2026년 12월 31일 확인', 'ماخذ: کیونگ وون یونیورسٹی کی ویب سائٹ، 31 دسمبر 2026 کو دیکھا گیا', 'Manba: Kyungwoon universiteti sayti, 2026-yil 31-dekabrda tekshirilgan'])}</a></p>`
    : x.grades ? `<ul class="gg">${C.grades.map(g => `<li><b>${g.p}</b> ${two(g.n)}</li>`).join('')}</ul>`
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
  C.currentWeek = fixed || +(Object.keys(weeks).find(w => weeks[w] >= mon && weeks[w] <= end) ?? Object.keys(weeks).filter(w => weeks[w] < mon).pop() ?? 0);
  const count = {}; Object.values(weeks).forEach(d => { const k = new Date(d + 'T00:00:00Z').getUTCDay(); (count[k] ??= []).push(d); }); const top = Object.values(count).sort((a, b) => b.length - a.length)[0][0], first = Object.values(weeks).sort()[0];
  // '제2호관 322' 꼴이면 다른 언어로도 바꿔 보이고, 아니면 적은 그대로 보임
  const r = esc(sched.room), m = sched.room.match(/^제?\s*(\d+)\s*호관\s*([\w-]+)호?$/), room = m ? [`Building ${m[1]}, Room ${m[2]}`, r, `عمارت ${m[1]}، کمرہ ${m[2]}`, `${m[1]}-bino, ${m[2]}-xona`] : [r, r, r, r];
  const a = fmt(top, { weekday: 'long' }), b = fmt(first, { month: 'long', day: 'numeric' }), t = `${s.start}\u2013${s.end}`;
  $('when').innerHTML = `<b>${two(['Class time', '수업 시간'])}</b> ${two([`Every ${a[0]} ${t}, from ${b[0]}`, `매주 ${a[1]} ${t}, ${b[1]} 시작`, `ہر ${a[2]} \u2066${t}\u2069، ${b[2]} سے`, `Har ${a[3]} ${t}, ${b[3]}dan boshlab`])}${r ? ` <span class="room">${two(room)}</span>` : ''}${s.temp ? ` <mark>${two(['Not final', '확정 전'])}</mark>` : ''}`;
  document.querySelectorAll('.whenhere').forEach(e => { e.innerHTML = $('when').innerHTML; });
  show(picked || C.currentWeek || 1);
};
globalThis.setSchedule = setSchedule;
function show(n) {
  const w = C.weeks[n - 1];
  document.querySelectorAll('#map button').forEach((b, i) => b.setAttribute('aria-pressed', i + 1 === n));
  const day = sched?.weeks[n], when = day ? `<p class="day">${two(fmt(day, { month: 'long', day: 'numeric', weekday: 'short' }))} <span dir="ltr">${sched.start}\u2013${sched.end}</span></p>` : `<p class="day">${two(['No class date yet', '수업 날짜 미정'])}</p>`;
  $('week').innerHTML = `<p>${two([`Week ${n}`, `${n}주차`, `ہفتہ ${n}`, `${n}-hafta`])}${n === C.currentWeek ? `<mark>${two(['This week', '이번 주'])}</mark>` : ''}</p>
    <h2>${two(w.t)}</h2>${when}<ul>${w.c.map(x => `<li>${two(x)}</li>`).join('')}</ul>
    <dl><dt>${two(['In class', '학생 활동'])}</dt><dd>${two(w.s)}</dd><dt>${two(['Hand in', '제출물'])}</dt><dd>${two(w.d)}</dd>
    ${w.ch ? `<dt>${two(['Textbook', '교재'])}</dt><dd>${two([`Chapter ${w.ch.replace('A', 'Appendix A')}`, `${w.ch.replace(', A', '')}장${w.ch.includes('A') ? ', 부록 A' : ''}`,
      `باب ${w.ch.replace(', A', '').replace(', ', '، ')}${w.ch.includes('A') ? '، ضمیمہ A' : ''}`, `${w.ch.replace(', A', '')}-bob${w.ch.includes('A') ? ', A ilova' : ''}`])}</dd>` : ''}</dl>`;
}
setSchedule({ ...base, weeks: Object.fromEntries(C.weeks.map((_, i) => [i + 1, plus(base.first, 7 * i)])) });
// 교수 화면에서 저장한 일정이 있으면 그것으로 바꿈
fetch('https://firestore.googleapis.com/v1/projects/network-security-2027/databases/(default)/documents/public/schedule').then(r => r.ok ? r.json() : null).then(d => { if (d && ['localhost', '127.0.0.1'].indexOf(location.hostname) < 0) setSchedule(JSON.parse(d.fields.json.stringValue)); }).catch(() => {});

$('links').innerHTML = C.links.map(l => {
  const ok = /^(https:\/\/|#m-)/.test(l.url), body = `<b>${two(l.name)}</b><span>${two(l.note)}</span>`;
  return ok ? `<a href="${esc(l.url)}">${body}<i>${two(['Open', '열기'])}${l.url.startsWith('#m-') ? ` (${two(['Sign-in needed', '로그인 필요'])})` : ''}</i></a>` : `<div>${body}<i>${two(['Not open yet', '아직 열리지 않음'])}</i></div>`;
}).join('');
$('notices').innerHTML = C.notices.map(n => `<li>${two(n)}</li>`).join('');
$('grades').innerHTML = C.grades.map(g => `<div><b>${g.p}</b><div><strong>${two(g.n)}</strong><span>${two(g.d)}</span><i style="width:${g.p / 40 * 100}%"></i></div></div>`).join('');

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
    `ٹیم ${t} ہفتہ ${talk.join('، ')} میں پیشکش دے گی اور ہفتہ ${ask.join('، ')} میں سوال کرے گی۔`, `${t}-jamoa ${talk.join(', ')}-haftalarda taqdimot qiladi, ${ask.join(', ')}-haftalarda opponent boʻladi.`]) : two(['Choose your team to see your weeks.', '조를 고르면 맡은 주차가 보입니다.']);
}
rota();

// 자가 점검
for (const k of ['mid', 'fin']) {
  const box = $(k), list = C.checks[k];
  box.insertAdjacentHTML('beforeend', `<output></output>` + list.map(([id, en, ko]) => `<label for="${id}"><input type="checkbox" id="${id}"><span>${two([en, ko])}</span></label>`).join(''));
  const count = () => { const n = list.filter(c => $(c[0]).checked).length; box.querySelector('output').innerHTML = two([`${n} of ${list.length} done`, `${list.length}개 중 ${n}개 완료`, `${list.length} میں سے ${n} مکمل`, `${list.length} tadan ${n} tasi bajarildi`]); };
  list.forEach(([id]) => { $(id).checked = get(id, '') === '1'; $(id).onchange = () => { put(id, $(id).checked ? '1' : ''); count(); }; });
  count();
}
}
