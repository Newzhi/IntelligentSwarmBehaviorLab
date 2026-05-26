# Boids 可视化 Demo

一个**零依赖**的纯 HTML + Canvas 实现，直接双击 `index.html` 即可运行。

## 🚀 运行方式

直接双击 `index.html`（或拖到浏览器中打开），无需任何构建/服务器。

> 如果浏览器提示 CORS/file:// 限制，可在本目录下用 VS Code 的 Live Server 插件打开。

## 📂 文件结构

```
jsDemo/
├── index.html          # 入口页面（含控制面板）
├── css/
│   └── style.css       # 全部样式
└── js/
    ├── vec.js          # 二维向量工具类
    ├── config.js       # 默认参数 + 深拷贝工具
    ├── boid.js         # Boid 类（三大规则 + 鼠标跟随 + 逃离）
    ├── predator.js     # Predator 捕食者类
    ├── main.js         # 画布、主循环、群体管理
    └── ui.js           # DOM ↔ cfg 双向绑定
```

> 加载顺序见 `index.html` 末尾的 `<script>` 标签：
> `vec → config → boid → predator → main → ui`

## 🎮 功能一览

| 功能 | 操作方式 | 说明 |
|------|---------|------|
| **三大规则参数** | 拖动滑块 | 实时调节分离/对齐/聚合的半径与权重 |
| **群体规模** | 拖动 `N` 滑块 | 自动重新生成群体 |
| **鼠标跟随** | 勾选 ☑ "🖱️ 鼠标跟随" | 鱼群追随你的鼠标 |
| **向心鱼群** | 勾选 ☑ "🎯 向心鱼群" | 鱼群始终被吸向画面中心 |
| **添加捕食者** | 点击 "+ 添加捕食者" | 红色三角形会主动追逐最近的鱼，鱼群惊慌散开 |
| **清空捕食者** | 点击 "清空" | 移除所有捕食者 |
| **重置参数** | 点击 "↺ 重置参数" | 恢复出厂默认参数并重生群体 |
| **折叠面板** | 点击右上角 "✕ 收起" | 让画面更干净 |

## 🧠 设计要点

### 1. 模块化拆分
每个 `.js` 文件只做一件事：
- `vec.js` 不依赖任何其他文件
- `boid.js` / `predator.js` 只依赖 `vec.js`
- `main.js` 组合一切，并暴露 `window.App` 给 UI 调用
- `ui.js` 只读写 `App.cfg` 与 DOM

### 2. 默认配置 vs 运行配置
- `DEFAULT_CFG`（在 `config.js`）是**只读出厂值**
- 启动时 `cfg = cloneCfg(DEFAULT_CFG)`，所有运行时改动都在 `cfg` 上
- 点击"重置参数"时 → `Object.assign(cfg, cloneCfg(DEFAULT_CFG))` → UI 同步刷新

### 3. 鼠标跟随 / 向心 / 逃离 都是 `seek` / `flee`
- `seek(target)`：当前速度 → 朝 target 的期望速度，差值 = 转向力
- `flee(threat, r)`：仅在距离 < r 时返回 反向力，且距离越近放大越多

### 4. 捕食者实现
`Predator` 不参与 Boids 三规则，每帧用 O(N) 找最近鱼，朝其追击。鱼群通过 `flee(predator.pos, fleeRadius)` 应对，权重 `wFlee` 较大让效果更"惊慌"。

### 5. 主循环依然是两阶段
```js
for (b of flock)     b.flock(flock, cfg, ctx);   // 阶段 1：算力
for (p of predators) p.hunt(flock);
for (b of flock)     { b.update(); b.draw(); }   // 阶段 2：更新
for (p of predators) { p.update(); p.draw(); }
```

## 💡 推荐玩法

1. **观察纯涌现**：默认参数就能看到自然鸟群。
2. **极端测试**：把 `wSep` 拉到 0，看群体瞬间塌成一团。
3. **追鼠玩法**：开启"鼠标跟随"后，把 `wMouse` 拉高，群体像磁铁一样跟手。
4. **鱼缸感**：开启"向心鱼群"，让群体始终在屏幕中央打转。
5. **生态模拟**：添加 2~3 个捕食者，观察群体如何分裂、绕行、再合并 —— 这正是真实鱼群的"鱼漩涡"行为！
