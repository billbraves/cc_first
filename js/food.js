/**
 * food.js - 食物模块
 * 负责食物的生成和绘制
 */

// 格子大小（像素）
const GRID_SIZE = 20;
// 画布格子数（横/纵各多少格）
const GRID_COUNT = 20;

/**
 * 生成一个随机食物位置
 * @param {Array} snakeBody - 蛇身坐标数组，避免食物生成在蛇身上
 * @returns {{x: number, y: number}} 食物坐标（格子单位）
 */
function createFood(snakeBody) {
    let food;
    let onSnake;

    do {
        onSnake = false;
        food = {
            x: Math.floor(Math.random() * GRID_COUNT),
            y: Math.floor(Math.random() * GRID_COUNT),
        };
        // 检查是否和蛇身重叠
        for (const segment of snakeBody) {
            if (segment.x === food.x && segment.y === food.y) {
                onSnake = true;
                break;
            }
        }
    } while (onSnake);

    return food;
}

/**
 * 在画布上绘制食物
 * @param {CanvasRenderingContext2D} ctx - 画布上下文
 * @param {{x: number, y: number}} food - 食物坐标
 */
function drawFood(ctx, food) {
    ctx.fillStyle = "#e74c3c";
    ctx.beginPath();
    // 画一个圆形食物
    const centerX = food.x * GRID_SIZE + GRID_SIZE / 2;
    const centerY = food.y * GRID_SIZE + GRID_SIZE / 2;
    ctx.arc(centerX, centerY, GRID_SIZE / 2 - 2, 0, Math.PI * 2);
    ctx.fill();
}