/**
 * 全局配置
 *  - DEFAULT_CFG 是出厂默认值（用于"重置参数"按钮）
 *  - 运行时使用 cfg（深拷贝自 DEFAULT_CFG）
 */
const DEFAULT_CFG = {
  // 群体规模
  count:        180,

  // 速度/力上限
  maxSpeed:     3.5,
  maxForce:     0.1,

  // 三大规则半径
  sepRadius:    25,
  aliRadius:    50,
  cohRadius:    50,

  // 三大规则权重
  wSep:         1.5,
  wAli:         1.0,
  wCoh:         1.0,

  // 扩展玩法开关
  mouseFollow:  false,    // 鼠标跟随
  centripetal:  false,    // 向心鱼群
  // 捕食者数量由 main 直接管理（addPredator/clear）

  // 扩展玩法权重
  wMouse:       1.0,
  wCenter:      0.6,
  orbitRadius:  150,     // 向心绕圈的轨道半径
  wFlee:        2.5,
  fleeRadius:   100,
};

/** 深拷贝（参数都是基本类型，JSON 即可） */
function cloneCfg(c) { return JSON.parse(JSON.stringify(c)); }
