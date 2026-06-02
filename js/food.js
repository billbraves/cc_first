/**
 * food.js - 食物模块
 * 负责食物的生成和绘制（支持多种食物类型）
 */

// 格子大小（像素）
const GRID_SIZE = 20;
// 画布格子数（横/纵各多少格）
const GRID_COUNT = 20;

/**
 * 食物类型配置表
 * @property {string} color - 食物颜色
 * @property {number} score - 吃掉获得的分数
 * @property {string} effect - 效果类型（none/speed）
 * @property {number} duration - 效果持续时间（毫秒），0 表示无时限效果
 */
const FOOD_TYPES = {
    normal: {
        color: "#e74c3c",
        score: 1,
        effect: "none",
        duration: 0,
        label: "普通",
    },
    speed: {
        color: "#f7c948",
        score: 2,
        effect: "speed",
        duration: 3000,
        label: "⚡加速",
    },
    bonus: {
        color: "#9b59b6",
        score: 5,
        effect: "none",
        duration: 0,
        label: "💎奖励",
    },
};

// 特殊食物存活时间（毫秒）
const SPECIAL_FOOD_LIFETIME = 5000;

/**
 * 生成一个随机位置（不与蛇身和已有食物重叠）
 * @param {Array} snakeBody - 蛇身坐标数组
 * @param {Array} excludePositions - 需要排除的坐标数组
 * @returns {{x: number, y: number}} 随机坐标（格子单位）
 */
function randomPosition(snakeBody, excludePositions) {
    let pos;
    let conflict;

    do {
        conflict = false;
        pos = {
            x: Math.floor(Math.random() * GRID_COUNT),
            y: Math.floor(Math.random() * GRID_COUNT),
        };
        // 检查蛇身
        for (const segment of snakeBody) {
            if (segment.x === pos.x && segment.y === pos.y) {
                conflict = true;
                break;
            }
        }
        // 检查排除位置
        if (!conflict && excludePositions) {
            for (const ep of excludePositions) {
                if (ep.x === pos.x && ep.y === pos.y) {
                    conflict = true;
                    break;
                }
            }
        }
    } while (conflict);

    return pos;
}

/**
 * 生成普通食物
 * @param {Array} snakeBody - 蛇身坐标数组
 * @param {Array} excludePositions - 需要排除的坐标数组
 * @returns {{x: number, y: number, type: string}} 食物对象
 */
function createFood(snakeBody, excludePositions) {
    const pos = randomPosition(snakeBody, excludePositions);
    return { x: pos.x, y: pos.y, type: "normal" };
}

/**
 * 生成特殊食物（加速或奖励，随机选择）
 * @param {Array} snakeBody - 蛇身坐标数组
 * @param {Array} excludePositions - 需要排除的坐标数组
 * @returns {{x: number, y: number, type: string, spawnTime: number}} 特殊食物对象
 */
function createSpecialFood(snakeBody, excludePositions) {
    const types = ["speed", "bonus"];
    const type = types[Math.floor(Math.random() * types.length)];
    const pos = randomPosition(snakeBody, excludePositions);
    return { x: pos.x, y: pos.y, type: type, spawnTime: Date.now() };
}

/**
 * 检测特殊食物是否已过期
 * @param {{spawnTime: number}} specialFood - 特殊食物对象
 * @returns {boolean} 是否过期
 */
function isSpecialFoodExpired(specialFood) {
    return Date.now() - specialFood.spawnTime >= SPECIAL_FOOD_LIFETIME;
}

/**
 * 在画布上绘制食物（支持不同类型）
 * @param {CanvasRenderingContext2D} ctx - 画布上下文
 * @param {{x: number, y: number, type: string}} food - 食物对象
 * @param {number} frameCount - 当前帧数（用于闪烁动画）
 */
function drawFood(ctx, food, frameCount) {
    const config = FOOD_TYPES[food.type];
    const centerX = food.x * GRID_SIZE + GRID_SIZE / 2;
    const centerY = food.y * GRID_SIZE + GRID_SIZE / 2;

    // 特殊食物有闪烁效果
    if (food.type !== "normal") {
        const alpha = 0.6 + 0.4 * Math.abs(Math.sin(frameCount * 0.1));
        ctx.globalAlpha = alpha;
    }

    ctx.fillStyle = config.color;
    ctx.beginPath();
    ctx.arc(centerX, centerY, GRID_SIZE / 2 - 2, 0, Math.PI * 2);
    ctx.fill();

    // 恢复透明度
    ctx.globalAlpha = 1.0;
}