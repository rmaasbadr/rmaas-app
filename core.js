// منطق التطبيق: تواريخ، معدل، ميزانية، غياب، مهام. بدون واجهة، عشان ينفع للاختبار لحاله.
(function (root) {
  const TZ = 'Asia/Riyadh';
  const pad = n => String(n).padStart(2, '0');
  const D = s => new Date(s + 'T12:00:00Z');
  const S = d => d.toISOString().slice(0, 10);

  // ---------- التاريخ والوقت بتوقيت السعودية ----------
  function now(ms = Date.now()) {
    const p = {};
    for (const x of new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(ms)) p[x.type] = x.value;
    return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
  }
  const add = (s, n) => { const d = D(s); d.setUTCDate(d.getUTCDate() + n); return S(d); };
  const diff = (a, b) => Math.round((D(b) - D(a)) / 864e5);
  const dow = s => D(s).getUTCDay(); // 0 = الأحد
  const weekStart = s => add(s, -dow(s));
  const dim = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
  const mins = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const hhmm = n => `${pad(Math.floor(n / 60))}:${pad(n % 60)}`;
  // نفس اليوم من شهر ثاني، وإذا الشهر أقصر ناخذ آخر يوم فيه
  function addMonths(s, n, day) {
    const [y, m, d] = s.split('-').map(Number), t = y * 12 + (m - 1) + n;
    const yy = Math.floor(t / 12), mm = t % 12 + 1;
    return `${yy}-${pad(mm)}-${pad(Math.min(day || d, dim(yy, mm)))}`;
  }

  // ---------- الهجري (أم القرى) ----------
  const hf = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' }), hc = new Map();
  function hijri(s) {
    if (!hc.has(s)) { const p = {}; for (const x of hf.formatToParts(D(s))) p[x.type] = parseInt(x.value, 10); hc.set(s, { d: p.day, m: p.month, y: p.year }); }
    return hc.get(s);
  }
  // بداية ونهاية الشهر اللي فيه التاريخ، هجري أو ميلادي
  function monthOf(s, greg) {
    if (greg) { const [y, m] = s.split('-').map(Number); return { s: `${y}-${pad(m)}-01`, n: dim(y, m) }; }
    const a = add(s, 1 - hijri(s).d);
    return { s: a, n: hijri(add(a, 29)).d === 1 ? 29 : 30 };
  }

  // ---------- المعدل (من 5) ----------
  const POINTS = { 'A+': 5, 'A': 4.75, 'B+': 4.5, 'B': 4, 'C+': 3.5, 'C': 3, 'D+': 2.5, 'D': 2, 'F': 1 };
  const letter = m => m >= 95 ? 'A+' : m >= 90 ? 'A' : m >= 85 ? 'B+' : m >= 80 ? 'B' : m >= 75 ? 'C+' : m >= 70 ? 'C' : m >= 65 ? 'D+' : m >= 60 ? 'D' : 'F';
  // extra: درجات متوقعة {courseId: 'A'}
  function gpa(courses, extra = {}) {
    let h = 0, p = 0;
    for (const c of courses) {
      const g = c.grade || extra[c.id];
      if (c.noGpa || !(g in POINTS)) continue;
      h += +c.hours; p += c.hours * POINTS[g];
    }
    return { hours: h, points: p, value: h ? p / h : null };
  }
  // المعدل المعتمد: درجات الترم ما تدخل فيه إلا لما تنزل كل درجات نفس الترم
  const openTerms = courses => new Set(courses.filter(c => c.term && !c.noGpa && !c.grade && c.status !== 'done').map(c => c.term));
  function official(courses) { const o = openTerms(courses); return gpa(courses.filter(c => !o.has(c.term))); }
  // متوسط النقاط المطلوب في الساعات الباقية للوصول للهدف
  function needed(cur, target, totalHours) {
    const left = totalHours - cur.hours;
    if (left <= 0) return null;
    return { left, avg: (target * totalHours - cur.points) / left };
  }

  // ---------- المالية ----------
  function cycle(date, payday) {
    const [y, m] = date.split('-').map(Number);
    let s = `${y}-${pad(m)}-${pad(Math.min(payday, dim(y, m)))}`;
    if (s > date) s = addMonths(s, -1, payday);
    return { s, e: add(addMonths(s, 1, payday), -1) };
  }
  // كل مواعيد تجديد الاشتراك بين تاريخين
  function renewals(sub, from, to) {
    const out = [], step = sub.period === 'year' ? 12 : 1, day = +sub.next.slice(8);
    if (sub.status === 'cancelled' || sub.status === 'paused' || sub.status === 'cancelling') return out;
    for (let i = 0; i < 600; i++) {
      const d = addMonths(sub.next, i * step, day);
      if (d > to) break;
      if (d >= from) out.push(d);
    }
    return out;
  }
  function nextRenewal(sub, today) {
    if (sub.status !== 'active') return null;
    const step = sub.period === 'year' ? 12 : 1, day = +sub.next.slice(8);
    let d = sub.next;
    for (let i = 1; d < today && i < 600; i++) d = addMonths(sub.next, i * step, day);
    return d;
  }
  const sar = s => s.cost * (s.currency === 'SAR' ? 1 : +s.rate || 0);
  function subsTotal(subs) {
    let month = 0;
    for (const s of subs) if (s.status === 'active') month += s.period === 'year' ? sar(s) / 12 : sar(s);
    return { month, year: month * 12 };
  }
  const sum = (a, f) => a.reduce((t, x) => t + (+f(x) || 0), 0);
  function budget(st, today) {
    const { s, e } = cycle(today, st.settings.payday);
    const days = diff(s, e) + 1;
    const ts = st.settings.trackStart && st.settings.trackStart > s ? (st.settings.trackStart > today ? today : st.settings.trackStart) : s;
    const income = sum(st.incomes, x => x.amount);
    const extra = sum(st.oneoffs.filter(x => x.date >= ts && x.date <= e), x => x.amount);
    const fixed = sum(st.fixed, x => x.amount);
    const subs = sum(st.subs.filter(x => x.fromBudget), x => sar(x) * renewals(x, s, e).length);
    const put = sum(st.saveLog.filter(x => x.fromBudget && x.amount > 0 && x.date >= s && x.date <= e), x => x.amount);
    const saving = Math.max(+st.settings.planSave || 0, put);
    const net = income - fixed - subs - saving;
    const tracked = diff(ts, e) + 1;
    const total = net * tracked / days + extra;
    const ex = st.expenses.filter(x => x.date >= ts && x.date <= e);
    const spent = sum(ex, x => x.amount);
    const todaySpent = sum(ex.filter(x => x.date === today), x => x.amount);
    const daysLeft = diff(today, e) + 1;
    const todayLimit = Math.max(0, (total - (spent - todaySpent)) / daysLeft);
    const ws = weekStart(today);
    const base = Math.max(0, net / days);
    const cats = {};
    for (const x of ex) cats[x.cat] = (cats[x.cat] || 0) + +x.amount;
    return {
      s, e, ts, days, daysLeft, partial: ts > s, income, extra, fixed, subs, saving, net, total, spent, left: total - spent,
      todaySpent, todayLimit, todayLeft: todayLimit - todaySpent, base, week: base * 7,
      weekSpent: sum(st.expenses.filter(x => x.date >= ws && x.date <= add(ws, 6)), x => x.amount), cats
    };
  }
  const goalSaved = (st, id) => sum(st.saveLog.filter(x => x.goal === id), x => x.amount);

  // ---------- الجدول ----------
  function inTerm(st, date) {
    const o = st.settings;
    if (o.mode === 'term') return true;
    if (o.mode === 'break') return false;
    return !!(o.termStart && date >= o.termStart && (!o.termEnd || date <= o.termEnd));
  }
  function dayItems(st, date, forceTerm) {
    const term = forceTerm || inTerm(st, date), w = dow(date), out = [];
    for (const x of st.sched) {
      if (!x.days.includes(w)) continue;
      if (x.when === 'term' && !term) continue;
      if (x.when === 'break' && term) continue;
      out.push({ src: 'sched', id: x.id, kind: x.kind, title: x.title, course: x.course, place: x.place, start: x.start, end: x.end });
    }
    for (const x of st.events) if (x.date === date) out.push({ src: 'events', id: x.id, kind: x.kind, title: x.title, course: x.course, place: x.place, start: x.start || '', end: x.end || '' });
    for (const x of st.study) if (x.date === date) out.push({ src: 'study', id: x.id, kind: 'study', title: x.title, course: x.course, start: x.start || '', end: x.end || '', done: x.done });
    for (const x of st.bdays || []) { const n = nextBirthday(x, date); if (n.exact && !n.expected && n.date === date) out.push({ src: 'bdays', id: x.id, kind: 'bday', title: 'ميلاد ' + x.name, start: '', end: '' }); }
    return out.sort((a, b) => (a.start || '00').localeCompare(b.start || '00'));
  }
  // الفراغات (45 دقيقة أو أكثر) بين أول وآخر شي في اليوم
  function gaps(items) {
    const t = items.filter(x => x.start && x.end), out = [];
    let end = null;
    for (const x of t) {
      if (end !== null && mins(x.start) - end >= 45) out.push({ start: hhmm(end), end: x.start, min: mins(x.start) - end });
      end = Math.max(end ?? 0, mins(x.end));
    }
    return out;
  }

  // ---------- الغياب ----------
  function absence(st, courseId) {
    const ses = st.sched.filter(x => x.kind === 'lecture' && x.course === courseId);
    const count = sum(ses, x => x.days.length);
    const weekly = sum(ses, x => (mins(x.end) - mins(x.start)) * x.days.length);
    const log = st.absences.filter(x => x.course === courseId);
    const missed = sum(log, x => x.min);
    const { weeks, absLimit } = st.settings;
    const r = { times: log.length, missed, weekly, count, pct: null, leftTimes: null, state: 'unset' };
    if (weeks > 0 && absLimit > 0 && weekly > 0) {
      const total = weekly * weeks, max = total * absLimit / 100;
      r.pct = missed / total * 100;
      r.leftTimes = Math.max(0, Math.floor((max - missed) / (weekly / count) + 1e-9));
      r.state = missed > max ? 'over' : missed >= max * 0.7 ? 'near' : 'ok';
    }
    return r;
  }

  // ---------- أعياد الميلاد ----------
  // b: {d, m, y} واليوم والسنة اختيارية. 29 فبراير يصير 28 في السنة العادية
  function nextBirthday(b, today) {
    const at = y => `${y}-${pad(b.m)}-${pad(Math.min(b.d || dim(y, b.m), dim(y, b.m)))}`;
    let y = Math.max(+today.slice(0, 4), +b.y || 0);
    if (at(y) < today) y++;
    const age = b.y && y > b.y ? y - b.y : null;
    return { date: at(y), age, exact: !!b.d, expected: !!b.y && (b.d ? at(+b.y) > today : at(+b.y) >= today) };
  }
  const SIGNS = [[20, 'الدلو'], [19, 'الحوت'], [21, 'الحمل'], [20, 'الثور'], [21, 'الجوزاء'], [21, 'السرطان'], [23, 'الأسد'], [23, 'العذراء'], [23, 'الميزان'], [23, 'العقرب'], [22, 'القوس'], [22, 'الجدي']];
  const sign = (d, m) => d >= SIGNS[m - 1][0] ? SIGNS[m - 1][1] : SIGNS[(m + 10) % 12][1];

  // ---------- الدورة ----------
  // كل تاريخ خارج رمضان هو بداية دورة، وكل تاريخ في رمضان هو يوم فطر
  function periods(st) {
    const dates = [...new Set(st.period.map(x => x.date))].sort(), starts = [], ram = {}, info = {};
    let runStart = null;
    for (const d of dates) {
      const h = hijri(d), fast = h.m === 9;
      // أيام رمضان المتتالية دورة وحدة، تبدأ من أول يوم فيها
      if (runStart === null || diff(runStart, d) > 10) {
        starts.push({ date: d, gap: runStart ? diff(runStart, d) : null }); runStart = d;
      }
      if (fast) (ram[h.y] ||= []).push(d);
      info[d] = { fast, y: h.y, gap: starts.at(-1).date === d ? starts.at(-1).gap : null };
    }
    for (const y in ram) ram[y].forEach((d, i) => { info[d].n = i + 1; info[d].of = ram[y].length; });
    const last = starts.slice(-6).map(x => x.gap).filter(Boolean);
    return { info, starts, ram, avg: last.length ? Math.round(sum(last, x => x) / last.length) : null, count: last.length };
  }
  // ملف إضافة: يزيد على البيانات الموجودة بدون ما يمسح شي
  function merge(st, o) {
    let n = 0;
    for (const k of LISTS) for (const x of Array.isArray(o[k]) ? o[k] : []) {
      if (!x || typeof x !== 'object' || !x.id || ('date' in x && !/^\d{4}-\d\d-\d\d$/.test(x.date))) throw new Error('bad item');
      if (st[k].some(y => y.id === x.id || (k === 'period' && y.date === x.date))) continue;
      st[k].push(x); n++;
    }
    return n;
  }

  // ---------- المهام ----------
  function nextDue(due, repeat, today) {
    let d = due || today, i = 0;
    const base = d;
    do {
      i++;
      d = repeat === 'day' ? add(base, i) : repeat === 'week' ? add(base, i * 7) : addMonths(base, i);
    } while (d <= today && i < 5000);
    return d;
  }
  function toggleTask(t, today) {
    if (t.repeat && t.repeat !== 'none') {
      if (t.last === today) { t.due = t.prevDue || today; t.last = t.prevLast || null; delete t.prevDue; delete t.prevLast; }
      else { t.prevDue = t.due || today; t.prevLast = t.last || null; t.due = nextDue(t.due, t.repeat, today); t.last = today; }
    } else t.done = t.done ? null : today;
    return t;
  }
  const doneOn = (t, d) => t.done === d || t.last === d;
  function taskState(t, today) {
    if (t.done) return 'done';
    if (t.last === today) return 'done';
    if (!t.due) return 'open';
    return t.due < today ? 'late' : t.due === today ? 'today' : 'next';
  }
  function progress(st, today) {
    let n = 0, d = 0;
    for (const t of st.tasks) {
      if (doneOn(t, today)) { n++; d++; }
      else if (!t.done && t.due && t.due <= today) n++;
    }
    for (const h of st.habits) { n++; if ((st.habitLog[today] || []).includes(h.id)) d++; }
    for (const s of st.study) if (s.date === today) { n++; if (s.done) d++; }
    return { n, d, pct: n ? Math.round(d / n * 100) : null };
  }
  function streak(st, id, today) {
    const has = d => (st.habitLog[d] || []).includes(id);
    let d = has(today) ? today : add(today, -1), n = 0;
    while (has(d)) { n++; d = add(d, -1); }
    return n;
  }

  // ---------- البيانات ----------
  const LISTS = ['courses', 'sched', 'events', 'projects', 'study', 'absences', 'incomes', 'oneoffs', 'fixed', 'expenses', 'goals', 'saveLog', 'subs', 'tasks', 'habits', 'aims', 'bdays', 'marks', 'period'];
  function blank(today) {
    const st = { v: 1, rev: 0, name: '', settings: { theme: 'light', mode: 'auto', termName: '', termStart: '', termEnd: '', weeks: null, absLimit: null, gpaTarget: null, gradHours: null, sleepTerm: ['', ''], sleepBreak: ['', ''], payday: 1, planSave: null, trackStart: today, remind: 5 }, expect: {}, habitLog: {}, catLimits: {}, lastBackup: '' };
    for (const k of LISTS) st[k] = [];
    return st;
  }
  // يقبل ملف النسخة الاحتياطية فقط إذا شكله صحيح
  function parse(text, today) {
    const o = JSON.parse(text);
    if (!o || typeof o !== 'object' || o.v !== 1 || !o.settings) throw new Error('bad file');
    const b = blank(today), st = { ...b, ...o, settings: { ...b.settings, ...o.settings } };
    for (const k of LISTS) if (!Array.isArray(st[k])) throw new Error('bad list ' + k);
    return st;
  }

  root.Core = { hijri, monthOf, now, add, diff, dow, weekStart, mins, hhmm, addMonths, POINTS, letter, gpa, official, openTerms, needed, cycle, renewals, nextRenewal, sar, subsTotal, sum, budget, goalSaved, inTerm, dayItems, gaps, absence, periods, merge, nextBirthday, sign, dim, nextDue, toggleTask, doneOn, taskState, progress, streak, blank, parse, LISTS };
})(globalThis);
