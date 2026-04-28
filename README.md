# 前后端分离记账 Web App

## 技术栈
- 前端：React + Vite + TypeScript + Tailwind + Recharts + TanStack Query
- 后端：Express + TypeScript + Prisma + SQLite + Zod

## 目录结构
- `frontend/` 前端应用
- `backend/` 后端 API
- `scripts/dev.mjs` 根目录并行启动脚本

## 启动步骤
1. 安装依赖（根目录）：
   - `npm run install:all`
2. 配置后端环境变量：
   - 复制 `backend/.env.example` 为 `backend/.env`
3. 初始化数据库（根目录执行）：
   - `npm --prefix backend run prisma:generate`
   - `npm --prefix backend run prisma:migrate`
4. 启动开发环境（根目录）：
   - `npm run dev`

前端默认：`http://localhost:5173`
后端默认：`http://localhost:4000`

## API 概览
- `POST /api/bills` 新增账单
- `GET /api/bills` 查询账单
- `PUT /api/bills/:id` 更新账单
- `DELETE /api/bills/:id` 删除账单
- `GET /api/stats/summary` 汇总（收入/支出/结余）
- `GET /api/stats/trend` 趋势（按月/按年 + 对比）
- `GET /api/stats/category` 分类统计（饼图）

## 功能说明
- 账单管理：新增、编辑、删除
- 统计：月/年收入支出结余
- 图表：收支折线图、分类饼图
- 对比模式：支持年份对比与月区间
- UI：移动端卡片式布局、Dark Mode
