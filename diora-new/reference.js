(() => {
  'use strict';

  const PDF_PATH = 'assets/DioraNEW_nomenclature.pdf';
  const images = {
    hinged90: {src: 'assets/hinged-90.jpg', alt: 'Распашной шкаф Диора NEW из каталога'},
    wing90: {src: 'assets/wing-90.jpg', alt: 'Шкаф Диора NEW с фасадами Винг Лайн из каталога'},
    coupe180: {src: 'assets/coupe-room.jpg', alt: 'Шкаф-купе Диора NEW в интерьере из каталога'}
  };
  const summaries = {
    hinged90: 'Одна база · две распашные двери · штанга на всю ширину',
    wing90: 'Одна база · петли слева · два внутренних ящика справа',
    coupe180: 'Две базы · раздвижные двери · четыре комплекта вставок'
  };

  function content() {
    return window.DioraContent || {examples: [], glossary: [], plain_terms: [], limits: {}};
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, character => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[character]));
  }

  function normalized(value) {
    return String(value == null ? '' : value).toLocaleLowerCase('ru').replace(/ё/g, 'е').trim();
  }

  function searchForm(value) {
    return normalized(value)
      .replace(/пол(?:к[а-я]*|ок)/g, 'полк')
      .replace(/ящик[а-я]*/g, 'ящик')
      .replace(/распашн[а-я]*/g, 'распашн')
      .replace(/шкаф[а-я]*/g, 'шкаф');
  }

  function sources(items) {
    const pages = new Set();
    const audio = new Map();
    (items || []).forEach(item => {
      if (item.kind === 'pdf') {
        (item.pages || []).forEach(page => {
          const number = Number(page);
          if (Number.isInteger(number) && number > 0) pages.add(number);
        });
      } else if (item.kind === 'audio' && item.start && item.end) {
        audio.set(`${item.start}-${item.end}`, `${item.start}–${item.end}`);
      }
    });
    if (!pages.size && !audio.size) return '';
    const pdf = pages.size ? `<p>Номенклатура: ${[...pages].sort((a, b) => a - b).map(page =>
      `<a href="${PDF_PATH}#page=${page}" target="_blank" rel="noopener noreferrer">с. ${page}</a>`
    ).join(', ')}.</p>` : '';
    const recording = audio.size ? `<p class="muted">Запись обучения: ${[...audio.values()].map(esc).join('; ')}.</p>` : '';
    return `<details class="sources"><summary>Источники</summary><div class="sources-body">${pdf}${recording}</div></details>`;
  }

  function bomTable(rows, label) {
    return `<div class="table-scroll"><table class="bom-table" aria-label="${esc(label || 'Состав учебного примера')}">
      <thead><tr><th scope="col">Артикул</th><th scope="col">Что это</th><th scope="col">Количество</th></tr></thead>
      <tbody>${(rows || []).map(row => `<tr>
        <td><span class="code">${esc(row.code)}</span></td>
        <td>${esc(row.label)}</td>
        <td><strong>${esc(row.qty)}</strong> <span>${esc(row.unit)}</span></td>
      </tr>`).join('')}</tbody>
    </table></div>`;
  }

  function examples(activeId) {
    const data = content();
    const list = data.examples || [];
    const active = list.find(item => item.id === activeId) || list[0];
    if (!active) return '<div class="reference-content"><p class="muted">Примеры пока недоступны.</p></div>';
    const image = images[active.id] || images.hinged90;
    const caption = active.id === 'coupe180'
      ? 'Вариант внешнего вида из каталога. В примере — корпус и дверная система; наполнение выбирается отдельно.'
      : 'Вариант внешнего вида из каталога. Учебный состав ниже — без топа.';
    const checks = (active.before_order || []).length ? `<div class="example-before-order">
      <h3>Перед оформлением</h3><ul class="check-list">${active.before_order.map(item => `<li>${esc(item)}</li>`).join('')}</ul>
    </div>` : '';
    const optional = (active.optional || []).map(item => `<details class="example-optional">
      <summary>${esc(item.title)}</summary>
      <p>${esc(item.body)}</p>
      ${item.bom && item.bom.length ? bomTable(item.bom, item.title) : ''}
      ${sources(item.source)}
    </details>`).join('');

    return `<div class="reference-content reference-examples">
      <div class="segmented" role="group" aria-label="Выберите учебный пример">
        ${list.map(item => `<button type="button" class="segment${item.id === active.id ? ' is-active' : ''}" data-example="${esc(item.id)}" aria-pressed="${item.id === active.id ? 'true' : 'false'}">${esc(item.title)}</button>`).join('')}
      </div>
      <div class="example-layout">
        <figure class="example-visual panel">
          <img class="example-image" src="${esc(image.src)}" alt="${esc(image.alt)}" loading="lazy" decoding="async">
          <figcaption class="muted">${esc(caption)}</figcaption>
        </figure>
        <div class="example-copy panel">
          <span class="badge">${esc(active.status || 'Учебный пример')}</span>
          <h2>${esc(active.subtitle)}</h2>
          <p class="example-summary muted">${esc(summaries[active.id] || active.layout?.description || '')}</p>
          ${bomTable(active.bom, `Состав: ${active.title}`)}
          <div class="note"><strong>Запомни</strong><p>${esc(active.key_lesson)}</p></div>
          ${checks}
          ${optional}
          ${sources(active.sources)}
        </div>
      </div>
    </div>`;
  }

  function matches(query, values) {
    if (!query) return true;
    const haystack = searchForm(values.join(' '));
    return searchForm(query).split(/\s+/).filter(Boolean).every(token => haystack.includes(token));
  }

  function glossaryCard(item) {
    return `<article class="glossary-card panel">
      <div class="glossary-codes">${(item.codes || []).map(code => `<span class="code">${esc(code)}</span>`).join('')}</div>
      <h3>${esc(item.name)}</h3>
      <p>${esc(item.meaning)}</p>
      <p class="glossary-unit"><strong>${esc(item.unit)}</strong></p>
      ${item.requires ? `<p class="muted glossary-requires">К нему: ${esc(item.requires)}.</p>` : ''}
      ${sources(item.source)}
    </article>`;
  }

  function termCard(item) {
    return `<article class="glossary-card glossary-term panel">
      <span class="badge">Простыми словами</span>
      <h3>${esc(item.term)}</h3>
      <p>${esc(item.meaning)}</p>
    </article>`;
  }

  function glossary(query) {
    const data = content();
    const value = String(query == null ? '' : query);
    const cleaned = normalized(value);
    const terms = data.plain_terms || [];
    const entries = (data.glossary || []).filter(item => matches(cleaned, [
      ...(item.codes || []), item.name || '', item.meaning || '', item.unit || '', item.requires || ''
    ])).sort((a,b) => {
      const rank = item => !cleaned ? 0 : (item.codes || []).some(code => normalized(code) === cleaned) ? 2 : (item.codes || []).some(code => normalized(code).startsWith(cleaned)) ? 1 : 0;
      return rank(b)-rank(a);
    });
    const foundTerms = cleaned ? terms.filter(item => matches(cleaned, [item.term, item.meaning])) : [];
    const isPd = cleaned === 'пд' || /^пд\d/.test(cleaned);
    const pdFallback = (data.limits?.search_fallbacks || []).find(item => normalized(item.query) === 'пд');
    const fallback = isPd ? `<div class="note glossary-fallback"><strong>Про обозначение ПД</strong><p>${esc(pdFallback?.text || 'В этих материалах ПД не расшифровано. Проверь полное название позиции в 1С.')}</p></div>` : '';
    const count = entries.length + foundTerms.length;
    const result = count ? `<div class="glossary-grid">${entries.map(glossaryCard).join('')}${foundTerms.map(termCard).join('')}</div>` : isPd ? '' :
      '<div class="panel glossary-empty"><h3>Такого обозначения пока нет</h3><p class="muted">Попробуй часть артикула или простое слово: «боковина», «полка», «ящик». Точное название позиции можно сверить в 1С.</p></div>';

    return `<div class="reference-content reference-glossary">
      <div class="glossary-search-wrap">
        <label for="glossary-search">Найти деталь или обозначение</label>
        <input id="glossary-search" type="search" value="${esc(value)}" placeholder="Например, ШД902Т, БШ600, полка" autocomplete="off" spellcheck="false" aria-describedby="glossary-search-help">
        <p id="glossary-search-help" class="muted">Ищи по артикулу или назначению. Рядом указано, сколько деталей входит в одну единицу заказа.</p>
      </div>
      <details class="plain-terms panel">
        <summary>Шесть простых слов для начала</summary>
        <dl class="terms-grid">${terms.map(item => `<div><dt>${esc(item.term)}</dt><dd>${esc(item.meaning)}</dd></div>`).join('')}</dl>
      </details>
      <p class="glossary-result-count muted" aria-live="polite">${cleaned ? `Найдено: ${count}` : `${entries.length} групп обозначений`}</p>
      ${fallback}
      ${result}
    </div>`;
  }

  window.DioraReference = Object.freeze({examples, glossary});
})();
