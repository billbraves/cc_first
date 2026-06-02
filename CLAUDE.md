# CLAUDE.md - 贪吃蛇项目规范

> 本文件是给 Claude Code 看的项目说明，帮助它理解项目结构和开发规范。

---

## 项目概述

这是一个纯前端贪吃蛇游戏，用于学习 Claude Code 自主编程能力（Skills / Sub-agent / MCP Server）。

## 技术栈

- 纯 HTML + CSS + JavaScript（ES6+）
- 无构建工具、无框架、无依赖
- 用浏览器直接打开 `index.html` 即可运行

## 项目结构

```
index.html        # 游戏主页面（入口）
css/style.css     # 所有样式
js/food.js        # 食物模块（生成、绘制）
js/snake.js       # 蛇模块（移动、碰撞、绘制）
js/game.js        # 主控模块（游戏循环、事件、状态）
CLAUDE.md         # 本文件，项目规范
```

## 开发规范

### 代码风格

- 注释用中文
- 每个函数必须有 JSDoc 注释说明用途和参数
- 变量命名用驼峰：`snakeBody`、`gameLoop`
- 常量用全大写下划线：`GRID_SIZE`、`GRID_COUNT`
- 缩进用 4 个空格

### 模块职责

- `food.js`：只管食物相关逻辑，导出 `createFood()` 和 `drawFood()`
- `snake.js`：只管蛇相关逻辑，导出蛇的创建、移动、碰撞检测、绘制
- `game.js`：组合以上模块，管理游戏状态和用户交互

### 新功能开发流程

1. 确定功能属于哪个模块（食物/蛇/主控）
2. 在对应文件中添加函数
3. 在 `game.js` 中调用
4. 浏览器打开测试

### 测试方式

- 手动测试：浏览器打开 `index.html`，玩一局验证
- 检查项：蛇能移动、能吃食物、撞墙结束、撞自己结束、分数正确

## 后续规划

### 功能迭代

- v0.2：多种食物 + 加速机制
- v0.3：关卡系统（障碍物）
- v0.4：MCP Server 提供排行榜 API
- v0.5：Sub-agent 做代码审查

### Git 工作流练习

- 每个功能用独立分支开发（`feature/xxx`），完成后 PR 合并到 main
- 并行开发：同时开多个 feature 分支，练习 merge/rebase
- 提交前检查：用 git hooks 或手动 checklist 确保代码可运行
- 回滚练习：学习 `git revert` 撤销某次提交、`git stash` 暂存改动
- 自动化：后续可加 pre-commit hook 做简单校验

### Git 提交规范

提交信息格式：`<类型>: <简要说明>`

类型：
- `feat`：新功能
- `fix`：修 bug
- `docs`：文档更新
- `style`：样式调整（不影响逻辑）
- `refactor`：重构

示例：`feat: 添加加速食物道具`

### 开发工作流（Plugin 驱动）

日常开发使用以下 Plugin 命令规范流程：

1. **新功能开发**：用 `/feature-dev` 启动，它会引导创建分支、编写代码、测试
2. **代码审查**：完成功能后用 `/code-review` 自查，发现问题当场修复
3. **技术债务**：开发中发现的债务用 `/techdebt` 记录
4. **周五复盘**：`/techdebt-friday` 复盘本周债务

### 标准开发循环

```
/feature-dev → 创建分支 → 编码 → 测试 → /code-review → 修复 → 提交 → PR
                                              ↓
                                      发现债务 → /techdebt 记录
```

### 结合 /techdebt 的迭代流程

1. 开发新功能时，发现技术债务用 `/techdebt` 记录到 `CLAUDE.local.md`
2. 每周五用 `/techdebt-friday` 复盘，挑 1-2 个债务还掉
3. 还债也走 feature 分支 → PR 流程

## 全局常量

| 常量 | 值 | 含义 |
|------|----|------|
| GRID_SIZE | 20 | 每格像素大小 |
| GRID_COUNT | 20 | 画布网格数（20×20）|
| speed | 150 | 初始速度（ms/帧）|