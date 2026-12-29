{
const C = Core, KEY = 'rmaas.v1', $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PAL = ['#8B6F52', '#4F7F78', '#B4654A', '#6B6FA8', '#B98A2E', '#9A5B7C', '#4F86A0', '#7E8B4A'];
const col = c => /^#[0-9a-f]{6}$/i.test(c || '') ? c : PAL[0];
const CATS = { food: ['مطاعم', '#B4654A'], coffee: ['قهوة', '#8B6F52'], shop: ['تسوق', '#9A5B7C'], move: ['مواصلات', '#4F86A0'], uni: ['جامعة', '#6B6FA8'], health: ['صحة وعناية', '#4F7F78'], fun: ['ترفيه', '#B98A2E'], other: ['غيره', '#7E8B4A'] };
const KINDS = { lecture: 'محاضرة', study: 'مذاكرة', appt: 'موعد', rest: 'راحة', exam: 'اختبار', occasion: 'مناسبة', bday: 'عيد ميلاد' };
const KCOL = { study: '#4F7F78', appt: '#4F86A0', rest: '#B98A2E', exam: '#A8452F', occasion: '#9A5B7C', lecture: '#8B6F52', bday: '#9A5B7C' };
const AREAS = ['جامعة', 'شخصي', 'مالية', 'أندية', 'مشاريع'];
const PRI = { high: 'عالية', mid: 'متوسطة', low: 'عادية' };
const REP = { none: 'ما تتكرر', day: 'كل يوم', week: 'كل أسبوع', month: 'كل شهر' };
const SUBST = { active: 'فعال', cancelling: 'قيد الإلغاء', paused: 'متوقف', cancelled: 'ملغي' };
const CUR = { SAR: ['ريال', 1], USD: ['دولار', 3.75], AED: ['درهم', 1.02], EUR: ['يورو', ''], GBP: ['جنيه إسترليني', ''] };
const DAYS = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
const DAYL = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const MON = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const HMON = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
const EMON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MARKS = { flower: ['وردة', '#C2527A'], heart: ['قلب', '#B4654A'], star: ['نجمة', '#B98A2E'], moon: ['هلال', '#6B6FA8'], flag: ['علم', '#4F7F78'] };
const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const TABS = { today: 'اليوم', schedule: 'الجدول', university: 'الجامعة', money: 'المالية', tasks: 'المهام' };

// ---------- التنسيق ----------
const icon = n => `<svg aria-hidden="true"><use href="#${n}"/></svg>`;
const num = (v, d = 2) => (Math.round((+v || 0) * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: d });
const N = (v, d) => `<span class="n">${num(v, d)}</span>`;
const sar = (v, d) => `${N(v, d)} ريال`;
const fd = (s, long) => { if (!/^\d{4}-\d\d-\d\d$/.test(s || '')) return ''; const [, m, d] = s.split('-'); return `${long ? DAYL[C.dow(s)] + ' ' : ''}${+d} ${MON[m - 1]}`; };
const ft = t => { if (!/^\d\d:\d\d$/.test(t || '')) return ''; const [h, m] = t.split(':'); return `${h % 12 || 12}:${m} ${h < 12 ? 'ص' : 'م'}`; };
const plural = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : (n % 100 >= 3 && n % 100 <= 10) ? `${n} ${few}` : `${n} ${many}`;
const nd = n => plural(n, 'يوم', 'يومين', 'أيام', 'يوم');
const inDays = d => { const n = C.diff(today, d); return n === 0 ? 'اليوم' : n === 1 ? 'بكرة' : n > 1 ? 'بعد ' + nd(n) : n === -1 ? 'أمس' : 'قبل ' + nd(-n); };
const dur = m => { const h = Math.floor(m / 60), r = m % 60; return [h && plural(h, 'ساعة', 'ساعتين', 'ساعات', 'ساعة'), r && `${r} دقيقة`].filter(Boolean).join(' و'); };
const digits = s => String(s ?? '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.').replace(/[,٬\s]/g, '');
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const opt = (o, v) => Object.entries(o).map(([k, t]) => `<option value="${esc(k)}"${k === String(v ?? '') ? ' selected' : ''}>${esc(t)}</option>`).join('');

// ---------- الحفظ ----------
let st = null, today = C.now().date, tab = 'today', sub = { schedule: 'cal', university: 'gpa', money: 'budget', tasks: 'today' };
let day = today, preview = false, search = '', catF = '', undo = null, cloud = null, answered = false, remoteRev = 0, pushT, storeOk = true, dirty = false;
const local = {
  get(k = KEY) { try { return localStorage.getItem(k); } catch { return null; } },
  set(v, k = KEY) { try { localStorage.setItem(k, v); return true; } catch { return false; } }
};
function persist() {
  storeOk = local.set(JSON.stringify(st));
  if (!storeOk && !cloud) toast('ما قدرنا نحفظ على هذا المتصفح. صدّري نسخة احتياطية من الإعدادات.');
}
function save(msg, prev) {
  st.rev = Math.max(Date.now(), st.rev + 1); delete st.fresh; dirty = true;
  persist(); push(); render();
  if (msg) toast(msg, prev);
}
// يعدّل البيانات ويحفظها، ويعطي زر تراجع
function change(fn, msg, canUndo) {
  const prev = canUndo ? JSON.stringify(st) : null;
  fn(st); save(msg, prev);
}
function push() {
  if (!cloud || !answered) return;
  clearTimeout(pushT);
  pushT = setTimeout(async () => {
    const rev = st.rev;
    try { await cloud.set({ rev, json: JSON.stringify(st) }); remoteRev = rev; local.set('1', KEY + '.synced'); if (st.rev === rev) dirty = false; }
    catch { toast('محفوظ على جهازك، والمزامنة ما اكتملت. بنجرب مع التعديل الجاي.'); }
  }, 500);
}
function adopt(s) { try { st = C.parse(s, today); persist(); theme(); if (!$('#sheet').open) render(); } catch { } }
// نسخة كلود فقط: مزامنة خاصة بصاحبة الحساب. على GitHub Pages ما في سيرفر.
async function connect() {
  if (!window.claude?.use) return;
  const timer = setTimeout(() => { if (!st) welcome(true); }, 10000);
  try {
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    const id = db && user && await user.id();
    if (!id) { clearTimeout(timer); if (!st) welcome(); return; }
    cloud = db.collection('data/users/' + id).doc('state');
    cloud.onSnapshot(snap => {
      if (snap.metadata?.fromCache) return;
      clearTimeout(timer);
      const first = !answered; answered = true;
      if (!snap.exists) { if (st) push(); else welcome(); return; }
      const d = snap.data();
      if (d.rev === remoteRev && !first) return;
      remoteRev = d.rev;
      const never = !local.get(KEY + '.synced'); // هذا الجهاز ما تزامن من قبل، فنسخة الحساب هي الأصل
      if (!st || st.fresh || d.rev > st.rev || (first && never)) {
        if (st && (dirty || never) && !st.fresh) local.set(JSON.stringify(st), KEY + '.other');
        dirty = false; local.set('1', KEY + '.synced'); adopt(d.json);
      } else if (st.rev > d.rev) push();
    }, () => { clearTimeout(timer); if (!st) welcome(true); });
  } catch { clearTimeout(timer); if (!st) welcome(true); }
}

// ---------- مساعدات ----------
const course = id => st.courses.find(c => c.id === id);
const label = x => { const c = course(x.course); return c ? (x.title && x.kind !== 'lecture' ? `${x.title}: ${c.name}` : c.name) : x.title || KINDS[x.kind] || ''; };
const tone = x => col(x.kind === 'exam' ? KCOL.exam : course(x.course)?.color || KCOL[x.kind]);
const activeCourses = () => st.courses.filter(c => c.status !== 'done');
const attendCourses = () => st.courses.filter(c => c.status !== 'done' && (st.sched.some(s => s.course === c.id) || st.absences.some(a => a.course === c.id)));
const tick = (on, a, id, name) => `<button class="tick" role="checkbox" aria-checked="${!!on}" data-a="${a}" data-id="${esc(id)}" aria-label="${esc(name)}"><i>${icon('check')}</i></button>`;
const empty = (t, a, b) => `<div class="empty">${t}${a ? `<button class="btn o" data-a="${a}">${b}</button>` : ''}</div>`;
const head = (t, a, b, id = '') => `<div class="head"><h2>${t}</h2>${a ? `<button class="link" data-a="${a}" data-id="${id}">${b}</button>` : ''}</div>`;
const tabsHtml = (set, o) => `<div class="tabs" role="group">${Object.entries(o).map(([k, t]) => `<button data-a="sub" data-id="${k}" aria-pressed="${sub[set] === k}">${t}</button>`).join('')}</div>`;
function countdowns() {
  const a = st.events.filter(e => e.date >= today && (e.kind === 'exam' || e.kind === 'occasion' || e.count)).map(e => ({ date: e.date, t: label(e), s: [fd(e.date, 1), ft(e.start)].filter(Boolean).join('، '), a: 'edit-events', id: e.id }));
  if (st.settings.termStart > today) a.push({ date: st.settings.termStart, t: st.settings.termName ? 'بداية ' + st.settings.termName : 'بداية الترم', s: fd(st.settings.termStart, 1), a: 'set-term', id: '' });
  else if (st.settings.termEnd > today) a.push({ date: st.settings.termEnd, t: 'نهاية الترم', s: fd(st.settings.termEnd, 1), a: 'set-term', id: '' });
  return a.sort((x, y) => x.date.localeCompare(y.date));
}
function upcoming() {
  const a = [], lim = C.add(today, 60);
  for (const t of st.tasks) if (['late', 'today', 'next'].includes(C.taskState(t, today)) && t.due <= lim) a.push({ date: t.due, t: t.title, s: 'مهمة', a: 'edit-tasks', id: t.id });
  for (const e of st.events) if (e.date >= today && e.date <= lim) a.push({ date: e.date, t: label(e), s: KINDS[e.kind] + (e.start ? '، ' + ft(e.start) : ''), a: 'edit-events', id: e.id });
  for (const p of st.projects) if (p.due && pct(p) < 100 && p.due <= lim) a.push({ date: p.due, t: p.title, s: 'تسليم', a: 'project', id: p.id });
  for (const s of st.subs) { const d = C.nextRenewal(s, today); if (d && d <= lim) a.push({ date: d, t: 'تجديد ' + s.name, s: `${num(s.cost)} ${CUR[s.currency]?.[0] || ''}`, a: 'edit-subs', id: s.id }); }
  for (const x of st.bdays) { const n = C.nextBirthday(x, today); if (n.date <= lim && n.exact) a.push({ date: n.date, t: 'ميلاد ' + x.name, s: n.age ? 'العمر الجديد ' + n.age : 'عيد ميلاد', a: 'edit-bdays', id: x.id }); }
  const pay = C.add(C.cycle(today, st.settings.payday).e, 1);
  if (st.incomes.length) a.push({ date: pay, t: st.incomes.length === 1 ? st.incomes[0].name : 'نزول الدخل', s: `${num(C.sum(st.incomes, x => x.amount))} ريال`, a: 'go-budget', id: '' });
  return a.sort((x, y) => x.date.localeCompare(y.date));
}
const pct = p => p.steps?.length ? Math.round(p.steps.filter(s => s.done).length / p.steps.length * 100) : p.done ? 100 : 0;
function alerts() {
  const a = [], b = C.budget(st, today), w = waiting(b);
  if (w) { /* الحدود تبدأ مع أول مكافأة */ }
  else if (st.incomes.length && b.spent > b.total) a.push(['bad', `تجاوزتي ميزانية الشهر بـ ${num(b.spent - b.total)} ريال`, 'go-budget']);
  else if (b.todayLeft < 0) a.push(['bad', `صرفتي اليوم ${num(-b.todayLeft)} ريال فوق حدك`, 'go-log']);
  for (const [k, lim] of Object.entries(st.catLimits)) if (lim > 0 && (b.cats[k] || 0) > lim) a.push(['bad', `${CATS[k]?.[0] || k}: تجاوزتي حد الشهر بـ ${num(b.cats[k] - lim)} ريال`, 'go-budget']);
  for (const s of st.subs) { const d = C.nextRenewal(s, today); if (d && C.diff(today, d) <= st.settings.remind) a.push(['', `${s.name} يتجدد ${inDays(d)} بـ ${num(s.cost)} ${CUR[s.currency]?.[0] || ''}`, 'go-subs']); }
  for (const x of st.bdays) { const n = C.nextBirthday(x, today); if (n.exact && !n.expected && C.diff(today, n.date) <= 3) a.unshift(['', `ميلاد ${x.name} ${inDays(n.date)}`, 'go-bdays']); }
  const late = st.tasks.filter(t => C.taskState(t, today) === 'late').length;
  if (late) a.push(['bad', late === 1 ? 'عندك مهمة متأخرة' : late === 2 ? 'عندك مهمتين متأخرة' : `عندك ${plural(late, '', '', 'مهام', 'مهمة')} متأخرة`, 'go-late']);
  for (const c of attendCourses()) { const r = C.absence(st, c.id); if (r.state === 'over') a.push(['bad', `${c.name}: تعديتي حد الغياب`, 'go-absence']); else if (r.state === 'near') a.push(['', `${c.name}: قربتي من حد الغياب`, 'go-absence']); }
  return a;
}

// قبل أول مكافأة بعد بداية التسجيل ما نحسب حد يومي، نعرض المكافأة الجاية نفسها
function waiting(b) {
  if (!b.partial || !st.incomes.length) return null;
  const date = C.add(b.e, 1);
  return { date, limit: C.budget(st, date).todayLimit, name: st.incomes.length === 1 ? st.incomes[0].name : 'دخلك' };
}
// ---------- اليوم ----------
function vToday() {
  const h = +C.now().time.slice(0, 2), b = C.budget(st, today), cd = countdowns(), p = C.progress(st, today), w = waiting(b);
  const last = cd.filter(x => C.diff(today, x.date) <= 34).at(-1), span = last ? C.diff(today, last.date) : 0;
  const marks = new Set(cd.map(x => x.date));
  const hijri = (() => { try { return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', timeZone: 'Asia/Riyadh' }).format(new Date()); } catch { return ''; } })();
  const left = w ? 1 : b.total > 0 ? Math.max(0, Math.min(1, b.left / b.total)) : 0, R = 48, L = 2 * Math.PI * R;
  const items = C.dayItems(st, today), up = upcoming(), al = alerts();
  return `<p class="m">${fd(today, 1)}${hijri ? '، ' + esc(hijri) : ''}</p>
  <h1>${h >= 4 && h < 12 ? 'صباح الخير' : 'مساء الخير'}${st.name ? ' يا ' + esc(st.name) : ''}</h1>
  ${cd.length ? `${span > 1 ? `<div class="days" role="img" aria-label="${nd(span)} إلى ${esc(last.t)}">${Array.from({ length: span + 1 }, (_, i) => `<i class="${i === 0 ? 't' : marks.has(C.add(today, i)) ? 'e' : ''}"></i>`).join('')}</div>` : '<br>'}
  ${cd.slice(0, 4).map(x => `<button class="cd" data-a="${x.a}" data-id="${esc(x.id)}"><b>${inDays(x.date)}</b><span>${esc(x.t)}<small>${esc(x.s)}</small></span></button>`).join('')}` : ''}
  ${al.map(x => `<button class="alert ${x[0]}" data-a="${x[2]}"><span>${esc(x[1])}</span>${icon('next')}</button>`).join('')}

  <div class="spend">
    <div class="r"><div><p>صرفتي اليوم</p><div class="big n">${num(b.todaySpent)}<small>ريال</small></div>
    <p>${w ? `${esc(w.name)} ${inDays(w.date)}، وبعدها حدك حوالي ${N(w.limit, 0)} في اليوم` : st.incomes.length ? (b.todayLeft >= 0 ? `باقي لك ${N(b.todayLeft, 0)} من ${N(b.todayLimit, 0)} اليوم` : `فوق حد اليوم بـ ${N(-b.todayLeft, 0)}`) : 'أضيفي دخلك عشان نحسب حدك'}</p></div>
    <div class="ring" role="img" aria-label="${w ? `${num(b.income)} ريال تنزل ${inDays(w.date)}` : `باقي ${Math.round(left * 100)} بالمية من ميزانية الشهر`}"><svg viewBox="0 0 112 112"><circle cx="56" cy="56" r="${R}" stroke="var(--deepline)"/>${left > 0 ? `<circle cx="56" cy="56" r="${R}" stroke="#C9A889" stroke-dasharray="${left * L} ${L}"/>` : ''}</svg><div><b class="n">${num(w ? b.income : b.left, 0)}</b><small>${w ? 'تنزل ' + inDays(w.date) : `باقي من ${num(b.total, 0)}`}</small></div></div></div>
    <form class="quick" id="quick"><input id="q-amount" inputmode="decimal" placeholder="المبلغ" aria-label="المبلغ بالريال" autocomplete="off"><input id="q-title" placeholder="على إيش؟" aria-label="وصف المصروف" autocomplete="off"><button class="btn">سجّلي</button><select id="q-cat" aria-label="تصنيف المصروف">${Object.entries(CATS).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('')}</select></form>
  </div>

  <section>${head('إنجاز اليوم', 'go-tasks', 'كل المهام')}
  ${p.n ? `<div class="card"><div class="kv" style="padding:0"><span>خلصتي ${p.d} من ${p.n}</span><b class="n">${p.pct}%</b></div><div class="track"><i style="width:${p.pct}%"></i></div><div class="rows">${todayRows()}</div></div>` : empty('ما عندك مهام أو عادات لليوم.', 'new-task', 'أضيفي مهمة')}</section>

  <section>${head('جدول اليوم', 'go-week', 'الأسبوع')}
  ${items.length ? items.map(slot).join('') : empty(C.inTerm(st, today) ? 'يومك فاضي من المحاضرات والمواعيد.' : 'إجازة، وما عندك شي مجدول اليوم.', 'new-study', 'أضيفي وقت مذاكرة')}</section>

  <section>${head('الجاي عليك', 'new-count', 'أضيفي عدّاد')}
  ${up.length ? `<div class="card rows">${up.slice(0, 6).map(x => `<button data-a="${x.a}" data-id="${esc(x.id)}"><span class="g">${esc(x.t)}<small>${esc(x.s)}، ${fd(x.date)}</small></span><span class="chip${x.date < today ? ' bad' : ''}">${inDays(x.date)}</span></button>`).join('')}</div>` : empty('ما في شي قريب.')}</section>
  <section>${head('أهدافك', 'new-aim', 'هدف جديد')}${aims()}</section>`;
}
function todayRows() {
  const t = st.tasks.filter(t => ['late', 'today'].includes(C.taskState(t, today)) || C.doneOn(t, today));
  const s = st.study.filter(x => x.date === today);
  return t.map(taskRow).join('') + s.map(x => `<div class="${x.done ? 'done' : ''}">${tick(x.done, 'study-done', x.id, label(x))}<button class="g" data-a="edit-study" data-id="${esc(x.id)}" style="text-align:start"><span>${esc(label(x))}</span><small>مذاكرة${x.start ? '، ' + ft(x.start) : ''}</small></button></div>`).join('')
    + st.habits.map(h => { const on = (st.habitLog[today] || []).includes(h.id); return `<div class="${on ? 'done' : ''}">${tick(on, 'habit', h.id, h.title)}<span class="g"><span>${esc(h.title)}</span><small>عادة</small></span></div>`; }).join('');
}
function aims() {
  const g = C.official(st.courses), t = st.settings.gpaTarget, out = [];
  const bar = (a, id, name, s, p) => `<button data-a="${a}" data-id="${esc(id)}"><span class="g">${esc(name)}<small>${s}</small>${p == null ? '' : `<span class="track"><i style="width:${Math.min(100, p)}%"></i></span>`}</span></button>`;
  for (const a of st.aims) out.push(a.gpa ? bar('go-gpa', '', a.title, g.value && t ? `معدلك ${N(g.value)} والهدف ${N(t)}` : 'حددي المعدل المستهدف', g.value && t ? g.value / t * 100 : null) : bar('edit-aims', a.id, a.title, `${esc(a.area)}${a.done ? '، تحقق' : ''}`, +a.pct > 0 ? +a.pct : null));
  for (const x of st.goals) { const v = C.goalSaved(st, x.id); out.push(bar('go-save', '', x.name, x.target ? `${sar(v)} من ${sar(x.target)}` : `فيها ${sar(v)}`, x.target ? v / x.target * 100 : null)); }
  return out.length ? `<div class="card rows">${out.join('')}</div>` : empty('اكتبي أول هدف لك، وتابعي نسبته من هنا.');
}

// ---------- الجدول ----------
function slot(x) {
  return `<button class="slot" data-a="item" data-id="${esc(x.id)}" data-src="${x.src}" data-date="${tab === 'today' ? today : day}"><time>${x.start ? ft(x.start) + (x.end ? '<br>' + ft(x.end) : '') : x.src === 'bdays' ? 'طول اليوم' : 'أي وقت'}</time><span class="b" style="--c:${tone(x)}"><b>${esc(label(x))}</b><span class="m">${[KINDS[x.kind], x.place && (/^\d/.test(x.place) ? 'قاعة ' : '') + x.place, x.done && 'خلصت'].filter(Boolean).map(esc).join('، ')}</span></span></button>`;
}
const hijri = b => { try { return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(b.y, b.m - 1, b.d, 12))).replace(/\s*هـ$/, ''); } catch { return ''; } };
let groupF = '';
function vBirthdays() {
  const all = st.bdays.map(b => ({ b, n: C.nextBirthday(b, today) })).sort((x, y) => x.n.date.localeCompare(y.n.date) || y.n.exact - x.n.exact), l = all.filter(x => !groupF || x.b.group === groupF), f = l.find(x => x.n.exact);
  const meta = b => [`${b.d ? b.d + ' ' : ''}${MON[b.m - 1]}${b.y ? ' ' + b.y : ''}`, b.hijri || (b.d && b.y ? hijri(b) : ''), b.d && 'برج ' + C.sign(b.d, b.m)].filter(Boolean).map(esc).join('، ');
  const span = f ? C.diff(today, f.n.date) : 0;
  return `<div class="pick" style="margin:18px 0">${['', 'العائلة', 'الصحبات'].map(g => `<button class="chip" style="min-height:44px;padding:0 16px;font-size:15px${groupF === g ? ';background:var(--brown);color:var(--onbrown)' : ''}" data-a="group" data-id="${g}" aria-pressed="${groupF === g}">${g || 'الكل'}</button>`).join('')}</div>
  ${f ? `<button class="card" data-a="edit-bdays" data-id="${esc(f.b.id)}" style="width:100%;text-align:start;display:block"><span class="m">أقرب ميلاد</span><b style="display:block;font-size:30px;line-height:1.3">${esc(f.b.name)}</b><b style="color:var(--brown);font-size:19px">${inDays(f.n.date)}</b><span class="m" style="display:block">${fd(f.n.date, 1)}${f.n.age ? `، والعمر الجديد ${f.n.age}` : ''}</span>${span > 1 && span <= 34 ? `<span class="days" aria-hidden="true" style="margin-bottom:0">${Array.from({ length: span + 1 }, (_, i) => `<i class="${i === 0 ? 't' : i === span ? 'e' : ''}"></i>`).join('')}</span>` : ''}</button>` : ''}
  ${l.length ? `<div class="card rows" style="margin-top:12px">${l.map(({ b, n }) => `<button data-a="edit-bdays" data-id="${esc(b.id)}"><span class="mono" style="background:${b.group === 'الصحبات' ? '#4F7F78' : '#9A5B7C'}" aria-hidden="true">${esc([...b.name][0] || '')}</span><span class="g">${esc(b.name)}<small>${meta(b)}${b.note ? `<br>${esc(b.note)}` : ''}</small></span><span class="v"><span class="chip">${n.exact ? inDays(n.date) : n.expected ? 'متوقع' : MON[b.m - 1]}</span>${n.age ? `<br><small>العمر الجديد ${n.age}</small>` : ''}</span></button>`).join('')}</div>` : empty(groupF === 'الصحبات' ? 'أضيفي ميلاد أول صاحبة، ونذكرك قبله.' : 'ما أضفتي أعياد ميلاد للحين.')}
  <div class="btns"><button class="btn" data-a="new-bday">أضيفي عيد ميلاد</button></div>`;
}
const mark = k => `<svg class="mk" aria-hidden="true" style="color:${(MARKS[k] || MARKS.flower)[1]}"><use href="#mk-${MARKS[k] ? k : 'flower'}"/></svg>`;
const flow = f => `<svg class="mk fl" aria-hidden="true"><use href="#mk-${f ? 'fast' : 'start'}"/></svg>`;
const hd = s => { const h = C.hijri(s); return `${ar(h.d)} ${HMON[h.m - 1]} ${ar(h.y)}`; };
const times = n => plural(n, 'يوم واحد', 'يومين', 'أيام', 'يوم');
function vCalendar() {
  const per = C.periods(st), here = per.info[day], ramNow = C.hijri(day).m === 9;
  const greg = st.settings.calGreg, mo = C.monthOf(day, greg), h = C.hijri(day), [y, m, d] = day.split('-').map(Number);
  const lead = (C.dow(mo.s) + 1) % 7, cells = Array.from({ length: mo.n }, (_, i) => C.add(mo.s, i)), SAT = [6, 0, 1, 2, 3, 4, 5], last = cells.at(-1);
  const cell = (x, i) => {
    const hx = C.hijri(x), [, gm, gd] = x.split('-').map(Number), mk = st.marks.filter(k => k.date === x), it = C.dayItems(st, x);
    const tones = [...new Set(it.map(k => k.kind))].slice(0, 3).map(k => `<i style="background:${KCOL[k]}"></i>`).join('');
    const chip = greg ? (i === 0 || hx.d === 1) && HMON[hx.m - 1] : (i === 0 || gd === 1) && EMON[gm - 1].slice(0, 3);
    return `<button data-a="day" data-id="${x}" class="${x === today ? 'now' : ''}" aria-pressed="${x === day}" aria-label="${DAYL[C.dow(x)]} ${hx.d} ${HMON[hx.m - 1]}، ${gd} ${MON[gm - 1]}${per.info[x] ? (per.info[x].fast ? '، يوم فطر' : '، بداية الدورة') : ''}${it.length || mk.length ? '، فيه مواعيد أو علامات' : ''}"><b>${greg ? gd : ar(hx.d)}</b><span class="dots">${per.info[x] ? flow(per.info[x].fast) : ''}${mk.length ? mark(mk[0].icon) : tones}</span><small>${greg ? ar(hx.d) : gd}</small>${chip ? `<em>${chip}</em>` : ''}</button>`;
  };
  const items = C.dayItems(st, day), marks = st.marks.filter(k => k.date === day);
  return `<div class="calhead"><div><b>${HMON[h.m - 1]}</b><span>${ar(h.d)}-${ar(h.m)}-${ar(h.y)} هـ</span></div><div dir="ltr"><b>${EMON[m - 1]}</b><span class="n">${d}-${m}-${y}</span></div></div>
  <div class="week"><button class="sq" data-a="month" data-n="-1" aria-label="الشهر اللي قبل">${icon('prev')}</button><div class="seg"><button data-a="cal-mode" data-id="" aria-pressed="${!greg}">هجري</button><button data-a="cal-mode" data-id="1" aria-pressed="${!!greg}">ميلادي</button></div><button class="sq" data-a="month" data-n="1" aria-label="الشهر الجاي">${icon('next')}</button></div>
  <div class="cal"><div class="ch">${SAT.map(i => `<span class="${i === C.dow(today) && today >= mo.s && today <= last ? 'on' : ''}">${DAYL[i]}</span>`).join('')}</div><div class="cg">${'<span></span>'.repeat(lead)}${cells.map(cell).join('')}</div></div>
  <div class="head" style="margin-top:20px"><h2>${day === today ? 'اليوم، ' : ''}${DAYL[C.dow(day)]} ${ar(h.d)} ${HMON[h.m - 1]}</h2>${day !== today ? `<button class="link" data-a="day" data-id="${today}">ارجعي لليوم</button>` : ''}</div>
  ${here ? `<div class="card rows" style="margin-bottom:12px"><div>${flow(here.fast)}<span class="g">${here.fast ? 'يوم فطرتيه' : 'بداية الدورة'}<small>${here.fast ? `اليوم ${ar(here.n)} من ${ar(here.of)} في رمضان ${ar(here.y)}` : here.gap ? `بعد ${nd(here.gap)} من اللي قبلها` : 'أول تاريخ مسجل'}</small></span><button class="link" data-a="period-del" data-id="${day}">احذفي</button></div></div>` : ''}
  ${marks.length ? `<div class="card rows" style="margin-bottom:12px">${marks.map(k => `<button data-a="edit-marks" data-id="${esc(k.id)}">${mark(k.icon)}<span class="g">${esc(k.note || (MARKS[k.icon] || MARKS.flower)[0])}</span></button>`).join('')}</div>` : ''}
  ${items.map(slot).join('')}${!items.length && !marks.length && !here ? empty('ما عندك شي في هذا اليوم.') : ''}
  <div class="btns"><button class="btn" data-a="new-event">موعد</button><button class="btn o" data-a="new-mark">علامة</button><button class="btn o" data-a="new-study" data-date="${day}">مذاكرة</button></div>
  <div class="card rows" style="margin-top:16px">${!here && day <= today ? `<button data-a="period-add" data-id="${day}">${flow(ramNow)}<span class="g">${ramNow ? 'سجلي يوم فطر' : 'سجلي بداية الدورة'}<small>ليوم ${hd(day)}، ${fd(day)}</small></span></button>` : ''}<button data-a="period-log"><span class="g">سجل الدورة<small>${per.starts.length ? 'التواريخ والفروق وأيام الفطر في رمضان' : 'ما سجلتي شي للحين'}</small></span>${icon('next')}</button></div>`;
}
function periodSheet() {
  const p = C.periods(st), s = [...p.starts].reverse(), l = s[0];
  const row = x => `<button data-a="period-go" data-id="${x.date}">${flow(p.info[x.date].fast)}<span class="g">${hd(x.date)}<small>${fd(x.date, 1)} ${x.date.slice(0, 4)}</small></span><span class="v">${x.gap ? `<span class="chip">بعد ${nd(x.gap)}</span>` : ''}</span></button>`;
  sheet('سجل الدورة', !l ? empty('اختاري اليوم من التقويم واضغطي «سجلي بداية الدورة».') : `<div class="card"><p class="m">آخر مرة</p><b style="font-size:24px;line-height:1.4">${hd(l.date)}</b><p class="m">${fd(l.date, 1)}، ${inDays(l.date)}</p>${p.avg ? `<p style="margin-top:8px">متوسط آخر ${p.count} فروق: ${nd(p.avg)}</p>` : ''}</div>
  ${Object.keys(p.ram).length ? `<section>${head('أيام فطرك في رمضان')}<div class="card rows">${Object.keys(p.ram).reverse().map(y => `<button data-a="period-go" data-id="${p.ram[y][0]}">${flow(true)}<span class="g">رمضان ${ar(y)}<small>${p.ram[y].map(d => ar(C.hijri(d).d)).join('، ')} رمضان</small></span><b class="v">${times(p.ram[y].length)}</b></button>`).join('')}</div></section>` : ''}
  <section>${head('كل التواريخ')}<div class="card rows">${s.slice(0, 12).map(row).join('')}</div>${s.length > 12 ? `<details style="border:0"><summary>الأقدم</summary><div class="card rows">${s.slice(12).map(row).join('')}</div></details>` : ''}</section>`);
}
function vSchedule() {
  const tabsH = `<h1>الجدول</h1>${tabsHtml('schedule', { cal: 'التقويم', week: 'الأسبوع', bdays: 'أعياد الميلاد' })}`;
  if (sub.schedule === 'cal') return tabsH + vCalendar();
  if (sub.schedule === 'bdays') return tabsH + vBirthdays();
  const ws = C.weekStart(day), term = C.inTerm(st, day), items = C.dayItems(st, day, preview), gs = C.gaps(items);
  const list = [...items.map(x => [x.start || '', slot(x)]), ...gs.map(g => [g.start + '~', `<button class="slot gap" data-a="new-study" data-start="${g.start}" data-date="${day}"><time>${ft(g.start)}</time><span class="b">فراغ ${dur(g.min)}، اضغطي وضيفي مذاكرة</span></button>`])].sort((a, b) => a[0].localeCompare(b[0]));
  const o = st.settings, sl = term || preview ? o.sleepTerm : o.sleepBreak, hasTerm = st.sched.some(x => x.when === 'term');
  return `${tabsH}
  <div class="week" style="margin-top:12px"><button class="sq" data-a="week" data-n="-7" aria-label="الأسبوع اللي قبل">${icon('prev')}</button><b>${fd(ws)} إلى ${fd(C.add(ws, 6))}</b><button class="sq" data-a="week" data-n="7" aria-label="الأسبوع الجاي">${icon('next')}</button></div>
  <div class="wd">${DAYS.map((d, i) => { const x = C.add(ws, i); return `<button data-a="day" data-id="${x}" aria-pressed="${x === day}" aria-label="${fd(x, 1)}">${d}<b class="n">${+x.slice(8)}</b><i class="${C.dayItems(st, x, preview).length ? 'h' : ''}"></i></button>`; }).join('')}</div>
  <div class="head"><h2>${day === today ? 'اليوم، ' : ''}${fd(day, 1)}</h2>${day !== today ? '<button class="link" data-a="day" data-id="' + today + '">ارجعي لليوم</button>' : ''}</div>
  ${!term && hasTerm ? `<button class="alert" data-a="preview"><span>${preview ? 'هذا جدول الترم للمعاينة. اضغطي وارجعي لوضع الإجازة.' : `إجازة${o.termStart > day ? `، والدوام يبدأ ${fd(o.termStart, 1)}` : ''}. اضغطي وشوفي جدول الترم.`}</span></button><br>` : ''}
  ${list.length ? list.map(x => x[1]).join('') : empty('ما عندك شي في هذا اليوم.')}
  ${sl[0] && sl[1] ? `<p class="m" style="margin-top:14px">نومك ${ft(sl[0])} إلى ${ft(sl[1])}</p>` : `<button class="link" data-a="set-sleep">حددي وقت نومك</button>`}
  <div class="btns"><button class="btn" data-a="new-event">موعد</button><button class="btn o" data-a="new-sched">شي يتكرر كل أسبوع</button><button class="btn o" data-a="new-study" data-date="${day}">مذاكرة</button></div>`;
}

// ---------- الجامعة ----------
function vUniversity() {
  const v = { gpa: uGpa, courses: uCourses, absence: uAbsence, exams: uExams, study: uStudy }[sub.university];
  return `<h1>الجامعة</h1>${tabsHtml('university', { gpa: 'المعدل', absence: 'الغياب', exams: 'الاختبارات والمشاريع', study: 'خطة المذاكرة', courses: 'المواد' })}<section style="margin-top:18px">${v()}</section>`;
}
let gpaView = 'now';
function uGpa() {
  const cur = C.official(st.courses), o = st.settings, open = C.openTerms(st.courses);
  const inC = st.courses.filter(c => c.grade && !c.noGpa && open.has(c.term));
  const nowC = st.courses.filter(c => c.status === 'now' && !c.grade && !c.noGpa), nextC = st.courses.filter(c => c.status === 'next' && !c.grade && !c.noGpa);
  const exp = Object.fromEntries(Object.entries(st.expect).filter(([k, g]) => g && course(k) && !course(k).grade && course(k).status !== 'done'));
  // كل ترم لحاله: توقعات الترم الجاي ما تدخل في نتيجة هالترم أبدًا
  const view = !nowC.length ? 'next' : !nextC.length ? 'now' : gpaView, isNow = view === 'now', noNext = st.courses.filter(c => c.status !== 'next');
  const pr = C.gpa(isNow ? noNext : st.courses, exp), chosen = pr.hours > cur.hours;
  const best = C.gpa(st.courses, Object.fromEntries(nowC.map(c => [c.id, 'A+'])));
  const need = o.gpaTarget && o.gradHours ? C.needed(chosen ? pr : cur, o.gpaTarget, o.gradHours) : null;
  if (cur.value == null && !activeCourses().length) return empty('أضيفي موادك وساعاتها، وبعدها نحسب معدلك.', 'new-course', 'أضيفي مادة');
  const lo = Math.max(0, Math.min(3.5, Math.floor((Math.min(cur.value ?? 5, pr.value ?? 5) - .2) * 2) / 2)), x = v => Math.max(0, Math.min(100, (v - lo) / (5 - lo) * 100));
  // معدل الترم لحاله، والتراكمي بعده. الترم الجاي ينحسب فوق توقعات هالترم
  const result = (id, list, base) => {
    const t = C.gpa(list, exp), all = C.gpa(base, exp), left = list.filter(c => !c.grade && !exp[c.id]).length;
    return `<div class="res" id="${id}" aria-live="polite"><div><small>معدل الترم</small><b class="n">${t.value == null ? '--' : t.value.toFixed(2)}</b></div><div><small>التراكمي بعده</small><b class="n">${t.value == null || all.value == null ? '--' : all.value.toFixed(2)}</b></div><small>${left ? `باقي ${plural(left, 'مادة وحدة', 'مادتين', 'مواد', 'مادة')} ما ${left === 1 ? 'اخترتي درجتها' : 'اخترتي درجاتها'}` : `كل المواد محسوبة، ${t.hours} ساعة`}</small></div>`;
  };
  const row = c => `<div><i class="swatch" style="background:${col(c.color)}"></i><span class="g">${esc(c.name)}<small>${plural(+c.hours, 'ساعة', 'ساعتين', 'ساعات', 'ساعة')}</small>${c.status === 'now' && exp[c.id] ? `<button class="fix" data-a="fix-grade" data-id="${esc(c.id)}" aria-label="نزلت درجة ${esc(c.name)}، ثبتيها ${esc(exp[c.id])}">${icon('check')}نزلت؟ ثبتيها</button>` : ''}</span><select class="grade" data-c="expect" data-id="${esc(c.id)}" aria-label="الدرجة المتوقعة في ${esc(c.name)}"><option value="">--</option>${opt(Object.fromEntries(Object.keys(C.POINTS).map(k => [k, k])), st.expect[c.id])}</select></div>`;
  return `<div class="card"><div class="gpa"><div><p class="m">معدلك التراكمي</p><div class="n" id="gpa-now">${cur.value == null ? '--' : cur.value.toFixed(2)}</div><p class="m">${cur.hours} ساعة</p></div>${chosen ? `<div style="text-align:end"><p class="m">التراكمي المتوقع</p><b class="n" id="gpa-exp" style="font-size:30px;line-height:1.2;color:var(--brown)">${pr.value.toFixed(2)}</b><p class="m">${pr.hours} ساعة</p></div>` : ''}</div>
  <div class="scale" role="img" aria-label="المعدل ${num(pr.value)}${o.gpaTarget ? ' والهدف ' + o.gpaTarget : ''}"><u style="width:${x(cur.value || 0)}%"></u>${o.gpaTarget ? `<i class="t" style="inset-inline-start:${x(o.gpaTarget)}%"></i><span style="inset-inline-start:${x(o.gpaTarget)}%">هدفك ${num(o.gpaTarget)}</span>` : ''}${chosen ? `<i class="p" style="inset-inline-start:${x(pr.value)}%"></i>` : ''}<i style="inset-inline-start:${x(cur.value || 0)}%"></i></div>
  <p>${!o.gpaTarget ? 'حددي معدلك المستهدف عشان نحسب لك الطريق.' : (chosen ? pr : cur).value >= o.gpaTarget ? `وصلتي هدفك ${num(o.gpaTarget)}.` : need ? (need.avg > 5 ? `حتى A+ في كل الساعات الباقية ما توصل ${num(o.gpaTarget)}.` : `عشان تتخرجي بـ ${num(o.gpaTarget)} تحتاجي متوسط <b>${N(need.avg)}</b> في الـ ${need.left} ساعة الباقية.`) : ''} ${isNow && nowC.length && best.value < o.gpaTarget ? `أعلى معدل ممكن بنهاية هالترم ${N(best.value)}.` : ''}</p>
  <button class="link" data-a="set-gpa" style="padding:0">عدّلي الهدف وساعات الخطة</button></div>
  ${nowC.length && nextC.length ? `<div class="seg wide"><button data-a="gpa-view" data-id="now" aria-pressed="${isNow}">هالترم</button><button data-a="gpa-view" data-id="next" aria-pressed="${!isNow}">الترم الجاي</button></div>` : ''}
  ${isNow && nowC.length ? `<section style="margin-top:16px">${head('درجاتك المتوقعة هالترم')}${result('res-now', [...inC, ...nowC], noNext)}<div class="card rows">${inC.map(c => `<button data-a="edit-courses" data-id="${esc(c.id)}"><i class="swatch" style="background:${col(c.color)}"></i><span class="g">${esc(c.name)}<small>مثبتة${c.mark ? `، ${num(c.mark)} من 100` : ''}</small></span><b class="n ltr" style="width:84px;text-align:center;flex:none">${esc(c.grade)}</b></button>`).join('')}${nowC.map(row).join('')}</div></section>` : ''}
  ${!isNow && nextC.length ? `<section style="margin-top:16px">${head('درجاتك المتوقعة الترم الجاي')}${result('res-next', st.courses.filter(c => c.status === 'next' && !c.noGpa), st.courses)}<div class="card rows">${nextC.map(row).join('')}</div>${nowC.length ? '<p class="m" style="margin-top:10px">معدل الترم هنا لمواد الترم الجاي بس. أما التراكمي فيبدأ من توقعاتك لهالترم.</p>' : ''}</section>` : ''}
  ${(isNow ? nowC : nextC).some(c => exp[c.id]) ? `<div class="btns"><button class="btn o" data-a="clear-expect" data-id="${view}">امسحي توقعات ${isNow ? 'هالترم' : 'الترم الجاي'}</button></div>` : ''}
  <p class="m" style="margin-top:16px">الحساب من 5، وهو تقديري. المعتمد هو سجلك في الجامعة. لما تنزل الدرجة اختاريها واضغطي «ثبتيها». المعدل التراكمي فوق يتغير لما تتثبت كل مواد الترم.</p>`;
}
function uCourses() {
  const groups = {};
  for (const c of st.courses) (groups[c.term || 'بدون ترم'] ||= []).push(c);
  const name = t => { const m = /^(\d{4})-(\d)$/.exec(t); return m ? `الفصل ${{ 1: 'الأول', 2: 'الثاني', 3: 'الصيفي' }[m[2]] || m[2]} ${m[1]}` : t; };
  const keys = Object.keys(groups).sort((a, b) => /^\d/.test(b) - /^\d/.test(a) || b.localeCompare(a));
  return `${keys.length ? `<div class="card" style="padding-block:4px">${keys.map((k, i) => { const g = C.gpa(groups[k]), live = groups[k].some(c => c.status !== 'done'); return `<details ${live ? 'open' : ''}${i ? '' : ' style="border:0"'}><summary><span>${esc(name(k))}</span><span class="m">${g.value != null && !C.openTerms(st.courses).has(k) ? 'معدله ' + N(g.value) : ''}</span></summary><div class="rows">${groups[k].map(c => `<button data-a="course" data-id="${esc(c.id)}"><i class="swatch" style="background:${col(c.color)}"></i><span class="g">${esc(c.name)}<small><span class="ltr">${esc(c.code)}</span>، ${plural(+c.hours, 'ساعة', 'ساعتين', 'ساعات', 'ساعة')}</small></span><span class="v">${c.grade ? `<span class="n ltr">${esc(c.grade)}</span>${c.mark ? `<br><small>${num(c.mark)}</small>` : ''}` : `<small>${c.noGpa ? 'خارج المعدل' : c.status === 'next' ? 'جاية' : 'بانتظار الدرجة'}</small>`}</span></button>`).join('')}</div></details>`; }).join('')}</div>` : empty('ما أضفتي مواد للحين.')}
  <div class="btns"><button class="btn" data-a="new-course">أضيفي مادة</button></div>`;
}
function uAbsence() {
  const list = attendCourses(), o = st.settings, ready = o.weeks > 0 && o.absLimit > 0;
  return `${ready ? '' : `<button class="alert" data-a="set-abs"><span>اكتبي حد الغياب وعدد الأسابيع، ونحسب لك كم باقي قبل الحرمان.</span>${icon('next')}</button><br>`}
  ${list.length ? list.map(c => { const r = C.absence(st, c.id); return `<div class="card"><div class="kv" style="padding:0;align-items:center"><button data-a="abs-log" data-id="${esc(c.id)}" style="text-align:start;flex:1"><b style="font-weight:600">${esc(c.name)}</b><br><span class="m">${r.times ? 'غبتي ' + plural(r.times, 'مرة', 'مرتين', 'مرات', 'مرة') : 'ما غبتي ولا مرة'}</span></button><button class="btn" data-a="new-abs" data-id="${esc(c.id)}">غبت</button></div>
  ${r.pct != null ? `<div class="track${r.state === 'over' ? ' bad' : ''}"><i style="width:${Math.min(100, r.pct / o.absLimit * 100)}%"></i></div><span class="m">${N(r.pct, 1)}% من ${N(o.absLimit)}%، ${r.state === 'over' ? '<b style="color:var(--bad)">تعديتي الحد</b>' : r.leftTimes ? `باقي لك تقريبًا ${plural(r.leftTimes, 'محاضرة وحدة', 'محاضرتين', 'محاضرات', 'محاضرة')}` : 'ما باقي لك ولا محاضرة'}</span>` : ''}</div>`; }).join('') : empty('المواد تظهر هنا لما يكون لها محاضرات في الجدول.')}
  ${ready ? `<p class="m" style="margin-top:14px">محسوبة على ${plural(+o.weeks, 'أسبوع', 'أسبوعين', 'أسابيع', 'أسبوع')} وبدقائق المحاضرة، عشان العملي أطول من النظري.</p><button class="link" data-a="set-abs" style="padding:0">عدّلي الحد والأسابيع</button>` : ''}`;
}
function uExams() {
  const ex = st.events.filter(e => e.kind === 'exam').sort((a, b) => a.date.localeCompare(b.date)), next = ex.filter(e => e.date >= today), old = ex.filter(e => e.date < today).reverse();
  const row = e => `<button data-a="edit-events" data-id="${esc(e.id)}"><i class="swatch" style="background:${col(course(e.course)?.color)}"></i><span class="g">${esc(label(e))}<small>${fd(e.date, 1)}${e.start ? `، ${ft(e.start)}` : ''}${e.place ? '، قاعة ' + esc(e.place) : ''}</small></span><span class="chip">${inDays(e.date)}</span></button>`;
  const pj = [...st.projects].sort((a, b) => (pct(a) === 100) - (pct(b) === 100) || (a.due || '9').localeCompare(b.due || '9'));
  return `${head('الاختبارات', 'new-exam', 'اختبار جديد')}${next.length ? `<div class="card rows">${next.map(row).join('')}</div>` : empty('ما عندك اختبارات جاية.')}
  ${old.length ? `<details style="border:0"><summary>اختبارات خلصت</summary><div class="card rows">${old.map(row).join('')}</div></details>` : ''}
  <section>${head('المشاريع والتسليمات', 'new-project', 'مشروع جديد')}${pj.length ? pj.map(p => `<button class="card" data-a="project" data-id="${esc(p.id)}" style="width:100%;text-align:start;display:block;margin-bottom:12px"><span class="kv" style="padding:0"><b style="font-weight:600">${esc(p.title)}</b>${p.due ? `<span class="chip${p.due < today && pct(p) < 100 ? ' bad' : ''}">${pct(p) === 100 ? 'مكتمل' : inDays(p.due)}</span>` : ''}</span><span class="m">${[course(p.course)?.name, p.due && fd(p.due, 1)].filter(Boolean).map(esc).join('، ')}</span><span class="track"><i style="width:${pct(p)}%"></i></span><span class="m">${p.steps?.length ? `${p.steps.filter(s => s.done).length} من ${p.steps.length} مراحل` : 'أضيفي مراحل المشروع'}</span></button>`).join('') : empty('أضيفي مشروعك وقسّميه مراحل، ونحسب لك نسبة الإنجاز.')}</section>`;
}
function uStudy() {
  const l = [...st.study].sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start)), row = x => `<div class="${x.done ? 'done' : ''}">${tick(x.done, 'study-done', x.id, label(x))}<button class="g" data-a="edit-study" data-id="${esc(x.id)}" style="text-align:start"><span>${esc(label(x))}</span><small>${fd(x.date, 1)}${x.start ? '، ' + ft(x.start) : ''}</small></button></div>`;
  const nx = l.filter(x => x.date >= today), od = l.filter(x => x.date < today).reverse(), late = od.filter(x => !x.done);
  return `${head('الجلسات الجاية', 'new-study', 'جلسة جديدة')}${nx.length ? `<div class="card rows">${nx.map(row).join('')}</div>` : empty('ما عندك جلسات جاية. أي جلسة تضيفيها تظهر في جدولك وفي إنجاز اليوم.', 'plan', 'وزّعي مذاكرة اختبار')}
  ${nx.length ? '<div class="btns"><button class="btn o" data-a="plan">وزّعي مذاكرة اختبار</button></div>' : ''}
  ${late.length ? `<section>${head('فاتتك')}<div class="card rows">${late.map(row).join('')}</div></section>` : ''}
  ${od.length > late.length ? `<details style="border:0;margin-top:14px"><summary>جلسات خلصت</summary><div class="card rows">${od.filter(x => x.done).slice(0, 30).map(row).join('')}</div></details>` : ''}`;
}

// ---------- المالية ----------
function vMoney() {
  const v = { budget: mBudget, log: mLog, save: mSave, subs: mSubs }[sub.money];
  return `<h1>المالية</h1>${tabsHtml('money', { budget: 'الميزانية', log: 'المصروفات', save: 'الحصالة', subs: 'الاشتراكات' })}<section style="margin-top:18px">${v()}</section>`;
}
function mBudget() {
  const b = C.budget(st, today), w = waiting(b), parts = [['مصاريف ثابتة', b.fixed, '#6B6FA8'], ['اشتراكات من الدخل', b.subs, '#4F7F78'], ['توفير', b.saving, '#B98A2E'], ['لمصروفك اليومي', Math.max(0, b.net), '#8B6F52']].filter(x => x[1] > 0), tot = C.sum(parts, x => x[1]);
  const line = (t, s, l) => `<div class="kv" style="display:block"><div class="kv" style="padding:0"><span>${t}</span><span>${N(s, 0)} من ${N(l, 0)}</span></div><div class="track${s > l ? ' bad' : ''}"><i style="width:${l > 0 ? Math.min(100, s / l * 100) : s > 0 ? 100 : 0}%"></i></div></div>`;
  const big = (v, neg) => `<div class="n" style="font-size:44px;line-height:1.25;${neg ? 'color:var(--bad)' : ''}">${num(v)} <span style="font-size:17px">ريال</span></div>`;
  return `<div class="card">${w ? `<p class="m">${esc(w.name)}</p>${big(b.income)}<p>تنزل ${inDays(w.date)}، ${fd(w.date, 1)}.</p><p class="m" style="margin-top:6px">بعدها نبدأ نحسب ميزانيتك، وحدك بيكون حوالي ${N(w.limit, 0)} ريال في اليوم.${b.spent ? ` صرفتي للحين ${sar(b.spent)}.` : ''}</p>`
    : `<p class="m">باقي لك إلى ${fd(b.e, 1)}</p>${big(b.left, b.left < 0)}<p class="m">من دخلك ${N(b.income + b.extra)} ريال${b.income + b.extra - b.total > .5 ? '، بعد الثابت والاشتراكات والتوفير' : ''}</p>${line('اليوم', b.todaySpent, b.todayLimit)}${line('الأسبوع', b.weekSpent, b.week)}${line('الشهر', b.spent, b.total)}`}</div>
  <section>${head('الدخل', 'new-income', 'أضيفي دخل')}<div class="card rows">${st.incomes.map(x => `<button data-a="edit-incomes" data-id="${esc(x.id)}"><span class="g">${esc(x.name)}<small>ينزل يوم ${st.settings.payday}، ${inDays(C.add(b.e, 1))}</small></span><span class="v">${sar(x.amount)}</span></button>`).join('')}
  ${[...st.oneoffs].sort((x, y) => y.date.localeCompare(x.date)).map(x => `<button data-a="edit-oneoffs" data-id="${esc(x.id)}"><span class="g">${esc(x.name)}<small>${x.amount ? fd(x.date) : `حوالي ${fd(x.date)}، سجلي المبلغ لما يوصلك`}</small></span><span class="v">${x.amount ? sar(x.amount) : '<span class="chip">لسه</span>'}</span></button>`).join('')}
  <button data-a="set-money"><span class="g">يوم نزول الدخل والتوفير الشهري<small>يوم ${st.settings.payday}${st.settings.planSave ? `، توفير ${num(st.settings.planSave)} ريال` : '، بدون توفير شهري'}</small></span>${icon('next')}</button></div></section>
  ${tot ? `<section>${head('فين يروح دخلك؟')}<div class="card"><div class="split">${parts.map(x => `<i style="background:${x[2]};flex:${x[1]}"></i>`).join('')}</div>${parts.map(x => `<div class="kv"><span><i class="swatch" style="background:${x[2]};display:inline-block;margin-inline-end:9px"></i>${x[0]}</span><span>${sar(x[1])}</span></div>`).join('')}<p class="m">يعني حدك حوالي ${N(b.base, 0)} ريال في اليوم.</p></div></section>` : ''}
  <section>${head('حسب التصنيف', 'set-cats', 'حدود التصنيفات')}${Object.keys(b.cats).length || Object.values(st.catLimits).some(Boolean) ? `<div class="card">${Object.entries(CATS).filter(([k]) => b.cats[k] || st.catLimits[k]).sort((x, y) => (b.cats[y[0]] || 0) - (b.cats[x[0]] || 0)).map(([k, v]) => { const s = b.cats[k] || 0, l = +st.catLimits[k] || 0; return `<div class="kv" style="display:block"><div class="kv" style="padding:0"><span>${v[0]}</span><span>${l ? `${N(s, 0)} من ${N(l, 0)}` : sar(s)}</span></div><div class="track${l && s > l ? ' bad' : ''}"><i style="width:${Math.min(100, s / (l || b.spent || 1) * 100)}%;${l && s > l ? '' : 'background:' + v[1]}"></i></div></div>`; }).join('')}</div>` : empty('أول ما تسجلي مصروف يظهر توزيعه هنا.')}</section>
  <section>${head('مصاريف ثابتة', 'new-fixed', 'أضيفي مصروف ثابت')}${st.fixed.length ? `<div class="card rows">${st.fixed.map(x => `<button data-a="edit-fixed" data-id="${esc(x.id)}"><span class="g">${esc(x.name)}</span><span class="v">${sar(x.amount)}</span></button>`).join('')}<div><b class="g">المجموع كل شهر</b><b>${sar(b.fixed)}</b></div></div>` : empty('ما عندك مصاريف ثابتة. لو أضفتي وحدة تنخصم من دخلك تلقائي.')}</section>`;
}
function mLog() {
  const b = C.budget(st, today), days = Array.from({ length: 10 }, (_, i) => C.add(today, i - 9)), by = {};
  for (const x of st.expenses) by[x.date] = (by[x.date] || 0) + +x.amount;
  const max = Math.max(b.base, ...days.map(d => by[d] || 0), 1);
  return `<div class="card"><h2>آخر 10 أيام</h2><div class="cols" role="img" aria-label="مصروف آخر عشرة أيام">${days.map(d => `<div class="${d === today ? 't' : ''}">${by[d] ? `<span class="n">${num(by[d], 0)}</span>` : ''}<i class="${b.base && by[d] > b.base ? 'over' : ''}" style="height:${(by[d] || 0) / max * 72}%"></i>${+d.slice(8)}</div>`).join('')}</div>${b.base ? `<p class="m" style="margin-top:8px">الأيام الحمراء فوق ${num(b.base, 0)} ريال.</p>` : ''}</div>
  <section><div class="two" style="grid-template-columns:1fr 130px"><label class="f" style="margin:0"><input id="search" value="${esc(search)}" placeholder="دوّري في المصروفات" aria-label="بحث في المصروفات"></label><label class="f" style="margin:0"><select data-c="catf" aria-label="تصفية بالتصنيف"><option value="">كل التصنيفات</option>${opt(Object.fromEntries(Object.entries(CATS).map(([k, v]) => [k, v[0]])), catF)}</select></label></div><div id="log" style="margin-top:14px">${logRows()}</div>
  <div class="btns"><button class="btn" data-a="new-expense">سجّلي مصروف</button></div></section>`;
}
function logRows() {
  const l = st.expenses.filter(x => (!catF || x.cat === catF) && (!search || (x.title || '').includes(search))).sort((a, b) => b.date.localeCompare(a.date) || String(b.id).localeCompare(String(a.id)));
  if (!l.length) return empty(st.expenses.length ? 'ما لقينا مصروف بهذا البحث.' : 'سجّلي أول مصروف، والباقي نحسبه لك.');
  let d = '';
  return `<p class="m">${l.length === 1 ? 'عملية وحدة' : plural(l.length, '', 'عمليتين', 'عمليات', 'عملية')} مجموعها ${sar(C.sum(l, x => x.amount))}</p><div class="card rows" style="margin-top:8px">${l.slice(0, 200).map(x => { const h = x.date !== d ? (d = x.date, 1) : 0; return `<button data-a="edit-expenses" data-id="${esc(x.id)}"><i class="swatch" style="background:${CATS[x.cat]?.[1] || PAL[0]}"></i><span class="g">${esc(x.title || CATS[x.cat]?.[0] || 'مصروف')}<small>${CATS[x.cat]?.[0] || ''}، ${h && (x.date === today || x.date === C.add(today, -1)) ? inDays(x.date) : fd(x.date)}</small></span><span class="v">${sar(x.amount)}</span></button>`; }).join('')}</div>${l.length > 200 ? '<p class="m">نعرض آخر 200 عملية. استخدمي البحث للأقدم.</p>' : ''}`;
}
function mSave() {
  return `${st.goals.map(g => { const v = C.goalSaved(st, g.id), log = st.saveLog.filter(x => x.goal === g.id).sort((a, b) => b.date.localeCompare(a.date)), left = g.target - v, mo = g.date > today ? Math.max(1, Math.ceil(C.diff(today, g.date) / 30.4)) : 0;
    return `<div class="card"><div class="head" style="margin:0"><h2>${esc(g.name)}</h2><button class="link" data-a="edit-goals" data-id="${esc(g.id)}">${g.target ? 'عدّلي' : 'حددي هدف'}</button></div><div class="n" style="font-size:44px;line-height:1.25">${num(v)} <span style="font-size:17px">ريال</span></div>
    ${g.target ? `<div class="track"><i style="width:${Math.max(0, Math.min(100, v / g.target * 100))}%"></i></div><p class="m">${left > 0 ? `باقي ${sar(left)} وتوصلي ${sar(g.target)}${mo ? `، يعني ${sar(left / mo, 0)} كل شهر إلى ${fd(g.date)}` : ''}` : 'وصلتي هدفك، مبروك.'}</p>` : '<p class="m">اكتبي المبلغ اللي تبغي توصليله ونتابع نسبتك.</p>'}
    <div class="btns"><button class="btn" data-a="deposit" data-id="${esc(g.id)}">حطي فلوس</button><button class="btn o" data-a="withdraw" data-id="${esc(g.id)}">اسحبي</button></div>
    <details style="margin-top:14px"><summary>الحركات</summary><div class="rows">${log.map(x => `<button data-a="edit-saveLog" data-id="${esc(x.id)}"><span class="g">${esc(x.note || (x.amount > 0 ? 'إيداع' : 'سحب'))}<small>${fd(x.date)}</small></span><span class="v ltr">${x.amount > 0 ? '+' : '−'}${num(Math.abs(x.amount))}</span></button>`).join('')}</div></details></div>`; }).join('') || empty('سوّي حصالة وحطي فيها أول مبلغ.')}
  <div class="btns"><button class="btn o" data-a="new-goal">حصالة جديدة</button></div>`;
}
function mSubs() {
  const t = C.subsTotal(st.subs);
  return `${st.subs.length ? `<div class="card two"><div><span class="m">كل شهر</span><br><b style="font-size:22px">${sar(t.month)}</b></div><div><span class="m">كل سنة</span><br><b style="font-size:22px">${sar(t.year)}</b></div></div>
  <div class="card rows">${st.subs.map(s => { const d = C.nextRenewal(s, today); return `<button data-a="edit-subs" data-id="${esc(s.id)}"><span class="mono" style="background:${col(s.color)}" aria-hidden="true">${esc([...String(s.name)].slice(0, 2).join(''))}</span><span class="g">${esc(s.name)}<small>${d ? `يتجدد ${inDays(d)}، ${fd(d)}` : s.status === 'cancelling' ? `ينتهي ${fd(s.next)}` : 'ما يتجدد'}<br>${s.fromBudget ? 'ينخصم من ميزانيتك' : 'ما ينخصم من ميزانيتك'}</small></span><span class="v">${N(s.cost)} ${CUR[s.currency]?.[0] || ''}<br><span class="chip${s.status === 'active' ? ' ok' : ''}">${SUBST[s.status] || ''}</span></span></button>`; }).join('')}</div>` : empty('أضيفي اشتراكاتك ونذكرك هنا قبل التجديد.')}
  <div class="btns"><button class="btn" data-a="new-sub">أضيفي اشتراك</button></div>
  <p class="m" style="margin-top:14px">المجموع يحسب الفعّالة بس. التنبيه يظهر داخل التطبيق قبل التجديد بـ ${nd(+st.settings.remind)}.</p>`;
}

// ---------- المهام ----------
function taskRow(t) {
  const s = C.taskState(t, today), on = s === 'done', due = on ? (t.last === today ? t.prevDue : t.due) : t.due;
  return `<div class="${on ? 'done' : ''}">${tick(on, 'task', t.id, t.title)}<button class="g" data-a="edit-tasks" data-id="${esc(t.id)}" style="text-align:start"><span>${esc(t.title)}</span><small>${[t.area, due && inDays(due), t.time && ft(t.time), t.repeat && t.repeat !== 'none' && REP[t.repeat]].filter(Boolean).map(esc).join('، ')}</small></button>${s === 'late' ? '<span class="chip bad">متأخرة</span>' : t.pri === 'high' && !on ? '<span class="chip">أولوية</span>' : ''}</div>`;
}
let areaF = '';
function vTasks() {
  const p = C.progress(st, today), f = sub.tasks, w = { high: 0, mid: 1, low: 2 };
  const l = st.tasks.filter(t => { const s = C.taskState(t, today); return (!areaF || t.area === areaF) && (f === 'today' ? ['late', 'today'].includes(s) || C.doneOn(t, today) : f === 'done' ? s === 'done' : f === 'late' ? s === 'late' : f === 'next' ? s === 'next' || s === 'open' || (t.last === today && !t.done) : true); }).sort((a, b) => !!a.done - !!b.done || (a.due || '9999').localeCompare(b.due || '9999') || (w[a.pri] ?? 1) - (w[b.pri] ?? 1));
  const wk = Array.from({ length: 7 }, (_, i) => C.add(today, i - 6));
  return `<h1>المهام</h1>${p.n ? `<div class="kv" style="margin-top:12px"><span>خلصتي ${p.d} من ${p.n} اليوم</span><b class="n">${p.pct}%</b></div><div class="track" style="margin-top:0"><i style="width:${p.pct}%"></i></div>` : ''}
  ${tabsHtml('tasks', { today: 'اليوم', late: 'المتأخرة', next: 'الجاية', done: 'المكتملة', all: 'الكل' })}
  <label class="f"><select data-c="areaf" aria-label="المجال"><option value="">كل المجالات</option>${opt(Object.fromEntries(AREAS.map(a => [a, a])), areaF)}</select></label>
  <section style="margin-top:14px">${l.length ? `<div class="card rows">${l.map(taskRow).join('')}</div>` : empty({ today: 'ما عندك مهام لليوم.', late: 'ما في شي متأخر.', next: 'ما في مهام جاية.', done: 'المهام اللي تخلصيها تظهر هنا.', all: 'اكتبي أول مهمة.' }[f])}
  <div class="btns"><button class="btn" data-a="new-task">أضيفي مهمة</button></div></section>
  <section>${head('العادات', 'new-habit', 'عادة جديدة')}${st.habits.length ? `<div class="card rows">${st.habits.map(h => { const on = (st.habitLog[today] || []).includes(h.id), s = C.streak(st, h.id, today); return `<div>${tick(on, 'habit', h.id, h.title)}<button class="g" data-a="edit-habits" data-id="${esc(h.id)}" style="text-align:start"><span>${esc(h.title)}</span><small>${s ? 'مستمرة ' + nd(s) : 'ابدئي اليوم'}</small><span class="hab" role="img" aria-label="آخر سبعة أيام">${wk.map(d => `<i class="${(st.habitLog[d] || []).includes(h.id) ? 'y' : ''}"></i>`).join('')}</span></button></div>`; }).join('')}</div>` : empty('أضيفي عادة تبغي تلتزمي فيها، وعلّمي عليها كل يوم.')}</section>`;
}

// ---------- العرض ----------
function render() {
  if (!st) return;
  const y = scrollY, late = st.tasks.filter(t => ['late', 'today'].includes(C.taskState(t, today))).length;
  const q = ['q-amount', 'q-title', 'q-cat'].map(i => document.getElementById(i)?.value);
  const op = [...document.querySelectorAll('main details')].map(d => d.open), f = document.activeElement?.closest?.('main') && document.activeElement, key = f && (f.id ? '#' + f.id : f.dataset.a || f.dataset.c ? `[data-${f.dataset.a ? 'a' : 'c'}="${f.dataset.a || f.dataset.c}"]${f.dataset.id ? `[data-id="${CSS.escape(f.dataset.id)}"]` : ''}` : '');
  const same = render.key === tab + (sub[tab] || '');
  $('#view').innerHTML = { today: vToday, schedule: vSchedule, university: vUniversity, money: vMoney, tasks: vTasks }[tab]();
  if (same) { [...document.querySelectorAll('main details')].forEach((d, i, a) => { if (a.length === op.length) d.open = op[i]; }); scrollTo(0, y); if (key) try { $('#view').querySelector(key)?.focus({ preventScroll: true }); } catch { } }
  else scrollTo(0, 0);
  if (same && q[2]) ['q-amount', 'q-title', 'q-cat'].forEach((i, n) => { const e = document.getElementById(i); if (e) e.value = q[n]; });
  render.key = tab + (sub[tab] || '');
  const ts = $('.tabs'), on = ts?.querySelector('[aria-pressed=true]');
  if (on) { const a = on.getBoundingClientRect(), b = ts.getBoundingClientRect(); if (a.left < b.left) ts.scrollLeft += a.left - b.left - 18; else if (a.right > b.right) ts.scrollLeft += a.right - b.right + 18; }
  $('#bar').innerHTML = Object.entries(TABS).map(([k, t]) => `<button data-a="tab" data-id="${k}"${k === tab ? ' aria-current="page"' : ''}>${icon(k)}${t}${k === 'tasks' && late ? `<em>${late}</em>` : ''}</button>`).join('');
}
function go(t, s) { tab = TABS[t] ? t : 'today'; if (s) sub[tab] = s; if (tab === 'schedule') { day = today; } if (location.hash.slice(1) !== tab) { try { history.replaceState(null, '', '#' + tab); } catch { } } render(); }
function theme() { document.documentElement.dataset.mode = st?.settings.theme === 'dark' ? 'dark' : 'light'; $('meta[name=theme-color]').content = st?.settings.theme === 'dark' ? '#211E1B' : '#FAF8F4'; }
let toastT;
function toast(msg, prev) {
  undo = prev || null; clearTimeout(toastT);
  $('#toast').innerHTML = `<div><span>${esc(msg)}</span>${prev ? '<button data-a="undo">تراجع</button>' : ''}</div>`;
  toastT = setTimeout(() => { $('#toast').innerHTML = ''; undo = null; }, prev ? 7000 : 3500);
}
function clock() {
  const n = C.now();
  $('#clock').textContent = ft(n.time);
  if (n.date !== today) { if (day === today) day = n.date; today = n.date; if (st && !$('#sheet').open) render(); }
}

// ---------- الورقة السفلية والنماذج ----------
let onSubmit = null, onDelete = null;
function sheet(title, body) {
  const d = $('#sheet');
  d.innerHTML = `<div class="sh"><h2>${esc(title)}</h2><button class="sq" data-a="close" aria-label="إغلاق">${icon('x')}</button></div><div class="sb">${body}</div>`;
  if (!d.open) d.showModal();
  d.scrollTop = 0;
}
const close = () => $('#sheet').open && $('#sheet').close();
function field(f, v) {
  const id = 'f-' + f.k, val = v ?? f.d ?? '';
  const w = inner => `<label class="f" data-k="${f.k}"><span>${f.t}</span>${inner}${f.h ? `<small>${f.h}</small>` : ''}</label>`;
  if (f.type === 'check') return `<label class="ck" data-k="${f.k}"><input type="checkbox" id="${id}"${val ? ' checked' : ''}><span>${f.t}</span></label>`;
  if (f.type === 'select') return w(`<select id="${id}">${opt(f.o, val)}</select>`);
  if (f.type === 'area') return w(`<textarea id="${id}" placeholder="${esc(f.p || '')}">${esc(val)}</textarea>`);
  if (f.type === 'days') return `<fieldset class="f" style="border:0;padding:0;margin:14px 0 0" data-k="${f.k}"><span>${f.t}</span><div class="pick">${DAYS.map((d, i) => `<label><input type="checkbox" name="${id}" value="${i}"${(val || []).includes(i) ? ' checked' : ''}><span>${d}</span></label>`).join('')}</div></fieldset>`;
  if (f.type === 'icon') return `<fieldset class="f" style="border:0;padding:0;margin:0" data-k="${f.k}"><span>${f.t}</span><div class="pick">${Object.entries(MARKS).map(([k, x]) => `<label><input type="radio" name="${id}" value="${k}" aria-label="${x[0]}"${k === (val || 'flower') ? ' checked' : ''}><span class="mi">${mark(k)}</span></label>`).join('')}</div></fieldset>`;
  if (f.type === 'color') return `<fieldset class="f" style="border:0;padding:0;margin:14px 0 0" data-k="${f.k}"><span>${f.t}</span><div class="pick">${PAL.map((c, i) => `<label class="c" style="--c:${c}"><input type="radio" name="${id}" value="${c}" aria-label="لون ${i + 1}"${c === col(val) ? ' checked' : ''}><span></span></label>`).join('')}</div></fieldset>`;
  return w(`<input id="${id}" ${f.type === 'num' ? 'inputmode="decimal"' : `type="${f.type || 'text'}"`} value="${esc(val)}" placeholder="${esc(f.p || '')}" autocomplete="off"${f.ltr ? ' dir="ltr"' : ''}>`);
}
// fields: [{k,t,type,o,req,min,max}] أو مصفوفة من اثنين جنب بعض
function form(title, fields, v, done, o = {}) {
  const flat = fields.flat();
  sheet(title, `<form id="form" novalidate>${o.top || ''}${fields.map(f => Array.isArray(f) ? `<div class="two">${f.map(x => field(x, v?.[x.k])).join('')}</div>` : field(f, v?.[f.k])).join('')}<p class="err" id="err" role="alert"></p><div class="btns"><button class="btn">${o.save || 'احفظي'}</button>${o.del ? '<button type="button" class="btn bad" data-a="delete">احذفي</button>' : ''}</div></form>`);
  onDelete = o.del || null;
  onSubmit = () => {
    const out = {};
    for (const f of flat) {
      const e = document.getElementById('f-' + f.k), bad = m => { $('#err').textContent = m; e?.focus?.(); return true; };
      if (f.type === 'check') { out[f.k] = e.checked; continue; }
      if (f.type === 'days') { out[f.k] = [...document.querySelectorAll(`[name="f-${f.k}"]:checked`)].map(x => +x.value); if (!out[f.k].length && bad('اختاري يوم واحد على الأقل.')) return; continue; }
      if (f.type === 'icon') { out[f.k] = document.querySelector(`[name="f-${f.k}"]:checked`)?.value || 'flower'; continue; }
      if (f.type === 'color') { out[f.k] = document.querySelector(`[name="f-${f.k}"]:checked`)?.value || PAL[0]; continue; }
      let x = e.value.trim();
      if (f.req && !x && bad(`«${f.t}» مطلوب.`)) return;
      if (f.type === 'num') {
        if (x === '') { out[f.k] = null; continue; }
        x = digits(x);
        if ((!/^\d+(\.\d+)?$/.test(x) || +x < (f.min ?? 0) || +x > (f.max ?? 1e7)) && bad(`«${f.t}» لازم يكون رقم${f.max ? ` من ${f.min ?? 0} إلى ${f.max}` : ' صحيح'}.`)) return;
        x = +x;
      }
      out[f.k] = x;
    }
    if (out.start && out.end && out.end <= out.start) { $('#err').textContent = 'وقت النهاية لازم يكون بعد البداية.'; return; }
    const e = done(out); if (e) { $('#err').textContent = e; return; }
  };
}
const put = (list, id, v) => s => { const i = s[list].findIndex(x => x.id === id); if (i < 0) s[list].push({ id: uid(), ...v }); else s[list][i] = { ...s[list][i], ...v }; };
const remove = (list, id, extra) => () => { close(); change(s => { s[list] = s[list].filter(x => x.id !== id); extra?.(s); }, 'انحذف', true); };
// نموذج عام: إضافة أو تعديل عنصر في قائمة
function crud(list, name, fields, v, o = {}) {
  form(v?.id ? 'تعديل ' + name : name, fields, v, out => {
    const e = o.check?.(out); if (e) return e;
    close(); change(put(list, v?.id, { ...o.fixed, ...out }), v?.id ? 'انحفظ التعديل' : 'انضاف', !v?.id && list === 'expenses');
  }, { del: v?.id && remove(list, v.id, o.onRemove), top: o.top });
}
const courseOpts = (none = 'بدون مادة', all) => ({ '': none, ...Object.fromEntries((all ? st.courses : activeCourses()).map(c => [c.id, c.name])) });
const F = {
  expenses: v => crud('expenses', 'مصروف', [[{ k: 'amount', t: 'المبلغ بالريال', type: 'num', req: 1, min: .01 }, { k: 'date', t: 'التاريخ', type: 'date', req: 1 }], { k: 'title', t: 'على إيش؟' }, { k: 'cat', t: 'التصنيف', type: 'select', o: Object.fromEntries(Object.entries(CATS).map(([k, x]) => [k, x[0]])) }], v || { date: today }, { check: o => o.date > today && 'التاريخ لسه ما جا. سجليه يوم تصرفيه.' }),
  tasks: v => crud('tasks', 'مهمة', [{ k: 'title', t: 'المهمة', req: 1 }, [{ k: 'due', t: 'الموعد النهائي', type: 'date' }, { k: 'time', t: 'الوقت', type: 'time' }], [{ k: 'area', t: 'المجال', type: 'select', o: Object.fromEntries(AREAS.map(a => [a, a])) }, { k: 'pri', t: 'الأولوية', type: 'select', o: PRI }], { k: 'repeat', t: 'التكرار', type: 'select', o: REP }], v || { due: today, pri: 'mid', repeat: 'none', area: 'شخصي' }, { check: o => { if (o.repeat !== 'none' && !o.due) return 'المهمة المتكررة تحتاج تاريخ بداية.'; } }),
  habits: v => crud('habits', 'عادة', [{ k: 'title', t: 'العادة', req: 1 }], v, { onRemove: s => { for (const d in s.habitLog) s.habitLog[d] = s.habitLog[d].filter(x => x !== v.id); } }),
  aims: v => crud('aims', 'هدف', [{ k: 'title', t: 'الهدف', req: 1 }, { k: 'area', t: 'النوع', type: 'select', o: { 'شخصي': 'شخصي', 'أكاديمي': 'أكاديمي', 'مهني': 'مهني' } }, { k: 'pct', t: 'وين وصلتي؟ بالمية', type: 'num', max: 100 }, { k: 'done', t: 'تحقق', type: 'check' }], v),
  events: v => crud('events', KINDS[v?.kind] || 'موعد', [{ k: 'title', t: 'العنوان', req: 1 }, { k: 'kind', t: 'النوع', type: 'select', o: { appt: 'موعد', exam: 'اختبار', occasion: 'مناسبة' } }, { k: 'course', t: 'المادة', type: 'select', o: courseOpts() }, { k: 'date', t: 'التاريخ', type: 'date', req: 1 }, [{ k: 'start', t: 'من', type: 'time' }, { k: 'end', t: 'إلى', type: 'time' }], { k: 'place', t: 'المكان أو القاعة' }, { k: 'count', t: 'أظهري له عدّاد في الرئيسية', type: 'check' }], v || { kind: 'appt', date: day }),
  sched: v => crud('sched', 'موعد أسبوعي', [{ k: 'kind', t: 'النوع', type: 'select', o: { lecture: 'محاضرة', study: 'مذاكرة', appt: 'موعد', rest: 'راحة' } }, { k: 'course', t: 'المادة', type: 'select', o: courseOpts() }, { k: 'title', t: 'العنوان', h: 'للمحاضرة يكفي اختيار المادة' }, { k: 'days', t: 'الأيام', type: 'days' }, [{ k: 'start', t: 'من', type: 'time', req: 1 }, { k: 'end', t: 'إلى', type: 'time', req: 1 }], { k: 'place', t: 'القاعة أو المكان' }, { k: 'when', t: 'يظهر في', type: 'select', o: { term: 'أيام الدوام', break: 'الإجازة', always: 'دائمًا' } }], v || { kind: 'lecture', when: 'term', days: [C.dow(day)] }, { check: o => { if (o.kind === 'lecture' && !o.course) return 'اختاري مادة المحاضرة.'; if (!o.course && !o.title) return 'اكتبي عنوان أو اختاري مادة.'; } }),
  study: v => crud('study', 'جلسة مذاكرة', [{ k: 'course', t: 'المادة', type: 'select', o: courseOpts() }, { k: 'title', t: 'إيش بتذاكري؟' }, { k: 'date', t: 'التاريخ', type: 'date', req: 1 }, [{ k: 'start', t: 'من', type: 'time' }, { k: 'end', t: 'إلى', type: 'time' }]], v || { date: today }, { check: o => !o.course && !o.title && 'اختاري مادة أو اكتبي عنوان.', fixed: v?.id ? {} : { done: false } }),
  marks: v => crud('marks', 'علامة', [{ k: 'icon', t: 'الشكل', type: 'icon' }, { k: 'date', t: 'التاريخ', type: 'date', req: 1 }, { k: 'note', t: 'ملاحظة', h: 'تظهر في التقويم بس، مو في الرئيسية' }], v || { date: day }),
  bdays: v => crud('bdays', 'عيد ميلاد', [{ k: 'name', t: 'الاسم', req: 1 }, { k: 'group', t: 'المجموعة', type: 'select', o: { 'العائلة': 'العائلة', 'الصحبات': 'الصحبات' } }, [{ k: 'd', t: 'اليوم', type: 'num', min: 1, max: 31 }, { k: 'm', t: 'الشهر', type: 'select', o: Object.fromEntries(MON.map((x, i) => [i + 1, x])) }], { k: 'y', t: 'سنة الميلاد', type: 'num', min: 1900, max: 2100, h: 'اختيارية، ونحسب منها العمر والتاريخ الهجري' }, { k: 'note', t: 'أفكار هدايا أو ملاحظة' }], v || { group: groupF || 'الصحبات', m: +today.slice(5, 7) }, { check: o => { o.m = +o.m; if ([o.d, o.y].some(x => x != null && !Number.isInteger(x))) return 'اكتبي اليوم والسنة بأرقام صحيحة.'; if (o.d > C.dim(o.y || 2000, o.m)) return `شهر ${MON[o.m - 1]} ما فيه يوم ${o.d}.`; if (v?.hijri && (o.d !== v.d || o.m !== v.m || o.y !== v.y)) o.hijri = ''; } }),
  incomes: v => crud('incomes', 'دخل شهري', [{ k: 'name', t: 'المصدر', req: 1 }, { k: 'amount', t: 'المبلغ بالريال', type: 'num', req: 1 }], v),
  oneoffs: v => crud('oneoffs', 'دخل لمرة وحدة', [{ k: 'name', t: 'المصدر', req: 1 }, [{ k: 'amount', t: 'المبلغ بالريال', type: 'num' }, { k: 'date', t: 'التاريخ', type: 'date', req: 1 }]], v || { date: today }),
  fixed: v => crud('fixed', 'مصروف ثابت', [{ k: 'name', t: 'الاسم', req: 1 }, { k: 'amount', t: 'المبلغ كل شهر', type: 'num', req: 1 }], v),
  goals: v => crud('goals', 'حصالة', [{ k: 'name', t: 'الاسم', req: 1 }, { k: 'target', t: 'المبلغ اللي تبغي توصليله', type: 'num', min: 1 }, { k: 'date', t: 'متى تبغيه؟', type: 'date' }], v, { onRemove: s => { s.saveLog = s.saveLog.filter(x => x.goal !== v.id); } }),
  saveLog: v => { const out = v.amount < 0; form('تعديل الحركة', [[{ k: 'amount', t: 'المبلغ', type: 'num', req: 1, min: .01 }, { k: 'date', t: 'التاريخ', type: 'date', req: 1 }], { k: 'note', t: 'ملاحظة' }, ...(out ? [] : [{ k: 'fromBudget', t: 'من ميزانية هالشهر', type: 'check' }])], { ...v, amount: Math.abs(v.amount) }, o => { close(); change(put('saveLog', v.id, { ...o, amount: out ? -o.amount : o.amount }), 'انحفظ التعديل'); }, { del: remove('saveLog', v.id) }); },
  subs: v => { crud('subs', 'اشتراك', [{ k: 'name', t: 'الاسم', req: 1 }, [{ k: 'cost', t: 'التكلفة', type: 'num', req: 1 }, { k: 'currency', t: 'العملة', type: 'select', o: Object.fromEntries(Object.entries(CUR).map(([k, x]) => [k, x[0]])) }], { k: 'rate', t: 'كم ريال تساوي الوحدة؟', type: 'num', h: 'سعر تقريبي تعدليه بنفسك، لأن السعر المباشر يحتاج سيرفر' }, [{ k: 'period', t: 'الدورة', type: 'select', o: { month: 'شهري', year: 'سنوي' } }, { k: 'next', t: 'التجديد أو الانتهاء', type: 'date', req: 1 }], { k: 'status', t: 'الحالة', type: 'select', o: SUBST }, { k: 'fromBudget', t: 'ينخصم من ميزانيتي', type: 'check' }, { k: 'color', t: 'لون الشعار', type: 'color' }], v || { currency: 'SAR', rate: 1, period: 'month', next: today, status: 'active', fromBudget: true }, { check: o => { if (o.currency === 'SAR') o.rate = 1; if (!(o.rate > 0)) return 'اكتبي سعر الصرف مقابل الريال.'; } }); rate(); },
  courses: v => { crud('courses', 'مادة', [{ k: 'name', t: 'اسم المادة', req: 1 }, [{ k: 'code', t: 'الرمز', ltr: 1 }, { k: 'hours', t: 'الساعات', type: 'num', req: 1, max: 20 }], [{ k: 'term', t: 'الفصل', p: '2027-2', ltr: 1 }, { k: 'status', t: 'الحالة', type: 'select', o: { now: 'هالترم', next: 'الترم الجاي', done: 'خلصت' } }], [{ k: 'mark', t: 'الدرجة من 100', type: 'num', max: 100, h: 'نحولها لحرف تلقائي' }, { k: 'grade', t: 'التقدير', type: 'select', o: { '': 'لسه', ...Object.fromEntries(Object.keys(C.POINTS).map(k => [k, k])) } }], { k: 'noGpa', t: 'ما تدخل في المعدل', type: 'check' }, { k: 'color', t: 'لون المادة', type: 'color' }], v || { status: 'now', hours: 3 }, { fixed: v?.id ? {} : { items: [] }, onRemove: s => { for (const k of ['sched', 'absences', 'study', 'events', 'projects']) s[k] = s[k].filter(x => x.course !== v.id); delete s.expect[v.id]; } }); $('#f-mark').oninput = e => { const m = digits(e.target.value); if (/^\d+(\.\d+)?$/.test(m) && +m <= 100) $('#f-grade').value = C.letter(+m); }; }
};
function rate() { const r = () => { const c = $('#f-currency').value; $('[data-k=rate]').hidden = c === 'SAR'; }; $('#f-currency').onchange = () => { $('#f-rate').value = CUR[$('#f-currency').value][1]; r(); }; r(); }
const find = (l, id) => st[l].find(x => x.id === id);

function courseSheet(id) {
  const c = course(id), it = c.items || [], got = C.sum(it, x => x.score), max = C.sum(it, x => x.max);
  sheet(c.name, `<p class="m"><span class="ltr">${esc(c.code)}</span>، ${plural(+c.hours, 'ساعة', 'ساعتين', 'ساعات', 'ساعة')}${c.grade ? `، التقدير <span class="ltr">${esc(c.grade)}</span>` : ''}</p>
  <section>${head('توزيع الدرجات', 'new-item', 'أضيفي درجة', esc(id))}${it.length ? `<div class="card rows">${it.map(x => `<button data-a="edit-item" data-id="${esc(id)}" data-item="${esc(x.id)}"><span class="g">${esc(x.name)}</span><span class="v">${x.score == null ? 'لسه' : N(x.score)} من ${N(x.max)}</span></button>`).join('')}<div><b class="g">المجموع</b><b>${N(got)} من ${N(max)}</b></div></div>${c.grade ? '' : `<p class="m" style="margin-top:10px">باقي ${num(Math.max(0, 100 - max))} درجة ما أضفتيها. ${got >= 95 ? '' : [['A+', 95], ['A', 90], ['B+', 85], ['B', 80]].filter(([, m]) => m - got > 0 && m - got <= 100 - C.sum(it.filter(x => x.score != null), x => x.max)).slice(0, 2).map(([g, m]) => `تحتاجي ${num(m - got)} درجة عشان <span class="ltr">${g}</span>`).join('، و')}</p>`}` : empty('أضيفي درجات الكويزات والميد والمشروع أول بأول.')}</section>
  <div class="btns"><button class="btn o" data-a="edit-courses" data-id="${esc(id)}">عدّلي المادة</button></div>`);
}
function itemForm(cid, iid) {
  const c = course(cid), v = c.items?.find(x => x.id === iid);
  form(v ? 'تعديل درجة' : 'درجة جديدة', [{ k: 'name', t: 'على إيش؟', p: 'مثلًا: ميد', req: 1 }, [{ k: 'score', t: 'جبتي', type: 'num', max: 100 }, { k: 'max', t: 'من', type: 'num', req: 1, min: 1, max: 100 }]], v, o => {
    if (o.score > o.max) return 'درجتك أكبر من الدرجة الكاملة.';
    change(s => { const x = s.courses.find(k => k.id === cid); x.items ||= []; const i = x.items.findIndex(k => k.id === iid); if (i < 0) x.items.push({ id: uid(), ...o }); else x.items[i] = { ...x.items[i], ...o }; }); courseSheet(cid);
  }, { del: v && (() => { change(s => { const x = s.courses.find(k => k.id === cid); x.items = x.items.filter(k => k.id !== iid); }, 'انحذفت', true); courseSheet(cid); }) });
}
function absForm(cid, date) {
  const d = date || today, ses = st.sched.filter(x => x.kind === 'lecture' && x.course === cid), o = {};
  for (const x of ses) o[x.id] = `${x.days.map(i => DAYS[i]).join(' و')}، ${ft(x.start)} (${dur(C.mins(x.end) - C.mins(x.start))})`;
  const hit = ses.find(x => x.days.includes(C.dow(d)));
  form('غياب: ' + course(cid).name, [{ k: 'date', t: 'تاريخ الغياب', type: 'date', req: 1 }, ...(ses.length ? [{ k: 'ses', t: 'أي محاضرة؟', type: 'select', o }] : []), { k: 'note', t: 'ملاحظة', p: 'مثلًا: عذر طبي' }], { date: d, ses: hit?.id }, v => {
    const x = ses.find(k => k.id === v.ses);
    if (x && !x.days.includes(C.dow(v.date))) return `هذه المحاضرة ما تكون يوم ${DAYL[C.dow(v.date)]}. غيّري التاريخ أو المحاضرة.`;
    if (st.absences.some(a => a.course === cid && a.date === v.date && a.ses === v.ses)) return 'هذا الغياب مسجل من قبل.';
    close(); change(s => s.absences.push({ id: uid(), course: cid, date: v.date, ses: v.ses, min: x ? C.mins(x.end) - C.mins(x.start) : 50, note: v.note }), 'انسجل الغياب', true);
  }, { save: 'سجّلي الغياب' });
}
function absLog(cid) {
  const l = st.absences.filter(x => x.course === cid).sort((a, b) => b.date.localeCompare(a.date));
  sheet('غيابات ' + course(cid).name, l.length ? `<div class="card rows">${l.map(x => `<div><span class="g">${fd(x.date, 1)}<small>${dur(x.min)}${x.note ? '، ' + esc(x.note) : ''}</small></span><button class="link" data-a="del-abs" data-id="${esc(x.id)}">احذفي</button></div>`).join('')}</div>` : empty('ما غبتي ولا مرة في هذه المادة.'));
}
function projectForm(v) {
  crudProject(v || { due: '' });
}
function crudProject(v) {
  form(v.id ? 'تعديل المشروع' : 'مشروع جديد', [{ k: 'title', t: 'اسم المشروع أو التسليم', req: 1 }, { k: 'course', t: 'المادة', type: 'select', o: courseOpts('بدون مادة') }, { k: 'due', t: 'موعد التسليم', type: 'date' }, { k: 'txt', t: 'المراحل', type: 'area', h: 'كل مرحلة في سطر', p: 'تحليل المتطلبات\nالتصميم\nالعرض' }], { ...v, txt: (v.steps || []).map(s => s.t).join('\n') }, o => {
    const steps = o.txt.split('\n').map(t => t.trim()).filter(Boolean).map(t => ({ t, done: !!v.steps?.find(s => s.t === t)?.done }));
    close(); change(put('projects', v.id, { title: o.title, course: o.course, due: o.due, steps }), 'انحفظ المشروع');
  }, { del: v.id && remove('projects', v.id) });
}
function projectSheet(id) {
  const p = find('projects', id);
  sheet(p.title, `<p class="m">${[course(p.course)?.name, p.due && fd(p.due, 1) + '، ' + inDays(p.due)].filter(Boolean).map(esc).join('، ')}</p><div class="track"><i style="width:${pct(p)}%"></i></div>${p.steps?.length ? `<div class="card rows">${p.steps.map((s, i) => `<div class="${s.done ? 'done' : ''}">${tick(s.done, 'step', id + '|' + i, s.t)}<span class="g"><span>${esc(s.t)}</span></span></div>`).join('')}</div>` : `<div class="card rows"><div>${tick(p.done, 'step', id + '|x', 'سلّمته')}<span class="g">سلّمته</span></div></div>`}<div class="btns"><button class="btn o" data-a="edit-projects" data-id="${esc(id)}">عدّلي المشروع والمراحل</button></div>`);
}
function item(src, id, date) {
  const x = find(src, id); if (!x) return;
  if (src !== 'sched' || x.kind !== 'lecture') return F[src](x);
  sheet(label(x), `<p>${fd(date, 1)}، ${ft(x.start)} إلى ${ft(x.end)}${x.place ? '<br>قاعة ' + esc(x.place) : ''}</p><div class="btns"><button class="btn" data-a="new-abs" data-id="${esc(x.course)}" data-date="${date <= today ? date : ''}">غبت</button><button class="btn o" data-a="edit-sched" data-id="${esc(id)}">عدّلي المحاضرة</button></div>`);
}
function money(gid, out) {
  form(out ? 'اسحبي من الحصالة' : 'حطي في الحصالة', [[{ k: 'amount', t: 'المبلغ بالريال', type: 'num', req: 1, min: .01 }, { k: 'date', t: 'التاريخ', type: 'date', req: 1 }], { k: 'note', t: 'ملاحظة' }, ...(out ? [] : [{ k: 'fromBudget', t: 'من ميزانية هالشهر', type: 'check' }])], { date: today, fromBudget: !!st.incomes.length }, o => {
    if (out && o.amount > C.goalSaved(st, gid)) return 'المبلغ أكبر من اللي في الحصالة.';
    close(); change(s => s.saveLog.push({ id: uid(), goal: gid, ...o, amount: out ? -o.amount : o.amount, fromBudget: !!o.fromBudget }), out ? 'انسحب المبلغ' : 'انضاف للحصالة', true);
  }, { save: out ? 'اسحبي' : 'أضيفي' });
}
function planForm() {
  const ex = st.events.filter(e => e.kind === 'exam' && e.date > today);
  if (!ex.length) { sub.university = 'exams'; render(); toast('أضيفي اختبار أول، وبعدها نوزع مذاكرته.'); return; }
  form('وزّعي مذاكرة اختبار', [{ k: 'ex', t: 'الاختبار', type: 'select', o: Object.fromEntries(ex.map(e => [e.id, `${label(e)}، ${fd(e.date)}`])) }, { k: 'from', t: 'ابدئي من', type: 'date', req: 1 }, [{ k: 'start', t: 'من', type: 'time', req: 1 }, { k: 'end', t: 'إلى', type: 'time', req: 1 }], { k: 'parts', t: 'المواضيع', type: 'area', req: 1, p: 'شابتر 1\nشابتر 2\nمراجعة', h: 'كل موضوع في سطر، ونوزعهم على الأيام قبل الاختبار' }], { from: today }, o => {
    const e = find('events', o.ex), parts = o.parts.split('\n').map(s => s.trim()).filter(Boolean), n = C.diff(o.from, e.date);
    if (o.from < today) return 'تاريخ البداية فات.'; if (o.from === today && o.start <= C.now().time) return 'هذا الوقت فات اليوم. ابدئي من بكرة أو غيّري الوقت.'; if (n < 1) return 'ما في أيام بين البداية والاختبار.';
    const len = C.mins(o.end) - C.mins(o.start), add = [];
    parts.forEach((t, i) => { const di = Math.floor(i * n / parts.length), k = parts.slice(0, i).filter((_, j) => Math.floor(j * n / parts.length) === di).length, a = C.mins(o.start) + k * len; if (a + len < 1440) add.push({ id: uid() + i, course: e.course, title: t, date: C.add(o.from, di), start: C.hhmm(a), end: C.hhmm(a + len), done: false }); });
    if (add.length < parts.length) return 'المواضيع أكثر من وقت الأيام الباقية. قصّري الجلسة أو ابدئي أبكر.';
    close(); change(s => s.study.push(...add), 'توزعت ' + plural(add.length, 'جلسة', 'جلستين', 'جلسات', 'جلسة'), true);
  }, { save: 'وزّعي' });
}
const setForm = (title, fields, chk) => form(title, fields, st.settings, o => { const e = chk?.(o); if (e) return e; close(); change(s => Object.assign(s.settings, o), 'انحفظ'); });

// ---------- الإعدادات ----------
function settings() {
  const o = st.settings, r = (a, t, s) => `<button data-a="${a}"><span class="g">${t}<small>${s}</small></span>${icon('next')}</button>`, sl = x => x[0] && x[1] ? `${ft(x[0])} إلى ${ft(x[1])}` : 'غير محدد';
  sheet('الإعدادات', `<div class="card rows">${r('theme', 'المظهر', o.theme === 'dark' ? 'داكن، اضغطي للفاتح' : 'فاتح، اضغطي للداكن')}${r('set-name', 'الاسم', esc(st.name || 'غير محدد'))}${r('set-term', 'الترم ووضع الدوام', `${{ auto: 'تلقائي حسب التواريخ', term: 'دوام', break: 'إجازة' }[o.mode]}${o.termStart ? `، يبدأ ${fd(o.termStart)}` : ''}`)}${r('set-sleep', 'النوم', `الدوام ${sl(o.sleepTerm)}، الإجازة ${sl(o.sleepBreak)}`)}${r('set-money', 'الدخل والتنبيهات', `الدخل يوم ${o.payday}، والتذكير قبل ${nd(+o.remind)}`)}</div>
  <section>${head('النسخة الاحتياطية')}<div class="card"><p class="m">${st.lastBackup ? `آخر نسخة ${inDays(st.lastBackup)}.` : 'ما أخذتي نسخة للحين.'} ${cloud ? 'بياناتك محفوظة في حسابك وفي هذا المتصفح.' : 'بياناتك محفوظة في هذا المتصفح بس، ومسح بياناته يمسحها.'}</p><div class="btns"><button class="btn" data-a="export">صدّري نسخة</button><button class="btn o" data-a="import">استوردي نسخة</button>${local.get(KEY + '.other') ? '<button class="btn o" data-a="other">رجّعي النسخة الثانية</button>' : ''}</div></div></section>
  <section><details style="border:0"><summary><h2>إيش يحتاج سيرفر؟</h2></summary><p class="m">هذه أشياء ما يسويها التطبيق للحين: إشعارات وهو مقفل، ربط البنك وتسجيل المصروف تلقائي، سعر صرف مباشر، وسحب الدرجات من نظام الجامعة.${cloud ? '' : ' وكذلك المزامنة بين الأجهزة: انقلي بياناتك بالتصدير والاستيراد.'}</p></details></section>
  <button class="link" data-a="wipe" style="color:var(--bad);padding:0;margin-top:14px">امسحي كل البيانات</button>`);
}
async function exportData() {
  const name = `rmaas-backup-${today}.json`, text = JSON.stringify({ ...st, lastBackup: today }), mark = () => { change(s => s.lastBackup = today, 'انحفظت النسخة'); };
  try {
    if (window.claude?.use) { const d = await claude.use('downloads'); if (!d) return copySheet(text); await d.save({ filename: name, data: text }); close(); return mark(); }
    const file = new File([text], name, { type: 'application/json' });
    if (navigator.standalone && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] });
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
    close(); mark();
  } catch (e) { if (e?.name !== 'AbortError') copySheet(text); }
}
function copySheet(text) { sheet('انسخي النسخة الاحتياطية', `<p class="m">التنزيل ما اشتغل هنا. انسخي النص واحفظيه في الملاحظات أو في ملف.</p><label class="f"><textarea readonly id="bk" dir="ltr">${esc(text)}</textarea></label><div class="btns"><button class="btn" data-a="copy">انسخي</button></div>`); }
function importSheet() {
  sheet('استوردي نسخة', `<p>اختاري ملف النسخة (json). ${st ? 'النسخة الكاملة تحل مكان بياناتك الحالية، وملف الإضافة يزيد عليها بس. وتقدري تتراجعي بعدها على طول.' : ''}</p><label class="f"><span>الملف</span><input type="file" id="file" accept=".json,application/json" style="padding-top:9px"></label><label class="f"><span>أو الصقي النص</span><textarea id="paste" dir="ltr"></textarea></label><p class="err" id="err" role="alert"></p><div class="btns"><button class="btn" data-a="do-import">استوردي</button></div>`);
}
async function doImport() {
  try {
    const f = $('#file').files[0], text = f ? await f.text() : $('#paste').value.trim();
    if (!text) { $('#err').textContent = 'اختاري ملف أو الصقي النص أول.'; return; }
    const add = JSON.parse(text);
    if (add?.add === true) {
      if (!st) st = C.blank(today);
      const before = JSON.stringify(st), n = C.merge(JSON.parse(before), add); // نتأكد من الملف كامل قبل ما نلمس البيانات
      if (!n) { close(); toast('هذي البيانات موجودة عندك من قبل.'); return; }
      C.merge(st, add); close(); tab = 'schedule'; sub.schedule = 'cal'; day = today; save(`انضاف ${n} تاريخ، وبياناتك مثل ما هي`, before); return;
    }
    const n = C.parse(text, today), prev = st && !st.fresh ? JSON.stringify(st) : null, rev = st?.rev || 0;
    st = n; st.rev = Math.max(rev, st.rev); delete st.fresh;
    close(); theme(); tab = 'today'; save('رجعت بياناتك', prev);
  } catch { $('#err').textContent = 'هذا الملف ما هو نسخة من تطبيق رماس، أو ناقص.'; }
}
function welcome(slow) {
  $('#bar').innerHTML = '';
  $('#view').innerHTML = `<h1 style="margin-top:8vh">أهلًا، هنا يومك كله</h1><p style="margin-top:12px">جدولك ومعدلك وفلوسك ومهامك في مكان واحد.</p>${slow ? '<p class="alert bad">ما قدرنا نوصل لبياناتك المحفوظة. حدّثي الصفحة قبل ما تبدئي من جديد.</p>' : ''}<div class="btns" style="margin-top:24px"><button class="btn" data-a="import">استوردي بياناتك</button><button class="btn o" data-a="fresh">ابدئي من الصفر</button></div>`;
}

// ---------- الأوامر ----------
const A = {
  tab: d => go(d.id), sub: d => { sub[tab] = d.id; render(); }, close, add: () => st && sheet('إيش تبغي تضيفي؟', `<div class="menu">${[['new-expense', 'مصروف'], ['new-task', 'مهمة'], ['new-event', 'موعد'], ['new-exam', 'اختبار'], ['pick-abs', 'غياب'], ['new-study', 'مذاكرة'], ['new-project', 'مشروع'], ['new-habit', 'عادة'], ['new-bday', 'عيد ميلاد']].map(x => `<button data-a="${x[0]}">${x[1]}</button>`).join('')}</div>`),
  settings: () => st && settings(),
  undo: () => { if (!undo) return; const r = st.rev; st = JSON.parse(undo); st.rev = r; undo = null; theme(); save('رجعناها'); },
  group: d => { groupF = d.id; render(); }, 'new-bday': () => F.bdays(), 'go-week': () => go('schedule', 'week'), 'go-bdays': () => go('schedule', 'bdays'),
  'go-budget': () => go('money', 'budget'), 'go-log': () => go('money', 'log'), 'go-save': () => go('money', 'save'), 'go-subs': () => go('money', 'subs'), 'go-gpa': () => go('university', 'gpa'), 'go-absence': () => go('university', 'absence'), 'go-tasks': () => go('tasks', 'today'), 'go-late': () => go('tasks', 'late'),
  day: d => { day = d.id; render(); }, week: d => { day = C.add(day, +d.n); render(); }, 'period-add': d => change(s => { s.period.push({ id: 'p' + d.id, date: d.id }); }, 'انسجل', true), 'period-del': d => change(s => { s.period = s.period.filter(x => x.date !== d.id); }, 'انحذف', true), 'period-log': periodSheet, 'period-go': d => { close(); day = d.id; render(); scrollTo(0, 0); },
  month: d => { const g = st.settings.calGreg, mo = C.monthOf(day, g), to = +d.n < 0 ? C.monthOf(C.add(mo.s, -1), g) : C.monthOf(C.add(mo.s, mo.n), g); day = today >= to.s && today <= C.add(to.s, to.n - 1) ? today : to.s; render(); }, 'cal-mode': d => change(s => { s.settings.calGreg = !!d.id; }), 'new-mark': () => F.marks(),
  preview: () => { preview = !preview; render(); },
  item: d => item(d.src, d.id, d.date),
  task: d => change(s => C.toggleTask(s.tasks.find(t => t.id === d.id), today)),
  habit: d => change(s => { const l = s.habitLog[today] ||= [], i = l.indexOf(d.id); i < 0 ? l.push(d.id) : l.splice(i, 1); }),
  'study-done': d => change(s => { const x = s.study.find(k => k.id === d.id); x.done = !x.done; }),
  step: d => { const [id, i] = d.id.split('|'); change(s => { const p = s.projects.find(x => x.id === id); if (i === 'x') p.done = !p.done; else p.steps[i].done = !p.steps[i].done; }); projectSheet(id); },
  'new-expense': () => F.expenses(), 'new-task': () => F.tasks(), 'new-habit': () => F.habits(), 'new-aim': () => F.aims(), 'new-event': () => F.events(), 'new-exam': () => F.events({ kind: 'exam', title: 'اختبار', count: true, date: '' }), 'new-count': () => F.events({ kind: 'occasion', count: true, date: '' }),
  'new-sched': () => F.sched(), 'new-study': d => F.study({ date: d.date && d.date >= today ? d.date : today, start: d.start || '' }), 'new-course': () => F.courses(), 'new-sub': () => F.subs(), 'new-goal': () => F.goals(), 'new-fixed': () => F.fixed(),
  'new-income': () => sheet('إيش نوع الدخل؟', '<div class="menu"><button data-a="new-monthly">كل شهر</button><button data-a="new-once">مرة وحدة</button></div>'), 'new-monthly': () => F.incomes(), 'new-once': () => F.oneoffs(),
  'new-project': () => projectForm(), 'edit-projects': d => projectForm(find('projects', d.id)), project: d => projectSheet(d.id), plan: planForm,
  course: d => courseSheet(d.id), 'new-item': d => itemForm(d.id), 'edit-item': d => itemForm(d.id, d.item),
  'pick-abs': () => { const l = attendCourses(); sheet('غبتي عن أي مادة؟', l.length ? `<div class="card rows">${l.map(c => `<button data-a="new-abs" data-id="${esc(c.id)}"><i class="swatch" style="background:${col(c.color)}"></i><span class="g">${esc(c.name)}</span></button>`).join('')}</div>` : empty('أضيفي محاضرات المادة في الجدول أول.')); },
  'new-abs': d => absForm(d.id, d.date), 'abs-log': d => absLog(d.id), 'del-abs': d => { const c = find('absences', d.id).course; change(s => s.absences = s.absences.filter(x => x.id !== d.id), 'انحذف الغياب', true); absLog(c); },
  deposit: d => money(d.id), withdraw: d => money(d.id, true), 'fix-grade': d => { const c = course(d.id), g = st.expect[d.id]; if (c && g) change(s => { const x = s.courses.find(k => k.id === d.id); x.grade = g; delete s.expect[d.id]; }, `تثبتت ${c.name}`, true); }, 'gpa-view': d => { gpaView = d.id; render(); }, 'clear-expect': d => change(s => { for (const c of s.courses) if (c.status === d.id) delete s.expect[c.id]; }, 'انمسحت التوقعات', true),
  'set-name': () => form('الاسم', [{ k: 'name', t: 'إيش نناديك؟', req: 1 }], st, o => { close(); change(s => s.name = o.name, 'انحفظ'); }),
  'set-term': () => setForm('الترم', [{ k: 'mode', t: 'الوضع', type: 'select', o: { auto: 'تلقائي حسب التواريخ', term: 'دوام', break: 'إجازة' } }, { k: 'termName', t: 'اسم الترم' }, [{ k: 'termStart', t: 'البداية', type: 'date' }, { k: 'termEnd', t: 'النهاية', type: 'date' }]], o => o.termStart && o.termEnd && o.termEnd <= o.termStart && 'نهاية الترم لازم تكون بعد بدايته.'),
  'set-sleep': () => { const o = st.settings; form('أوقات النوم', [[{ k: 'a', t: 'الدوام: تنامي', type: 'time' }, { k: 'b', t: 'وتصحي', type: 'time' }], [{ k: 'c', t: 'الإجازة: تنامي', type: 'time' }, { k: 'd', t: 'وتصحي', type: 'time' }]], { a: o.sleepTerm[0], b: o.sleepTerm[1], c: o.sleepBreak[0], d: o.sleepBreak[1] }, v => { close(); change(s => Object.assign(s.settings, { sleepTerm: [v.a, v.b], sleepBreak: [v.c, v.d] }), 'انحفظ'); }); },
  'set-money': () => setForm('الدخل والتنبيهات', [{ k: 'payday', t: 'يوم نزول الدخل', type: 'num', req: 1, min: 1, max: 31 }, { k: 'planSave', t: 'كم توفري من كل شهر؟', type: 'num', h: 'ينخصم من ميزانيتك قبل ما نحسب حدك اليومي' }, { k: 'remind', t: 'ذكريني بالاشتراك قبل كم يوم؟', type: 'num', req: 1, max: 30 }], o => !Number.isInteger(o.payday) && 'يوم النزول لازم يكون رقم صحيح.'),
  'set-gpa': () => setForm('هدف المعدل', [{ k: 'gpaTarget', t: 'المعدل المستهدف', type: 'num', max: 5 }, { k: 'gradHours', t: 'مجموع الساعات المحسوبة عند التخرج', type: 'num', max: 300, h: 'تقريبي. اسألي مرشدتك عن المواد اللي ما تدخل في المعدل' }]),
  'set-abs': () => setForm('حد الغياب', [[{ k: 'absLimit', t: 'الحد بالمية', type: 'num', req: 1, min: 1, max: 100 }, { k: 'weeks', t: 'أسابيع الدراسة', type: 'num', req: 1, min: 1, max: 30 }]]),
  'set-cats': () => form('حد كل تصنيف في الشهر', Object.entries(CATS).map(([k, v]) => ({ k, t: v[0], type: 'num' })), st.catLimits, o => { close(); change(s => s.catLimits = o, 'انحفظت الحدود'); }),
  theme: () => { change(s => s.settings.theme = s.settings.theme === 'dark' ? 'light' : 'dark'); theme(); settings(); },
  export: exportData, import: importSheet, 'do-import': doImport, copy: async () => { try { await navigator.clipboard.writeText($('#bk').value); change(s => s.lastBackup = today, 'انتسخت'); } catch { $('#bk').select(); toast('حددنا لك النص، انسخيه يدوي.'); } },
  other: () => { const t = local.get(KEY + '.other'), prev = JSON.stringify(st), rev = st.rev; try { st = C.parse(t, today); st.rev = rev; close(); theme(); save('رجعت النسخة الثانية', prev); } catch { toast('النسخة الثانية تالفة.'); } },
  wipe: () => sheet('تمسحي كل شي؟', '<p>بتنحذف كل موادك ومصروفاتك ومهامك. صدّري نسخة أول إذا ممكن تحتاجيها.</p><div class="btns"><button class="btn bad" data-a="do-wipe">امسحي كل البيانات</button><button class="btn o" data-a="close">خليها</button></div>'),
  'do-wipe': () => { const prev = JSON.stringify(st), rev = st.rev; close(); st = C.blank(today); st.rev = rev; theme(); go('today'); save('انمسحت البيانات', prev); },
  fresh: () => { st = C.blank(today); st.fresh = true; theme(); persist(); go('today'); },
  delete: () => onDelete?.()
};
for (const k of Object.keys(F)) A['edit-' + k] = d => F[k](find(k, d.id));

document.addEventListener('click', e => {
  if (e.target.id === 'sheet') return close();
  const b = e.target.closest('[data-a]'); if (!b) return;
  A[b.dataset.a]?.(b.dataset);
});
document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'form') return onSubmit?.();
  const a = digits($('#q-amount').value);
  if (!/^\d+(\.\d+)?$/.test(a) || +a <= 0 || +a > 1e7) { toast('اكتبي مبلغ أكبر من صفر.'); $('#q-amount').focus(); return; }
  const x = { id: uid(), amount: +a, title: $('#q-title').value.trim(), cat: $('#q-cat').value, date: C.now().date };
  $('#q-amount').value = $('#q-title').value = ''; document.activeElement?.blur();
  change(s => s.expenses.push(x), `انسجل ${num(x.amount)} ريال`, true);
});
document.addEventListener('change', e => {
  const t = e.target, k = t.dataset.c;
  if (k === 'expect') change(s => { if (t.value) s.expect[t.dataset.id] = t.value; else delete s.expect[t.dataset.id]; });
  if (k === 'catf') { catF = t.value; $('#log').innerHTML = logRows(); }
  if (k === 'areaf') { areaF = t.value; render(); }
});
document.addEventListener('input', e => { if (e.target.id === 'search') { search = e.target.value.trim(); $('#log').innerHTML = logRows(); } });
addEventListener('hashchange', () => st && TABS[location.hash.slice(1)] && go(location.hash.slice(1)));
// نافذتين مفتوحة على نفس الجهاز
addEventListener('storage', e => { if (e.key === KEY && e.newValue && st) { try { if (JSON.parse(e.newValue).rev > st.rev) adopt(e.newValue); } catch { } } });
document.addEventListener('visibilitychange', () => !document.hidden && clock());

// ---------- البداية ----------
clock(); setInterval(clock, 5000);
try { const s = local.get(); if (s) st = C.parse(s, today); } catch { local.set(local.get(), KEY + '.other'); }
theme();
if (st) go(location.hash.slice(1) || 'today');
else if (!window.claude?.use) welcome();
connect();
if (!window.claude?.use && 'serviceWorker' in navigator && location.protocol.startsWith('http')) {
  // لما ينزل تحديث نعيد فتح الصفحة مرة وحدة، إلا إذا في نموذج مفتوح
  if (navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', () => { if (!$('#sheet').open && !$('#q-amount')?.value) location.reload(); }, { once: true });
  navigator.serviceWorker.register('sw.js').catch(() => { });
}
}
