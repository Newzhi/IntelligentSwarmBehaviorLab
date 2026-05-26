/**
 * 二维向量工具类
 *  - 所有方法返回 this，支持链式调用（如 v.add(b).mul(2)）
 *  - 静态方法 Vec.sub / Vec.random 返回新向量
 */
class Vec {
  constructor(x = 0, y = 0) { this.x = x; this.y = y; }

  set(x, y)  { this.x = x; this.y = y; return this; }
  copy(v)    { this.x = v.x; this.y = v.y; return this; }
  clone()    { return new Vec(this.x, this.y); }

  add(v)     { this.x += v.x; this.y += v.y; return this; }
  sub(v)     { this.x -= v.x; this.y -= v.y; return this; }
  mul(s)     { this.x *= s;   this.y *= s;   return this; }
  div(s)     { if (s !== 0) { this.x /= s; this.y /= s; } return this; }

  mag()      { return Math.hypot(this.x, this.y); }
  magSq()    { return this.x * this.x + this.y * this.y; }

  normalize() {
    const m = this.mag();
    if (m > 0) this.div(m);
    return this;
  }

  setMag(m)  { return this.normalize().mul(m); }

  /** 长度上限：超过 max 就等比缩放回 max */
  limit(max) {
    if (this.magSq() > max * max) this.setMag(max);
    return this;
  }

  distance(v) { return Math.hypot(this.x - v.x, this.y - v.y); }

  // 静态工具
  static sub(a, b)  { return new Vec(a.x - b.x, a.y - b.y); }
  static add(a, b)  { return new Vec(a.x + b.x, a.y + b.y); }
  static random()   {
    const a = Math.random() * Math.PI * 2;
    return new Vec(Math.cos(a), Math.sin(a));
  }
}
