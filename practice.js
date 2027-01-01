// 연습 모드: 주소 뒤에 ?practice=1 을 붙였을 때만 동작. 로그인한 새 계정을 TEST 학번으로 등록하고 학생 기능을 차례로 눌러 봄
{
const $ = id => document.getElementById(id), KEY = 'cns.practice';
const steps = { login: '다른 Google 계정으로 로그인', join: '등록 요청 저장', ok: '교수 승인을 받아 화면이 자동으로 열림', ask: '질문 저장', submit: '조별 제출 저장', now: '"다음 단계"를 학생 화면이 따라옴 (2번 이상)', live: '요약 카드가 나옴', pulse: '이해도 신호 저장' };
const store = 'cns.practice.run'; let saved = {}; try { saved = JSON.parse(sessionStorage.getItem(store)) ?? {}; } catch {}
const done = saved.done ?? {}, moves = saved.moves ?? [], late = saved.late ?? [], box = document.createElement('aside'); let warn = '', last = '', shown = '', now0, waitFor = '';
box.id = 'practice'; box.lang = 'ko'; document.body.append(box);
const time = () => new Date().toLocaleTimeString('ko-KR', { hour12: false });
const draw = () => { const all = Object.keys(steps).every(k => done[k]), n = Object.keys(steps).find(k => !done[k]);
  const h = `<b>${all ? '학생 화면 자동 연습: 모두 통과했습니다' : '학생 화면 자동 연습'}</b><ol>${Object.entries(steps).map(([k, v]) => `<li>${done[k] ? '✓' : k === n ? '▶' : '·'} ${v}${done[k] ? ` <small>${done[k]}</small>` : ''}</li>`).join('')}</ol>${late.length ? `<p>실시간 알림이 늦어 화면이 스스로 맞춘 횟수: ${late.length} <small>(${late.at(-1)})</small></p>` : ''}${warn ? `<p><mark>${warn}</mark></p>` : ''}`;
  if (h !== shown) { shown = h; box.innerHTML = h; try { sessionStorage.setItem(store, JSON.stringify({ done, moves, late })); } catch {} } };
// 실시간 알림이 오지 않아 화면이 스스로 맞춘 횟수. 원인을 가리려고 따로 셈
addEventListener('resync', () => { late.push(time()); });
const ok = k => { done[k] ??= time(); };
const flag = v => { try { if (v) localStorage.setItem(KEY, v); return localStorage.getItem(KEY); } catch { return v ?? box.dataset.f; } };
const send = (k, form, fill, ms) => setTimeout(() => { if (!$(form)) return; waitFor = k; fill(); $(form).requestSubmit(); }, ms);
const SAID = { join: 'Request sent.', ask: 'Question sent.', submit: 'Handed in.', pulse: 'Sent.' };
let used = !!flag(); let joined = 0, sent = 0, pulsed = 0;
setInterval(() => {
  const s = $('say'), t = s.hidden ? '' : s.querySelector('[data-l=en]')?.textContent ?? '';
  if (t !== last) { last = t; if (waitFor && t === SAID[waitFor]) { ok(waitFor); waitFor = ''; } else if (s.className === 'bad') warn = s.querySelector('[data-l=ko]')?.textContent ?? ''; }
  if ($('pm')) warn = '교수 계정으로 로그인되어 있습니다. 왼쪽 아래 로그아웃을 누르고 다른 계정으로 로그인해 주세요.';
  // 한 번 연습한 브라우저에서는 교수가 지운 뒤 자동으로 다시 등록하지 않음
  else if ($('jf') && !joined && used) { ok('login'); warn = '이 브라우저에서 이미 연습했습니다. 다시 하려면 아래 단추를 누르세요.'; if (!$('pagain')) { const b = document.createElement('button'); b.id = 'pagain'; b.type = 'button'; b.textContent = '연습 다시 시작'; b.onclick = () => { used = false; b.remove(); warn = ''; }; box.after(b); } }
  else if ($('jf') && !joined) { ok('login'); warn = ''; if (!$('js').value) { joined = 1; Object.keys(done).forEach(k => k !== 'login' && delete done[k]); moves.length = late.length = 0; box.dataset.f = '1'; flag('1'); waitFor = 'join'; $('jn').value = 'TEST STUDENT'; $('js').value = 'TEST-0001'; $('jt').value = '9'; $('jf').requestSubmit(); } }
  else if ($('sf')) { ok('login');
    if (!flag()) warn = '이미 등록된 학생 계정이라 연습하지 않습니다.';
    else { ok('join'); ok('ok');
      if (!sent) { sent = 1; location.hash = '#m-live'; if (!done.ask) send('ask', 'qf', () => { $('qt').value = 'TEST: 연습 질문입니다.'; }, 1500); if (!done.submit) send('submit', 'sf', () => { $('sw').value = '1'; $('sw').dispatchEvent(new Event('change')); $('su').value = 'https://example.com/test'; $('sn').value = 'TEST'; }, 9000); }
      const n = $('now').hidden ? '' : $('now').textContent; if (n !== now0) { now0 = n; if (n) moves.push(n); if (new Set(moves).size > 1) ok('now'); }
      const b = $('live').querySelector('button[data-p="1"]'); if (b) { ok('live'); if (!pulsed && done.submit) { pulsed = 1; setTimeout(() => { waitFor = 'pulse'; $('live').querySelector('button[data-p="1"]')?.click(); }, 7000); } }
    } }
  draw();
}, 300);
}
