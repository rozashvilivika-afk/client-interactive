/* Diora NEW: schematic illustrations, deliberately independent of product photos. */
(function (global) {
  'use strict';

  const C = { ink: '#202b2b', white: '#ffffff', pale: '#eef1f0', taupe: '#b8b1a5', yellow: '#ffc52d' };
  let serial = 0;
  const n = value => Math.round(value * 100) / 100;
  const rect = (x, y, w, h, attrs = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" ${attrs}/>`;
  const line = (x1, y1, x2, y2, attrs = '') => `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" ${attrs}/>`;

  function cabinet(options = {}) {
    const width = Number(options.width) === 100 ? 100 : 90;
    const mode = options.mode === 'parts' ? 'parts' : 'fill';
    const selected = ['body', 'sides', 'shelves', 'back'].includes(options.selected) ? options.selected : null;
    const divided = mode === 'fill' && Boolean(options.divided);
    const fill = ['rail', 'shelves', 'drawers', 'mixed'].includes(options.fill) ? options.fill : 'rail';
    const hinge = options.hinge === 'right' ? 'right' : 'left';
    const uid = `diora-cabinet-${++serial}`;
    const w = width === 100 ? 280 : 252;
    const x = (400 - w) / 2, y = 34, h = 348, t = 11;
    const ix = x + t, iw = w - t * 2;
    const upper = 101, lower = 310, shelfT = 9;
    const middleTop = upper + shelfT, middleBottom = lower;
    const center = 200, dividerT = 8;
    const left = { x: ix, w: center - dividerT / 2 - ix };
    const right = { x: center + dividerT / 2, w: ix + iw - center - dividerT / 2 };
    const all = { x: ix, w: iw };
    const drawerBay = hinge === 'left' ? right : left;
    const otherBay = hinge === 'left' ? left : right;
    const labels = {
      body: 'Верхняя и нижняя горизонтальные детали',
      sides: 'Две боковины',
      shelves: 'Две силовые горизонтальные полки',
      back: 'Задняя стенка'
    };
    const color = (part, normal) => mode === 'parts' && selected === part ? C.yellow : normal;
    const group = (part, content) => `<g ${mode === 'parts' ? `data-part="${part}" tabindex="0" role="button" aria-label="${labels[part]}" aria-pressed="${selected === part}" style="cursor:pointer;outline:none"` : `aria-label="${labels[part]}"`} class="diora-part diora-part-${part}">${content}</g>`;
    const board = (bx, by, bw, bh, part) => rect(bx, by, bw, bh, `rx="1.2" fill="${color(part, C.taupe)}" stroke="${C.ink}" stroke-width="1.2"`);

    function rail(bay) {
      const rx = bay.x + 11, rw = bay.w - 22, ry = middleTop + 23;
      const positions = [0.29, 0.65];
      let s = `<g aria-label="Штанга с условной одеждой">`;
      s += rect(rx, ry, rw, 4, `rx="2" fill="${C.ink}"`);
      s += rect(rx - 2, ry - 3, 4, 10, `rx="1" fill="${C.taupe}"`);
      s += rect(rx + rw - 2, ry - 3, 4, 10, `rx="1" fill="${C.taupe}"`);
      positions.forEach((fraction, i) => {
        const cx = rx + rw * fraction, hw = Math.min(24, rw * 0.19), hy = ry + 16;
        s += `<path d="M ${n(cx - 2)} ${n(ry + 12)} q 8 -8 1 -11 q -6 -1 -5 5 M ${n(cx)} ${n(ry + 12)} L ${n(cx - hw)} ${n(hy + 13)} L ${n(cx + hw)} ${n(hy + 13)} Z" fill="none" stroke="${C.ink}" stroke-width="1.3" stroke-linejoin="round"/>`;
        s += `<path d="M ${n(cx - hw + 3)} ${n(hy + 11)} L ${n(cx - hw - 8)} ${n(hy + 30)} L ${n(cx - hw + 1)} ${n(hy + 37)} L ${n(cx - hw + 6)} ${n(hy + 29)} L ${n(cx - hw + 6)} ${n(hy + 82)} L ${n(cx + hw - 6)} ${n(hy + 82)} L ${n(cx + hw - 6)} ${n(hy + 29)} L ${n(cx + hw - 1)} ${n(hy + 37)} L ${n(cx + hw + 8)} ${n(hy + 30)} L ${n(cx + hw - 3)} ${n(hy + 11)} Q ${n(cx)} ${n(hy + 22)} ${n(cx - hw + 3)} ${n(hy + 11)} Z" fill="${i ? C.taupe : C.pale}" stroke="${C.ink}" stroke-width="1.05" stroke-linejoin="round"/>`;
      });
      return s + '</g>';
    }

    function extraShelves(bay) {
      let s = '<g aria-label="Дополнительные полки">';
      [157, 212, 267].forEach(sy => {
        s += rect(bay.x + 1, sy, bay.w - 2, 6, `rx=".8" fill="${C.taupe}" stroke="${C.ink}" stroke-width="1.05"`);
        s += line(bay.x + 3, sy + 1.5, bay.x + bay.w - 3, sy + 1.5, `stroke="${C.white}" stroke-opacity=".6" stroke-width="1"`);
      });
      return s + '</g>';
    }

    function narrowDrawers(bay) {
      const dx = bay.x + 5, dw = bay.w - 10, dy = 235;
      let s = `<g aria-label="Маленькие ящики в половине без петель">`;
      s += rect(dx, dy, dw, 72, `rx="1.5" fill="${C.taupe}" stroke="${C.ink}" stroke-width="1.2"`);
      [dy + 3, dy + 38].forEach(dy2 => {
        s += rect(dx + 3, dy2, dw - 6, 31, `rx="1" fill="${C.white}" stroke="${C.ink}" stroke-width="1.05"`);
        s += rect(dx + dw * .29, dy2 + 7, dw * .42, 3, `rx="1.5" fill="${C.ink}"`);
      });
      return s + '</g>';
    }

    function bottomDrawers() {
      const dx = ix + 4, dw = iw - 8, dy = lower + shelfT + 4, dh = y + h - t - dy - 4;
      let s = '<g aria-label="Нижний блок КД с двумя ящиками">';
      s += rect(dx, dy, dw, dh, `rx="1.3" fill="${C.taupe}" stroke="${C.ink}" stroke-width="1.2"`);
      [0, 1].forEach(i => {
        const frontH = (dh - 9) / 2, frontY = dy + 3 + i * (frontH + 3);
        s += rect(dx + 3, frontY, dw - 6, frontH, `rx="1" fill="${C.white}" stroke="${C.ink}" stroke-width="1.05"`);
        s += line(dx + dw * .34, frontY + 5, dx + dw * .66, frontY + 5, `stroke="${C.ink}" stroke-width="2.5" stroke-linecap="round"`);
      });
      return s + '</g>';
    }

    let content = '';
    if (mode === 'fill') {
      if (divided) {
        if (fill === 'rail') content += rail(otherBay);
        if (fill === 'shelves') content += extraShelves(left) + extraShelves(right);
        if (fill === 'drawers') content += rail(otherBay) + narrowDrawers(drawerBay);
        if (fill === 'mixed') content += extraShelves(otherBay) + narrowDrawers(drawerBay);
        content += rect(center - dividerT / 2, middleTop, dividerT, middleBottom - middleTop, `rx=".8" fill="${C.taupe}" stroke="${C.ink}" stroke-width="1.2" aria-label="Разделитель между силовыми полками"`);
      } else {
        if (fill === 'rail') content += rail(all);
        if (fill === 'shelves') content += extraShelves(all);
        if (fill === 'drawers') content += bottomDrawers();
        if (fill === 'mixed') content += rail(all) + bottomDrawers();
      }
    }

    const title = mode === 'parts'
      ? `Схема деталей шкафа ${width}: две боковины, верх, дно, задняя стенка и две силовые полки`
      : `Схема наполнения шкафа ${width}${divided ? ` с разделителем; петли ${hinge === 'left' ? 'слева' : 'справа'}` : ' без разделителя'}`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 430" role="img" aria-labelledby="${uid}-title" style="width:100%;height:auto;display:block" class="diora-cabinet" data-mode="${mode}">
      <title id="${uid}-title">${title}</title>
      <style>.diora-cabinet .diora-part[role="button"]:focus-visible{filter:drop-shadow(0 0 3px #ffc52d)}.diora-cabinet .diora-part[role="button"]:hover{filter:brightness(1.04)}</style>
      <ellipse cx="200" cy="393" rx="${n(w * .56)}" ry="10" fill="${C.ink}" opacity=".055"/>
      ${group('back', rect(ix, y + t, iw, h - t * 2, `fill="${color('back', C.pale)}" stroke="${C.ink}" stroke-width="1.1"`))}
      ${content}
      ${group('body', board(x + t, y, iw, t, 'body') + board(x + t, y + h - t, iw, t, 'body'))}
      ${group('shelves', board(ix, upper, iw, shelfT, 'shelves') + board(ix, lower, iw, shelfT, 'shelves'))}
      ${group('sides', board(x, y, t, h, 'sides') + board(x + w - t, y, t, h, 'sides'))}
      ${line(x - 8, y + h + 6, x + w + 8, y + h + 6, `stroke="${C.ink}" stroke-opacity=".13" stroke-width="1"`)}
    </svg>`;
  }

  function handles(options = {}) {
    const system = options.system === 'wing' ? 'wing' : 'hinged';
    const uid = `diora-handles-${++serial}`;
    const title = system === 'wing' ? 'Схема Wing Line: два фасада и одна ручка' : 'Схема распашных фасадов: два фасада и две ручки';
    const handle = (x, y) => rect(x, y, 5, 40, `rx="2.5" fill="${C.ink}"`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 290" role="img" aria-labelledby="${uid}-title" style="width:100%;height:auto;display:block" class="diora-handles">
      <title id="${uid}-title">${title}</title>
      <ellipse cx="160" cy="268" rx="118" ry="7" fill="${C.ink}" opacity=".055"/>
      ${rect(49, 24, 222, 232, `rx="3" fill="${C.taupe}" stroke="${C.ink}" stroke-width="1.2"`)}
      ${rect(54, 29, 104, 222, `rx="1.2" fill="${C.white}" stroke="${C.ink}" stroke-width="1.1"`)}
      ${rect(162, 29, 104, 222, `rx="1.2" fill="${C.pale}" stroke="${C.ink}" stroke-width="1.1"`)}
      ${system === 'wing' ? handle(249, 120) : handle(142, 120) + handle(173, 120)}
    </svg>`;
  }

  global.DioraDiagrams = Object.freeze({ cabinet, handles });
})(window);
