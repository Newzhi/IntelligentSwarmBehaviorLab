/**
 * Particle 粒子类
 * 跟随流场运动，使用 Reynolds 转向力模型
 * 通过短线段绘制产生拖尾效果
 */
class Particle {
    /**
     * @param {number} x - 初始 X 坐标
     * @param {number} y - 初始 Y 坐标
     * @param {number} maxSpeed - 最大速度
     * @param {number} maxForce - 最大转向力
     */
    constructor(x, y, maxSpeed, maxForce) {
        this.pos = new Vec(x, y);
        this.vel = Vec.random2D().mult(Math.random() * 2 + 0.5);
        this.acc = new Vec(0, 0);
        this.prevPos = this.pos.copy();

        this.maxSpeed = maxSpeed;
        this.maxForce = maxForce;

        // 颜色相关
        this.hue = 0;
        this.speed = 0;
    }

    /**
     * 跟随流场：查询流场 → 计算转向力 → 应用加速度
     * @param {FlowField} flowfield - 流场实例
     */
    follow(flowfield) {
        const desired = flowfield.lookup(this.pos);
        desired.setMag(this.maxSpeed);

        // Reynolds 转向力 = 期望速度 - 当前速度
        const steer = desired.sub(this.vel);
        steer.limit(this.maxForce);

        this.applyForce(steer);
    }

    /**
     * 施加力（叠加到加速度）
     * @param {Vec} force
     */
    applyForce(force) {
        this.acc.add(force);
    }

    /**
     * 物理更新
     */
    update() {
        this.prevPos.set(this.pos.x, this.pos.y);

        this.vel.add(this.acc);
        this.vel.limit(this.maxSpeed);
        this.pos.add(this.vel);
        this.acc.set(0, 0);

        // 记录当前速度大小（用于颜色映射）
        this.speed = this.vel.mag();
    }

    /**
     * 边界环绕：超出画布后从另一侧重新出现
     * @param {number} width - 画布宽度
     * @param {number} height - 画布高度
     */
    edges(width, height) {
        let wrapped = false;

        if (this.pos.x > width) {
            this.pos.x = 0;
            wrapped = true;
        }
        if (this.pos.x < 0) {
            this.pos.x = width;
            wrapped = true;
        }
        if (this.pos.y > height) {
            this.pos.y = 0;
            wrapped = true;
        }
        if (this.pos.y < 0) {
            this.pos.y = height;
            wrapped = true;
        }

        // 如果环绕了，重置 prevPos 避免画出横跨画布的线
        if (wrapped) {
            this.prevPos.set(this.pos.x, this.pos.y);
        }
    }

    /**
     * 绘制粒子（画从 prevPos 到 pos 的短线段，形成拖尾效果）
     * @param {CanvasRenderingContext2D} ctx
     * @param {string} colorMode - 颜色模式
     * @param {FlowField} flowfield - 流场引用（用于 'field' 模式）
     */
    draw(ctx, colorMode, flowfield) {
        ctx.beginPath();
        ctx.moveTo(this.prevPos.x, this.prevPos.y);
        ctx.lineTo(this.pos.x, this.pos.y);

        // 根据颜色模式设置颜色
        switch (colorMode) {
            case 'speed':
                // 根据速度映射色调（慢=蓝，快=红）
                this.hue = this._mapRange(this.speed, 0, this.maxSpeed, 200, 360);
                ctx.strokeStyle = `hsla(${this.hue}, 80%, 60%, 0.6)`;
                break;

            case 'angle':
                // 根据速度方向映射色调
                const angle = (this.vel.heading() + Math.PI) / (Math.PI * 2);
                this.hue = angle * 360;
                ctx.strokeStyle = `hsla(${this.hue}, 70%, 55%, 0.6)`;
                break;

            case 'field':
                // 根据所在流场方向映射颜色
                const fieldVec = flowfield.lookup(this.pos);
                const fieldAngle = (Math.atan2(fieldVec.y, fieldVec.x) + Math.PI) / (Math.PI * 2);
                this.hue = fieldAngle * 360;
                ctx.strokeStyle = `hsla(${this.hue}, 75%, 50%, 0.5)`;
                break;

            case 'white':
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
                break;

            default:
                ctx.strokeStyle = 'rgba(100, 200, 255, 0.5)';
        }

        ctx.lineWidth = 1.5;
        ctx.stroke();
    }

    /**
     * 范围映射工具方法
     */
    _mapRange(value, inMin, inMax, outMin, outMax) {
        return ((value - inMin) / (inMax - inMin)) * (outMax - outMin) + outMin;
    }

    /**
     * 随机重置位置
     */
    reset(width, height) {
        this.pos.set(Math.random() * width, Math.random() * height);
        this.prevPos.set(this.pos.x, this.pos.y);
        this.vel = Vec.random2D().mult(Math.random() * 2 + 0.5);
        this.acc.set(0, 0);
    }
}
