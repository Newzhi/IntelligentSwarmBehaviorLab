/**
 * Perlin Noise 实现
 * 基于 Ken Perlin 的改进版噪声算法
 * 支持 2D 和 3D 噪声（3D 用时间维度实现动态流场）
 */
class PerlinNoise {
    constructor(seed) {
        this.perm = this._buildPermutation(seed);
    }

    /**
     * 构建排列表（256 个随机排列，加倍以避免溢出）
     */
    _buildPermutation(seed) {
        const p = [];
        for (let i = 0; i < 256; i++) p[i] = i;

        // Fisher-Yates 洗牌，使用简单的种子随机
        let s = seed || Math.random() * 65536;
        for (let i = 255; i > 0; i--) {
            s = (s * 16807 + 0) % 2147483647;
            const j = s % (i + 1);
            [p[i], p[j]] = [p[j], p[i]];
        }

        // 加倍数组以避免索引溢出
        const perm = new Array(512);
        for (let i = 0; i < 512; i++) {
            perm[i] = p[i & 255];
        }
        return perm;
    }

    /**
     * 3D 梯度函数
     */
    _grad3(hash, x, y, z) {
        const h = hash & 15;
        const u = h < 8 ? x : y;
        const v = h < 4 ? y : (h === 12 || h === 14 ? x : z);
        return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
    }

    /**
     * 缓动函数 (6t^5 - 15t^4 + 10t^3)
     */
    _fade(t) {
        return t * t * t * (t * (t * 6 - 15) + 10);
    }

    /**
     * 线性插值
     */
    _lerp(a, b, t) {
        return a + t * (b - a);
    }

    /**
     * 3D Perlin Noise
     * @param {number} x - X 坐标
     * @param {number} y - Y 坐标  
     * @param {number} z - Z 坐标（通常作为时间维度）
     * @returns {number} 范围约 [-1, 1] 的噪声值
     */
    noise3D(x, y, z) {
        const perm = this.perm;

        // 计算整数坐标
        const X = Math.floor(x) & 255;
        const Y = Math.floor(y) & 255;
        const Z = Math.floor(z) & 255;

        // 小数部分
        x -= Math.floor(x);
        y -= Math.floor(y);
        z -= Math.floor(z);

        // 缓动曲线
        const u = this._fade(x);
        const v = this._fade(y);
        const w = this._fade(z);

        // 哈希坐标
        const A  = perm[X] + Y;
        const AA = perm[A] + Z;
        const AB = perm[A + 1] + Z;
        const B  = perm[X + 1] + Y;
        const BA = perm[B] + Z;
        const BB = perm[B + 1] + Z;

        // 三线性插值
        return this._lerp(
            this._lerp(
                this._lerp(
                    this._grad3(perm[AA], x, y, z),
                    this._grad3(perm[BA], x - 1, y, z),
                    u
                ),
                this._lerp(
                    this._grad3(perm[AB], x, y - 1, z),
                    this._grad3(perm[BB], x - 1, y - 1, z),
                    u
                ),
                v
            ),
            this._lerp(
                this._lerp(
                    this._grad3(perm[AA + 1], x, y, z - 1),
                    this._grad3(perm[BA + 1], x - 1, y, z - 1),
                    u
                ),
                this._lerp(
                    this._grad3(perm[AB + 1], x, y - 1, z - 1),
                    this._grad3(perm[BB + 1], x - 1, y - 1, z - 1),
                    u
                ),
                v
            ),
            w
        );
    }

    /**
     * 重新设置种子（重新生成排列表）
     */
    reseed(seed) {
        this.perm = this._buildPermutation(seed);
    }
}
