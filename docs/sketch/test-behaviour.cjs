// node test-behaviour.cjs [round,update,machine,guide,days,once,muscles,finish,asks,no 3D,light,dark]   needs Playwright and index.html
const { chromium } = require('playwright');
const S = __dirname;
(async () => {
  const b = await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const ok = (n, x) => console.log(x ? 'PASS' : 'FAIL', n);
  const mk = async (o = {}) => {
    const p = await (await b.newContext({ viewport: { width: 390, height: 800 }, ...o })).newPage();
    p.setDefaultTimeout(4000);
    p.on('pageerror', e => console.log('ERR', e.message));
    await p.goto('file://' + S + '/index.html');
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
    if(await p.isVisible('.iend .go').catch(()=>0)) await p.click('.iend .go'); else if (o.intro!==1) await p.click('.skp');
    return p;
  };
  const T = (p, q) => p.$eval(q, e => e.textContent.trim());
  const calm = { reducedMotion: 'reduce' };

  const round = async () => {
    const p = await mk(calm);
    await p.selectOption('#sc', 'has');
    await p.click('nav [data-v=learn]');
    await p.click('[data-a=round]');
    ok('cannot continue before choosing', await p.$eval('[data-a=check]', e => e.disabled));
    const q1 = await T(p, '.quiz');
    await p.click('[data-y="1"]');
    ok('nothing revealed after choosing', !(await p.$('.vd')));
    await p.click('[data-y="2"]');
    ok('answer can be changed', await p.$eval('[data-y="2"]', e => e.ariaChecked === 'true') && await p.$eval('[data-y="1"]', e => e.ariaChecked === 'false'));
    await p.click('[data-a=check]');
    ok('wrong answer is shown as wrong', (await T(p, '.vd')).includes('ليس صحيحاً'));
    const seen = new Set([q1]); for (let i = 0; i < 2; i++) { await p.click('[data-a=qnext]'); seen.add(await T(p, '.quiz')); await p.click('[data-a=idk]'); }
    await p.click('[data-a=qnext]');
    ok('summary has 3 points', (await p.$$('.rc li')).length === 3);
    let txt = await T(p, '.rcp h1');
    ok('says round 1 of 7 is finished', txt === 'أنهيت الجولة 1 من 7');
    ok('button promises new questions', (await T(p, '#full .go')).includes('أسئلة جديدة'));
    let dup = 0, back = false;
    for (let r = 0; r < 6; r++) { await p.click('#full [data-a=round]'); for (let i = 0; i < 3; i++) { const q = await T(p, '.quiz'); if (seen.has(q)) dup++; seen.add(q); await p.click('[data-a=idk]'); await p.click('[data-a=qnext]'); } }
    ok('seven rounds never repeat a question', dup === 0);
    ok('says every round is finished', (await T(p, '.rcp h1')).includes('كل الجولات'));
    await p.click('#full .go');
    ok('then offers the ones you got wrong', (await T(p, '.rnd .go')).includes('أخطائي'));
    await p.click('.rnd .go'); back = true;
    for (let i = 0; i < 3; i++) { if (!seen.has(await T(p, '.quiz'))) back = false; await p.click('[data-a=idk]'); await p.click('[data-a=qnext]'); }
    ok('review repeats old questions', back);
    await p.click('#full .go'); await p.click('.rnd .go');
    await p.keyboard.press('Escape');
    ok('Escape closes', await p.$eval('#full', e => e.hidden));
  };

  const update = async () => {
    const p = await mk(calm);
    await p.selectOption('#sc', 'has');
    await p.click('[data-a=start]');
    ok('warm-up comes first', (await T(p, '#m')).includes('سخّن جسمك أولاً'));
    await p.click('[data-a=skipw]'); ok('skipping gives the reason', (await T(p, '#sheet')).includes('32 دراسة')); await p.click('#sheet .q');
    ok('light set at 40%', (await T(p, '.wu')).includes('25')); await p.click('[data-a=wdone]');
    ok('light set at 80%', (await T(p, '.wu')).includes('50')); await p.click('[data-a=wdone]');
    ok('then the real weight', (await T(p, '.step')).includes('62.5'));
    await p.selectOption('#sc', 'upd');
    ok('update hidden during a workout', !(await T(p, '#sheet')).includes('التحديث'));
    await p.click('#sheet .go');
    for (let i = 0; i < 20 && !(await p.$('[data-a=fin]')); i++) { if (await p.isVisible('[data-a=wdone]')) await p.click('[data-a=wdone]'); await p.click('[data-a=done]'); if (await p.isVisible('[data-a=skip]')) await p.click('[data-a=skip]'); }
    await p.click('[data-a=fin]');
    await p.waitForTimeout(500);
    ok('update appears after the workout', (await T(p, '#sheet')).includes('التحديث جاهز'));
    await p.click('#sheet .q');
    ok('finished day is ticked', (await T(p, '#m')).includes('أنهيت تمرينك'));
  };

  const machine = async () => {
    const p = await mk(calm);
    await p.selectOption('#sc', 'has');
    for (const s of ['[data-a=start]', '[data-a=wgo]', '[data-a=go]']) await p.click(s);
    await p.click('[data-a=busy]'); await p.click('[data-a=bnow]');
    ok('busy: the next exercise comes first', (await T(p, '#m h1')) === 'سحب أرضي');
    for (let i = 0; i < 4; i++) { if (await p.isVisible('[data-a=wdone]')) await p.click('[data-a=wdone]'); if (await p.isVisible('[data-a=done]')) { await p.click('[data-a=done]'); await p.click('[data-a=skip]'); } if ((await T(p, '#m h1')) === 'بنش برس') break; }
    ok('busy: then the first one returns', (await T(p, '#m h1')) === 'بنش برس');
    await p.click('[data-a=busy]'); await p.click('[data-a=gone]'); await p.click('[data-a=useit]'); await p.keyboard.press('Escape');
    ok('missing: replacement takes its place', (await T(p, '#m h1')) === 'بنش بالدمبل');
    ok('missing: replacement starts light', (await T(p, '.step')).startsWith('−5'));
  };
  const guide = async () => {
    const p = await mk();
    for (const s of ['[data-x="0"]', '[data-a=nq]', '[data-x="0"]', '[data-x="0"]', '[data-a=take]', '[data-a=start]', '[data-a=wgo]', '[data-a=go]']) await p.click(s);
    ok('the lesson never opens by itself', await p.$eval('#full', e => e.hidden));
    await p.click('.how.new');
    const a = await T(p, '.tx'), px = () => p.$eval('#g3', c => c.toDataURL().length + c.toDataURL().slice(-3000));
    const p1 = await px(); await p.waitForTimeout(500); ok('the picture really moves', p1 !== await px());
    await p.waitForTimeout(8600);
    ok('guide plays by itself', a !== await T(p, '.tx'));
    await p.click('[data-a=pp]');
    const c = await T(p, '.tx'); await p.waitForTimeout(200); const p2 = await px();
    await p.waitForTimeout(9200);
    ok('pause holds', c === await T(p, '.tx'));
    await p.click('[data-a=ch1]');
    ok('mistakes open on a wrong example', (await T(p, '#chip')) === 'خطأ شائع' && !!(await p.$('.stage.bad2')));
    await p.click('[data-a=pnext]');
    ok('and the right way follows', (await T(p, '#chip')) === 'الصحيح' && !!(await p.$('.stage.ok2')));
    console.log('   frame cost here (software drawing), ms:', await p.evaluate(() => new Promise(r => { let n = 0, t = performance.now(); const f = () => ++n < 40 ? requestAnimationFrame(f) : r(Math.round((performance.now() - t) / 40)); f(); })));
  };
  const nogl = async () => {
    const x = await b.newContext({ viewport: { width: 390, height: 800 } }), p = await x.newPage(); let er = 0; p.setDefaultTimeout(4000); p.on('pageerror', e => { er++; console.log('ERR', e.message); });
    await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return /webgl/.test(k) ? null : g.call(this, k, ...a); }; });
    await p.goto('file://' + S + '/index.html'); await p.waitForTimeout(600); await p.click('.iend .go'); await p.selectOption('#sc', 'has'); await p.click('nav [data-v=plan]'); await p.click('.dx [data-h=bench]'); await p.waitForTimeout(400);
    ok('without 3D support the written steps still work', !er && (await T(p, '.tx')).length > 5 && (await T(p, '.stage')).includes('المكتوبة'));
  };

  const days = async () => {
    const p = await mk(calm), sc = k => p.selectOption('#sc', k), body = async () => (await T(p, '#bar')) + ' ' + (await T(p, '#m'));
    await sc('has'); let t = await body();
    ok('today shows the date', t.includes('الأربعاء') && t.includes('23') && t.includes('ديسمبر'));
    ok('and which workout of the week', t.includes('التمرين 3 من 4 هذا الأسبوع') && t.includes('علوي'));
    await sc('late'); t = await body(); ok('missed days: continues, no blame', t.includes('نكمل من حيث توقفت') && t.includes('علوي'));
    await sc('back'); t = await body(); ok('a month away: says weights are lighter', t.includes('خفّفنا أوزانك'));
    await p.click('[data-a=start]'); await p.click('[data-a=skipw]'); await p.click('#sheet .q'); await p.click('[data-a=wdone]'); await p.click('[data-a=wdone]');
    ok('and they really are (62.5 to 57.5)', (await T(p, '.step')).includes('57.5'));
    await sc('rest'); t = await body(); ok('same muscles yesterday: rest, and when next', t.includes('راحة') && t.includes('غداً'));
    await p.click('[data-a=on]'); ok('but you can still train', (await T(p, '#foot')).includes('ابدأ التمرين'));
    await sc('has'); await p.click('[data-a=chg]'); await p.click('[data-wo="س"]'); ok('order can be changed', (await T(p, '#m h1')) === 'سفلي');
    await sc('has'); await p.click('[data-a=chg]'); await p.click('#sheet [data-a=lazy]'); ok('can choose rest', (await T(p, '#m h1')) === 'راحة');
    await sc('has'); await p.click('[data-a=chg]'); await p.click('#sheet [data-a=logp]'); await p.click('[data-lg="-1"]'); await p.click('[data-lw="ع"]'); t = await body();
    ok('a forgotten workout moves the plan on', (await T(p, '#m h1')) === 'سفلي' && t.includes('4 من 4'));
    await p.click('nav [data-v=plan]'); ok('and is ticked in the week', (await p.$$('.pl.dn')).length === 3);
    ok('no red anywhere for missed days', !(await p.$('.bell .r')));
  };
  const once = async () => {
    const p = await mk(calm), sc = k => p.selectOption('#sc', k), h1 = () => T(p, '#m h1');
    await sc('done'); const acts = await p.$$eval('#app [data-a]', e => e.map(x => x.dataset.a));
    ok('after today\'s workout no second one can start', !acts.some(a => ['start', 'chg', 'on', 'cont'].includes(a)));
    await p.click('[data-a=why2]'); ok('and the reason is one tap away', (await T(p, '#sheet')).includes('23 رجلاً')); await p.click('#sheet .go');
    await p.click('[data-a=add]'); ok('what is already logged today is not offered again', !(await p.$('[data-ad=bench]')));
    await p.click('[data-ad=dead]'); await p.click('[data-a="aw+"]'); await p.click('[data-a=addok]');
    ok('a forgotten exercise joins today, still one workout', (await T(p, '#m')).includes('أضفنا ديدلفت') && (await T(p, '.cnt')).includes('3 من 4'));
    await sc('has'); await p.click('[data-a=start]'); await p.click('[data-a=wgo]'); await p.click('[data-a=go]'); await p.click('[data-a=wdone]'); await p.click('[data-a=wdone]'); await p.click('[data-a=done]'); await p.click('[data-a=skip]');
    await p.click('[data-a=menu]'); await p.click('#sheet [data-a=finish]'); await p.click('[data-a=fin]');
    ok('stopped early: counted, and can be continued', (await T(p, '.cnt')).includes('3 من 4') && !!(await p.$('[data-a=cont]')));
    await p.click('[data-a=cont]'); ok('continuing opens only what is left', (await h1()) === 'سحب أرضي' && (await T(p, '#bar')).includes('1 من 3'));
    await p.click('[data-a=menu]'); await p.click('#sheet [data-a=finish]'); await p.click('[data-a=fin]');
    ok('continuing never loses or doubles the day', (await T(p, '.cnt')).includes('3 من 4'));
    await sc('late'); await p.click('.msg .ln');
    ok('five weeks to choose from, future days closed', (await p.$$('.c5 [data-lg],.c5 i')).length === 35 && !(await p.$$eval('[data-lg]', e => e.some(x => +x.dataset.lg > 0))));
    ok('a day with a workout cannot take another', (await p.$$('.c5 i.t')).length > 0 && !(await p.$('[data-lg="-7"]')));
    await p.click('[data-lg="-2"]'); await p.click('[data-lw="ع"]'); ok('a forgotten day moves the plan on', (await h1()) === 'سفلي');
    await p.click('[data-a=unlog]'); ok('and can be undone', (await h1()) === 'علوي');
  };
  const muscles = async () => {
    const p = await mk(calm); await p.selectOption('#sc', 'has');
    const r = await p.evaluate(() => { const { L, mm, MN } = TESTS, o = { bad: [], ex: 0, few: [] };
      for (const k of Object.keys(L)) { o.ex++; const g = mm([k]); if (!g[0].length) o.bad.push(k); if (g.flat().length < 3) o.few.push(k); for (const x of g.flat()) if (!MN[x] || !B3.MUS[x]) o.bad.push(k + ' ' + x); }
      return o; });
    ok(`all ${r.ex} exercises have muscles, and every one is drawn and has an Arabic name`, !r.bad.length && !r.few.length);
    ok('a muscle keeps its place on the body in every position', await p.evaluate(() => { const { L, heatOf } = TESTS; return Object.keys(L).every(k => { const m = MV[k], f = t => { const P = MV.mix(m.A, m.B, t); return MV.lines(P, B3.solve(P), m.show, heatOf(m)).filter(x => x.part).flatMap(x => [...x.r]); }; const a = f(0), near = b => b.length === a.length && b.every((v, i) => Math.abs(v - a[i]) < .004); return a.length > 1000 && near(f(.5)) && near(f(1)); }); }));
    ok('steadying muscles are striped, not only another colour', await p.evaluate(() => { const m = MV.bench, k = B3.solve(m.A), h = MV.lines(m.A, k, m.show, TESTS.heatOf(m)).find(x => x.ht).ht; return h.find(x => x[0] === 'rc')[2] === 1 && h.find(x => x[0] === 'chest')[2] === 0; }));
    await p.click('nav [data-v=plan]'); await p.click('.dx [data-h=bench]'); for (let i = 0; i < 9 && !(await p.isVisible('#fb')); i++) await p.click('[data-a=pnext]');
    ok('the lesson has a muscle page, front and back, with names', (await T(p, '.tx')).includes('الصدر') && (await T(p, '.tx')).includes('خلف الذراع'));
  };
  // the last set goes straight to one finish screen that says what was done
  const finish = async () => {
    const p = await mk(calm); await p.selectOption('#sc', 'has'); for (const s of ['[data-a=start]', '[data-a=wgo]', '[data-a=go]']) await p.click(s);
    for (let i = 0; i < 30 && !(await p.$('[data-a=fin]')); i++) { if (await p.isVisible('[data-a=wdone]')) await p.click('[data-a=wdone]'); else if (await p.isVisible('[data-a=skip]')) await p.click('[data-a=skip]'); else await p.click('[data-a=done]'); }
    ok('the last set opens the finish screen at once', (await T(p, '#m h1')) === 'أنهيت تمرين اليوم' && !(await T(p, '#app')).includes('آخر مجموعة'));
    ok('it lists everything done today', (await p.$$('.did button')).length === 4 && (await T(p, '.did button')).includes('3 مجموعات، 8 تكرارات'));
    await p.click('[data-fx="3"]'); await p.click('[data-fs="1-"]'); await p.click('#sheet .go');
    ok('any set can be corrected there', (await T(p, '.did button:last-child')).includes('12 ثم 11'));
    await p.click('[data-a=unfin]'); ok('and the last tap can be taken back', (await T(p, '#foot')).includes('أنهيت المجموعة 2'));
    await p.click('[data-a=done]'); await p.click('[data-a=fin]'); ok('then today is ticked', (await T(p, '.cnt')).includes('3 من 4'));
  };
  const asks = async () => {
    const p = await mk(calm), work = async () => { for (const s of ['[data-a=start]', '[data-a=wgo]', '[data-a=go]']) await p.click(s); };
    for (const s of ['[data-x="0"]', '[data-a=nq]', '[data-x="0"]', '[data-x="0"]', '[data-a=take]']) await p.click(s);
    await work(); await p.click('[data-a=done]');
    ok('first time: asks how the weight was', !!(await p.$('[data-e]')));
    await p.click('[data-e="2"]'); await p.click('[data-a=skip]'); await p.click('[data-a=done]');
    ok('weight found: never asks again', !(await p.$('[data-e]')));
    await p.selectOption('#sc', 'has'); await p.click('[data-a=start]');
    ok('no question before the workout', !(await p.isVisible('#sheet')));
    await p.click('[data-a=wgo]'); await p.click('[data-a=go]'); await p.click('[data-a=wdone]'); await p.click('[data-a=wdone]'); await p.click('[data-a=done]');
    ok('known weight: nothing is asked', !(await p.$('[data-e]')));
    await p.click('[data-a=skip]'); await p.click('[data-a=home]'); await p.click('[data-v=me]'); await p.click('[data-a=tut]'); ok('lesson offer can be turned off', (await p.$eval('[data-a=tut]', e => e.ariaChecked)) === 'false');
  };

  const lum = c => {
    const v = c.map(x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; });
    return .2126 * v[0] + .7152 * v[1] + .0722 * v[2];
  };
  const contrast = async cs => {
    const p = await mk({ ...calm, colorScheme: cs });
    const low = [];
    const chk = async (l, n) => {
      const r = await p.evaluate(() => {
        const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
        const rgb = c => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data]; };
        const out = [], w = document.createTreeWalker(document.querySelector('#app'), 4);
        while (w.nextNode()) {
          const e = w.currentNode.parentElement, t = w.currentNode.textContent.trim();
          if (!t || !e.offsetParent || e.closest('svg,.ph,.pl i,[disabled],.iend .go')&&!0) continue;
          let k = e, bg = [0, 0, 0, 0];
          while (k && bg[3] < 255) { bg = rgb(getComputedStyle(k).backgroundColor); k = k.parentElement; }
          out.push([t.slice(0, 24), rgb(getComputedStyle(e).color), bg]);
        }
        return out;
      });
      for (const [t, f, g] of r) {
        const a = lum(f.slice(0, 3)), c = lum(g.slice(0, 3)), x = (Math.max(a, c) + .05) / (Math.min(a, c) + .05);
        if (x < 4.5) low.push(`${cs} ${n} "${t}" ${x.toFixed(2)}`);
      }
    };
    { const l = 1;
      await p.selectOption('#sc', 'rest'); await p.selectOption('#sc', 'new'); await chk(l, 'intro'); await p.click('.iend .go'); await chk(l, 'question');
      await p.click('[data-x="0"]'); await chk(l, 'days');
      for (const k of ['rest', 'late', 'back', 'done']) { await p.selectOption('#sc', k); await chk(l, k); }
      await p.click('[data-a=add]'); await chk(l, 'add'); await p.click('[data-ad=dead]'); await chk(l, 'add set'); await p.click('[data-a=addok]'); await chk(l, 'added'); await p.selectOption('#sc', 'late'); await p.click('.msg .ln'); await chk(l, 'five weeks'); await p.keyboard.press('Escape'); await p.selectOption('#sc', 'has'); await chk(l, 'today'); await p.click('[data-a=chg]'); await chk(l, 'change'); await p.keyboard.press('Escape'); await p.click('[data-v=me]'); await chk(l, 'me'); await p.click('#bar [data-a=home]');
      await p.click('[data-a=start]'); await chk(l, 'warm'); await p.click('[data-a=skipw]'); await chk(l, 'skip'); await p.click('#sheet .q'); await chk(l, 'light set'); await p.click('[data-a=wdone]'); await p.click('[data-a=wdone]'); await chk(l, 'work'); await p.click('[data-a=mus]'); await chk(l, 'muscles'); await p.click('#sheet .go'); await p.click('.how'); await chk(l, 'guide'); await p.click('[data-a=ch1]'); await chk(l, 'mistake'); await p.click('[data-a=pnext]'); await chk(l, 'fix'); await p.click('#full .go');
      await p.click('[data-a=done]'); await chk(l, 'rest');
      await p.click('[data-a=skip]'); await p.click('[data-a=home]');
      await p.click('nav [data-v=plan]'); await chk(l, 'plan'); await p.click('[data-a=alt]'); await p.click('[data-p=P6]'); await chk(l, 'plan6'); await p.click('nav [data-v=learn]'); await chk(l, 'learn');
      await p.click('[data-a=round]'); await p.click('[data-y="1"]'); await chk(l, 'ask');
      await p.click('[data-a=check]'); await chk(l, 'wrong');
      await p.click('[data-a=qnext]'); await p.click('[data-y="1"]'); await p.click('[data-a=check]'); await chk(l, 'right');
      await p.click('[data-a=shut]');
    }
    ok(`contrast ${cs} is at least 4.5`, !low.length);
    low.forEach(x => console.log('   ', x));
  };

  const want=process.argv[2];const run = (n, f) => want&&!want.split(',').includes(n)?0: f().catch(e => console.log('FAIL', n, 'stopped:', e.message.slice(0, 200)));
  await Promise.all([run('round', round), run('update', update), run('guide', guide), run('days', days), run('once', once), run('muscles', muscles), run('finish', finish), run('asks', asks), run('machine', machine), run('no 3D', nogl), run('light', () => contrast('light')), run('dark', () => contrast('dark'))]);
  await b.close();
})();
