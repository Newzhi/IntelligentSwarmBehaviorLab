/**
 * Flow Field - UI 控件管理
 * 将控制面板中的滑块/开关/按钮与运行时配置绑定
 */

// ========== UI 绑定 ==========

function initUI() {
    // 粒子参数
    bindSlider('count', 'countVal', (v) => {
        CFG.count = v;
        adjustParticleCount(v);
    });
    bindSlider('maxSpeed', 'maxSpeedVal', (v) => {
        CFG.maxSpeed = v;
        particles.forEach(p => p.maxSpeed = v);
    });
    bindSlider('maxForce', 'maxForceVal', (v) => {
        CFG.maxForce = v;
        particles.forEach(p => p.maxForce = v);
    });

    // 流场参数
    bindSlider('resolution', 'resolutionVal', (v) => {
        CFG.resolution = v;
        flowfield.setResolution(v);
    });
    bindSlider('noiseScale', 'noiseScaleVal', (v) => {
        CFG.noiseScale = v;
    });
    bindSlider('noiseSpeed', 'noiseSpeedVal', (v) => {
        CFG.noiseSpeed = v;
    });

    // 显示参数
    bindSlider('trailAlpha', 'trailAlphaVal', (v) => {
        CFG.trailAlpha = v;
    });

    bindCheckbox('showField', (v) => {
        CFG.showField = v;
    });

    bindSelect('colorMode', (v) => {
        CFG.colorMode = v;
    });

    // 鼠标交互
    bindCheckbox('mouseForce', (v) => {
        CFG.mouseForce = v;
    });
    bindSlider('mouseRadius', 'mouseRadiusVal', (v) => {
        CFG.mouseRadius = v;
    });
    bindSlider('mouseStrength', 'mouseStrengthVal', (v) => {
        CFG.mouseStrength = v;
    });
    bindSelect('mouseMode', (v) => {
        CFG.mouseMode = v;
    });

    // 按钮
    document.getElementById('btnRegenerate').addEventListener('click', regenerate);
    document.getElementById('btnReset').addEventListener('click', resetConfig);

    // 控制面板折叠
    const toggleBtn = document.getElementById('togglePanel');
    const panel = document.getElementById('controlPanel');
    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            panel.classList.toggle('collapsed');
            toggleBtn.textContent = panel.classList.contains('collapsed') ? '▶' : '◀';
        });
    }

    // 初始同步
    syncUIFromConfig();
}

// ========== 工具方法 ==========

/**
 * 绑定滑块
 */
function bindSlider(id, valId, callback) {
    const slider = document.getElementById(id);
    const valDisplay = document.getElementById(valId);
    if (!slider) return;

    slider.addEventListener('input', () => {
        const v = parseFloat(slider.value);
        if (valDisplay) valDisplay.textContent = v;
        callback(v);
    });
}

/**
 * 绑定复选框
 */
function bindCheckbox(id, callback) {
    const checkbox = document.getElementById(id);
    if (!checkbox) return;

    checkbox.addEventListener('change', () => {
        callback(checkbox.checked);
    });
}

/**
 * 绑定下拉选择
 */
function bindSelect(id, callback) {
    const select = document.getElementById(id);
    if (!select) return;

    select.addEventListener('change', () => {
        callback(select.value);
    });
}

/**
 * 从配置同步到 UI（用于重置时）
 */
function syncUIFromConfig() {
    setSlider('count', CFG.count);
    setSlider('maxSpeed', CFG.maxSpeed);
    setSlider('maxForce', CFG.maxForce);
    setSlider('resolution', CFG.resolution);
    setSlider('noiseScale', CFG.noiseScale);
    setSlider('noiseSpeed', CFG.noiseSpeed);
    setSlider('trailAlpha', CFG.trailAlpha);
    setSlider('mouseRadius', CFG.mouseRadius);
    setSlider('mouseStrength', CFG.mouseStrength);

    setCheckbox('showField', CFG.showField);
    setCheckbox('mouseForce', CFG.mouseForce);

    setSelect('colorMode', CFG.colorMode);
    setSelect('mouseMode', CFG.mouseMode);
}

function setSlider(id, value) {
    const slider = document.getElementById(id);
    const valDisplay = document.getElementById(id + 'Val');
    if (slider) {
        slider.value = value;
        if (valDisplay) valDisplay.textContent = value;
    }
}

function setCheckbox(id, value) {
    const checkbox = document.getElementById(id);
    if (checkbox) checkbox.checked = value;
}

function setSelect(id, value) {
    const select = document.getElementById(id);
    if (select) select.value = value;
}
