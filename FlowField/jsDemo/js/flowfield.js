/**
 * FlowField 流场类
 * 将画布划分为网格，每个格子存储一个方向向量
 * 使用 Perlin Noise 生成平滑且随时间演变的向量场
 */
class FlowField {
    /**
     * @param {number} resolution - 网格分辨率（每个格子的像素大小）
     * @param {number} width - 画布宽度
     * @param {number} height - 画布高度
     * @param {PerlinNoise} perlin - Perlin Noise 实例
     */
    constructor(resolution, width, height, perlin) {
        this.resolution = resolution;
        this.width = width;
        this.height = height;
        this.perlin = perlin;

        this.cols = Math.ceil(width / resolution);
        this.rows = Math.ceil(height / resolution);
        this.field = new Array(this.cols * this.rows);

        // 初始化为零向量
        for (let i = 0; i < this.field.length; i++) {
            this.field[i] = new Vec(0, 0);
        }
    }

    /**
     * 更新流场：用 Perlin Noise 重新计算每个网格的方向
     * @param {number} zoff - 时间偏移量（控制流场缓慢变化）
     * @param {number} noiseScale - 噪声缩放系数（越小越平滑）
     */
    update(zoff, noiseScale) {
        let xoff = 0;
        for (let col = 0; col < this.cols; col++) {
            let yoff = 0;
            for (let row = 0; row < this.rows; row++) {
                // Perlin Noise 返回 [-1, 1]，映射为 [0, 2π] 的角度
                const noiseVal = this.perlin.noise3D(
                    xoff * noiseScale,
                    yoff * noiseScale,
                    zoff
                );
                const angle = noiseVal * Math.PI * 2;

                const idx = col + row * this.cols;
                this.field[idx].set(Math.cos(angle), Math.sin(angle));

                yoff += 1;
            }
            xoff += 1;
        }
    }

    /**
     * 查询给定位置处的场向量
     * @param {Vec} position - 粒子位置
     * @returns {Vec} 该位置对应的场方向向量（副本）
     */
    lookup(position) {
        const col = Math.floor(position.x / this.resolution);
        const row = Math.floor(position.y / this.resolution);

        // 边界保护
        const c = Math.max(0, Math.min(col, this.cols - 1));
        const r = Math.max(0, Math.min(row, this.rows - 1));

        const idx = c + r * this.cols;
        return this.field[idx].copy();
    }

    /**
     * 绘制场向量（调试/展示用）
     * @param {CanvasRenderingContext2D} ctx
     */
    draw(ctx) {
        ctx.save();
        ctx.strokeStyle = 'rgba(100, 200, 255, 0.3)';
        ctx.lineWidth = 1;

        const halfRes = this.resolution / 2;
        const arrowLen = this.resolution * 0.4;

        for (let col = 0; col < this.cols; col++) {
            for (let row = 0; row < this.rows; row++) {
                const idx = col + row * this.cols;
                const v = this.field[idx];

                const cx = col * this.resolution + halfRes;
                const cy = row * this.resolution + halfRes;

                ctx.beginPath();
                ctx.moveTo(cx, cy);
                ctx.lineTo(cx + v.x * arrowLen, cy + v.y * arrowLen);
                ctx.stroke();
            }
        }
        ctx.restore();
    }

    /**
     * 调整画布大小时重建网格
     */
    resize(width, height) {
        this.width = width;
        this.height = height;
        this.cols = Math.ceil(width / this.resolution);
        this.rows = Math.ceil(height / this.resolution);
        this.field = new Array(this.cols * this.rows);
        for (let i = 0; i < this.field.length; i++) {
            this.field[i] = new Vec(0, 0);
        }
    }

    /**
     * 修改分辨率时重建网格
     */
    setResolution(resolution) {
        this.resolution = resolution;
        this.resize(this.width, this.height);
    }
}
