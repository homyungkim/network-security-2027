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
  b.onclick = () => show(i + 1);
  $('map').append(b);
});
function show(n) {
  const w = C.weeks[n - 1];
  document.querySelectorAll('#map button').forEach((b, i) => b.setAttribute('aria-pressed', i + 1 === n));
  $('week').innerHTML = `<p>${two([`Week ${n}`, `${n}주차`, `ہفتہ ${n}`, `${n}-hafta`])}${n === C.currentWeek ? `<mark>${two(['This week', '이번 주'])}</mark>` : ''}</p>
    <h2>${two(w.t)}</h2><ul>${w.c.map(x => `<li>${two(x)}</li>`).join('')}</ul>
    <dl><dt>${two(['In class', '학생 활동'])}</dt><dd>${two(w.s)}</dd><dt>${two(['Hand in', '제출물'])}</dt><dd>${two(w.d)}</dd>
    ${w.ch ? `<dt>${two(['Textbook', '교재'])}</dt><dd>${two([`Chapter ${w.ch.replace('A', 'Appendix A')}`, `${w.ch.replace(', A', '')}장${w.ch.includes('A') ? ', 부록 A' : ''}`,
      `باب ${w.ch.replace(', A', '').replace(', ', '، ')}${w.ch.includes('A') ? '، ضمیمہ A' : ''}`, `${w.ch.replace(', A', '')}-bob${w.ch.includes('A') ? ', A ilova' : ''}`])}</dd>` : ''}</dl>`;
}
show(C.currentWeek || 1);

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
