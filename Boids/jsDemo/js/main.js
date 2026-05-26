/**
 * 主程序：负责画布、群体、捕食者管理、主循环
 */
(function () {
  // ============== 画布初始化 ==============
  const canvas = document.getElementById('canvas');
  const ctx    = canvas.getContext('2d');
  let W = 0, H = 0;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  // ============== 状态 ==============
  const cfg = cloneCfg(DEFAULT_CFG);    // 当前配置
  let flock = [];                        // 鱼群
  let predators = [];                    // 捕食者
  const mouse = new Vec(W / 2, H / 2);   // 鼠标坐标
  let mouseInside = false;

  // ============== 群体管理 ==============
  function spawnFlock(n) {
    flock = [];
    for (let i = 0; i < n; i++) {
      flock.push(new Boid(Math.random() * W, Math.random() * H));
    }
  }

  function addPredator() {
    predators.push(new Predator(Math.random() * W, Math.random() * H));
  }

  function clearPredators() { predators = []; }

  function resetAll() {
    Object.assign(cfg, cloneCfg(DEFAULT_CFG));
    spawnFlock(cfg.count);
    clearPredators();
    if (window.UI) UI.syncFromCfg(cfg);   // 让 UI 同步显示
  }

  // ============== 鼠标 ==============
  canvas.addEventListener('mousemove', (e) => {
    mouse.set(e.clientX, e.clientY);
    mouseInside = true;
  });
  canvas.addEventListener('mouseleave', () => { mouseInside = false; });

  // ============== 主循环 ==============
  function tick() {
    // 半透明清屏 → 拖尾
    ctx.fillStyle = 'rgba(10, 16, 26, 0.22)';
    ctx.fillRect(0, 0, W, H);

    // 上下文（传给每个 boid）
    const runCtx = {
      mouse:     (cfg.mouseFollow && mouseInside) ? mouse : null,
      center:    cfg.centripetal ? new Vec(W / 2, H / 2) : null,
      predators: predators,
    };

    // —— 阶段 1：算力 ——
    for (const b of flock)      b.flock(flock, cfg, runCtx);
    for (const p of predators)  p.hunt(flock);

    // —— 阶段 2：更新 + 绘制 ——
    for (const b of flock) {
      b.update(cfg);
      b.edges(W, H);
      b.draw(ctx);
    }
    for (const p of predators) {
      p.update();
      p.edges(W, H);
      p.draw(ctx);
    }

    // 状态文字
    drawHUD();

    requestAnimationFrame(tick);
  }

  function drawHUD() {
    ctx.fillStyle = 'rgba(155, 179, 199, 0.85)';
    ctx.font = '12px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.textBaseline = 'top';
    const lines = [
      `鱼群数量: ${flock.length}`,
      `捕食者:   ${predators.length}`,
      `鼠标跟随: ${cfg.mouseFollow ? '开启' : '关闭'}`,
      `向心鱼群: ${cfg.centripetal ? '开启' : '关闭'}`,
    ];
    lines.forEach((t, i) => ctx.fillText(t, 16, 16 + i * 16));
  }

  // ============== 初始化 ==============
  spawnFlock(cfg.count);
  tick();

  // 暴露给 UI 用
  window.App = {
    cfg,
    spawnFlock,
    addPredator,
    clearPredators,
    resetAll,
    getStats: () => ({ flock: flock.length, predators: predators.length }),
  };
})();
