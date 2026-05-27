/**
 * UI 控制器：把 DOM 控件 ↔ cfg 双向绑定
 */
(function () {
  const cfg = App.cfg;

  // ---------- 滑块绑定 ----------
  const sliders = [
    { id: 'count',     onChange: v => App.spawnFlock(cfg.count = v) },
    { id: 'maxSpeed' },
    { id: 'maxForce' },
    { id: 'sepRadius' },
    { id: 'aliRadius' },
    { id: 'cohRadius' },
    { id: 'wSep' },
    { id: 'wAli' },
    { id: 'wCoh' },
    { id: 'wMouse' },
    { id: 'wCenter' },
    { id: 'orbitRadius' },
    { id: 'wFlee' },
    { id: 'fleeRadius' },
  ];

  sliders.forEach(({ id, onChange }) => {
    const slider = document.getElementById(id);
    const label  = document.getElementById(id + 'Val');
    if (!slider) return;

    const sync = () => {
      slider.value      = cfg[id];
      label.textContent = cfg[id];
    };
    sync();

    slider.addEventListener('input', () => {
      const v = parseFloat(slider.value);
      cfg[id] = v;
      label.textContent = v;
      if (onChange) onChange(v);
    });
  });

  // ---------- 开关 ----------
  const toggles = ['mouseFollow', 'centripetal'];
  toggles.forEach(id => {
    const cb = document.getElementById(id);
    cb.checked = cfg[id];
    cb.addEventListener('change', () => { cfg[id] = cb.checked; });
  });

  // ---------- 按钮 ----------
  document.getElementById('addPredator').addEventListener('click', () => App.addPredator());
  document.getElementById('clearPredator').addEventListener('click', () => App.clearPredators());
  document.getElementById('resetBtn').addEventListener('click', () => App.resetAll());

  // ---------- 折叠面板 ----------
  document.getElementById('togglePanel').addEventListener('click', (e) => {
    document.getElementById('panel').classList.toggle('collapsed');
    e.currentTarget.textContent =
      document.getElementById('panel').classList.contains('collapsed') ? '☰ 展开' : '✕ 收起';
  });

  // ---------- 暴露同步方法（重置时调用）----------
  window.UI = {
    syncFromCfg(newCfg) {
      sliders.forEach(({ id }) => {
        const slider = document.getElementById(id);
        const label  = document.getElementById(id + 'Val');
        if (!slider) return;
        slider.value      = newCfg[id];
        label.textContent = newCfg[id];
      });
      toggles.forEach(id => { document.getElementById(id).checked = newCfg[id]; });
    }
  };
})();
