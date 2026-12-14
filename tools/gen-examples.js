// Builds data/examples.js — one sample note per ADTMC protocol, made by the app's own engine so it always matches the real format.
// Genera data/examples.js — una nota de ejemplo por protocolo ADTMC, hecha con el motor de la app para que siempre coincida con el formato real.
// Needs Playwright:  node tools/gen-examples.js     (re-run after changing how notes are written)
'use strict';
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const URL = 'file://' + path.join(__dirname, '..', 'index.html');
(async () => {
  const b = await chromium.launch();
  let p;
  const open = async () => {
    if (p) await p.close();
    p = await b.newPage();
    await p.goto(URL); await p.waitForTimeout(500);
    await p.evaluate(() => { try { wnDone(); } catch (e) {} const l = document.getElementById('lock'); if (l) l.style.display = 'none'; });
  };
  await open();
  const ids = await p.evaluate(() => PR.map(x => x.id));
  const out = {};
  for (let k = 0; k < ids.length; k++) {
    if (k % 12 === 0) await open();
    out[ids[k]] = await p.evaluate(id => {
      resetAll(); tabGo('adtmc'); adOpen(id); gfSex(/^I-/.test(id) ? 'F' : 'M'); adRfAll();
      const P = getP(id), t = TPLS.find(x => x.id === cur);
      Object.assign(gVitals, { temp: '98.4', hr: '72', bp: '118/76', rr: '16', spo2: '98', pain: '3' });
      if (t) {
        (cur === 'msk' ? ['o', 'pw', 'pb', 'q', 'r', 't', 'e', 'exam'] : ['o', 't']).forEach(fid => { const f = t.fields.find(x => x.id === fid); if (f && f.opts && f.opts.length) tog(cur, fid, f.opts[0], false); });
        try { ampleNeg(); } catch (e) {}
        try { setSev(cur, 3); } catch (e) {}
      }
      P.flow.forEach((s, i) => { if (s.items) adDPNone(i, true); });
      const strip = x => x.replace(/\d{1,2} [A-Z]{3} \d{2}, \d{4}/, '[date/time]');
      const res = {};
      ['compact', 'soapd'].forEach(f => { ad.fmt = f; renderMain(); renderNote(); res[f === 'compact' ? 'c' : 's'] = strip(document.getElementById('note').textContent); });
      ad.fmt = null;
      return res;
    }, ids[k]);
  }
  await b.close();
  const slim = out;
  const hdr = '// Sample notes (made by tools/gen-examples.js). Example only — not a real Soldier.\n// Notas de ejemplo (hechas con tools/gen-examples.js). Solo ejemplo — no es un soldado real.\n';
  fs.writeFileSync(path.join(__dirname, '..', 'data', 'examples.js'), hdr + 'const EXAMPLES=' + JSON.stringify(slim) + ';\n');
  console.log('Wrote data/examples.js for ' + ids.length + ' protocols (' + Object.values(slim).filter(x => x.s).length + ' with a SOAP-D referral example).');
})();
