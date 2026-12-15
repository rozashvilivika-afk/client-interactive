(() => {
  'use strict';
  const C = window.DioraContent;
  const D = window.DioraDiagrams;
  const R = window.DioraReference;
  const order = ['base','doors','handles','storage','finish','check'];
  const names = {home:'Начало',base:'Основа шкафа',doors:'Двери и механизмы',handles:'Ручки',storage:'Наполнение',finish:'Внешний вид',check:'Проверка заказа',examples:'Примеры',glossary:'Словарь артикулов'};
  const state = {width:90,part:'sides',door:'hinged',doorWidth:90,hinge:'left',divided:true,fill:'drawers',fillHinge:'left',top:false,example:'hinged90',query:''};
  const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const main = document.getElementById('main');
  const icons = {
    home:'<path d="m3 10 9-7 9 7M5 9v12h14V9M9 21v-8h6v8"/>',
    examples:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    glossary:'<path d="M12 5c-3-2-6-2-9-1v15c3-1 6-1 9 1 3-2 6-2 9-1V4c-3-1-6-1-9 1Zm0 0v15"/>',
    download:'<path d="M12 3v12m-4-4 4 4 4-4M5 16v5h14v-5"/>'
  };
  const icon = id => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[id]}</svg>`;
  const checks = [
    ['Основа есть у каждой базы','ШД нужной ширины и комплект боковин. Для двух баз — два ШД и два комплекта БШ.'],
    ['Цвета видимых сторон согласованы','Внутренние детали — тауп. Боковины, фасады и оформление выбраны по проекту.'],
    ['Фасады соответствуют системе','Проверены ширина, материал и количество. У Винг совпадают стороны фасадов и механизма.'],
    ['Механизмы и профиль добавлены','Распашные: комплект петель на каждую дверь. Винг / купе: механизм и отдельный ходовой профиль.'],
    ['Ручки подходят и посчитаны','Модель и вариант взяты из перечня нужной системы. Для Push состав уточнён отдельно.'],
    ['Наполнение помещается и открывается','Есть нужный разделитель. Маленькие ящики Винг стоят на стороне без петель.'],
    ['Верхнее оформление проверено','Крыша уже в ШД. Топ выбран отдельно, боковые элементы — по краям ряда. У купе топа нет.'],
    ['Габариты и открывание проверены','Учтены фактическая ширина, высота, фасады, ручки, стены и место для движения дверей и ящиков.'],
    ['Схема и выгрузка в 1С сверены','Артикулы, цвета и количество совпадают. «Комплект», «деталь» и «ящик» посчитаны в своих единицах.']
  ];
  let checked = [];
  try { checked = JSON.parse(localStorage.getItem('diora-new-check-v1') || '[]').filter(n=>Number.isInteger(n)&&n>=0&&n<checks.length); } catch { checked = []; }
  let page = names[location.hash.slice(1)] ? location.hash.slice(1) : 'home';

  function nav() {
    const item = (id,number) => `<a class="nav-link${page===id?' is-active':''}" href="#${id}"${page===id?' aria-current="page"':''}>${number?`<span class="nav-index">${String(number).padStart(2,'0')}</span>`:icon(id)}<span>${names[id]}</span></a>`;
    document.getElementById('navigation').innerHTML = `${item('home')}<div class="nav-label">ПОДОБРАТЬ ПО ШАГАМ</div>${order.map((id,i)=>item(id,i+1)).join('')}<div class="nav-label">ПОД РУКОЙ</div>${item('examples')}${item('glossary')}`;
    document.getElementById('current-section').textContent = names[page];
    document.title = `${names[page]} — Диора NEW`;
  }
  function segment(action,values,active,label,extra='') {
    return `<div class="segmented ${extra}" role="group" aria-label="${esc(label)}">${values.map(([value,text])=>`<button type="button" class="segment${String(value)===String(active)?' is-active':''}" data-action="${action}" data-value="${esc(value)}" aria-pressed="${String(value)===String(active)}">${text}</button>`).join('')}</div>`;
  }
  function sources(items) {
    const pages = [...new Set((items||[]).flatMap(s=>s.kind==='pdf'?s.pages:[]))].sort((a,b)=>a-b);
    const audio = (items||[]).filter(s=>s.kind==='audio');
    return `<details class="sources"><summary>Источники и пояснения</summary><div class="details-content"><ul>${pages.length?`<li>Номенклатура: ${pages.map(p=>`<a href="assets/DioraNEW_nomenclature.pdf#page=${p}" target="_blank" rel="noopener">с. ${p}</a>`).join(', ')}</li>`:''}${audio.map(s=>`<li>Запись обучения: ${esc(s.start)}–${esc(s.end)}</li>`).join('')}</ul></div></details>`;
  }
  function details(items) { return `<div class="detail-stack">${items.map(d=>`<details><summary>${esc(d.title)}</summary><div class="details-content">${esc(d.body)}</div></details>`).join('')}</div>`; }
  function tips(items) {return `<div class="tips">${items.map(t=>`<div class="tip"><span class="tip-mark" aria-hidden="true">✓</span><div><strong>${esc(t.title)}</strong><p>${esc(t.text)}</p></div></div>`).join('')}</div>`;}
  function title(id) {
    const step=C.steps.find(s=>s.id===id);
    const index=order.indexOf(id);
    const text=step?.intro || (id==='examples'?'Посмотри, как отдельные позиции складываются в понятный состав. Каждый пример можно разобрать по строкам.':'Найди непонятное обозначение и узнай, что за ним стоит. Без заучивания всех артикулов.');
    return `<div class="page-header"><div class="eyebrow"><span class="eyebrow-dot"></span>${index>=0?`Шаг ${String(index+1).padStart(2,'0')} из 06`:'Всегда под рукой'}</div><h1>${step?.title || (id==='examples'?'Три примера для начала':'Артикулы на понятном языке')}</h1><p>${text}</p></div>`;
  }
  function footer(id) {
    const index=order.indexOf(id);
    if(index<0)return '';
    const prev=index===0?'home':order[index-1];
    const next=index===5?'examples':order[index+1];
    return `<div class="step-footer"><a class="previous-link" href="#${prev}">${index===0?'К началу':`Ранее: ${names[prev].toLowerCase()}`}</a><div class="next-block"><small>${index===5?'ЗАКРЕПИТЬ НА ПРИМЕРЕ':'СЛЕДУЮЩИЙ ШАГ'}</small><a class="button" href="#${next}">${names[next]}</a></div></div>`;
  }
  function home() {
    const blurbs=['ШД, боковины и то, что уже в комплекте','Фасады, петли и система открывания','Подходящая модель и нужное количество','Штанги, полки, разделители и ящики','Декоры, топы и фактические размеры','Последняя сверка перед оформлением'];
    return `<section class="hero"><div class="hero-copy"><div class="eyebrow"><span class="eyebrow-dot"></span>Диора NEW · для первого заказа</div><h1>Собрать шкаф.<span>Ничего не забыть.</span></h1><p class="hero-description">От основы до наполнения — шесть понятных шагов, реальные детали и примеры комплектации.</p><div class="hero-actions"><a class="button" href="#base">Начать с основы</a><a class="button secondary" href="#examples">Посмотреть примеры</a></div><div class="hero-caption"><span></span>Можно идти по порядку или открыть нужный раздел</div></div><figure class="hero-art"><div class="hero-photo"><img src="assets/coupe-room.jpg" alt="Шкаф-купе Диора NEW с комбинированными светлыми фасадами в интерьере" fetchpriority="high" width="415" height="472"></div><div class="hero-stamp">Одна серия<strong>Три системы дверей</strong></div><figcaption class="hero-product-label"><div><strong>Диора NEW</strong><span>Реальный пример из номенклатуры</span></div><span class="mini-pill">КУПЕ</span></figcaption></figure></section><section aria-labelledby="route-heading"><div class="section-heading"><h2 id="route-heading">Маршрут подбора</h2><p>Сначала обязательное,<br>затем детали</p></div><div class="route-grid">${order.map((id,i)=>`<a class="route-card" href="#${id}"><span class="route-num">${String(i+1).padStart(2,'0')}</span><div><h3>${names[id]}</h3><p>${blurbs[i]}</p></div></a>`).join('')}</div></section><div class="home-bottom"><p><strong>«Что означает этот артикул?»</strong><br>Нажми на обозначение — найдём его в словаре.</p><div class="chip-row">${['ШД902Т','БШ600','РК902','Я902РК'].map(code=>`<button class="code-chip" data-search="${code}">${code}</button>`).join('')}</div></div>`;
  }
  function base() {
    const step=C.steps[0], code=state.width===90?'ШД902Т':'ШД1002Т';
    const parts={
      body:['Входит в '+code,'Дно, крыша и цоколь','Основа снизу и сверху уже в комплекте ШД. Крыша закрывает корпус; декоративный топ выбирается отдельно.'],
      sides:['Добавляется отдельно','Две боковины = один БШ600','ШД приходит без боковых стенок. На одну базу нужен один комплект БШ600 — внутри две боковины.'],
      shelves:['Входит в '+code,'Две силовые полки','Жёстко закреплены и придают корпусу прочность. Их оставляют на месте при любом наполнении.'],
      back:['Входит в '+code,'Задняя стенка','Это часть основы шкафа. Отдельно добавлять заднюю стенку к стандартному комплекту ШД не нужно.']
    };
    const p=parts[state.part];
    return `<div class="step-layout"><div class="visual-stage"><div class="stage-top"><span class="stage-label">Нажми на деталь</span><span class="badge">База ${state.width} см</span></div><div class="stage-drawing">${D.cabinet({width:state.width,mode:'parts',selected:state.part})}</div><div class="stage-dimensions"><div><strong>${state.width===90?'896':'996'}</strong><span>ширина, мм</span></div><div><strong>590</strong><span>глубина, мм</span></div><div><strong>2318</strong><span>высота, мм</span></div></div><div class="part-picker" role="group" aria-label="Детали основы">${[['body','Дно и крыша'],['sides','Боковины'],['shelves','Силовые полки'],['back','Задняя стенка']].map(([key,label])=>`<button data-part="${key}" class="${state.part===key?'is-active':''}" aria-pressed="${state.part===key}">${label}</button>`).join('')}</div><p class="stage-caption" style="margin-top:13px">Учебная схема · без фасадов и наполнения</p></div><div><div class="control-row"><div><span class="control-label">Номинальная ширина базы</span>${segment('base-width',[[90,'90 см'],[100,'100 см']],state.width,'Ширина базы')}</div></div><div class="formula"><div class="formula-label">Минимум для одного корпуса</div><div class="formula-row"><div class="formula-item"><span class="code">${code} × 1</span><small>основные детали</small></div><span class="formula-plus">+</span><div class="formula-item"><span class="code">БШ600 × 1</span><small>комплект из 2 боковин</small></div></div></div><div class="part-description" aria-live="polite"><div class="included-tag">${p[0]}</div><h3>${p[1]}</h3><p>${p[2]}</p></div>${tips([step.tips[4],{title:'Две базы — два полных корпуса',text:'Два ШД + два комплекта боковин. Это четыре боковины; центральные стенки не исключаем.'}])}</div></div>${details(step.details)}${sources(step.sources)}`;
  }
  function miniBom(rows) {return `<div class="bom-mini">${rows.map(([code,name,qty])=>`<div class="bom-mini-row"><div><strong class="code">${esc(code)}</strong><small>${esc(name)}</small></div><span class="qty">${esc(qty)}</span></div>`).join('')}</div>`;}
  function doors() {
    const step=C.steps[1], w=state.width, wing=w===90?900:1000, coupe=w===90?180:200, side=state.hinge==='left'?'Л':'П';
    if(state.door==='hinged' && w===100) return `${segment('door-system',[['hinged','Распашные'],['wing','Винг Лайн'],['coupe','Купе']],state.door,'Система открывания','door-tabs')}<div class="step-layout"><div class="visual-stage"><div class="stage-top"><span class="stage-label">Выбранная основа</span><span class="badge">База 100 см</span></div><div class="stage-drawing">${D.cabinet({width:100,mode:'parts'})}</div><p class="stage-caption">Корпус 100 см · фасады ещё не подобраны</p></div><div class="door-description"><span class="badge yellow" style="margin-bottom:14px">Нужна отдельная схема</span><h2>Распашные для базы 100 см</h2><p>В переданных материалах нет подтверждённой схемы такого подбора. ФД124 относятся к базе 90 см и сюда автоматически не переносятся.</p><div class="note" style="margin-top:22px"><strong>Что можно посмотреть сейчас</strong>Для базы 100 см в номенклатуре есть Винг Лайн. Две базы по 100 см используются для купе 200.</div><div class="hero-actions" style="margin-top:22px"><button class="button" data-action="door-system" data-value="wing">Винг Лайн 100 см</button><button class="button secondary" data-action="door-width" data-value="90">Переключить на 90 см</button></div></div></div>${details(step.details)}${sources(step.sources)}`;
    const definitions={
      hinged:{name:'Две распашные двери',desc:'Каждая дверь открывается отдельно. В номенклатуре готовая схема дана для базы 90 см.',img:'hinged-90.jpg',caption:'Распашная система · вариант внешнего вида',tag:'База 90 см',rows:[['ФД124','Глухой фасад ЛДСП','2 шт.'],['ПетлиШД_д1','4 петли на одну дверь','2 компл.']],note:'Два фасада — два комплекта петель',body:'На каждую дверь нужен свой комплект. Ручки подберём следующим шагом.'},
      wing:{name:'Винг Лайн — двери складываются',desc:'Один артикул фасадов закрывает одну базу. Выбираем обычный механизм и ту же сторону петель.',img:w===90?'wing-90.jpg':'wing-100.jpg',caption:'Каталожный вариант. Сторона Л/П указана в подборе.',tag:`База ${w} см`,rows:[[`Ф${side}${wing}`,'Комплект глухих фасадов ЛДСП','1 компл.'],[`Механизм ВингЛайн ${side}`,`Петли ${state.hinge==='left'?'слева':'справа'}`,'1'],[`Ходовой профиль Винг${wing}`,'Добавляется отдельно','1']],note:'Л и П — это сторона петель',body:`Смотрим на шкаф спереди: петли ${state.hinge==='left'?'слева':'справа'}. Фасады и механизм — оба ${side}.`},
      coupe:{name:'Купе — двери сдвигаются',desc:`Система ${coupe} собирается на двух базах по ${w} см. Пример ниже — сочетание МДФ и зеркальных вставок.`,img:'coupe-closed.jpg',caption:'Купе · пример комбинации вставок',tag:`Две базы по ${w} см`,rows:[[`ФК${coupe}М`,'Вставки МДФ','2 компл.'],[`ФКЗ${coupe}`,'Зеркальные вставки','2 компл.'],['КРП_Купе','Рамочные профили','1 компл.'],['Механизм Купе','Механизм дверной системы','1'],[`Ходовой профиль Купе${coupe}`,'Профиль под ширину композиции','1']],note:'4 комплекта вставок — не 4 двери',body:'В одном комплекте две вставки. Чтобы собрать дверную систему, нужны также рамки, механизм и ходовой профиль.'}
    };
    const d=definitions[state.door];
    return `${segment('door-system',[['hinged','Распашные'],['wing','Винг Лайн'],['coupe','Купе']],state.door,'Система открывания','door-tabs')}<div class="step-layout"><div class="visual-stage"><div class="stage-top"><span class="stage-label">Как это выглядит</span><span class="badge">${d.tag}</span></div><div class="product-visual"><img src="assets/${d.img}" alt="${d.name}" loading="lazy"></div><p class="stage-caption">${d.caption}</p></div><div class="door-description"><h2>${d.name}</h2><p>${d.desc}</p>${state.door!=='hinged'?`<div class="control-row"><div><span class="control-label">${state.door==='coupe'?'Ширина системы':'Ширина базы'}</span>${segment('door-width',[[90,state.door==='coupe'?'180 см':'90 см'],[100,state.door==='coupe'?'200 см':'100 см']],w,'Ширина дверной системы')}</div>${state.door==='wing'?`<div><span class="control-label">Сторона петель</span>${segment('door-hinge',[['left','Слева · Л'],['right','Справа · П']],state.hinge,'Сторона петель Винг')}</div>`:''}</div>`:''}${miniBom(d.rows)}<div class="note"><strong>${d.note}</strong>${d.body}</div></div></div>${state.door==='coupe'?'<div class="note neutral" style="margin-top:20px"><strong>Топ на купе не устанавливается</strong>Он мешает движению дверей. Обычные распашные петли и накладные ручки автоматически не добавляем.</div>':''}${state.door==='wing'?details([{title:'А если клиент хочет Винг Лайн Push?',body:'Обычный механизм и Push — альтернативы. Полный состав Push и требования к ручке уточни по карточке системы. Нельзя просто убрать ручку из обычного комплекта и считать подбор завершённым.'}]):''}${details(step.details)}${sources(step.sources)}`;
  }
  function handles() {
    const step=C.steps[2];
    const cards=[{id:'hinged',title:'Распашные',count:'2 ручки',intro:'По одной на каждую дверь базы 90 см.',list:['Ручка Лофт 444 / 1200','РД192Линеа','РД192/1160Радиус','РД192Фрия_250 1 шт']},{id:'wing',title:'Винг Лайн',count:'1 ручка',intro:'На комплект фасадов одной базы с обычным механизмом.',list:['Ручка Лофт 444','РД192Линеа','РД192Радиус','РД192Фрия_250 1 шт']}];
    return `<div class="handles-layout">${cards.map(c=>`<section class="handle-card"><div class="handle-card-head"><h2>${c.title}</h2><span class="badge yellow">${c.count}</span></div><div class="handle-drawing">${D.handles({system:c.id})}</div><div class="handle-card-content"><p>${c.intro}</p><span class="control-label">Модели из номенклатуры</span><div class="handle-list">${c.list.map(v=>`<div>${v}</div>`).join('')}</div></div></section>`).join('')}</div><p class="small-text muted" style="margin-top:12px">На схемах показано количество ручек. Форма условная; модель и цвет выбираются по образцу.</p><div class="note handle-caveats"><strong>Сверяй полное название</strong>У распашных дверей и Винг Лайн списки отличаются. Длинная ручка из распашного перечня не переносится на Винг автоматически.</div>${details([{title:'Push и купе: как проверить ручки',body:step.details[1].body}])}${sources(step.sources)}`;
  }
  function storage() {
    const step=C.steps[3], w=state.width===90?'902':'1002', wn=state.width;
    const add=(code,name,qty,img)=>({code,name,qty,img});
    const rows=[];
    const divided=state.divided;
    if(divided)rows.push(add('РК902','Разделитель для обеих ширин','1 шт.','divider.png'));
    if(state.fill==='rail'||(!divided&&state.fill==='mixed')||(divided&&state.fill==='drawers')) rows.push(add(`ВД${w}${divided?'РК':''}`,divided?'Штанга для половины':'Штанга на всю ширину','1 шт.',divided?`rail-half-${wn}.${wn===90?'jpg':'png'}`:'rail-full.jpg'));
    if(state.fill==='shelves'||(divided&&state.fill==='mixed')) rows.push(add(`П${w}${divided?'РК':''}`,divided?'3 полки в одном комплекте':'1 полка в одной единице заказа',divided?(state.fill==='shelves'?'2 компл.':'1 компл.'):'3 шт.',divided?`shelves-half-${wn}.png`:`shelf-${wn}.png`));
    if(state.fill==='drawers'||state.fill==='mixed')rows.push(add(divided?`Я${w}РК`:`КД${w}Т`,divided?'Отдельный внутренний ящик':'Нижний блок из 2 ящиков',divided?'2 шт.':'1 компл.',divided?`drawer-${wn}.png`:`bottom-drawers-${wn}.${wn===90?'png':'jpg'}`));
    const wingMode=divided&&['drawers','mixed'].includes(state.fill);
    const options=divided?[['rail','На плечиках','Штанга в половине'],['shelves','На полках','По 3 полки с двух сторон'],['drawers','Штанга + ящики','Два отдельных ящика'],['mixed','Полки + ящики','Разные задачи хранения']]:[['rail','На плечиках','Штанга на всю ширину'],['shelves','На полках','Пример с тремя полками'],['drawers','Нижний комод','Один блок из 2 ящиков'],['mixed','Штанга + комод','Верх и низ для разного']];
    return `<div class="fill-toolbar"><div><span class="control-label">Ширина базы</span>${segment('fill-width',[[90,'90 см'],[100,'100 см']],wn,'Ширина для наполнения')}</div><div><span class="control-label">Средняя часть корпуса</span>${segment('fill-divider',[[false,'Без разделителя'],[true,'С разделителем']],divided,'Разделитель корпуса')}</div></div><div class="step-layout storage-layout"><div class="visual-stage"><div class="stage-top"><span class="stage-label">Учебная схема · вид спереди</span><span class="badge">${wn} см</span></div><div class="stage-drawing">${D.cabinet({width:wn,mode:'fill',divided,fill:state.fill,hinge:state.fillHinge})}</div><p class="stage-caption">${divided?'РК902 делит только среднюю часть корпуса.':'Две силовые полки сохраняются.'}</p>${wingMode?`<div class="hinge-control"><span class="control-label">Если двери — Винг Лайн</span>${segment('fill-hinge',[['left','Петли слева'],['right','Петли справа']],state.fillHinge,'Петли Винг для ящиков')}<div class="hinge-summary"><span>Вид спереди</span><strong>Ящики ${state.fillHinge==='left'?'справа':'слева'}</strong></div></div>`:''}</div><div><h2 style="font-size:24px">Что будем хранить?</h2><div class="fill-options" role="group" aria-label="Вариант наполнения">${options.map(([v,label,sub])=>`<button class="fill-option${state.fill===v?' is-active':''}" data-action="fill-kind" data-value="${v}" aria-pressed="${state.fill===v}">${label}<small>${sub}</small></button>`).join('')}</div><p class="fill-explanation">Для показанной схемы добавлены:</p><div class="part-cards">${rows.map(r=>`<div class="part-card"><img src="assets/${r.img}" alt="${esc(r.name)}" loading="lazy"><div><button class="code code-link" data-search="${r.code}">${r.code}</button><p>${r.name}</p></div><span class="qty">${r.qty}</span></div>`).join('')}</div><div class="note storage-note"><strong>${wingMode?'Ящики Я…РК — на стороне без петель':divided?'РК — наполнение для разделённой базы':['drawers','mixed'].includes(state.fill)?'КД — это целый нижний блок':'Наполнение на всю ширину'}</strong>${wingMode?'Переключи сторону петель на схеме: ящики переместятся в другую половину.':divided?'П…РК — комплект из трёх полок. Я…РК — один ящик; количество заказывается отдельно.':['drawers','mixed'].includes(state.fill)?'В КД902Т / КД1002Т уже два ящика. Такой блок можно использовать и с разделителем, и без него.':'Полки П902 / П1002 заказываются по одной. Штанги ВД902 / ВД1002 подходят для базы без центрального разделителя.'}</div></div></div><p class="small-text muted" style="margin-top:17px">Схема помогает понять принцип подбора. Расстановку и количество элементов сверяют с проектом отделения.</p>${details(step.details)}${sources(step.sources)}`;
  }
  function finish() {
    const step=C.steps[4];
    return `<div class="finish-layout"><div class="visual-stage"><div class="stage-top"><span class="stage-label">Внутри — тауп</span><span class="badge">Внешний вид — на выбор</span></div><div class="finish-photo"><img src="assets/hinged-double.jpg" alt="Две базы Диора NEW с открытыми распашными фасадами" loading="lazy"></div><p class="stage-caption">Вариант композиции из каталога</p><div style="margin-top:25px"><span class="control-label">Декоры ЛДСП</span><div class="swatches">${[['Тауп','#b4ac9f'],['Шпон дуба','#ad8b65'],['Капри','#c4ab91'],['Шоколад','#544237'],['Сонома','#d6c5ab']].map(([n,c])=>`<div class="swatch-item"><div class="swatch" style="background:${c}"></div>${n}</div>`).join('')}</div><p class="stage-caption" style="margin-top:16px;text-align:left">Цвета на экране условные. Для согласования используй реальные образцы.</p></div></div><div><h2>Крыша уже есть. Топ — отдельно.</h2><p class="finish-intro">Крыша входит в ШД и закрывает корпус. Т900 / Т1000 и боковые элементы ТБок600 создают верхнее оформление.</p><div class="control-row"><div><span class="control-label">Высота распашного / Винг Лайн</span>${segment('finish-top',[[false,'Без топа'],[true,'С топом']],state.top,'Верхнее оформление')}</div></div><div class="formula" style="margin-top:18px"><div class="formula-label">Высота композиции</div><div style="display:flex;align-items:baseline;gap:8px"><strong style="font-size:42px;line-height:1.1;font-weight:550;letter-spacing:-1.5px">${state.top?'2356':'2318'}</strong><span style="color:#b6c6bd;font-size:16px">мм</span></div><p class="small-text" style="color:#b6c6bd;margin-top:10px">${state.top?'Топ выбран как дополнительное оформление.':'Без дополнительного верхнего оформления.'}</p></div><div class="note"><strong>Для купе — только без топа</strong>Топ мешает работе раздвижных фасадов.</div><div class="finish-check">${tips([{title:'Топ выбирается по ширине базы',text:'Т900 — для 90 см; Т1000 — для 100 см.'},{title:'Боковые элементы — по краям ряда',text:'ТБок600 не умножается автоматически на все боковины. Проверь упаковочную единицу в карточке.'}])}</div></div></div><div class="section-heading"><h2>Номинал и фактический размер</h2><p>Для проверки места</p></div><div class="table-wrap"><table><thead><tr><th scope="col">Композиция</th><th scope="col">Фактическая ширина корпуса</th><th scope="col">Глубина корпуса</th></tr></thead><tbody><tr><td>База 90 см</td><td>896 мм</td><td>590 мм</td></tr><tr><td>База 100 см</td><td>996 мм</td><td>590 мм</td></tr><tr><td>Две базы по 90 / по 100 см</td><td>1792 / 1992 мм</td><td>590 мм</td></tr></tbody></table></div><p class="small-text muted" style="margin-top:12px">Глубина с дверями зависит от системы и материала. Ручки, зеркало и пространство для открывания учитываются отдельно.</p>${details(step.details)}${sources(step.sources)}`;
  }
  function checkSummary() {
    const total=checked.length, complete=total===checks.length;
    return `<div><div class="check-total">${total} <span>/ ${checks.length}</span></div><p>пунктов проверено</p></div><div class="progress-track" role="progressbar" aria-label="Проверенные пункты" aria-valuemin="0" aria-valuemax="${checks.length}" aria-valuenow="${total}"><div class="progress-fill" style="width:${total/checks.length*100}%"></div></div><p id="check-message" aria-live="polite" class="${complete?'check-complete':''}">${complete?'Все пункты отмечены. Сверь итоговую схему и спецификацию в 1С.':'Отмечай по мере проверки своего проекта.'}</p><a class="button" href="assets/DioraNEW_shpargalka.pdf" target="_blank" rel="noopener">${icon('download')}Версия в PDF</a><button class="reset-button" data-action="reset-check">Снять отметки</button>`;
  }
  function check() {
    const step=C.steps[5];
    return `<div class="check-layout"><div><div class="checklist">${checks.map(([title,text],i)=>`<label class="check-item${checked.includes(i)?' is-checked':''}"><input type="checkbox" data-check="${i}" ${checked.includes(i)?'checked':''}><div><strong>${title}</strong><span>${text}</span></div></label>`).join('')}</div><p class="check-source-note">Отметки сохраняются в этом браузере. Это твоя проверка проекта; программа не рассчитывает совместимость автоматически.</p></div><aside class="check-summary" id="check-summary">${checkSummary()}</aside></div>${details(step.details)}${sources(step.sources)}`;
  }
  function render(options={}) {
    nav();
    const views={home,base,doors,handles,storage,finish,check,examples:()=>R.examples(state.example),glossary:()=>R.glossary(state.query)};
    main.innerHTML=(page==='home'?'':title(page))+views[page]()+footer(page);
    if(options.focus){const el=main.querySelector(options.focus);if(el)el.focus({preventScroll:true});}
  }
  function go(id) {
    if(page===id){render();window.scrollTo(0,0);}else location.hash=id;
  }
  function closeMenu() {
    document.getElementById('sidebar').classList.remove('is-open');
    document.getElementById('nav-scrim').hidden=true;
    document.getElementById('menu-toggle').setAttribute('aria-expanded','false');
  }
  function saveChecks() {try{localStorage.setItem('diora-new-check-v1',JSON.stringify(checked));}catch{}}
  function act(action,value,el) {
    if(['base-width','fill-width','door-width'].includes(action)){state.width=Number(value);state.doorWidth=Number(value);}
    if(action==='door-system')state.door=value;
    if(action==='door-width')state.doorWidth=Number(value);
    if(action==='door-hinge')state.hinge=value;
    if(action==='fill-divider')state.divided=value==='true';
    if(action==='fill-kind')state.fill=value;
    if(action==='fill-hinge')state.fillHinge=value;
    if(action==='finish-top')state.top=value==='true';
    if(action==='reset-check'){checked=[];saveChecks();}
    render({focus:action==='reset-check'?'[data-action="reset-check"]':`[data-action="${action}"][data-value="${value}"]`});
  }
  document.addEventListener('click',event=>{
    const search=event.target.closest('[data-search]');
    if(search){state.query=search.dataset.search;go('glossary');return;}
    const part=event.target.closest('[data-part]');
    if(part){state.part=part.dataset.part;render({focus:`.part-picker [data-part="${state.part}"]`});return;}
    const example=event.target.closest('[data-example]');
    if(example){state.example=example.dataset.example;render({focus:`[data-example="${state.example}"]`});return;}
    const action=event.target.closest('[data-action]');
    if(action){act(action.dataset.action,action.dataset.value,action);return;}
    if(event.target.closest('.sidebar a'))closeMenu();
  });
  main.addEventListener('keydown',event=>{
    const part=event.target.closest('g[data-part]');
    if(part&&['Enter',' '].includes(event.key)){event.preventDefault();state.part=part.dataset.part;render({focus:`.part-picker [data-part="${state.part}"]`});}
  });
  main.addEventListener('change',event=>{
    if(!event.target.matches('[data-check]'))return;
    const n=Number(event.target.dataset.check);
    checked=event.target.checked?[...new Set([...checked,n])]:checked.filter(x=>x!==n);
    saveChecks();
    event.target.closest('.check-item').classList.toggle('is-checked',event.target.checked);
    document.getElementById('check-summary').innerHTML=checkSummary();
  });
  main.addEventListener('input',event=>{
    if(event.target.id!=='glossary-search')return;
    state.query=event.target.value;
    const start=event.target.selectionStart,end=event.target.selectionEnd;
    render({focus:'#glossary-search'});
    const input=document.getElementById('glossary-search');
    try {input.setSelectionRange(start,end);}catch{}
  });
  const downloadToggle = document.getElementById('download-toggle');
  const downloadOptions = document.getElementById('download-options');
  const downloadMenu = downloadToggle.parentElement;

  function setDownloadMenuOpen(open) {
    downloadOptions.hidden = !open;
    downloadToggle.setAttribute('aria-expanded', String(open));
  }
  downloadToggle.addEventListener('click', () => setDownloadMenuOpen(downloadOptions.hidden));
  downloadOptions.addEventListener('click', event => {
    if (!event.target.closest('a')) return;
    setDownloadMenuOpen(false);
    downloadToggle.focus();
  });
  document.addEventListener('click', event => {
    if (!downloadMenu.contains(event.target)) setDownloadMenuOpen(false);
  });
  downloadMenu.addEventListener('focusout', event => {
    if (event.relatedTarget && !downloadMenu.contains(event.relatedTarget)) setDownloadMenuOpen(false);
  });
  downloadMenu.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || downloadOptions.hidden) return;
    setDownloadMenuOpen(false);
    downloadToggle.focus();
  });

  document.getElementById('menu-toggle').addEventListener('click',()=>{
    const open=document.getElementById('sidebar').classList.toggle('is-open');
    document.getElementById('nav-scrim').hidden=!open;
    document.getElementById('menu-toggle').setAttribute('aria-expanded',String(open));
    if(open)document.querySelector('.sidebar .nav-link[aria-current="page"]')?.focus();
  });
  document.getElementById('nav-scrim').addEventListener('click',closeMenu);
  document.addEventListener('keydown',event=>{if(event.key==='Escape' && document.getElementById('sidebar').classList.contains('is-open')){closeMenu();document.getElementById('menu-toggle').focus();}});
  window.addEventListener('hashchange',()=>{
    const requested=location.hash.slice(1);
    if(requested==='main'){main.focus();return;}
    page=names[requested]?requested:'home';
    closeMenu();render();window.scrollTo({top:0,behavior:'instant'});main.focus({preventScroll:true});
  });
  render();
})();
