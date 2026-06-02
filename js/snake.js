/**
 * snake.js - 蛇模块
 * 负责蛇的移动、生长和碰撞检测
 */

/**
 * 创建初始蛇身（3节，从中间向左排列）
 * @returns {Array<{x: number, y: number}>} 蛇身坐标数组，[0]是蛇头
 */
function createSnake() {
    const startX = Math.floor(GRID_COUNT / 2);
    const startY = Math.floor(GRID_COUNT / 2);
    return [
        { x: startX, y: startY },       // 蛇头
        { x: startX - 1, y: startY },   // 身体
        { x: startX - 2, y: startY },   // 尾巴
    ];
}

/**
 * 移动蛇（根据方向）
 * @param {Array} snake - 蛇身数组
 * @param {{x: number, y: number}} direction - 方向向量
 * @param {boolean} grow - 是否生长（吃到食物时为 true）
 * @returns {Array} 新的蛇身数组
 */
function moveSnake(snake, direction, grow) {
    // 计算新蛇头位置
    const head = {
        x: snake[0].x + direction.x,
        y: snake[0].y + direction.y,
    };

    // 把新头插入数组开头
    const newSnake = [head, ...snake];

    // 如果没吃到食物，去掉尾巴
    if (!grow) {
        newSnake.pop();
    }

    return newSnake;
}

/**
 * 检测蛇是否撞墙
 * @param {Array} snake - 蛇身数组
 * @returns {boolean} 是否撞墙
 */
function hitWall(snake) {
    const head = snake[0];
    return head.x < 0 || head.x >= GRID_COUNT || head.y < 0 || head.y >= GRID_COUNT;
}

/**
 * 检测蛇是否撞到自己
 * @param {Array} snake - 蛇身数组
 * @returns {boolean} 是否撞到自己
 */
function hitSelf(snake) {
    const head = snake[0];
    for (let i = 1; i < snake.length; i++) {
        if (snake[i].x === head.x && snake[i].y === head.y) {
            return true;
        }
    }
    return false;
}

/**
 * 检测蛇头是否吃到食物
 * @param {Array} snake - 蛇身数组
 * @param {{x: number, y: number}} food - 食物坐标
 * @returns {boolean} 是否吃到
 */
function eatFood(snake, food) {
    return snake[0].x === food.x && snake[0].y === food.y;
}

/**
 * 在画布上绘制蛇
 * @param {CanvasRenderingContext2D} ctx - 画布上下文
 * @param {Array} snake - 蛇身数组
 * @param {string|null} activeBuff - 当前激活的 buff 类型（"speed" 或 null）
 */
function drawSnake(ctx, snake, activeBuff) {
    snake.forEach((segment, index) => {
        if (index === 0) {
            // 蛇头：加速时变金色，正常时深绿
            ctx.fillStyle = activeBuff === "speed" ? "#f7c948" : "#2ecc71";
        } else {
            // 身体：加速时浅金色，正常时绿色
            ctx.fillStyle = activeBuff === "speed" ? "#f0b830" : "#27ae60";
        }
        ctx.fillRect(
            segment.x * GRID_SIZE + 1,
            segment.y * GRID_SIZE + 1,
            GRID_SIZE - 2,
            GRID_SIZE - 2
        );
    });
}