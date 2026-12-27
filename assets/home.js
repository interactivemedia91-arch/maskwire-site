const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const phone = matchMedia('(max-width:51.25em)'), still = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* First screen: the same face on the fox and on the avatar */
const FACES = {
  wink: [{ blinkLeft: 1, happy: .35, aa: .9, roll: .1 }, 'wink.', 'winks.', '#ffe34d', '#16121a'],
  laugh: [{ happy: .75, aa: .85, squint: 1.6, roll: -.1 }, 'laugh.', 'laughs.', '#4fd2ff', '#16121a'],
  gasp: [{ surprised: 1, oh: .6, pitch: -.05 }, 'gasp.', 'gasps.', '#7a4dff', '#ffffff'],
};
let now = 'wink', aim = { yaw: .22, pitch: 0 }, girl, stills = false, touched = false;
const rays = (g, x, y, w, h) => Fox.rays(g, x, y, Math.min(w, h) * .5, w * 1.5, 90, '#ff2d7e', 4);
const fox = Fox.live($('#fox'), (w, h) => {
  if (phone.matches) return { x: w * .69, y: h * .55, s: Math.min(w, h) * .3 };
  const low = innerHeight < 860; // on a low laptop screen the chin would run into the headline
  return { x: w * .47, y: h * (low ? .375 : .43), s: Math.min(w, h) * (low ? .265 : .315) };
}, { back: rays });
const aimed = f => ({ ...f, yaw: (f.yaw ?? 0) + aim.yaw, pitch: (f.pitch ?? 0) + aim.pitch });
const show = () => { fox.face = aimed(FACES[now][0]); if (girl) girl.face = fox.face; if (still) fox.jump(); };
const face = name => {
  now = name; const [, you, it, field, on] = FACES[name], hero = $('.hero');
  $('#v1').textContent = you; $('#v2').textContent = it; hero.style.setProperty('--field', field); hero.style.setProperty('--on', on);
  for (const k of $$('[data-f]')) k.setAttribute('aria-pressed', k.dataset.f === name);
  hero.classList.remove('pulse'); void hero.offsetWidth; hero.classList.add('pulse');
  if (!girl) { $('#girl source').srcset = `/assets/girl/${name}-phone.webp`; $('#girl img').src = `/assets/girl/${name}.webp`; }
  show();
};
for (const k of $$('[data-f]')) k.onclick = () => { touched = true; face(k.dataset.f); };
show();

/* The live avatar comes after everything else, and only where it can run; the pictures stay where it can't */
const net = navigator.connection, slow = net?.saveData || /2g|3g/.test(net?.effectiveType);
const webgl = () => { try { const g = document.createElement('canvas').getContext('webgl2'); g?.getExtension('WEBGL_lose_context')?.loseContext(); return !!g; } catch { return false; } };
const usePictures = () => { stills = true; for (const n of ['laugh', 'gasp']) new Image().src = `/assets/girl/${n}${phone.matches ? '-phone' : ''}.webp`; };
const goLive = () => new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/assets/girl.js'; s.onload = ok; s.onerror = no; document.head.append(s); })
  .then(() => Girl.mount($('#girl canvas'), { pose: 'wave', face: fox.face, view: () => phone.matches ? { x: .06, y: 1.475, z: 1.75 } : { x: 0, y: 1.415, z: 2.6 } }))
  .then(g => { girl = g; show(); $('#girl').classList.add('live'); }).catch(usePictures);
const start = () => { if (still || slow || !window.DecompressionStream || !webgl()) usePictures(); else goLive(); };
addEventListener('load', () => window.requestIdleCallback ? requestIdleCallback(start, { timeout: 2000 }) : setTimeout(start, 300));

if (!still) {
  addEventListener('pointermove', e => { if (scrollY > innerHeight) return; aim = { yaw: (e.clientX / innerWidth - .5) * 1.1, pitch: (e.clientY / innerHeight - .45) * .6 }; show(); }, { passive: true });
  setInterval(() => { if (!touched && (girl || stills) && scrollY < innerHeight / 2 && !document.hidden) face({ wink: 'laugh', laugh: 'gasp', gasp: 'wink' }[now]); }, 3600);
}
const calm = $('#calm'); if (still) calm.closest('li').remove();
calm.onclick = () => { const on = document.documentElement.classList.toggle('calm'); touched = true; calm.setAttribute('aria-pressed', on); };

/* Programs */
for (const b of $$('[data-p]')) b.onclick = () => {
  for (const x of $$('[data-p]')) x.setAttribute('aria-pressed', x === b);
  for (const x of $$('[data-for]')) x.classList.toggle('on', x.dataset.for === b.dataset.p);
};

/* When it doesn't move: the fox smiles, the avatar doesn't, until something helps */
const smile = { happy: .7, yaw: .25, roll: -.06 }, laugh = { happy: .75, aa: .85, squint: 1.6, yaw: .3, roll: .1 };
const fox2 = Fox.live($('#fox2'), (w, h) => phone.matches ? { x: w * .5, y: h * .55, s: h * .36 } : { x: w * .4, y: h * .53, s: Math.min(w * .3, h * .36) }, { face: smile });
const tries = $$('.tries>li'); let at = 0;
const moving = yes => {
  $('.stuck').classList.toggle('fine', yes); $('#moves').classList.toggle('off', !yes); fox2.face = yes ? laugh : smile; if (still) fox2.jump();
  for (const w of [$('#w1'), $('#w2')]) w.textContent = yes ? 'It does too.' : 'It doesn’t.';
  const p = $('#puppet'); p.src = `/assets/girl/${yes ? 'cheer' : 'tpose'}.webp`; p.alt = yes ? 'The avatar laughs and waves both hands' : 'The avatar stands stiff with its arms out';
  $('#no').textContent = yes ? 'It stopped moving' : at === tries.length - 1 ? 'Start over' : 'Still nothing'; $('#yes').hidden = yes;
};
$('#no').onclick = () => { at = $('.fine') ? 0 : (at + 1) % tries.length; tries.forEach((t, i) => t.classList.toggle('on', i === at)); moving(false); };
$('#yes').onclick = () => { moving(true); $('#no').focus({ preventScroll: true }); };

/* Privacy: the picture stays on this side of the line */
const TALK = [{ aa: .7, happy: .3, yaw: .2 }, { happy: .7, yaw: .3, roll: .1 }, { blinkLeft: 1, aa: .8, happy: .3, yaw: .1, roll: -.1 }, { surprised: 1, oh: .6, yaw: .25 }, { aa: .3, yaw: .35, pitch: .1 }]; let word = 0;
const fox3 = Fox.live($('#fox3'), (w, h) => phone.matches ? { x: w * .32, y: h * .47, s: Math.min(w * .25, h * .32) } : { x: w * .22, y: h * .53, s: h * .34 }, { face: TALK[0], back: (g, x, y, w, h) => Fox.rays(g, x, y, h * .5, w, 90, '#fff', 4) });
if (!still) setInterval(() => { fox3.face = TALK[word = (word + 1) % TALK.length]; }, 1500);
