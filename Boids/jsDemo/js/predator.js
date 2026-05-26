/**
 * Predator 捕食者（鲨鱼）
 *
 * 与 Boid 的差别：
 *   - 不参与三大规则
 *   - 主动追逐离自己最近的 boid
 *   - 速度/体积/颜色都更"霸气"
 */
class Predator {
  constructor(x, y) {
    this.pos = new Vec(x, y);
    this.vel = Vec.random().mul(2);
    this.acc = new Vec();
    this.size = 12;
    this.color = '#ff5252';
    this.maxSpeed = 3.5;
    this.maxForce = 0.15;
  }

  /** 找到最近的 boid 作为目标 */
  hunt(boids) {
    let target = null, minD = Infinity;
    for (const b of boids) {
      const d = this.pos.distance(b.pos);
      if (d < minD) { minD = d; target = b; }
    }
    if (!target) return;

    const desired = Vec.sub(target.pos, this.pos).setMag(this.maxSpeed);
    const steer   = desired.sub(this.vel).limit(this.maxForce);
    this.acc.add(steer);
  }

  update() {
    this.vel.add(this.acc).limit(this.maxSpeed);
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
    // 三角形主体
    ctx.beginPath();
    ctx.moveTo(this.size * 1.6, 0);
    ctx.lineTo(-this.size,  this.size * 0.8);
    ctx.lineTo(-this.size, -this.size * 0.8);
    ctx.closePath();
    ctx.fillStyle = this.color;
    ctx.fill();
    // 一个红色光圈，表示"危险范围"
    ctx.beginPath();
    ctx.arc(0, 0, this.size * 1.6, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 82, 82, 0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }
}
