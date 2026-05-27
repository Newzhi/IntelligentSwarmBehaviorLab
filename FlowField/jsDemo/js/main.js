/**
 * Flow Field Following - 主程序
 * 管理画布、流场、粒子系统和动画循环
 */

// ========== 全局变量 ==========
let canvas, ctx;
let flowfield;
let particles = [];
let perlin;
let zoff = 0;              // 时间偏移（驱动流场演变）
let animationId = null;
let mousePos = null;        // 鼠标位置
let isMouseDown = false;

// ========== 初始化 ==========

function init() {
    canvas = document.getElementById('canvas');
    ctx = canvas.getContext('2d');

    resizeCanvas();
    window.addEventListener('resize', onResize);

    // 鼠标事件
    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('mousedown', () => isMouseDown = true);
    canvas.addEventListener('mouseup', () => isMouseDown = false);
    canvas.addEventListener('mouseleave', () => { mousePos = null; isMouseDown = false; });

    // 触摸事件（移动端）
    canvas.addEventListener('touchmove', onTouchMove, { passive: false });
    canvas.addEventListener('touchstart', (e) => {
        isMouseDown = true;
        onTouchMove(e);
    });
    canvas.addEventListener('touchend', () => { isMouseDown = false; mousePos = null; });

    // 初始化 Perlin Noise
    perlin = new PerlinNoise(Math.random() * 65536);

    // 初始化流场
    flowfield = new FlowField(CFG.resolution, canvas.width, canvas.height, perlin);

    // 初始化粒子
    createParticles();

    // 初始化 UI 控件
    initUI();

    // 清屏
    ctx.fillStyle = CFG.bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 启动动画循环
    animate();
}

/**
 * 创建粒子
 */
function createParticles() {
    particles = [];
    for (let i = 0; i < CFG.count; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        particles.push(new Particle(x, y, CFG.maxSpeed, CFG.maxForce));
    }
}

/**
 * 调整粒子数量（运行时增减）
 */
function adjustParticleCount(newCount) {
    if (newCount > particles.length) {
        // 增加粒子
        for (let i = particles.length; i < newCount; i++) {
            const x = Math.random() * canvas.width;
            const y = Math.random() * canvas.height;
            particles.push(new Particle(x, y, CFG.maxSpeed, CFG.maxForce));
        }
    } else if (newCount < particles.length) {
        // 减少粒子
        particles.length = newCount;
    }
}

// ========== 动画循环 ==========

function animate() {
    animationId = requestAnimationFrame(animate);

    // 半透明清屏 → 产生拖尾效果
    ctx.fillStyle = hexToRgba(CFG.bgColor, CFG.trailAlpha);
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 更新流场（时间偏移缓慢增加）
    zoff += CFG.noiseSpeed;
    flowfield.update(zoff, CFG.noiseScale);

    // 可选：绘制场向量
    if (CFG.showField) {
        flowfield.draw(ctx);
    }

    // 更新和绘制所有粒子
    for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // 跟随流场
        p.follow(flowfield);

        // 鼠标扰动
        if (CFG.mouseForce && mousePos) {
            applyMouseForce(p);
        }

        // 更新物理
        p.update();

        // 边界环绕
        p.edges(canvas.width, canvas.height);

        // 绘制
        p.draw(ctx, CFG.colorMode, flowfield);
    }
}

/**
 * 应用鼠标扰动力
 */
function applyMouseForce(particle) {
    const dx = mousePos.x - particle.pos.x;
    const dy = mousePos.y - particle.pos.y;
    const distSq = dx * dx + dy * dy;
    const radius = CFG.mouseRadius;

    if (distSq < radius * radius && distSq > 1) {
        const dist = Math.sqrt(distSq);
        const strength = CFG.mouseStrength * (1 - dist / radius);

        let force;
        switch (CFG.mouseMode) {
            case 'attract':
                force = new Vec(dx, dy).normalize().mult(strength);
                break;
            case 'repel':
                force = new Vec(-dx, -dy).normalize().mult(strength);
                break;
            case 'vortex':
                // 垂直方向旋转
                force = new Vec(-dy, dx).normalize().mult(strength);
                break;
            default:
                force = new Vec(dx, dy).normalize().mult(strength);
        }

        particle.applyForce(force);
    }
}

// ========== 工具函数 ==========

/**
 * 十六进制颜色转 rgba
 */
function hexToRgba(hex, alpha) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * 画布自适应
 */
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

/**
 * 窗口大小变化处理
 */
function onResize() {
    resizeCanvas();
    flowfield.resize(canvas.width, canvas.height);

    // 重新清屏
    ctx.fillStyle = CFG.bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

/**
 * 鼠标移动
 */
function onMouseMove(e) {
    mousePos = { x: e.clientX, y: e.clientY };
}

/**
 * 触摸移动
 */
function onTouchMove(e) {
    e.preventDefault();
    const touch = e.touches[0];
    mousePos = { x: touch.clientX, y: touch.clientY };
}

/**
 * 重新生成流场种子
 */
function regenerate() {
    perlin.reseed(Math.random() * 65536);
    zoff = 0;

    // 重置粒子位置
    for (const p of particles) {
        p.reset(canvas.width, canvas.height);
    }

    // 清屏
    ctx.fillStyle = CFG.bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

/**
 * 重置所有参数为默认值
 */
function resetConfig() {
    CFG = cloneCfg(DEFAULT_CFG);
    
    // 重建流场
    flowfield.setResolution(CFG.resolution);
    
    // 重建粒子
    createParticles();

    // 更新 UI
    syncUIFromConfig();

    // 清屏
    ctx.fillStyle = CFG.bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

// ========== 启动 ==========
window.addEventListener('DOMContentLoaded', init);
