// ===== ДАНІ ТАРИФІВ (демо). Все редагується прямо тут =====
// city.tariffs — поточні міські тарифи
// city.benchmark — "еталон" для порівняння переплати (можеш задати нац. середні)
const CITIES = [
  {
    id: "kyiv", name: "Київ",
    tariffs:   { el: 4.32, gas: 8.20, water: 35.00 },
    benchmark: { el: 3.99, gas: 7.50, water: 30.00 }
  },
  {
    id: "lviv", name: "Львів",
    tariffs:   { el: 4.32, gas: 8.50, water: 32.00 },
    benchmark: { el: 3.99, gas: 7.50, water: 30.00 }
  },
  {
    id: "kharkiv", name: "Харків",
    tariffs:   { el: 4.32, gas: 8.10, water: 31.00 },
    benchmark: { el: 3.99, gas: 7.50, water: 30.00 }
  }
];

// ===== УТИЛІТИ =====
const $ = (id) => document.getElementById(id);
const fmt = (v) => Number(v||0).toLocaleString('uk-UA',
  { style:'currency', currency:'UAH', maximumFractionDigits:2 }
);
const clampPos = (n) => Math.max(0, Number(n)||0);

// ===== ЕЛЕМЕНТИ =====
const citySel = $('city');
const tEl = $('t_el'), tGas = $('t_gas'), tWater = $('t_water');

const elPrev = $('el_prev'), elCurr = $('el_curr');
const gasPrev = $('gas_prev'), gasCurr = $('gas_curr');
const wPrev = $('w_prev'), wCurr = $('w_curr');

const costEl = $('cost_el'), costGas = $('cost_gas'), costWater = $('cost_water');
const kwhNote = $('kwh_note'), gasNote = $('gas_note'), waterNote = $('water_note');

const totalEl = $('total'), totalNote = $('total_note');
const overEl = $('overpay'), overNote = $('overpay_note');

const calcBtn = $('calcBtn'), resetBtn = $('resetBtn');

// ===== ІНІЦІАЛІЗАЦІЯ МІСТ =====
function renderCities(){
  citySel.innerHTML = CITIES.map(c=>`<option value="${c.id}">${c.name}</option>`).join('');
  citySel.value = CITIES[0].id;
  applyCityTariffs();
}

function getCity(){
  return CITIES.find(c=>c.id===citySel.value) || CITIES[0];
}

function applyCityTariffs(){
  const { tariffs } = getCity();
  tEl.value    = tariffs.el;
  tGas.value   = tariffs.gas;
  tWater.value = tariffs.water;
}

// ===== РОЗРАХУНОК =====
function calc(){
  const city = getCity();
  const tariffs = {
    el: clampPos(tEl.value),
    gas: clampPos(tGas.value),
    water: clampPos(tWater.value)
  };
  const bench = city.benchmark;

  const kwh = clampPos(elCurr.value) - clampPos(elPrev.value);
  const m3g = clampPos(gasCurr.value) - clampPos(gasPrev.value);
  const m3w = clampPos(wCurr.value)  - clampPos(wPrev.value);

  const elCost   = kwh * tariffs.el;
  const gasCost  = m3g * tariffs.gas;
  const waterCost= m3w * tariffs.water;

  const total = elCost + gasCost + waterCost;

  // "Переплата" — наскільки дорожче за еталонні тарифи за ті ж обсяги
  const benchTotal =
      kwh * bench.el + m3g * bench.gas + m3w * bench.water;
  const overpay = total - benchTotal;

  // Вивід
  costEl.textContent = fmt(elCost);
  costGas.textContent = fmt(gasCost);
  costWater.textContent = fmt(waterCost);

  kwhNote.textContent   = `${kwh.toFixed(2)} кВт⋅год × ${tariffs.el.toFixed(2)} грн`;
  gasNote.textContent   = `${m3g.toFixed(2)} м³ × ${tariffs.gas.toFixed(2)} грн`;
  waterNote.textContent = `${m3w.toFixed(2)} м³ × ${tariffs.water.toFixed(2)} грн`;

  totalEl.textContent = fmt(total);
  totalNote.textContent =
    `Еталон: ${fmt(benchTotal)} (ел ${bench.el}/газ ${bench.gas}/вода ${bench.water} грн)`;

  overEl.textContent = (overpay === 0) ? '—' : fmt(overpay);
  overEl.style.color = overpay > 0 ? '#ffb020' : '#52d273';
  overNote.textContent =
    overpay > 0
      ? 'Платиш дорожче за еталонні тарифи.'
      : (overpay < 0 ? 'Платиш менше за еталонні тарифи.' : 'Без різниці з еталоном.');
}

function resetAll(){
  [elPrev, elCurr, gasPrev, gasCurr, wPrev, wCurr].forEach(i=>i.value=0);
  applyCityTariffs();
  costEl.textContent = costGas.textContent = costWater.textContent = '—';
  [kwhNote, gasNote, waterNote, totalNote].forEach(n=>n.textContent='');
  totalEl.textContent = overEl.textContent = '—';
  overEl.style.color = '';
}

// ===== ПОДІЇ =====
citySel.addEventListener('change', applyCityTariffs);
calcBtn.addEventListener('click', calc);
resetBtn.addEventListener('click', resetAll);
['input','change'].forEach(ev=>{
  [tEl,tGas,tWater,elPrev,elCurr,gasPrev,gasCurr,wPrev,wCurr]
    .forEach(el=>el.addEventListener(ev,()=>{})); // залишив “тиху” реакцію; розрахунок по кнопці
});

// старт
renderCities();
resetAll();
