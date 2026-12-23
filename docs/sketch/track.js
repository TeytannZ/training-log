// Which workout comes now? It never depends on the weekday, only on what you really did.
// history: [{day, w}] with day 0 = today, -1 = yesterday. dow: 0 = Sunday.
const TRACK = (() => {
  const MUS = { 'ك': 'udl', 'ع': 'ud', 'د': 'u', 'ح': 'd', 'س': 'l', 'ر': 'l' }; // u pushing, d pulling, l legs
  const same = (a, b) => [...MUS[a]].some(x => MUS[b].includes(x));
  const list = plan => [...new Set(plan.replace(/-/g, ''))];
  const LONG = 21, LATE = 5;
  const now = (plan, hist, dow) => {
    const W = list(plan), goal = plan.replace(/-/g, '').length, h = [...hist].sort((a, b) => a.day - b.day);
    const last = w => { let d = -1e9; h.forEach((x, i) => { if (x.w === w) d = x.day + i / 1e4; }); return d; };
    // the workout you did longest ago, so nothing is lost when days are missed, swapped or skipped
    const w = W.reduce((a, b) => last(b) < last(a) ? b : a), l = h.at(-1), n = h.filter(x => x.day >= -dow).length;
    const gap = l ? -l.day : null, clear = h.reduce((m, x) => same(x.w, w) ? Math.max(m, x.day + 2) : m, 0);
    const o = { w, n, goal, gap, last: l && l.w, light: false, next: Math.max(clear, gap === 0 ? 1 : 0) };
    if (!l) o.k = 'new'; else if (gap === 0) o.k = 'done'; else if (gap >= LONG) { o.k = 'back'; o.light = true; }
    else if (clear > 0) o.k = 'rest'; else if (n >= goal) o.k = 'full'; else o.k = gap >= LATE ? 'late' : 'go';
    return o;
  };
  // one workout a day, never in the future
  const can = (hist, day) => day <= 0 && !hist.some(x => x.day === day);
  const ago = d => d === 0 ? 'اليوم' : d === 1 ? 'أمس' : d === 2 ? 'قبل يومين' : d <= 10 ? `قبل ${d} أيام` : d < 14 ? `قبل ${d} يوماً` : d < 21 ? 'قبل أسبوعين' : d < 28 ? 'قبل 3 أسابيع' : d < 60 ? 'قبل شهر تقريباً' : 'قبل شهرين أو أكثر';
  const soon = d => d <= 0 ? 'اليوم' : d === 1 ? 'غداً' : 'بعد غد';
  return { now, can, same, list, ago, soon };
})();
