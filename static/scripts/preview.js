const preview = document.getElementById('glyph-preview');
const phoneMap = new Map();
preview.childNodes.forEach((el) => {
  if (el === undefined || el.id === undefined) return;
  phoneMap.set(el.id, { el: el });
});

let activePhone = null;
const phone = window.innerWidth < 900;
const singleRingtonePreview = window.location.pathname.includes('/g/');
const proSVG = phoneMap.get('(4a) Pro').el;
const proDots = proSVG.querySelectorAll('rect');
let proPixelRatio = 0;

function layoutProDots() {
  if (activePhone !== '(4a) Pro') return;

  const bounds = proSVG.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  const width = bounds.width * ratio;
  const height = bounds.height * ratio;
  if (!width || !height) return;

  // IDs index a 13×13 grid; leave room for the circular preview's edge.
  const pitch = Math.floor(Math.min(width, height) / 15.5);
  const size = Math.round(pitch * 0.8);
  const x = Math.round(bounds.left * ratio + (width - 12 * pitch - size) / 2) - bounds.left * ratio;
  const y = Math.round(bounds.top * ratio + (height - 12 * pitch - size) / 2) - bounds.top * ratio;

  proSVG.setAttribute('viewBox', `0 0 ${width} ${height}`);
  proDots.forEach((dot) => {
    const index = Number(dot.id);
    dot.setAttribute('x', x + (index % 13) * pitch);
    dot.setAttribute('y', y + Math.floor(index / 13) * pitch);
    dot.setAttribute('width', size);
    dot.setAttribute('height', size);
  });
  proPixelRatio = ratio;
}

new ResizeObserver(layoutProDots).observe(proSVG);

function showFrame(rowIndex = 0) {
  if (!window.nowPlaying.CSV) return;

  let glyphRow = window.nowPlaying.CSV[rowIndex];
  if (!glyphRow || glyphRow.length == 0) {
    const len = window.nowPlaying.CSV[0].length;
    glyphRow = new Array(len).fill('0'); // all zeros
  }

  const model = window.nowPlaying.phoneModel;
  const glyphs = phoneMap.get(model).el.querySelectorAll('path, rect');
  glyphs.forEach((glyph) => {
    const range = glyph.id.split('-');
    if (range.length == 1) {
      // for simple glyphs
      glyph.setAttribute('opacity', opacity(glyphRow[parseInt(range[0])], 4095));
    } else {
      // for glyphs split into paths (they need to have a gradient)
      const gradientParts = phoneMap.get(model).el.querySelector('#gradient-' + glyph.id).children;
      for (let i = 0; i < gradientParts.length; i++) {
        const colIndex = parseInt(gradientParts[i].id.split('-')[1]);
        gradientParts[i].setAttribute('stop-opacity', opacity(glyphRow[colIndex], 4095));
      }
    }
  });
}

function showPhoneModel() {
  if (phone && (activePhone === null || activePhone === undefined)) {
    preview.style.display = 'none';
  } else {
    preview.style.display = 'block';
  }
  phoneMap.forEach((phone) => {
    if (activePhone === phone.el.id) phone.el.style.display = 'block';
    else phone.el.style.display = 'none';
  });
  if (['(1)', '(1)_15', '(2)'].includes(activePhone)) {
    preview.classList.replace('square', 'rectangle');
    preview.classList.replace('circle', 'rectangle');
    preview.classList.replace('vertical-rect', 'rectangle');
  } else if (['(2a)', '(3a)'].includes(activePhone)) {
    preview.classList.replace('rectangle', 'square');
    preview.classList.replace('circle', 'square');
    preview.classList.replace('vertical-rect', 'square');
  } else if (['(3)', '(4a) Pro'].includes(activePhone)) {
    preview.classList.replace('rectangle', 'circle');
    preview.classList.replace('square', 'circle');
    preview.classList.replace('vertical-rect', 'circle');
  } else if (['(4a)'].includes(activePhone)) {
    preview.classList.replace('rectangle', 'vertical-rect');
    preview.classList.replace('square', 'vertical-rect');
    preview.classList.replace('circle', 'vertical-rect');
  }
  layoutProDots();
}

function update() {
  if (window.nowPlaying == undefined) window.nowPlaying = {};

  if (window.nowPlaying.isPlaying) {
    // console.log(window.nowPlaying.CSV)
    const time = window.nowPlaying.player.media.currentTime;
    const rowIndex = Math.ceil(time * 60);
    showFrame(rowIndex);
  }
  if (activePhone !== window.nowPlaying.phoneModel) {
    activePhone = window.nowPlaying.phoneModel;
    showPhoneModel();
  }
  if (activePhone === '(4a) Pro' && proPixelRatio !== (window.devicePixelRatio || 1)) layoutProDots();
  requestAnimationFrame(update);
}

const minOpacity = 0.1;
function opacity(value, maxValue = 4095) {
  return minOpacity + (1 - minOpacity) * (value / maxValue);
}

requestAnimationFrame(update);
