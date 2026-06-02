/**
 * game.js - 游戏主控模块
 * 负责游戏循环、事件监听、状态管理、buff 系统、特殊食物调度
 */

(function () {
    // 获取页面元素
    const canvas = document.getElementById("gameCanvas");
    const ctx = canvas.getContext("2d");
    const scoreEl = document.getElementById("score");
    const buffEl = document.getElementById("buffStatus");
    const startBtn = document.getElementById("startBtn");
    const restartBtn = document.getElementById("restartBtn");

    // === 速度常量 ===
    const BASE_SPEED = 150;           // 初始速度（ms/帧）
    const SPEED_BOOST = 100;          // 加速 buff 时的速度
    const SPEED_INCREMENT = 5;        // 每 5 分加快的 ms 数
    const MIN_SPEED = 80;             // 最低速度限制

    // === 特殊食物调度常量 ===
    const NORMAL_EAT_THRESHOLD = 3;   // 每吃 N 个普通食物判断一次
    const SPECIAL_SPAWN_CHANCE = 0.5; // 特殊食物出现概率

    // === 游戏状态 ===
    let snake = [];
    let food = {};
    let specialFood = null;           // 当前特殊食物（null 表示没有）
    let direction = { x: 1, y: 0 };
    let nextDirection = { x: 1, y: 0 };
    let score = 0;
    let normalEatCount = 0;           // 已吃普通食物计数（用于触发特殊食物）
    let gameLoop = null;
    let frameCount = 0;               // 帧计数（用于动画）

    // === Buff 状态 ===
    let activeBuff = null;            // 当前 buff 类型（"speed" 或 null）
    let buffEndTime = 0;              // buff 结束时间戳

    // === 速度管理 ===
    let currentBaseSpeed = BASE_SPEED; // 当前基础速度（随分数递减）

    /**
     * 计算当前实际速度（考虑渐进加速和 buff）
     * @returns {number} 当前速度（ms/帧）
     */
    function getCurrentSpeed() {
        if (activeBuff === "speed") {
            return SPEED_BOOST;
        }
        return currentBaseSpeed;
    }

    /**
     * 更新基础速度（随分数渐进加快）
     */
    function updateBaseSpeed() {
        const speedReduction = Math.floor(score / 5) * SPEED_INCREMENT;
        currentBaseSpeed = Math.max(MIN_SPEED, BASE_SPEED - speedReduction);
    }

    /**
     * 激活 buff 效果
     * @param {string} effect - buff 类型
     * @param {number} duration - 持续时间（毫秒）
     */
    function activateBuffEffect(effect, duration) {
        if (effect === "none") return;
        activeBuff = effect;
        buffEndTime = Date.now() + duration;
        updateBuffUI();
        restartGameLoop();
    }

    /**
     * 检查 buff 是否过期，过期则清除
     */
    function checkBuffExpiry() {
        if (activeBuff && Date.now() >= buffEndTime) {
            activeBuff = null;
            buffEndTime = 0;
            updateBuffUI();
            restartGameLoop();
        }
    }

    /**
     * 更新 buff 状态 UI
     */
    function updateBuffUI() {
        if (activeBuff === "speed") {
            buffEl.textContent = "⚡加速中";
            buffEl.className = "buff-status buff-speed";
        } else {
            buffEl.textContent = "";
            buffEl.className = "buff-status";
        }
    }

    /**
     * 重新启动游戏循环（速度变化时调用）
     */
    function restartGameLoop() {
        if (gameLoop) {
            clearInterval(gameLoop);
            gameLoop = setInterval(update, getCurrentSpeed());
        }
    }

    /**
     * 尝试生成特殊食物
     */
    function trySpawnSpecialFood() {
        // 场上已有特殊食物则不生成
        if (specialFood) return;

        if (Math.random() < SPECIAL_SPAWN_CHANCE) {
            const excludePositions = [{ x: food.x, y: food.y }];
            specialFood = createSpecialFood(snake, excludePositions);
        }
    }

    /**
     * 检查特殊食物是否过期
     */
    function checkSpecialFoodExpiry() {
        if (specialFood && isSpecialFoodExpired(specialFood)) {
            specialFood = null;
        }
    }

    /**
     * 初始化游戏状态
     */
    function init() {
        snake = createSnake();
        food = createFood(snake, []);
        specialFood = null;
        direction = { x: 1, y: 0 };
        nextDirection = { x: 1, y: 0 };
        score = 0;
        normalEatCount = 0;
        frameCount = 0;
        activeBuff = null;
        buffEndTime = 0;
        currentBaseSpeed = BASE_SPEED;
        scoreEl.textContent = "0";
        updateBuffUI();
    }

    /**
     * 处理吃到食物的逻辑
     * @param {{x: number, y: number, type: string}} eatenFood - 被吃掉的食物
     */
    function handleEatFood(eatenFood) {
        const config = FOOD_TYPES[eatenFood.type];

        // 加分
        score += config.score;
        scoreEl.textContent = score;

        // 更新基础速度
        updateBaseSpeed();

        // 触发 buff 效果
        activateBuffEffect(config.effect, config.duration);

        // 如果吃的是普通食物，计数并判断是否刷特殊食物
        if (eatenFood.type === "normal") {
            normalEatCount++;
            if (normalEatCount >= NORMAL_EAT_THRESHOLD) {
                normalEatCount = 0;
                trySpawnSpecialFood();
            }
        }
    }

    /**
     * 游戏主循环（每帧调用一次）
     */
    function update() {
        frameCount++;

        // 检查 buff 过期
        checkBuffExpiry();

        // 检查特殊食物过期
        checkSpecialFoodExpiry();

        // 应用方向
        direction = nextDirection;

        // 检测是否吃到普通食物
        const ateNormal = eatFood(snake, food);

        // 检测是否吃到特殊食物
        let ateSpecial = false;
        if (specialFood && eatFood(snake, specialFood)) {
            ateSpecial = true;
        }

        // 移动蛇（吃到任何食物都生长）
        snake = moveSnake(snake, direction, ateNormal || ateSpecial);

        // 碰撞检测
        if (hitWall(snake) || hitSelf(snake)) {
            gameOver();
            return;
        }

        // 处理吃到食物
        if (ateNormal) {
            handleEatFood(food);
            // 重新生成普通食物（避开特殊食物位置）
            const exclude = specialFood ? [{ x: specialFood.x, y: specialFood.y }] : [];
            food = createFood(snake, exclude);
        }
        if (ateSpecial) {
            handleEatFood(specialFood);
            specialFood = null;
        }

        // 速度可能因渐进加速改变，重启循环
        if (ateNormal || ateSpecial) {
            restartGameLoop();
        }

        // 绘制画面
        draw();
    }

    /**
     * 绘制当前帧
     */
    function draw() {
        // 清空画布
        ctx.fillStyle = "#16213e";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // 画网格线
        ctx.strokeStyle = "#1a2740";
        ctx.lineWidth = 0.5;
        for (let i = 0; i <= GRID_COUNT; i++) {
            ctx.beginPath();
            ctx.moveTo(i * GRID_SIZE, 0);
            ctx.lineTo(i * GRID_SIZE, canvas.height);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(0, i * GRID_SIZE);
            ctx.lineTo(canvas.width, i * GRID_SIZE);
            ctx.stroke();
        }

        // 画普通食物
        drawFood(ctx, food, frameCount);

        // 画特殊食物
        if (specialFood) {
            drawFood(ctx, specialFood, frameCount);
        }

        // 画蛇
        drawSnake(ctx, snake, activeBuff);
    }

    /**
     * 游戏结束
     */
    function gameOver() {
        clearInterval(gameLoop);
        gameLoop = null;

        // 显示 Game Over
        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "#fff";
        ctx.font = "bold 30px Microsoft YaHei";
        ctx.textAlign = "center";
        ctx.fillText("游戏结束!", canvas.width / 2, canvas.height / 2 - 10);
        ctx.font = "18px Microsoft YaHei";
        ctx.fillText("得分：" + score, canvas.width / 2, canvas.height / 2 + 25);

        // 切换按钮
        startBtn.style.display = "none";
        restartBtn.style.display = "inline-block";
    }

    /**
     * 开始游戏
     */
    function startGame() {
        init();
        draw();
        gameLoop = setInterval(update, getCurrentSpeed());
        startBtn.style.display = "none";
        restartBtn.style.display = "inline-block";
    }

    // 按钮事件
    startBtn.addEventListener("click", startGame);
    restartBtn.addEventListener("click", startGame);

    // 键盘控制
    document.addEventListener("keydown", function (e) {
        switch (e.key) {
            case "ArrowUp":
                if (direction.y !== 1) nextDirection = { x: 0, y: -1 };
                break;
            case "ArrowDown":
                if (direction.y !== -1) nextDirection = { x: 0, y: 1 };
                break;
            case "ArrowLeft":
                if (direction.x !== 1) nextDirection = { x: -1, y: 0 };
                break;
            case "ArrowRight":
                if (direction.x !== -1) nextDirection = { x: 1, y: 0 };
                break;
        }
        // 阻止方向键滚动页面
        if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
            e.preventDefault();
        }
    });

    // 初始画面
    draw();
})();