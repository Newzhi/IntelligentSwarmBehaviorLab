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
  /** 追随目标点（用于鼠标吸引、向心鱼群） */
  seek(target, cfg) {
    const desired = Vec.sub(target, this.pos);
    const dMag    = desired.mag();
    if (dMag < 0.001) return new Vec();
    desired.setMag(cfg.maxSpeed);
    return desired.sub(this.vel).limit(cfg.maxForce);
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
    // 向心鱼群（始终被画面中心吸引）
    if (cfg.centripetal && ctx.center) {
      this.acc.add(this.seek(ctx.center, cfg).mul(cfg.wCenter));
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
