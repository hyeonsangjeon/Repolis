const COPY = {
  ko: {
    label: '그래픽',
    names: { auto: '자동', eco: '절전', balanced: '균형', high: '고화질', ultra: 'Ultra' },
    auto: '기기 성능에 맞춰 조절해요.',
    eco: '해상도를 낮춰 배터리를 아껴요.',
    balanced: '선명함과 부드러운 움직임을 고루 살려요.',
    high: '먼 곳의 지붕과 창문까지 또렷하게 그려요.',
    ultra: '화면 해상도에 맞춰 최대 4K로 그려요.',
    current: '현재', limited: '이 기기에서는 해상도를 제한해요.',
    fallback: '그래픽 복구 후 절전 모드로 실행 중이에요.', retry: '다시 적용',
    recovering: '그래픽 복구 중…', unsaved: '이 설정은 저장되지 않아요.'
  },
  en: {
    label: 'Graphics',
    names: { auto: 'Auto', eco: 'Eco', balanced: 'Balanced', high: 'High', ultra: 'Ultra' },
    auto: 'Adapts to device performance.',
    eco: 'Lower resolution to save power.',
    balanced: 'Balances sharpness and smooth motion.',
    high: 'Sharper detail on distant roofs and windows.',
    ultra: 'Native display resolution, up to 4K.',
    current: 'Using', limited: 'Resolution is capped on this device.',
    fallback: 'Graphics restored in Eco mode.', retry: 'Retry',
    recovering: 'Restoring graphics…', unsaved: 'This setting won’t be saved.'
  }
};

export function createGraphicsPicker(root, { select }) {
  root.innerHTML = `
    <label for="graphicsMode">
      <svg class="townIcon" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="3"/><path d="M8 21h8m-4-4v4M6 12l3-3 3 3 5-5m-3 0h3v3"/></svg>
      <span></span>
    </label>
    <span id="graphicsReadout"></span>
    <select id="graphicsMode" aria-describedby="graphicsReadout graphicsHint"></select>
    <div id="graphicsHint" role="status"></div>
    <button id="graphicsRetry" type="button" aria-describedby="graphicsHint" hidden></button>`;
  const label = root.querySelector('label span');
  const menu = root.querySelector('select');
  const readout = root.querySelector('#graphicsReadout');
  const hint = root.querySelector('#graphicsHint');
  const retry = root.querySelector('#graphicsRetry');
  for (const mode of Object.keys(COPY.ko.names)) menu.add(new Option('', mode));
  menu.addEventListener('change', () => select(menu.value));
  retry.addEventListener('click', () => {
    if (retry.hidden) return;
    select(menu.value);
    menu.focus();
  });

  let copy;
  function update({ mode, effective, width, height, limited, recovering, fallback, saved }, lang) {
    const next = lang === 'en' ? COPY.en : COPY.ko;
    if (copy !== next) {
      copy = next;
      label.textContent = copy.label;
      retry.textContent = copy.retry;
      for (const option of menu.options) option.textContent = copy.names[option.value];
    }
    if (menu.value !== mode) menu.value = mode;
    const pixels = width > 0 && height > 0 && !recovering ? `${width} × ${height} px` : '—';
    if (readout.textContent !== pixels) readout.textContent = pixels;
    const current = mode !== effective ? `${copy.current} ${copy.names[effective]} · ` : '';
    const canRetry = fallback === true && !recovering;
    if (retry.hidden === canRetry) retry.hidden = !canRetry;
    const message = recovering ? copy.recovering : canRetry ? copy.fallback : current + (limited ? copy.limited : copy[mode]);
    const text = saved === false ? message + ' ' + copy.unsaved : message;
    if (hint.textContent !== text) hint.textContent = text;
  }
  return { update };
}
