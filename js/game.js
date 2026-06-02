/**
 * game.js - 游戏主控模块
 * 负责游戏循环、事件监听、状态管理
 */

(function () {
    // 获取页面元素
    const canvas = document.getElementById("gameCanvas");
    const ctx = canvas.getContext("2d");
    const scoreEl = document.getElementById("score");
    const startBtn = document.getElementById("startBtn");
    const restartBtn = document.getElementById("restartBtn");

    // 游戏状态
    let snake = [];
    let food = {};
    let direction = { x: 1, y: 0 }; // 初始方向：向右
    let nextDirection = { x: 1, y: 0 };
    let score = 0;
    let gameLoop = null;
    let speed = 150; // 毫秒/帧

    /**
     * 初始化游戏状态
     */
    function init() {
        snake = createSnake();
        food = createFood(snake);
        direction = { x: 1, y: 0 };
        nextDirection = { x: 1, y: 0 };
        score = 0;
        scoreEl.textContent = "0";
    }

    /**
     * 游戏主循环（每帧调用一次）
     */
    function update() {
        // 应用方向（防止一帧内多次转向导致反向）
        direction = nextDirection;

        // 检测是否吃到食物
        const growing = eatFood(snake, food);

        // 移动蛇
        snake = moveSnake(snake, direction, growing);

        // 碰撞检测
        if (hitWall(snake) || hitSelf(snake)) {
            gameOver();
            return;
        }

        // 吃到食物后处理
        if (growing) {
            score++;
            scoreEl.textContent = score;
            food = createFood(snake);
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

        // 画网格线（淡淡的）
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

        // 画食物和蛇
        drawFood(ctx, food);
        drawSnake(ctx, snake);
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
        gameLoop = setInterval(update, speed);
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

    // 初始画面（显示空画布）
    draw();
})();