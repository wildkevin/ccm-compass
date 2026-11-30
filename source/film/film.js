// CCM Compass film: deterministic frame renderer. Every visual is a pure function of the frame number.
const PLAN = __PLAN__;
const FPS = 30;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp01 = x => (x < 0 ? 0 : x > 1 ? 1 : x);
const lerp = (a, b, t) => a + (b - a) * t;
function bez(x1, y1, x2, y2) {
  const X = s => ((1 - 3 * x2 + 3 * x1) * s + (3 * x2 - 6 * x1)) * s * s + 3 * x1 * s;
  const Y = s => ((1 - 3 * y2 + 3 * y1) * s + (3 * y2 - 6 * y1)) * s * s + 3 * y1 * s;
  return t => { if (t <= 0) return 0; if (t >= 1) return 1; let lo = 0, hi = 1, s = t;
    for (let i = 0; i < 26; i++) { s = (lo + hi) / 2; if (X(s) < t) lo = s; else hi = s; } return Y(s); };
}
const E = {
  lin: t => t, outCubic: t => 1 - Math.pow(1 - t, 3), inOutCubic: t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  outQuad: t => t * (2 - t), inOutQuad: t => (t < .5 ? 2 * t * t : -1 + (4 - 2 * t) * t),
  outBack: (t, s = 1.70158) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2),
  inOutSin: t => .5 - Math.cos(Math.PI * clamp01(t)) / 2,
};
// piecewise interpolate, easing applied per segment (Remotion semantics), clamped
function I(f, xs, ys, ease = E.lin) {
  if (f <= xs[0]) return ys[0];
  if (f >= xs[xs.length - 1]) return ys[ys.length - 1];
  for (let i = 0; i < xs.length - 1; i++) if (f <= xs[i + 1]) {
    const t = ease((f - xs[i]) / (xs[i + 1] - xs[i])); return ys[i] + (ys[i + 1] - ys[i]) * t; }
}
const seg = (f, a, b, ease = E.lin) => ease(clamp01((f - a) / (b - a)));
const BRAND = bez(0, 0, .2, 1);          // professional-trust entrance
const PUSH = bez(.35, 0, .2, 1), POP = bez(.2, 1.25, .3, 1), RESEAT = bez(.4, 0, .3, 1.05);
const CAMEASE = bez(.33, 0, .15, 1);
// deterministic spring (Remotion-like), simulated from rest, sampled per frame
function springAt(n, { damping = 11, stiffness = 160, mass = .9 } = {}) {
  if (n <= 0) return 0; let x = 0, v = 0; const dt = 1 / FPS / 8;
  for (let i = 0; i < n * 8; i++) { const a = (-stiffness * (x - 1) - damping * v) / mass; v += a * dt; x += v * dt; } return x;
}

// ---------- 2.5D page camera (port of PageCam2D, CSS zoom raster path) ----------
function pageCam(wrap, keys, f, ease = CAMEASE, mult = 1) {
  let a = keys[0], b = keys[keys.length - 1];
  for (let i = 0; i < keys.length - 1; i++) if (f >= keys[i].f && f <= keys[i + 1].f) { a = keys[i]; b = keys[i + 1]; break; }
  if (f < keys[0].f) { a = b = keys[0]; }
  const t = a.f === b.f ? 1 : ease(clamp01((f - a.f) / (b.f - a.f)));
  const L = (k, d) => lerp(a[k] ?? d, b[k] ?? d, t);
  const cx = L('cx'), cy = L('cy'), zoom = L('zoom') * mult, rx = L('rotX', 0), ry = L('rotY', 0), rz = L('rotZ', 0), persp = L('persp', 1400);
  const P = $('.persp', wrap), pg = $('.page', wrap);
  P.style.perspective = persp * zoom + 'px';
  pg.style.zoom = zoom;
  pg.style.transformOrigin = `${cx}px ${cy}px`;
  pg.style.transform = `translate(${960 / zoom - cx}px, ${540 / zoom - cy}px) rotateY(${ry}deg) rotateX(${rx}deg) rotateZ(${rz}deg)`;
  return { cx, cy, zoom };
}
// element rect in page coordinates (measured once, untransformed)
const R = {};
function rectIn(el, page) { const a = el.getBoundingClientRect(), b = page.getBoundingClientRect(); return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height }; }
const ctr = r => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });

// ---------- timeline ----------
const SCENES = PLAN.map(s => { const items = s.items.map(it => ({ t: it.t.replace('at-compass', '@compass'), n: Math.round(it.d * FPS), v: it.v })); let acc = 0; items.forEach(it => { it.at = acc; acc += it.n; }); return { id: s.id, items, dur: acc }; });
let T0 = 0; SCENES.forEach(s => { s.start = T0; T0 += s.dur; });
const TOTAL = T0;
const switchAt = (sid, vis) => { const s = SCENES.find(x => x.id === sid); const it = s.items.find(i => i.v === vis); return it ? it.at : s.dur; };

// ---------- scene renderers ----------
const RENDER = {};
const INIT = [];

// S01 title: blur-slide (BlurSlide.tsx): y/blur/opacity same outCubic, word stagger
RENDER['01'] = (f) => {
  const m = seg(f, 6, 27, BRAND); const mk = $('#t1mark');
  mk.style.opacity = m; mk.style.transform = `scale(${.9 + .1 * m}) translateY(${(1 - m) * 24}px)`;
  const line = (spans, tl, gap, dy, bl) => spans.forEach((s, i) => { const p = seg(tl, i * gap, i * gap + .32, E.outCubic);
    s.style.opacity = p; s.style.transform = `translateY(${lerp(dy, 0, p)}px)`; s.style.filter = `blur(${(1 - p) * bl}px)`; s.style.display = 'inline-block'; });
  line($$('#t1h span'), seg(f, 12, 74), .055 * 2, 160, 40);
  line($$('#t1s span'), seg(f, 44, 106), .04, 90, 30);
};

// S02 problem: multiplane parallax (MultiplaneReal.tsx), 3 layers 0.35/0.7/1.4
RENDER['02'] = (f, s) => {
  const drive = I(f, [10, 170], [0, 1000], bez(.35, 0, .25, 1)) + Math.max(0, f - 170) * .9;
  $('#p2bg').style.transform = `translateX(${-drive * .35}px) scale(1.05)`;
  $('#p2mid').style.transform = `translateX(${-drive * .7}px)`;
  $('#p2fg').style.transform = `translateX(${-drive * 1.4}px)`;
};

// S03 rule: marker-underline-title (MarkerUnderlineTitle.tsx)
(function () {
  let a = 77; const rnd = () => { let t = (a += 0x6d2b79f5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const LEN = 430, N = 40, top = [], bot = [], wob = Array.from({ length: N + 1 }, () => rnd() - .5);
  for (let i = 0; i <= N; i++) { const t = i / N, x = t * LEN; const mid = 19 - t * 9 + Math.sin(t * Math.PI * 1.6 + .4) * 2.6 + wob[i] * 1.6;
    const w = Math.max(2.2, 14 + Math.sin(t * Math.PI) * 6 - Math.max(0, t - .86) * 46 + wob[i] * 3);
    top.push(`${x.toFixed(1)},${(mid - w / 2).toFixed(1)}`); bot.push(`${x.toFixed(1)},${(mid + w / 2).toFixed(1)}`); }
  INIT.push(() => $('#r3path').setAttribute('d', `M${top.join('L')}L${bot.reverse().join('L')}Z`));
})();
RENDER['03'] = (f) => {
  const enter = clamp01(f / 22), eo = 1 - Math.pow(1 - enter, 3); const t = $('#r3t');
  t.style.opacity = Math.min(1, enter * 1.6); t.style.transform = `translateY(${(1 - eo) * 36}px)`;
  const d = clamp01((f - 32) / 10), de = 1 - Math.pow(1 - d, 2.2); $('#r3rect').setAttribute('width', de * 436);
  const l = seg(f, 70, 91, BRAND); const L = $('#r3l'); L.style.opacity = l; L.style.transform = `translateY(${(1 - l) * 20}px)`;
};

// S04 spotlight-hero-card (SpotlightHeroCard.tsx) on the Copilot Chat composer
INIT.push(() => {
  const sc = $('#sc04'), pg = $('.page', sc), hero = $('.composer', sc);
  const r = rectIn(hero, pg); R.h4 = r;
  const card = $('#h4card'); Object.assign(card.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px', transformStyle: 'preserve-3d' });
  const clone = hero.cloneNode(true); Object.assign(clone.style, { position: 'absolute', inset: 0, margin: 0, background: '#fff', width: r.w + 'px', boxSizing: 'border-box', color: '#172033' });
  clone.innerHTML = '<span>Ask a follow-up</span><span style="color:#0B6B5D;font-weight:600">@compass</span>';
  card.innerHTML = `<div id="h4face" style="position:absolute;inset:0;border-radius:10px;overflow:hidden"></div><svg id="h4beam" width="${r.w + 6}" height="${r.h + 6}" style="position:absolute;left:-3px;top:-3px;overflow:visible"><rect x="2" y="2" width="${r.w + 2}" height="${r.h + 2}" rx="11" fill="none" stroke="#0B6B5D" stroke-linecap="round" pathLength="1" stroke-dasharray="0.14 1"/><rect x="2" y="2" width="${r.w + 2}" height="${r.h + 2}" rx="11" fill="none" stroke="rgba(255,255,255,.98)" stroke-linecap="round" pathLength="1" stroke-dasharray="0.14 1"/></svg><div id="h4ring" style="position:absolute;inset:-3px;border-radius:13px;border:1.5px solid #0B6B5D;opacity:0"></div>`;
  $('#h4face').appendChild(clone);
  Object.assign($('#h4slot').style, { left: r.x - 2 + 'px', top: r.y - 2 + 'px', width: r.w + 4 + 'px', height: r.h + 4 + 'px', background: '#F6F7F9', borderRadius: '12px', border: '1.5px solid #0B6B5D', boxSizing: 'border-box' });
  const n = $('#h4note'); Object.assign(n.style, { left: r.x + 6 + 'px', top: r.y - 150 + 'px', width: '420px' });
  n.innerHTML = '<div style="font:600 34px/1.18 DM Sans;color:#172033">Just type</div><div style="position:relative;display:inline-block"><div id="h4hl" style="position:absolute;left:-5px;top:12%;bottom:4%;width:0;background:#CDEBE3;border-radius:4px"></div><div style="position:relative;font:600 34px/1.18 DM Sans;color:#0B6B5D">@compass.</div></div><div style="font:500 22px/1.35 DM Sans;color:#5A6577;margin-top:8px">No new app. No new login.</div>';
});
RENDER['04'] = (f) => {
  const sc = $('#sc04'), r = R.h4, c = ctr(r);
  const Z0 = 1.2, K = [{ f: 0, cx: 720, cy: 455, zoom: Z0, persp: 1200 }, { f: 32, cx: 720, cy: 455, zoom: Z0, persp: 1200 },
    { f: 48, cx: c.x - 30, cy: c.y, zoom: 2.4, rotX: 8, rotY: 34, rotZ: 2, persp: 1200 }, { f: 170, cx: c.x - 30, cy: c.y, zoom: 2.4, rotX: 8, rotY: 34, rotZ: 2, persp: 1200 },
    { f: 250, cx: c.x - 60, cy: 250, zoom: 1.6, rotX: 3, rotY: 12, rotZ: 1, persp: 1300 }];
  pageCam($('.camwrap', sc), K, f, PUSH);
  // spotlight (screen space) roves then locks on the hero
  const hx = (960 + (c.x - 720) * Z0) / 19.2, hy = (540 + (c.y - 455) * Z0) / 10.8, se = bez(.4, 0, .3, 1);
  const sx = I(f, [4, 8, 16, 22, 28, 48], [25, 25, 62, 40, hx, 50], se), sy = I(f, [4, 8, 16, 22, 28, 48], [30, 30, 40, 55, hy, 50], se);
  const on = I(f, [2, 10, 160, 200], [0, 1, 1, 0]); const pulse = 1 + I(f, [32, 36, 41], [0, .06, 0]); const prx = I(f, [22, 32, 48], [620, 480, r.w * 2.4 * .62], se) * pulse, pry = I(f, [22, 32, 48], [500, 300, r.h * 2.4 * 1.9], se) * pulse;
  const vig = I(f, [22, 32, 48], [.16, .34, .42]);
  $('#h4spot').style.background = `radial-gradient(${prx}px ${pry}px at ${sx}% ${sy}%, rgba(23,32,51,0), rgba(23,32,51,0) 55%, rgba(23,32,51,${vig * .55 * on}) 100%)`; $('#h4spot').style.opacity = on;
  // card rise / hover / reseat
  const rise = I(f, [48, 58], [0, 1], POP), reseat = I(f, [112, 130], [0, 1], RESEAT), lift = rise * (1 - reseat);
  const z = 110 * lift + Math.sin(((f - 58) / 40) * Math.PI * 2) * 4 * lift, press = I(f, [126, 129, 130], [1, .997, 1]);
  const card = $('#h4card'); card.style.transform = `translateZ(${z}px) scale(${press})`;
  card.style.boxShadow = f >= 130 ? 'none' : `0 ${8 * lift}px ${10 + 12 * lift}px rgba(23,32,51,${.18 * lift}), 0 ${46 * lift}px ${90 * lift}px rgba(23,32,51,${.22 * lift})`;
  card.style.borderRadius = '10px'; card.style.opacity = f < 47 ? 0 : 1;
  const slotVis = Math.min(1, rise * 2) * (1 - reseat), land = I(f, [126, 130, 134], [0, 1, 0]);
  const slot = $('#h4slot'); slot.style.opacity = slotVis; slot.style.borderColor = `rgba(11,107,93,${Math.min(1, .4 * (1 - reseat)) + land * .6})`;
  const b1 = I(f, [60, 74], [0, 1]), b2 = I(f, [80, 100], [0, 1], bez(.4, 0, .4, 1)), on1 = f >= 59 && f <= 75, on2 = f >= 79 && f <= 101;
  const beam = $('#h4beam'); beam.style.opacity = (on1 || on2) && lift > .4 ? (on1 ? 1 : .62) : 0; beam.style.filter = 'drop-shadow(0 0 6px rgba(11,107,93,.6))';
  $$('rect', beam).forEach((rc, i) => { rc.setAttribute('stroke-dashoffset', -(on1 ? b1 : b2)); rc.setAttribute('stroke-width', (i ? 2.5 : 5) * (on1 ? 1 : .7)); });
  $('#h4ring').style.opacity = I(f, [100, 112], [.35, 0]);
  // 3D annotation, same camera space (C3)
  const nin = I(f, [60, 70], [0, 1], bez(.2, .75, .3, 1)), nout = I(f, [150, 164], [1, 0]), nz = 92 + Math.sin(((f - 60) / 44) * Math.PI * 2) * 3;
  const n = $('#h4note'); n.style.opacity = nin * nout; n.style.transform = `translateZ(${nz}px) translateY(${(1 - nin) * 26}px)`; n.style.filter = `blur(${(1 - nin) * 4}px)`;
  $('#h4hl').style.width = `calc(${I(f, [74, 86], [0, 1], bez(.3, 0, .2, 1))} * (100% + 10px))`;
};

// S05 draw-svg-trace (DrawSvgTrace.tsx): outline traced, close flash, content fades, border hands off
INIT.push(() => {
  const STEPS = [['Idea', 'Anyone describes a problem in plain words.', 'Compass drafts it. The product owner accepts it.'], ['Spec', 'Requirements, checked against policy as they\'re written.', 'Compass drafts. Owners review.'], ['Agreed', 'Recorded with who approved it and when.', 'Status and Teams update by themselves.'], ['Ready for Jira', 'Nothing missing before handover.', 'Stories link back to the spec.']];
  $('#f5row').innerHTML = STEPS.map((s, i) => { const x = 196 + i * 396, hi = i === 2;
    return `<div class="stepc" id="f5c${i}" style="left:${x}px;top:290px;${hi ? 'background:#E3F2EE;' : ''}"><div class="f5in"><div style="font-size:22px;color:#7C8595;font-weight:600">Step ${i + 1}</div><div style="font-size:46px;font-weight:600;margin:10px 0 22px;letter-spacing:-.01em">${s[0]}</div><div style="font-size:26px;line-height:1.38">${s[1]}</div><div style="font-size:22px;line-height:1.38;color:#5A6577;margin-top:18px">${s[2]}</div></div></div>
    <div class="ov" id="f5b${i}" style="left:${x}px;top:290px;width:340px;height:430px;border-radius:20px;border:2px solid ${hi ? '#0B6B5D' : '#DCE1E8'};box-sizing:border-box"></div>
    <svg class="ov" id="f5s${i}" width="340" height="430" style="left:${x}px;top:290px;overflow:visible"><rect x="1" y="1" width="338" height="428" rx="20" fill="none" stroke="#172033" stroke-width="4" pathLength="1" stroke-dasharray="1 1"/><rect x="1" y="1" width="338" height="428" rx="20" fill="none" stroke="#172033" stroke-width="7" stroke-linecap="round" pathLength="1" stroke-dasharray="0.045 1"/></svg>
    ${i < 3 ? `<svg class="ov" id="f5a${i}" width="56" height="30" style="left:${x + 340}px;top:490px"><path d="M6 15h36M34 7l8 8-8 8" stroke="#8A93A3" stroke-width="3" fill="none" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1"/></svg>` : ''}`; }).join('');
});
RENDER['05'] = (f) => {
  for (let i = 0; i < 4; i++) { const o = 8 + i * 10;
    const p = I(f, [o, o + 40], [0, 1], E.inOutCubic), fl = f < o + 42 ? I(f, [o + 40, o + 42], [0, 1]) : I(f, [o + 42, o + 48], [1, 0], E.outQuad);
    const content = I(f, [o + 40, o + 48], [0, 1], E.outQuad), tr = I(f, [o + 46, o + 56], [1, 0]);
    $(`#f5c${i}`).style.opacity = content; $(`#f5b${i}`).style.opacity = 1 - tr;
    const sv = $(`#f5s${i}`); sv.style.opacity = tr; const [main, pen] = $$('rect', sv);
    main.setAttribute('stroke-dashoffset', 1 - p); main.setAttribute('stroke-width', 4 + fl * 4); main.setAttribute('stroke', fl > .5 ? '#000' : '#172033');
    pen.setAttribute('stroke-dashoffset', -(p - .045)); pen.style.opacity = p > .02 && p < .985 ? 1 : 0;
    if (i < 3) { const u = I(f, [96 + i * 8, 114 + i * 8], [0, 1], E.outCubic); $('path', $(`#f5a${i}`)).setAttribute('stroke-dashoffset', 1 - u); }
  }
};

// S06 ai-stream-response (StreamResponse.tsx) on the idea draft in Copilot Chat
INIT.push(() => { const sc = $('#sc06'), pg = $('.page', sc); R.chat6 = rectIn($('.chat', sc), pg); });
RENDER['06'] = (f) => {
  const sc = $('#sc06'), c = R.chat6, cam = I(f, [0, 110], [1.04, 1], bez(.2, .75, .25, 1));
  pageCam($('.camwrap', sc), [{ f: 0, cx: c.x + c.w / 2 - 60, cy: 430, zoom: 1.42 }], f, CAMEASE, cam);
  const ease = bez(.2, .75, .25, 1), A = (el, a, b, dy = 18, bl = 6) => { const p = I(f, [a, b], [0, 1], ease); el.style.opacity = p; el.style.transform = `translateY(${dy * (1 - p)}px)`; el.style.filter = `blur(${bl * (1 - p)}px)`; return p; };
  A($('.me', sc), 0, 16, 12, 0);
  const bot = $('.bot', sc); const kids = [...bot.children];
  A(kids[0], 18, 30, 8, 0);
  const sum = I(f, [22, 36], [0, 1], ease); kids[1].style.opacity = sum; kids[1].style.clipPath = `inset(0 ${100 * (1 - sum)}% 0 0)`;
  const card = kids[2]; A(card, 38, 52, 14, 0); const parts = [...card.children]; // h4, 5 fields, btns, note
  A(parts[0], 44, 56); const cues = [56, 70, 84, 98, 112];
  parts.slice(1, 6).forEach((el, i) => A(el, cues[i], cues[i] + 12));
  const done = A(parts[6], 128, 140, 6, 0); A(parts[7], 136, 148, 6, 0);
  const btn = $('.btn.pri', card); const pulse = I(f, [140, 146, 154], [0, 1, 0]); btn.style.boxShadow = `0 0 0 ${pulse * 6}px rgba(11,107,93,${.25 * pulse})`;
  card.style.borderColor = `rgba(11,107,93,${.25 + .55 * I(f, [138, 146, 156], [0, 1, .35])})`;
};

// S07 scan-bracket-sweep (ScanBracketSweep.tsx) on the spec, then approval stamp
INIT.push(() => {
  const sc = $('#sc07'), pg = $('#c7a .page'); const doc = $('.canvas > div', $('#c7a'));
  const r = rectIn(doc, pg); const fl = $$('.field', doc); const lb = rectIn(fl[fl.length - 1], pg); R.doc7 = { x: r.x - 18, y: r.y - 14, w: Math.min(r.w - 20, 760), h: lb.y + lb.h - r.y + 40 };
  const pol = $$('.card', $('#c7a'))[0]; R.pol7 = rectIn(pol, pg); R.mr7 = rectIn($$('.check', pol)[0], pg);
  const b = $('#b7'); Object.assign(b.style, { left: R.doc7.x + 'px', top: R.doc7.y + 'px', width: R.doc7.w + 'px', height: R.doc7.h + 'px' });
  const CB = '3px solid #172033';
  b.innerHTML = [['left:-9px;top:-9px;border-left:' + CB + ';border-top:' + CB, 1, 1], ['right:-9px;top:-9px;border-right:' + CB + ';border-top:' + CB, -1, 1], ['right:-9px;bottom:-9px;border-right:' + CB + ';border-bottom:' + CB, -1, -1], ['left:-9px;bottom:-9px;border-left:' + CB + ';border-bottom:' + CB, 1, -1]]
    .map((c, i) => `<div class="b7c" data-dx="${c[1]}" data-dy="${c[2]}" style="position:absolute;width:44px;height:44px;${c[0]}"></div>`).join('');
  const s = $('#scan7'); Object.assign(s.style, { left: R.doc7.x + 'px', top: R.doc7.y + 'px', width: R.doc7.w + 'px', height: R.doc7.h + 'px', overflow: 'hidden', borderRadius: '10px' });
  s.innerHTML = '<div id="scan7l" style="position:absolute;left:0;right:0;top:0;height:0"><div id="scan7t" style="position:absolute;left:0;right:0;height:110px"></div><div style="position:absolute;left:0;right:0;top:0;height:3px;background:#0B6B5D"></div></div>';
  const p = $('#pulse7'); Object.assign(p.style, { left: R.mr7.x - 10 + 'px', top: R.mr7.y - 4 + 'px', width: R.mr7.w + 20 + 'px', height: R.mr7.h + 8 + 'px', borderRadius: '10px', border: '2px solid #9A5800', background: 'rgba(255,241,220,.55)', boxSizing: 'border-box' });
  const pg2 = $('#c7b .page'); R.h1b = rectIn($('h1.doc', $('#c7b')), pg2); R.btn7 = rectIn($('.btn.pri', $('#c7b')), pg2);
  const st = $('#stamp7'); Object.assign(st.style, { left: R.btn7.x + 270 + 'px', top: R.btn7.y + 3 + 'px' });
});
RENDER['07'] = (f) => {
  const sw = switchAt('07', 'img:s4'), A = $('#c7a'), B = $('#c7b');
  if (f < sw) {
    A.style.display = ''; B.style.display = 'none'; const d = R.doc7, p = R.pol7;
    pageCam(A, [{ f: 0, cx: 720, cy: 450, zoom: 1.2 }, { f: 24, cx: d.x + d.w / 2 + 40, cy: d.y + d.h / 2 - 10, zoom: 1.5 }, { f: 186, cx: d.x + d.w / 2 + 40, cy: d.y + d.h / 2 - 10, zoom: 1.5 }, { f: 216, cx: p.x + p.w / 2, cy: p.y + p.h / 2 + 10, zoom: 1.95 }], f);
    $$('.b7c').forEach((c, i) => { const q = seg(f, 26 + i * 3.3, 26 + i * 3.3 + 8, E.outCubic); c.style.opacity = q * I(f, [180, 192], [1, 0]); c.style.transform = `translate(${(1 - q) * 10 * c.dataset.dx}px,${(1 - q) * 10 * c.dataset.dy}px)`; });
    const PASSES = 5, sp = seg(f, 46, 176), raw = sp * PASSES, pi = Math.min(PASSES - 1, Math.floor(raw)), loc = clamp01((raw - pi) / .88), dir = pi % 2 === 0 ? 1 : -1, pr = E.inOutSin(loc);
    const y = dir > 0 ? pr * d.h : d.h - pr * d.h; $('#scan7l').style.transform = `translateY(${y}px)`;
    const t = $('#scan7t'); t.style.top = dir > 0 ? '-110px' : '3px'; t.style.background = dir > 0 ? 'linear-gradient(180deg,rgba(11,107,93,0),rgba(11,107,93,.16))' : 'linear-gradient(180deg,rgba(11,107,93,.16),rgba(11,107,93,0))';
    $('#scan7').style.opacity = I(f, [44, 50, 172, 180], [0, 1, 1, 0]);
    const pu = I(f, [222, 232, 400], [0, 1, 1]); $('#pulse7').style.opacity = pu * (1 - .35 * (Math.sin((f - 232) / 9) * .5 + .5) * (f > 232 ? 1 : 0));
  } else {
    const g = f - sw; A.style.display = 'none'; B.style.display = ''; const h = R.h1b, b = R.btn7;
    pageCam(B, [{ f: 0, cx: h.x + 360, cy: h.y + 180, zoom: 1.5 }, { f: 60, cx: h.x + 340, cy: h.y + 170, zoom: 1.58 }], g, BRAND);
    const btn = $('.btn.pri', B), pr = I(g, [26, 29, 34], [1, .95, 1]); btn.style.transform = `scale(${pr})`;
    if (g >= 30) btn.textContent = 'Approved'; else btn.textContent = 'Approve spec';
    const st = I(g, [34, 46], [0, 1], bez(.34, 1.4, .44, 1)); const S = $('#stamp7'); S.style.opacity = clamp01(st * 3); S.style.transform = `scale(${1.6 - .6 * st})`; S.style.transformOrigin = 'left center';
  }
};

// S08 list-stack-press (ListStackPress.tsx) on Teams cards, then odometer-digit-roll (OdometerDigitRoll.tsx) on status
INIT.push(() => {
  const A = $('#c8a'), pg = $('.page', A); R.teams = $$('.screen > div:nth-of-type(2) > div', A).map(el => ({ el, r: rectIn(el, pg) }));
  const B = $('#c8b'), pg2 = $('.page', B); const nums = $$('.card div[style*="font-size:28px"]', B); R.kpi = nums.map((el, i) => { const r = rectIn(el, pg2); const d = +el.textContent.trim();
    el.innerHTML = `<span style="display:inline-block;height:36px;overflow:hidden;vertical-align:top;position:relative;width:20px"><span class="od" style="position:absolute;left:0;top:0">${Array.from({ length: 20 }, (_, k) => `<span style="display:block;height:36px;line-height:36px">${k % 10}</span>`).join('')}</span></span>`; return { el, r, d }; });
  R.kpiRow = rectIn($('.canvas > div:nth-of-type(2)', B), pg2);
});
RENDER['08'] = (f) => {
  const sw = switchAt('08', 'img:s5'), A = $('#c8a'), B = $('#c8b');
  if (f < sw) {
    A.style.display = ''; B.style.display = 'none'; const t0 = R.teams[0].r, t2 = R.teams[2].r;
    pageCam(A, [{ f: 0, cx: t0.x + t0.w / 2 + 120, cy: t0.y + 60, zoom: 1.45 }, { f: 12, cx: t0.x + t0.w / 2 + 120, cy: t0.y + 120, zoom: 1.3 }, { f: 60, cx: t0.x + t0.w / 2 + 40, cy: (t0.y + t2.y + t2.h) / 2 + 40, zoom: 1.3 }], f);
    const CUES = [6, 26, 46], DUR = 22, FLY = bez(.45, .05, .25, 1.12), TILT = [2, -2, 2];
    R.teams.forEach(({ el }, i) => { const t = I(f, [CUES[i], CUES[i] + DUR], [0, 1], FLY); let press = 0;
      for (let j = i + 1; j < 3; j++) press = Math.max(press, I(f, [CUES[j], CUES[j] + 4, CUES[j] + 8], [0, 6, 0]));
      const settled = t >= .999; el.style.opacity = t <= 0 ? 0 : 1;
      el.style.transform = `translateY(${600 * (1 - t) + (settled ? press : 0)}px) rotate(${TILT[i] * (1 - t)}deg) scale(${1.06 - .06 * t})`; });
  } else {
    const g = f - sw; A.style.display = 'none'; B.style.display = ''; const k = R.kpiRow;
    pageCam(B, [{ f: 0, cx: k.x + k.w / 2, cy: k.y + k.h / 2 + 40, zoom: 1.55 }, { f: 110, cx: k.x + k.w / 2, cy: k.y + k.h / 2 + 40, zoom: 1.55 }, { f: 160, cx: 720, cy: 470, zoom: 1.22 }], g);
    const SPIN = .85; R.kpi.forEach((q, i) => { const s = 18 + i * 7, p0 = SPIN * s, T = Math.ceil((p0 + 6 - q.d) / 10) * 10 + q.d;
      const pos = g < s ? SPIN * Math.max(g, 0) : g < s + 16 ? I(g, [s, s + 16], [p0, T + .5], E.outCubic) : I(g, [s + 16, s + 22], [T + .5, T], E.outCubic);
      $('.od', q.el).style.transform = `translateY(${-(pos % 10) * 36}px)`; });
    const pulse = I(g, [61, 65, 69], [0, 1, 0]); R.kpi.forEach(q => { q.el.style.transform = `scale(${1 + .035 * pulse})`; q.el.style.transformOrigin = 'left center'; });
  }
};

// S09 list-reveal (ListReveal.tsx) on the Ready check
INIT.push(() => { const sc = $('#sc09'), pg = $('.page', sc); R.card9 = rectIn($('.card', sc), pg); });
RENDER['09'] = (f) => {
  const sc = $('#sc09'), c = R.card9; pageCam($('.camwrap', sc), [{ f: 0, cx: c.x + c.w / 2, cy: c.y + c.h / 2 - 30, zoom: 1.72 }], f);
  const ease = bez(.2, .75, .25, 1); const me = $('.me', sc), bot = $('.bot', sc), kids = [...bot.children];
  const A = (el, a, b, dy = 10) => { const p = I(f, [a, b], [0, 1], ease); el.style.opacity = p; el.style.transform = `translateY(${dy * (1 - p)}px)`; };
  A(me, 0, 14); A(kids[0], 14, 26); A(kids[1], 18, 32); kids[2].style.opacity = I(f, [26, 34], [0, 1]); A(kids[3], 150, 162);
  const checks = $$('.check', kids[2]), btns = $('.btns', kids[2]); const t = clamp01(f / 150);
  $$('.check', kids[2])[0].parentNode.style.transform = `translateY(${lerp(12, -12, t)}px)`;
  checks.forEach((el, i) => { const p = seg(t, .22 + i * .09, .22 + i * .09 + .24, E.outBack); el.style.opacity = Math.min(1, Math.max(0, p) * 2.2); el.style.transform = `scale(${.78 + Math.max(0, p) * .22}) translateY(${lerp(14, 0, Math.max(0, p))}px)`; el.style.transformOrigin = 'left center'; });
  A(btns, 124, 136); const gap = checks[3]; const pu = I(f, [118, 126, 138], [0, 1, .5]); gap.style.background = `rgba(255,241,220,${.8 * pu})`; gap.style.borderRadius = '8px'; gap.style.margin = '0 -8px'; gap.style.padding = '7px 8px';
};

// S10 cursor-flyover (CursorFlyover.tsx) across Wei's answer
INIT.push(() => { const sc = $('#sc10'), pg = $('.page', sc); const bot = $('.bot', sc); const k = [...bot.children];
  R.s10 = [rectIn($('.me', sc), pg), rectIn(k[1], pg), rectIn($('.src', bot), pg), rectIn(k[3], pg)]; });
RENDER['10'] = (f) => {
  const sc = $('#sc10'), P = R.s10.map(ctr); const S = 2.0;
  const CAM = [{ cx: 720, cy: 450, s: 1.2, px: 1060, py: 300 }, { cx: P[0].x - 60, cy: P[0].y + 60, s: S, px: P[0].x + 60, py: P[0].y + 4 }, { cx: P[1].x, cy: P[1].y + 40, s: S, px: R.s10[1].x + 40, py: P[1].y - 6 },
    { cx: P[2].x + 40, cy: P[2].y, s: S, px: P[2].x + 20, py: P[2].y }, { cx: P[3].x, cy: P[3].y, s: S, px: R.s10[3].x + 46, py: P[3].y - 8 }];
  const WIN = [[36, 70], [104, 138], [172, 206], [240, 274]];
  const v = { ...CAM[0] }; let prev = CAM[0];
  WIN.forEach((w, i) => { const u = seg(f, w[0], w[1], E.inOutCubic); for (const k of ['cx', 'cy', 's', 'px', 'py']) v[k] += u * (CAM[i + 1][k] - prev[k]); prev = CAM[i + 1]; });
  pageCam($('.camwrap', sc), [{ f: 0, cx: v.cx, cy: v.cy, zoom: v.s }], 0);
  const fade = seg(f, 0, 25, E.outCubic); $('.page', sc).style.filter = `blur(${(1 - fade) * 4}px)`;
  let click = 0, hold = 0; WIN.forEach((w, i) => { const c = seg(f, w[1], w[1] + 10, E.outCubic); if (c > 0 && c < 1) { click = c; hold = 1; } });
  const cur = $('#cur10'); cur.style.left = v.px + 'px'; cur.style.top = v.py + 'px'; cur.style.transform = `scale(${1 / v.s})`; cur.style.opacity = I(f, [20, 34], [0, 1]);
  const rp = $('#rip10'); rp.style.left = v.px + 'px'; rp.style.top = v.py + 'px'; rp.style.opacity = hold ? (1 - click) * .85 : 0; rp.style.transform = `translate(-50%,-50%) scale(${(.3 + click * 1.6) / v.s})`;
};

// S11 integration-hub-map (IntegrationHubMap.tsx): fast flip with eased tail, same-frame icons, same-frame pipes, flowing pulses
INIT.push(() => {
  const g = (id) => { const e = $('#' + id); return { x: e.offsetLeft, y: e.offsetTop, w: e.offsetWidth, h: e.offsetHeight }; };
  const hub = g('h11hub'), a = g('h11a'), b = g('h11b'), c = g('h11c');
  const P = [[a.x + a.w, a.y + a.h / 2, hub.x, hub.y + hub.h / 2], [hub.x + hub.w, hub.y + 80, b.x, b.y + b.h / 2], [hub.x + hub.w, hub.y + hub.h - 80, c.x, c.y + c.h / 2]];
  R.pipes = P; $('#h11svg').innerHTML = P.map((p, i) => { const mx = (p[0] + p[2]) / 2; const d = `M${p[0]},${p[1]} C${mx},${p[1]} ${mx},${p[3]} ${p[2]},${p[3]}`;
    return `<path d="${d}" stroke="#DCE1E8" stroke-width="10" fill="none" stroke-linecap="round" class="pb" pathLength="1" stroke-dasharray="1 1"/><path d="${d}" stroke="#0B6B5D" stroke-width="4" fill="none" stroke-linecap="round" class="pg" pathLength="1" stroke-dasharray="1 1"/><path d="${d}" stroke="#7FD3C1" stroke-width="7" fill="none" stroke-linecap="round" class="pf" pathLength="1" stroke-dasharray="0.08 0.25"/>`; }).join('');
});
RENDER['11'] = (f) => {
  const zoom = I(f, [0, 14, 58, 96], [2.05, 1.95, 1.1, 1.0], bez(.3, 0, .2, 1)) * .55 + .45 * I(f, [0, 96], [1.1, 1], bez(.3, 0, .2, 1));
  const rot = I(f, [14, 49], [0, 180], E.outCubic), panX = I(f, [0, 18, 55, 96], [60, 55, 15, 0]), panY = I(f, [0, 18, 55, 96], [40, 36, 10, 0]);
  $('#h11card').style.transform = `translate(${panX}px,${panY}px) scale(${zoom}) rotateY(${rot}deg)`;
  $('#h11bloom').style.opacity = I(f, [19, 23, 25, 31], [0, .7, .2, 0]);
  ['h11hub', 'h11a', 'h11b', 'h11c'].forEach((id, i) => { const t0 = i === 0 ? 40 : 52; const p = I(f, [t0, t0 + 12], [0, 1], bez(.34, 1.3, .44, 1)); const e = $('#' + id); e.style.opacity = clamp01(p * 2); e.style.transform = `scale(${.86 + .14 * p})`; });
  const grow = I(f, [62, 71], [0, 1], E.outCubic), flow = I(f, [71, 79], [0, 1]);
  $$('#h11svg .pb').forEach(p => p.setAttribute('stroke-dashoffset', 1 - grow)); $$('#h11svg .pg').forEach(p => p.setAttribute('stroke-dashoffset', 1 - grow));
  $$('#h11svg .pf').forEach((p, i) => { const dirn = i === 0 ? 1 : 1; p.setAttribute('stroke-dashoffset', -((f - 71) / 40) * dirn); p.style.opacity = flow * .9; });
};

// S12 timeline-travel (TimelineTravel.tsx)
INIT.push(() => {
  const STOPS = [['Bring in what exists', 'Decks, Confluence, Jira and notes come in as evidence.'], ['Agree together', 'A workshop approves the first version.'], ['Four-week pilot', 'FAA and the Pricing Agent.'], ['Decide', 'Roll out, change, or stop.']];
  const GAP = 1100, AX = 700; R.ticks = STOPS.map((_, i) => 960 + i * GAP);
  let h = `<div style="position:absolute;left:200px;top:${AX - 3}px;width:${960 + GAP * 3 + 560}px;height:6px;border-radius:3px;background:#DCE1E8"></div>`;
  for (let i = 0; i < 16; i++) h += `<div style="position:absolute;left:${960 + i * GAP / 5 - 2}px;top:${AX - 12}px;width:4px;height:24px;border-radius:2px;background:#DCE1E8"></div>`;
  STOPS.forEach((s, i) => { const x = R.ticks[i]; h += `<div style="position:absolute;left:${x - 3}px;top:${AX - 28}px;width:6px;height:56px;border-radius:3px;background:#172033"></div>
   <div style="position:absolute;left:${x - 200}px;top:${AX + 44}px;width:400px;text-align:center;font-size:34px;font-weight:600;color:#5A6577">Step ${i + 1}</div>
   <div class="tcard" id="t12c${i}" style="left:${x - 210}px;top:${AX - 40 - 250}px;transform-origin:50% 100%;${i === 3 ? 'border:3px solid #0B6B5D;' : ''}"><div style="font-size:40px;font-weight:600;letter-spacing:-.01em">${s[0]}</div><div style="font-size:26px;line-height:1.38;color:#5A6577;margin-top:14px">${s[1]}</div></div>`; });
  $('#t12world').innerHTML = h;
});
RENDER['12'] = (f) => {
  const total = R.ticks[3] - 960, camX = f => { const t = clamp01((f - 12) / 92); return I(t, [0, .15, .88, 1], [0, .055, .9, 1], E.inOutQuad) * total; };
  $('#t12world').style.transform = `translateX(${-camX(f)}px)`;
  const back = I(f, [230, 300], [0, 1], bez(.33, 0, .15, 1)); const z = I(f, [104, 114], [1, 1.22], E.outCubic) * (1 - back) + .5 * back;
  $('#t12zoom').style.transform = `scale(${z})`; if (back > 0) $('#t12world').style.transform = `translateX(${-lerp(camX(f), (R.ticks[3] - R.ticks[0]) / 2, back)}px)`;
  R.ticks.forEach((x, i) => { let pf = 104; for (let k = 12; k <= 104; k++) if (camX(k) >= x - 960) { pf = k; break; } const pop = pf - 6;
    const s = springAt(f - pop); const c = $(`#t12c${i}`); c.style.opacity = f >= pop ? Math.min(1, s * 2) : 0; c.style.transform = `scaleY(${s}) scaleX(${.6 + .4 * s})`; });
};

// S13 outro-group-photo-launch (OutroGroupPhotoLaunch.tsx)
INIT.push(() => {
  const els = [
    { src: '#sc06 .card', cx: 300, cy: 300, sc: .5, rot: -5, dx: -520, dy: 0 },
    { src: '#c7a .card', cx: 1640, cy: 280, sc: .62, rot: 4, dx: 520, dy: 0 },
    { src: '#c8b .canvas > div:nth-of-type(3) > div', cx: 300, cy: 760, sc: .55, rot: 3, dx: -420, dy: 300 },
    { src: '#c8a .screen > div:nth-of-type(2) > div', cx: 1620, cy: 770, sc: .6, rot: -3, dx: 460, dy: 280 },
    { src: '#sc10 .bot', cx: 700, cy: 860, sc: .55, rot: 2, dx: 0, dy: 340 },
    { src: '#sc09 .card', cx: 1240, cy: 870, sc: .48, rot: -2, dx: 0, dy: 360 },
    { pill: ['Agreed', '#E3F2EE', '#0B6B5D'], cx: 760, cy: 190, sc: 1, rot: -3, dx: 0, dy: -260 },
    { pill: ['Proposed', '#FFF1DC', '#9A5800'], cx: 1170, cy: 160, sc: 1, rot: 2.5, dx: 300, dy: -240 },
    { pill: ['Open question', '#E7EDFA', '#2B59C3'], cx: 1690, cy: 540, sc: 1, rot: -2, dx: 380, dy: 0 },
    { pill: ['Mentioned only', '#EEF0F3', '#5A6577'], cx: 240, cy: 540, sc: 1, rot: 2, dx: -380, dy: 0 },
  ];
  const box = $('#o13els'); R.o13 = els.map((e, i) => { let node;
    if (e.pill) { node = document.createElement('span'); node.className = 'pill'; node.textContent = e.pill[0]; Object.assign(node.style, { background: e.pill[1], color: e.pill[2], fontSize: '30px', boxShadow: '0 8px 20px rgba(23,32,51,.10)' }); }
    else { const s = $(e.src); const w = s.getBoundingClientRect().width / (parseFloat(getComputedStyle(s).zoom) || 1); node = s.cloneNode(true); Object.assign(node.style, { width: (s.offsetWidth || w) + 'px', background: '#fff', borderRadius: '12px', boxShadow: '0 10px 24px rgba(23,32,51,.14)', border: '1px solid #DCE1E8', padding: node.style.padding || '14px 16px', transform: '', opacity: 1, filter: '', fontFamily: 'DM Sans' }); $$('*', node).forEach(n => { n.style.opacity = ''; n.style.transform = ''; n.style.filter = ''; n.style.clipPath = ''; }); }
    const wrap = document.createElement('div'); wrap.style.position = 'absolute'; wrap.appendChild(node); box.appendChild(wrap); return { ...e, wrap, node, cue: 4 + i * 3 }; });
  const L1 = 'Meetings decide.', L2 = 'Compass remembers.';
  $('#o13word').innerHTML = `<div>${[...L1].map(c => `<span class="ol" style="display:inline-block;white-space:pre">${c}</span>`).join('')}</div><div style="color:#0B6B5D">${[...L2].map(c => `<span class="ol" style="display:inline-block;white-space:pre">${c}</span>`).join('')}</div>`;
  $('#o13dust').innerHTML = Array.from({ length: 14 }, (_, i) => `<div class="dm" style="position:absolute;width:${2 + (i % 3) * .6}px;height:${2 + (i % 3) * .6}px;border-radius:50%;background:#7FB7AA"></div>`).join('');
});
RENDER['13'] = (f, s) => {
  const dur = s.dur; pageCam($('#o13bg'), [{ f: 0, cx: 720, cy: 450, zoom: 1.0 }], 0);
  $('#o13bg .page').style.filter = `blur(${I(f, [0, 24], [0, 14], bez(.4, 0, .4, 1))}px)`;
  const crane = I(f, [0, 40], [0, 1], bez(.3, 0, .2, 1)), push = I(f, [40, dur], [0, 1]);
  $('#o13cam').style.transform = `perspective(1400px) rotateX(${4 * (1 - crane)}deg) scale(${1.06 - .06 * crane + .035 * push})`;
  const recede = I(f, [42, 50], [0, 1]), FLY = bez(.34, 1.4, .44, 1);
  R.o13.forEach(e => { const vis = f >= e.cue; const t = I(f, [e.cue, e.cue + 12], [0, 1], FLY), op = I(f, [e.cue, e.cue + 3], [0, 1]);
    const w = e.node.offsetWidth, h = e.node.offsetHeight;
    e.wrap.style.left = e.cx - w / 2 + 'px'; e.wrap.style.top = e.cy - h / 2 + 'px'; e.wrap.style.opacity = vis ? op * (1 - .12 * recede) : 0;
    e.wrap.style.transform = `translate(${e.dx * (1 - t)}px,${e.dy * (1 - t)}px) rotate(${e.rot * (2 - t)}deg) scale(${e.sc * (1.12 - .12 * t)})`; e.wrap.style.filter = `saturate(${1 - .08 * recede})`; });
  $$('.ol').forEach((c, i) => { const p = I(f, [42 + i * 1.8, 42 + i * 1.8 + 8], [0, 1], bez(.2, 1.3, .4, 1)); c.style.opacity = clamp01(p * 1.5); c.style.transform = `translateY(${(1 - p) * -40}px) scale(${1.25 - .25 * p})`; });
  $('#o13stage').style.opacity = I(f, [42, 50, 58], [0, 1, .6]);
  const rw = I(f, [100, 112], [0, 1], bez(.3, 0, .2, 1)); const rule = $('#o13rule'); rule.style.width = 520 * rw + 'px'; rule.style.left = 960 - 260 * rw + 'px';
  const sx = I(f, [2, 14], [-700, 2020], bez(.4, 0, .6, 1)); const sw = $('#o13sweep'); sw.style.left = sx + 'px'; sw.style.opacity = I(f, [2, 5, 11, 14], [0, .35, .35, 0]);
  $$('.dm').forEach((m, i) => { const x = (i * 439 + 137) % 1920, y0 = (i * 613 + 271) % 1080; const y = (y0 - f * (.3 + (i % 5) * .11) + 1080) % 1080; m.style.left = x + Math.sin(f * (.022 + (i % 3) * .008) + i * .83) * (9 + (i % 4) * 5) + 'px'; m.style.top = y + 'px'; m.style.opacity = (.15 + ((i * 7) % 5) * .05) * I(f, [40, 70], [0, 1]); });
};

// ---------- master ----------
let inited = false;
function init() {
  $$('.scene').forEach(s => s.style.display = 'block'); $$('.camwrap').forEach(c => c.style.display = 'block');
  INIT.forEach(fn => fn());
  $$('.scene').forEach(s => s.style.display = 'none');
  inited = true;
}
window.renderFrame = function (F) {
  if (!inited) init();
  let s = SCENES[SCENES.length - 1]; for (const x of SCENES) if (F < x.start + x.dur) { s = x; break; }
  const f = F - s.start;
  $$('.scene').forEach(el => el.style.display = el.id === 'sc' + s.id ? 'block' : 'none');
  RENDER[s.id](f, s);
  let it = s.items[0]; for (const x of s.items) if (f >= x.at) it = x;
  const cap = $('#capt'); if (cap.textContent !== it.t) cap.textContent = it.t;
  cap.style.opacity = I(f - it.at, [0, 6], [0, 1]);
  const last = SCENES[SCENES.length - 1] === s;
  $('#dip').style.opacity = Math.max(I(f, [0, 6], [1, 0]), last ? I(f, [s.dur - 18, s.dur], [0, 1]) : I(f, [s.dur - 6, s.dur], [0, 1]));
  return { scene: s.id, f };
};
window.TOTAL = TOTAL; window.SCENES = SCENES;
