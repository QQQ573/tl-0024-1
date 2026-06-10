# 家族拜年排期日历

一个跨时区家族春节拜年排期应用，基于 Solid.js + FullCalendar 构建。

## 功能特性

- 📅 **日历视图**: 月/周/日/列表多视图切换 (FullCalendar)
- 🌏 **多时区支持**: 自动换算成员所在时区的时间
- 🧧 **农历高亮**: 正月初一到十五金色高亮，显示节日名称
- ⏰ **可接听窗口**: 成员标记自己方便接听视频的时间段
- 🔍 **智能推荐**: 自动计算全员重叠空档，推荐 Top 3 最佳时段
- 📋 **预约排队**: 时段满员后自动进入候补队列
- 🔒 **私密备注**: 仅长辈可见的私密备注字段
- 📤 **iCal 导出**: 一键导出日历到系统日历
- 👥 **角色权限**: 长辈/成年/晚辈 + 管理员权限体系

## 快速开始

两套启动方式的路径约定已统一：前端始终请求 `window.location.origin + /api/*`，
由所在环境的入口层（Vite 开发服务器 / 容器内 Node 代理）转发到 mock 服务。

---

### 方式一：本地开发（推荐日常开发）

一条命令同时启动 Vite 开发服务器 + json-server mock：

```bash
# 克隆仓库后首次使用
npm install

# 启动
npm run dev:all
```

**本地开发端口表：**

| 服务 | 地址 | 说明 |
|------|------|------|
| 前端 (Vite HMR) | http://localhost:5180 | 页面入口；`/api/*` 被 Vite 代理到下方 mock |
| Mock (json-server) | http://localhost:4002 | 直接访问可调试接口，如 `/members` |
| Vite `/api` 代理目标 | http://localhost:4002 | 见 [vite.config.ts](./vite.config.ts) |

**验证：** 浏览器打开 http://localhost:5180 → 能看到成员列表（网络面板 `GET /api/members` 200）。

单独启动（调试用）：

```bash
# 仅前端
npm run dev

# 仅 mock
npm run mock
```

---

### 方式二：Docker Compose（一键部署 / 新人开箱）

一条命令构建并启动前端容器 + mock 容器：

```bash
# 在仓库根目录执行（首次会自动构建镜像）
docker compose up --build

# 后台运行
# docker compose up --build -d

# 停止并清理
# docker compose down
```

**Docker 启动端口表：**

| 服务 | 宿主机地址 | 容器内部 | 说明 |
|------|-----------|---------|------|
| 前端 (静态 + `/api` 代理) | http://localhost:3000 | `0.0.0.0:3000` | 由 [proxy-server.mjs](./proxy-server.mjs) 托管 `dist/` 并转发 `/api/*` |
| Mock (json-server) | http://localhost:4002 | `mock-server:4002` | 容器间通过服务名 `mock-server` 互访（前端不走 localhost） |
| 前端 → Mock 转发 | - | `mock-server:4002` | 见前端容器环境变量 `MOCK_SERVER_HOST` / `MOCK_SERVER_PORT` |

**验证：** 浏览器打开 http://localhost:3000 → 能看到成员列表（网络面板 `GET /api/members` 200）。

> 提示：Docker 模式下前端容器内不写死 `localhost`，而是通过 compose 网络的服务名 `mock-server` 访问后端，
> 避免了容器网络内外地址不一致的问题。

---

### 环境变量（可选）

如需自定义端口，可复制 [.env.example](./.env.example) 为 `.env` 后修改。常用变量：

| 变量 | 默认值 | 场景 |
|------|--------|------|
| `MOCK_PORT` | 4002 | 本地 `npm run mock` 监听端口 |
| `MOCK_SERVER_HOST` | mock-server | Docker 内前端代理的目标主机（服务名） |
| `MOCK_SERVER_PORT` | 4002 | Docker 内前端代理的目标端口 |

## 项目结构

```
src/
├── components/     # UI 组件
├── services/       # API 服务层
├── utils/          # 工具函数 (时区/重叠/农历/iCal)
├── types/          # TypeScript 类型
├── App.tsx         # 主应用
└── main.tsx        # 入口
```

## 技术栈

- **框架**: Solid.js 1.8
- **日历**: FullCalendar 6
- **时区**: Luxon 3 (IANA 时区)
- **农历**: lunar-javascript
- **导出**: ics
- **Mock**: json-server

## 详细文档

- [架构说明](./ARCHITECTURE.md)
- [时区边界测试清单](./TIMEZONE_TESTS.md)
