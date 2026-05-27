/**
 * 二维向量工具类
 * 提供向量创建、运算、归一化、限制等功能
 */
class Vec {
    constructor(x = 0, y = 0) {
        this.x = x;
        this.y = y;
    }

    // ========== 静态工厂方法 ==========

    /** 从角度创建单位向量 */
    static fromAngle(angle) {
        return new Vec(Math.cos(angle), Math.sin(angle));
    }

    /** 随机单位向量 */
    static random2D() {
        const angle = Math.random() * Math.PI * 2;
        return new Vec(Math.cos(angle), Math.sin(angle));
    }

    /** 两向量之间的距离 */
    static dist(a, b) {
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    // ========== 实例方法 ==========

    /** 复制当前向量 */
    copy() {
        return new Vec(this.x, this.y);
    }

    /** 向量加法 */
    add(v) {
        this.x += v.x;
        this.y += v.y;
        return this;
    }

    /** 向量减法 */
    sub(v) {
        this.x -= v.x;
        this.y -= v.y;
        return this;
    }

    /** 标量乘法 */
    mult(s) {
        this.x *= s;
        this.y *= s;
        return this;
    }

    /** 标量除法 */
    div(s) {
        if (s !== 0) {
            this.x /= s;
            this.y /= s;
        }
        return this;
    }

    /** 向量长度 */
    mag() {
        return Math.sqrt(this.x * this.x + this.y * this.y);
    }

    /** 向量长度的平方（避免开方） */
    magSq() {
        return this.x * this.x + this.y * this.y;
    }

    /** 归一化为单位向量 */
    normalize() {
        const m = this.mag();
        if (m > 0) this.div(m);
        return this;
    }

    /** 设置向量长度 */
    setMag(len) {
        this.normalize();
        this.mult(len);
        return this;
    }

    /** 限制向量最大长度 */
    limit(max) {
        if (this.magSq() > max * max) {
            this.setMag(max);
        }
        return this;
    }

    /** 获取向量角度 */
    heading() {
        return Math.atan2(this.y, this.x);
    }

    /** 设置向量分量 */
    set(x, y) {
        this.x = x;
        this.y = y;
        return this;
    }

    /** 线性插值 */
    lerp(target, t) {
        this.x += (target.x - this.x) * t;
        this.y += (target.y - this.y) * t;
        return this;
    }
}
