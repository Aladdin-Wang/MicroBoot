import {english, installPrompt, labels, models, steps} from './content.js?v=v054-20261209';

const $ = selector => document.querySelector(selector);
const translations = [...document.querySelectorAll('[data-i18n]')];
const chinese = Object.fromEntries(translations.map(el => [el.dataset.i18n, el.innerHTML]));
let language = 'zh';
let model = 'v4';
let step = 0;
try { if (localStorage.getItem('microkeen-language') === 'en') language = 'en'; } catch { /* Preference storage is optional. */ }

function selectTabs(selector, attribute, value) {
  document.querySelectorAll(selector).forEach(button => {
    const selected = button.dataset[attribute] === String(value);
    button.setAttribute('aria-selected', String(selected));
    button.tabIndex = selected ? 0 : -1;
  });
}

function renderModel() {
  const item = models[model], copy = item[language];
  $('#model-name').textContent = copy.name;
  $('#model-title').innerHTML = copy.title;
  $('#model-description').textContent = copy.description;
  const img = $('#model-image');
  img.src = `/assets/${item.image}.webp${model === 'v4' ? '?v=v4-screen-20261007' : ''}`;
  img.alt = `${copy.name} ${language === 'zh' ? '实物图' : 'product photograph'}`;
  $('#model-buy').href = item.buyUrl;
  $('#model-features').replaceChildren(...copy.features.map((feature, index) => {
    const li = document.createElement('li'), number = document.createElement('span');
    number.textContent = `0${index + 1}`;
    li.append(number, feature);
    return li;
  }));
  selectTabs('[data-model]', 'model', model);
  $('#model-panel').setAttribute('aria-labelledby', `tab-${model}`);
}

function renderStep() {
  const item = steps[step], copy = item[language];
  $('#case-title').textContent = copy.title;
  $('#case-description').textContent = copy.description;
  $('#case-log').textContent = item.prompt[language];
  $('#case-guide').href = item.guide;
  $('#case-guide').textContent = language === 'zh' ? '查看完整使用指南 ↗' : 'Read the full guide ↗';
  $('#case-log').setAttribute('aria-label', language === 'zh' ? '可以对 AI 这样说' : 'Ask AI');
  const video = $('#case-video');
  const source = $('#case-video-src');
  if (video && source) {
    video.pause();
    video.poster = `/assets/${item.image}.webp`;
    if (source.getAttribute('src') !== item.video) {
      source.setAttribute('src', item.video);
      video.load();
    }
  }
  $('#case-counter').textContent = `0${step + 1} / 0${steps.length}`;
  selectTabs('[data-step]', 'step', step);
  $('#case-panel').setAttribute('aria-labelledby', `step-${step}`);
}

function renderLanguage() {
  document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en';
  const dictionary = language === 'zh' ? chinese : english;
  translations.forEach(el => {
    if (dictionary[el.dataset.i18n] !== undefined) el.innerHTML = dictionary[el.dataset.i18n];
  });
  document.querySelectorAll('[data-label]').forEach(el => el.setAttribute('aria-label', labels[language][el.dataset.label]));
  $('#language').innerHTML = language === 'zh' ? 'EN <span aria-hidden="true">↗</span>' : '中文 <span aria-hidden="true">↗</span>';
  $('#language').setAttribute('aria-label', language === 'zh' ? 'Switch to English' : '切换为中文');
  $('.hero-product img').alt = language === 'zh' ? 'MKLink V4 实物斜侧视图，带彩屏与侧面接口' : 'MKLink V4 product photograph with color display and side connector';
  $('.nav .brand').setAttribute('aria-label', language === 'zh' ? 'MicroKeen 首页' : 'MicroKeen home');
  document.title = language === 'zh' ? 'MicroKeen · 让想法在硬件上运行' : 'MicroKeen · Connect ideas to hardware';
  $('meta[name="description"]').content = language === 'zh'
    ? 'MicroKeen MKLink V4 / V3：集成在线与脱机烧录、30 MHz SuperWatch 波形、高速 RTT、RTOS Trace、最高 10 Mbps 串口/RS485、灵活面板与 AI Skill 共享数据流调试。'
    : 'MicroKeen MKLink V4 / V3: online & offline flashing, 30 MHz SuperWatch waveforms, high-speed RTT, RTOS Trace, 10 Mbps UART/RS485, Flexible Panels and shared AI debugging.';
  $('#copy-status').textContent = '';
  renderModel();
  renderStep();
}

$('#language').addEventListener('click', () => {
  language = language === 'zh' ? 'en' : 'zh';
  try { localStorage.setItem('microkeen-language', language); } catch { /* Continue without persistence. */ }
  renderLanguage();
});

document.querySelectorAll('[data-model]').forEach(button => button.addEventListener('click', () => {
  model = button.dataset.model;
  renderModel();
}));

document.querySelectorAll('[data-step]').forEach(button => button.addEventListener('click', () => {
  step = Number(button.dataset.step);
  renderStep();
}));

$('#next-step').addEventListener('click', () => {
  step = (step + 1) % steps.length;
  renderStep();
});

document.querySelectorAll('[role=tablist]').forEach(list => list.addEventListener('keydown', event => {
  const buttons = [...list.querySelectorAll('[role=tab]')];
  const current = buttons.indexOf(document.activeElement);
  if (current < 0 || !['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : (current + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length;
  buttons[next].focus();
  buttons[next].click();
}));

function closeMenu() {
  $('#nav-links').classList.remove('open');
  $('#menu').setAttribute('aria-expanded', 'false');
}

$('#menu').addEventListener('click', () => {
  const open = $('#nav-links').classList.toggle('open');
  $('#menu').setAttribute('aria-expanded', String(open));
});

$('#nav-links').addEventListener('click', event => {
  if (event.target.closest('a')) closeMenu();
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && $('#menu').getAttribute('aria-expanded') === 'true') {
    closeMenu();
    $('#menu').focus();
  }
});

window.matchMedia('(min-width: 701px)').addEventListener('change', event => {
  if (event.matches) closeMenu();
});

const dialog = $('#image-dialog');
$('#enlarge').addEventListener('click', () => {
  const item = steps[step], copy = item[language];
  $('#dialog-image').src = `/assets/${item.image}.webp`;
  $('#dialog-image').alt = copy.alt;
  dialog.showModal();
});
$('#close-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  const rect = dialog.getBoundingClientRect();
  if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
});
dialog.addEventListener('close', () => $('#enlarge').focus());

$('#copy-prompt').addEventListener('click', async () => {
  const text = installPrompt[language];
  const status = $('#copy-status');
  try {
    await navigator.clipboard.writeText(text);
    status.textContent = language === 'zh' ? '已复制官方安装提示词，直接发送给 Codex / Claude Code / Gemini 反重力即可。' : 'Official install prompt copied. Paste it directly into Codex, Claude Code or Gemini Antigravity.';
  } catch {
    status.textContent = language === 'zh' ? '浏览器限制自动复制，请点右侧“查看 Skill 与 MCP 文档”复制完整提示词。' : 'Clipboard access blocked. Open the Skill & MCP docs link to copy the full prompt.';
  }
});

renderLanguage();
