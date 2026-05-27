/**
 * Boid 类（一只"鸟"/"鱼"）
 *
 * 三大核心规则：
 *   - separate(boids)  分离：远离过近邻居
 *   - align(boids)     对齐：匹配邻居平均速度
 *   - cohere(boids)    聚合：朝邻居中心靠拢
 *
 * 额外行为（用于扩展玩法）：
 *   - seek(target)     追随某点（鼠标跟随用）
 *   - flee(threat, r)  逃离某点（捕食者来袭用）
 *
 * 所有 "力" 都遵循 Reynolds 公式：
 *   steering = limit( desired - velocity, maxForce )
 */
class Boid {
  constructor(x, y, opts = {}) {
    this.pos = new Vec(x, y);
    this.vel = Vec.random().mul(2 + Math.random() * 2);
    this.acc = new Vec();
    this.color = opts.color || '#4fc3f7';
    this.size  = opts.size  || 6;
  }

  // ---------- 三大规则 ----------
  separate(boids, cfg) {
    const steer = new Vec();
    let count = 0;
    for (const o of boids) {
      if (o === this) continue;
      const d = this.pos.distance(o.pos);
      if (d > 0 && d < cfg.sepRadius) {
        const diff = Vec.sub(this.pos, o.pos);
        diff.div(d * d);            // 距离越近权重越大
        steer.add(diff);
        count++;
      }
    }
    if (count > 0) {
      steer.div(count)
           .setMag(cfg.maxSpeed)
           .sub(this.vel)
           .limit(cfg.maxForce);
    }
    return steer;
  }

  align(boids, cfg) {
    const steer = new Vec();
    let count = 0;
    for (const o of boids) {
      if (o === this) continue;
      const d = this.pos.distance(o.pos);
      if (d > 0 && d < cfg.aliRadius) {
        steer.add(o.vel);
        count++;
      }
    }
    if (count > 0) {
      steer.div(count)
           .setMag(cfg.maxSpeed)
           .sub(this.vel)
           .limit(cfg.maxForce);
    }
    return steer;
  }

  cohere(boids, cfg) {
    const center = new Vec();
    let count = 0;
    for (const o of boids) {
      if (o === this) continue;
      const d = this.pos.distance(o.pos);
      if (d > 0 && d < cfg.cohRadius) {
        center.add(o.pos);
        count++;
      }
    }
    if (count > 0) {
      center.div(count).sub(this.pos)        // 朝向中心
            .setMag(cfg.maxSpeed)
            .sub(this.vel)
            .limit(cfg.maxForce);
      return center;
    }
    return new Vec();
  }

  // ---------- 额外行为 ----------
  /** 追随目标点（用于鼠标吸引） */
  seek(target, cfg) {
    const desired = Vec.sub(target, this.pos);
    const dMag    = desired.mag();
    if (dMag < 0.001) return new Vec();
    desired.setMag(cfg.maxSpeed);
    return desired.sub(this.vel).limit(cfg.maxForce);
  }

  /**
   * 围绕目标点做圆周运动（向心力 = 切线力 + 径向修正力）
   * - 切线力：垂直于半径方向，驱动绕圈
   * - 径向修正力：当距离偏离理想轨道半径时，推回轨道
   */
  orbit(center, cfg) {
    const toCenter = Vec.sub(center, this.pos);
    const dist = toCenter.mag();
    if (dist < 0.001) return new Vec();

    // 理想轨道半径（画面短边的 1/4，确保鱼群有足够的绕行空间）
    const orbitRadius = cfg.orbitRadius || 150;

    // 1. 切线方向（垂直于半径，逆时针旋转）
    const tangent = new Vec(-toCenter.y, toCenter.x).normalize();

    // 2. 切线力：让 boid 沿切线方向以 maxSpeed 运动
    const desiredTangent = tangent.clone().setMag(cfg.maxSpeed);
    const tangentForce = Vec.sub(desiredTangent, this.vel).limit(cfg.maxForce);

    // 3. 径向修正力：距离远于轨道半径时拉回，近于时推出
    const radialError = dist - orbitRadius;
    const radialDir = toCenter.clone().normalize();
    // 修正强度与偏差成正比，限制在 maxForce 范围内
    const radialStrength = Math.min(Math.abs(radialError) / orbitRadius, 1.0) * cfg.maxForce;
    const radialForce = radialDir.mul(radialError > 0 ? radialStrength : -radialStrength);

    // 合成：切线力为主（权重 1.0），径向修正为辅（权重 0.5）
    return tangentForce.mul(1.0).add(radialForce.mul(0.5));
  }

  /** 逃离威胁点（仅在距离 < radius 时生效）。返回的力会被加大权重，更"惊慌" */
  flee(threat, radius, cfg) {
    const d = this.pos.distance(threat);
    if (d > radius) return new Vec();
    const desired = Vec.sub(this.pos, threat).setMag(cfg.maxSpeed);
    // 距离越近逃得越急（线性放大）
    const urgency = 1 + (radius - d) / radius;
    return desired.sub(this.vel).limit(cfg.maxForce * 2).mul(urgency);
  }

  // ---------- 合成 ----------
  /**
   * 计算这一帧总加速度
   * @param {Boid[]} boids   所有同类
   * @param {object} cfg     全局配置（含权重、半径等）
   * @param {object} ctx     上下文：mouse / center / predators
   */
  flock(boids, cfg, ctx) {
    const sep = this.separate(boids, cfg).mul(cfg.wSep);
    const ali = this.align   (boids, cfg).mul(cfg.wAli);
    const coh = this.cohere  (boids, cfg).mul(cfg.wCoh);

    this.acc.add(sep).add(ali).add(coh);

    // 鼠标跟随
    if (cfg.mouseFollow && ctx.mouse) {
      this.acc.add(this.seek(ctx.mouse, cfg).mul(cfg.wMouse));
    }
    // 向心鱼群（围绕画面中心做圆周运动）
    if (cfg.centripetal && ctx.center) {
      this.acc.add(this.orbit(ctx.center, cfg).mul(cfg.wCenter));
    }
    // 躲避捕食者
    if (ctx.predators && ctx.predators.length > 0) {
      for (const p of ctx.predators) {
        this.acc.add(this.flee(p.pos, cfg.fleeRadius, cfg).mul(cfg.wFlee));
      }
    }
  }

  update(cfg) {
    this.vel.add(this.acc).limit(cfg.maxSpeed);
    this.pos.add(this.vel);
    this.acc.mul(0);
  }

  edges(W, H) {
    if (this.pos.x < 0) this.pos.x += W;
    if (this.pos.x > W) this.pos.x -= W;
    if (this.pos.y < 0) this.pos.y += H;
    if (this.pos.y > H) this.pos.y -= H;
  }

  draw(ctx) {
    const angle = Math.atan2(this.vel.y, this.vel.x);
    ctx.save();
    ctx.translate(this.pos.x, this.pos.y);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(this.size * 1.6, 0);
    ctx.lineTo(-this.size * 0.8,  this.size * 0.7);
    ctx.lineTo(-this.size * 0.8, -this.size * 0.7);
    ctx.closePath();
    ctx.fillStyle = this.color;
    ctx.fill();
    ctx.restore();
  }
}
