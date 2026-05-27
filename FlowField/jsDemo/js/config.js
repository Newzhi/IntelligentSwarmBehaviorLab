/**
 * Flow Field 默认配置
 * 所有可调参数集中管理
 */
const DEFAULT_CFG = {
    // ===== 粒子参数 =====
    count:          1000,       // 粒子数量（流场计算量小，可以多放粒子）
    maxSpeed:       3,          // 粒子最大速度
    maxForce:       0.15,       // 最大转向力（越小转向越柔和）

    // ===== 流场参数 =====
    resolution:     20,         // 网格分辨率（像素/格子，越小格子越多越精细）
    noiseScale:     0.06,       // Perlin Noise 缩放（越小流场越平滑/大尺度）
    noiseSpeed:     0.002,      // 流场时间演变速度（越大变化越快）

    // ===== 显示参数 =====
    trailAlpha:     0.04,       // 拖尾透明度（越小拖尾越长）
    showField:      false,      // 是否显示场向量箭头
    colorMode:      'speed',    // 颜色模式: speed / angle / field / white
    bgColor:        '#0a0a1a',  // 背景颜色

    // ===== 鼠标交互 =====
    mouseForce:     true,       // 是否启用鼠标扰动
    mouseRadius:    150,        // 鼠标影响半径
    mouseStrength:  0.5,        // 鼠标扰动强度
    mouseMode:      'attract',  // 鼠标模式: attract / repel / vortex
};

/**
 * 深拷贝配置（简单对象，无需递归）
 */
function cloneCfg(cfg) {
    return JSON.parse(JSON.stringify(cfg));
}

// 当前运行时配置
let CFG = cloneCfg(DEFAULT_CFG);
