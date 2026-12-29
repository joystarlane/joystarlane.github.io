const garden = document.querySelector('#garden');
const gallery = document.querySelector('#gallery');
const panorama = document.querySelector('.panorama');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const dust = document.createElement('div');
dust.className = 'dust';
dust.setAttribute('aria-hidden', 'true');
const positions = [
  [3,31,17],[42,12,21],[49,71,13],[60,23,24],[69,84,17],[92,18,25],[96,61,17],
  [21,91,12],[36,68,14],[55,43,16],[66,12,12],[93,84,19],[99,34,13]
];
positions.forEach(([x,y,size],index) => {
  const item = document.createElement('i');
  item.className = index < 7 ? 'glint' : 'petal';
  item.style.cssText = `--x:${x}%;--y:${y}%;--size:${size}px;--delay:${-index * 1.27}s`;
  dust.append(item);
});
if (motion.matches) {
  [5,41,52,65,79,95].forEach((x,i) => {
    const petal = document.createElement('i');
    petal.className = 'petal drift';
    petal.style.cssText = `--x:${x}%;--size:${8+i*2}px;--delay:-${2.7*i}s`;
    dust.append(petal);
  });
}
panorama.prepend(dust);
panorama.addEventListener('pointermove', e => {
  if (!motion.matches || e.pointerType !== 'mouse') return;
  const rect = panorama.getBoundingClientRect();
  panorama.style.setProperty('--mx', (0.5 - (e.clientX - rect.left) / rect.width) * 16 + 'px');
  panorama.style.setProperty('--my', (0.5 - (e.clientY - rect.top) / rect.height) * 12 + 'px');
});
panorama.addEventListener('pointerleave', () => {
  panorama.style.removeProperty('--mx');
  panorama.style.removeProperty('--my');
});

const palettes = {
  sunrise:['#ed8965','#afa0d9','#ecc968'],
  dream:['#b3a1df','#e5afc3','#9db9d6'],
  sunshine:['#e6bd51','#f19a56','#d2ac75'],
  breeze:['#82b5ac','#a2bed4','#a5bd84']
};
const swatches = [...garden.querySelectorAll('[data-palette]')];
const statusLine = garden.querySelector('#palette-status');
function choosePalette(button, animate) {
  const name = button.dataset.palette;
  palettes[name].forEach((color,i) => garden.style.setProperty('--p'+(i+1),color));
  swatches.forEach(b => {
    b.classList.toggle('active',b===button);
    b.setAttribute('aria-pressed',String(b===button));
  });
  statusLine.textContent = (button.dataset.label || button.getAttribute('aria-label').replace(' palette','')) +
    ' · ' + (statusLine.dataset.suffix || 'An interactive studio sketch');
  if (animate && motion.matches) {
    garden.querySelectorAll('.petals').forEach((flower,i) => {
      flower.style.transformBox='fill-box';
      flower.style.transformOrigin='center';
      flower.animate([{scale:'1'},{scale:'1.14',rotate:'6deg'},{scale:'1'}],
        {duration:470,delay:i*75,easing:'ease-out'});
    });
  }
}
swatches.forEach(b => b.addEventListener('click', () => choosePalette(b,true)));
choosePalette(swatches[0],false);

let game, slide;
const thumbs = gallery.querySelector('.thumbs');
const total = 5;
function buildThumbs() {
  thumbs.replaceChildren();
  for (let i=0;i<total;i++) {
    const button = document.createElement('button');
    button.type = 'button';
    const image = new Image();
    image.alt = gallery.querySelector('h2').textContent + ' · ' + (i+1);
    image.src = 'assets/games/' + game.id + '-' + i + '.webp';
    button.append(image);
    button.onclick = () => showSlide(i);
    thumbs.append(button);
  }
}
const viewport = gallery.querySelector('.slides');
function showSlide(index) {
  slide = (index + total) % total;
  const image = thumbs.children[slide].firstChild.cloneNode();
  for (const [i,button] of [...thumbs.children].entries()) {
    button.setAttribute('aria-pressed',String(i===slide));
  }
  viewport.style.setProperty('--image', 'url("' + image.src + '")');
  viewport.replaceChildren(image);
  gallery.querySelector('output').textContent = (slide+1) + ' / ' + total;
}
document.querySelectorAll('[data-open]').forEach(trigger => trigger.addEventListener('click', () => {
  if (trigger.dataset.open === 'color') {
    garden.showModal();
    return;
  }
  game = trigger.closest('article');
  gallery.querySelector('h2').textContent = game.querySelector('h2').firstChild.textContent;
  gallery.querySelector('a').href = game.querySelector('.download').href;
  buildThumbs();
  showSlide(trigger.classList.contains('art') ? 0 : 1);
  gallery.showModal();
}));
gallery.querySelector('.controls button').onclick = () => showSlide(slide-1);
gallery.querySelector('.controls button:last-child').onclick = () => showSlide(slide+1);
gallery.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') showSlide(slide-1);
  if (e.key === 'ArrowRight') showSlide(slide+1);
});
let origin;
viewport.addEventListener('touchstart', e => {
  origin = e.touches.length === 1 ? e.touches[0] : null;
}, {passive:true});
viewport.addEventListener('touchend', e => {
  if (!origin) return;
  const dx = e.changedTouches[0].clientX - origin.clientX;
  const dy = e.changedTouches[0].clientY - origin.clientY;
  if (Math.abs(dx) > Math.max(42,Math.abs(dy)*1.4)) showSlide(slide + (dx<0 ? 1 : -1));
  origin = null;
});
for (const modal of [gallery,garden]) modal.addEventListener('click', e => {
  if (e.target !== modal) return;
  const r = modal.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) modal.close();
});

// Decode a matching set before changing either the scene or its destination.
const themes = [...document.querySelectorAll('[data-theme]')];
const runway = document.querySelector('.runway');
const start = document.querySelector('.start-quiz');
let selection = 0;
function quizLink(theme) {
  start.href = 'bestie/?event=' + theme + '&lang=' + document.querySelector('.language-picker').value;
}
quizLink('christmas');
themes.forEach(button => button.addEventListener('click',async () => {
  const token = ++selection;
  const theme = button.dataset.theme;
  const images = ['', '0', '1'].map(suffix => {
    const img = new Image();
    img.alt = '';
    img.src = 'assets/games/' + theme + suffix + '.webp';
    return img;
  });
  images[0].className = 'backdrop';
  runway.setAttribute('aria-busy', 'true');
  try {
    await Promise.all(images.map(img => img.decode()));
    if (token !== selection) return;
    runway.style.removeProperty('background');
    runway.replaceChildren(...images);
    themes.forEach(b => b.setAttribute('aria-pressed',String(button === b)));
    quizLink(theme);
  } catch {
    // The quiz still works independently of its homepage preview.
    if (token === selection) {
      quizLink(theme);
      themes.forEach(b => b.setAttribute('aria-pressed',String(button === b)));
      runway.replaceChildren();
      runway.style.background = 'center / cover url(assets/games/' + theme + '.webp)';
    }
  } finally {
    if (token === selection) runway.removeAttribute('aria-busy');
  }
}));
