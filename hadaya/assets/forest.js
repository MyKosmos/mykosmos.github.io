const menu = document.querySelector('.menu');
const panels = [...document.querySelectorAll('.info')];
function openDestination() {
  const panel = panels.find(item => '#' + item.id === location.hash);
  if (panel) panel.open = true;
}
openDestination();
window.addEventListener('hashchange', openDestination);
document.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (link) {
    const panel = panels.find(item => '#' + item.id === link.getAttribute('href'));
    if (panel) panel.open = true;
  }
  if (link || !menu.contains(event.target)) menu.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.open) {
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});

const stage = document.querySelector('.stage');
const canvas = document.querySelector('.wind-field');
const ctx = canvas.getContext('2d');
const toggle = stage.querySelector('.motion');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let paused = reduced.matches;
let scrollDrift = 0;
let frame = 0;
let width = 0;
let height = 0;
let phase = 0;
let previous = 0;
let pointer = .5;
let drift = .5;
let pulse = 0;
let touchX = .5;
let touchY = .5;
const lights = Array.from({length: 56}, (_, i) => ({
  x: (i * .618034) % 1, y: (i * .754877 + .1) % 1,
  speed: .32 + (i % 7) * .065, size: .7 + (i % 4) * .38
}));

function paint(time) {
  frame = 0;
  if (!width || !height) return;
  const dt = paused ? 0 : Math.min((time - (previous || time)) / 1000, .05);
  previous = time;
  phase += dt;
  scrollDrift += (window.scrollY * .0008 - scrollDrift) * Math.min(dt * 4, 1);
  const wind = phase * .32 + scrollDrift;
  drift += (pointer - drift) * Math.min(dt * 4, 1);
  ctx.clearRect(0, 0, width, height);
  const amplitude = height * .062;
  // Two banks of silk-like threads leave the painted festival mark visible.
  for (const side of [-1, 1]) {
    const fade = ctx.createLinearGradient(0, 0, width, 0);
    fade.addColorStop(0, 'rgba(126,224,202,.13)');
    fade.addColorStop(.5, 'rgba(105,188,183,.016)');
    fade.addColorStop(1, 'rgba(155,205,225,.21)');
    ctx.strokeStyle = fade;
    for (let strand = 0; strand < 13; strand++) {
      ctx.lineWidth = strand % 4 === 0 ? 1.4 : .7;
      ctx.beginPath();
      for (let i = 0; i <= 72; i++) {
        const u = i / 72;
        const bend = Math.sin(u * 7 + wind + strand * .1);
        const y = height * (.55 + .17 * u * side) + amplitude * bend +
          amplitude * Math.sin(u * 12 - phase * .24 + strand * .08) * (drift + .35);
        if (!i) ctx.moveTo(0, y);
        else ctx.lineTo(width * u, y);
      }
      ctx.stroke();
    }
  }
  // Opposing leaflets share a curved stem, with the same wind as the silk.
  for (const side of [-1, 1]) {
    const length = Math.min(height * .22, width * .28, 180);
    ctx.save();
    ctx.translate(side < 0 ? 0 : width, height * (side < 0 ? .8 : .32));
    ctx.scale(-side, 1);
    ctx.rotate(.34 + .07 * Math.sin(wind) + (drift - .5) * .14);
    ctx.lineWidth = .85;
    ctx.strokeStyle = 'rgba(147,210,182,.3)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(length * .04, -length * .5, length * .35, -length);
    for (let j = 1; j <= 9; j++) {
      const t = j / 11;
      const x = length * (.08 * t + .27 * t * t);
      const y = -length * t;
      const blade = length * .15 * Math.sin(Math.PI * t);
      for (const direction of [-1, 1]) {
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + direction * blade, y - blade * .3,
          x + direction * blade * 1.15, y - blade * 1.35);
        ctx.quadraticCurveTo(x + direction * blade * .4, y - blade * .95, x, y);
      }
    }
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = '#c9ffe0';
  for (const light of lights) {
    const x = width * light.x + Math.sin(phase * light.speed + light.y * 19) * 15;
    const y = height * light.y + Math.cos(phase * light.speed + light.x * 17) * 12;
    ctx.globalAlpha = .15 + .7 * (.5 + .5 * Math.sin(phase + light.x * 40)) ** 2;
    ctx.beginPath();
    ctx.arc(x, y, light.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (pulse > 0) {
    ctx.strokeStyle = 'rgba(170,245,222,' + pulse * .55 + ')';
    ctx.beginPath();
    ctx.ellipse(width * touchX, height * touchY, 8 + (1-pulse)*100, 4 + (1-pulse)*48, -.12, 0, Math.PI*2);
    ctx.stroke();
    pulse = Math.max(0, pulse - dt * .7);
  }
  document.body.style.setProperty('--sway', (drift - .5) * 12 + 'px');
  if (!paused && !document.hidden) frame = requestAnimationFrame(paint);
}
function refresh() {
  cancelAnimationFrame(frame);
  previous = 0;
  if (ctx) paint(performance.now());
}
function resize() {
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  const density = Math.min(devicePixelRatio || 1, 1.75);
  canvas.width = Math.round(width * density);
  canvas.height = Math.round(height * density);
  ctx.setTransform(density, 0, 0, density, 0, 0);
  refresh();
}
function updateLogo() {
  const progress = paused ? 0 : Math.min(1, Math.max(0, -stage.getBoundingClientRect().top / stage.clientHeight));
  stage.style.setProperty('--depth', progress * 60 + 'px');
  stage.style.setProperty('--logo-scale', 1 - progress * .23);
}
function updateMotion() {
  document.body.classList.toggle('still', paused);
  toggle.textContent = paused ? '▷' : 'Ⅱ';
  toggle.setAttribute('aria-label', paused ? toggle.dataset.play : toggle.dataset.pause);
  toggle.setAttribute('aria-pressed', String(paused));
  updateLogo();
  refresh();
}
if (ctx) {
  toggle.hidden = false;
  toggle.addEventListener('click', () => { paused = !paused; updateMotion(); });
  reduced.addEventListener('change', () => { paused = reduced.matches; updateMotion(); });
  document.addEventListener('pointermove', event => {
    pointer = event.clientX / width;
  });
  document.addEventListener('pointerleave', () => { pointer = .5; });
  document.addEventListener('pointerdown', event => {
    if (paused || event.target.closest('button,a,summary')) return;
    const rect = canvas.getBoundingClientRect();
    touchX = (event.clientX - rect.left) / width;
    touchY = (event.clientY - rect.top) / height;
    pulse = 1;
  });
  window.addEventListener('scroll', updateLogo, {passive:true});
  new ResizeObserver(resize).observe(canvas);
  document.addEventListener('visibilitychange', refresh);
  updateMotion();
}

// Light density follows the amount of content in view.
const svgNamespace = 'http://www.w3.org/2000/svg';
const sceneryObserver = new IntersectionObserver(entries => {
  for (const entry of entries) entry.target.classList.toggle('in-view', entry.isIntersecting);
});
document.querySelectorAll('main > section, main > .guide, main > .dve, footer').forEach((section, index) => {
  const scenery = document.createElement('div');
  scenery.className = 'forest-margin';
  scenery.setAttribute('aria-hidden', 'true');
  const count = section.tagName === 'FOOTER' ? 5 : 12;
  for (let i = 0; i < count; i++) {
    const mote = document.createElement('i');
    const offset = 1.7 + ((i * 3.17 + index * 2.9) % 18);
    mote.style.left = (i % 2 ? 100 - offset : offset) + '%';
    mote.style.top = (5 + ((i * 31 + index * 13) % 89)) + '%';
    mote.style.animationDelay = -(i * 1.7 + index * .8) + 's';
    mote.style.animationDuration = (5.8 + (i % 5) * .9) + 's';
    scenery.append(mote);
  }
  section.prepend(scenery);
  sceneryObserver.observe(scenery);
});

// One uninterrupted drawing stretches with the document as panels open.
const trail = document.createElementNS(svgNamespace, 'svg');
trail.setAttribute('class', 'forest-trail');
trail.setAttribute('aria-hidden', 'true');
trail.setAttribute('viewBox', '0 0 1000 1800');
trail.setAttribute('preserveAspectRatio', 'none');
for (const mirror of [false, true]) {
  for (let strand = 0; strand < 5; strand++) {
    const path = document.createElementNS(svgNamespace, 'path');
    const x = 18 + strand * 5;
    path.setAttribute('d', 'M '+x+' 0 q 90 100 0 220 t 0 220 t 0 220 t 0 220 t 0 220 t 0 220 t 0 220 t 0 260');
    if (mirror) path.setAttribute('transform', 'translate(1000 0) scale(-1 1)');
    trail.append(path);
  }
}
document.querySelector('.boughs').after(trail);
