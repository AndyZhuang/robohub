# 🤖 RoboHub — 全球机器人垂直平台 MVP

> 5-in-1 vertical platform: **Marketplace + Q&A + Wiki + Open-Source Project Hub + Community**
> 全球机器人领域最大的垂直信息交互与销售平台

---

## ✨ 核心模块

1. **🛒 Marketplace** — 机器人整机、组件、二手设备交易 + RFQ 询价
2. **💬 Q&A Forum** — 技术问答、标签、最佳答案、悬赏（Stack Overflow 风格）
3. **📚 Wiki** — 机器人百科、技术教程、行业标准（Wikipedia 风格）
4. **💻 Open-Source Project Hub** — 开源机器人项目展示、关联 BOM（GitHub 风格）
5. **👥 Community** — 用户主页、讨论区、积分、徽章（Reddit 风格）

外加 **🤖 AI 助手**（规则 + 可选 LLM）、**🔍 全文搜索**、**🌐 中英双语**。

---

## 🚀 一键启动

```bash
# 1. 安装依赖
npm install

# 2. 初始化数据库 + 种子数据
npm run db:push
npm run db:seed

# 3. 启动开发服务器
npm run dev

# 4. 打开浏览器
open http://localhost:3000
```

需要 Node.js 18+。

---

## 🏗️ 技术栈

| 层 | 选型 |
|----|------|
| 框架 | Next.js 15 (App Router) + React 19 + TypeScript |
| UI | Tailwind CSS + shadcn/ui (手写) + Radix UI |
| 数据库 | SQLite (better-sqlite3) — 零配置；可换 PostgreSQL |
| ORM | Drizzle ORM + drizzle-kit |
| 鉴权 | NextAuth v5 (Auth.js) — Email + GitHub + Google OAuth |
| 搜索 | PostgreSQL FTS / SQLite FTS5（无需外部服务）|
| 国际化 | 路由级双语 `/[locale]` + 字典 |
| AI | 规则引擎 v1（无需 API key），可选 OpenAI 兼容 |
| 部署 | Vercel / Docker / 自托管 |

---

## 📂 目录结构

```
robohub/
├── src/
│   ├── app/
│   │   ├── [locale]/           # 国际化路由（en/zh）
│   │   │   ├── page.tsx        # 首页
│   │   │   ├── products/       # 商品中心
│   │   │   ├── qa/             # 技术问答
│   │   │   ├── wiki/           # 知识库
│   │   │   ├── projects/       # 开源项目
│   │   │   ├── community/      # 社区
│   │   │   ├── search/         # 搜索
│   │   │   ├── dashboard/      # 用户中心
│   │   │   └── auth/           # 登录注册
│   │   ├── api/                # REST API
│   │   ├── layout.tsx          # 根 layout
│   │   └── globals.css
│   ├── components/             # 复用组件
│   │   ├── ui/                 # 基础 UI（shadcn 风格）
│   │   ├── layout/             # Header / Footer
│   │   ├── product/            # 商品相关
│   │   ├── qa/                 # 问答相关
│   │   ├── wiki/               # 知识库相关
│   │   ├── project/            # 项目相关
│   │   └── shared/             # 通用
│   ├── lib/
│   │   ├── db/                 # Drizzle schema + seed
│   │   ├── auth.ts             # NextAuth 配置
│   │   ├── i18n.ts             # 国际化
│   │   ├── search.ts           # 全文搜索
│   │   ├── ai.ts               # AI 助手
│   │   └── utils.ts            # 工具函数
│   ├── i18n/
│   │   ├── en.json             # 英文字典
│   │   └── zh.json             # 中文字典
│   └── types/                  # TypeScript 类型
├── public/                     # 静态资源
├── data/                       # SQLite 数据库（gitignored）
├── tests/                      # Playwright E2E
├── package.json
├── tsconfig.json
├── next.config.mjs
├── tailwind.config.ts
├── drizzle.config.ts
└── README.md
```

---

## 🧪 测试

```bash
npm run test:e2e    # 启动 E2E 测试（需先 npx playwright install）
```

冒烟测试覆盖：
- ✅ 首页加载 + 5 个核心模块入口
- ✅ 商品列表 + 详情页 + 询价
- ✅ 问答列表 + 提问 + 回答
- ✅ Wiki 词条浏览 + 搜索
- ✅ 开源项目展示 + 关联商品
- ✅ 用户注册 / 登录

---

## 🌐 部署

### Vercel (推荐)
```bash
vercel --prod
# 设置环境变量：DATABASE_URL（用 Turso/Neon/PlanetScale）, AUTH_SECRET, ...
```

### Docker
```bash
docker build -t robohub .
docker run -p 3000:3000 -v $(pwd)/data:/app/data robohub
```

### 自托管
```bash
npm run build
npm start
```

数据库切换到 PostgreSQL：修改 `src/lib/db/index.ts` 改用 `drizzle-orm/postgres-js` + `postgres`，schema 文件已用通用类型。

---

## 📊 种子数据

启动后立即可见：
- **20+ 真实机器人**（KUKA / ABB / Unitree / Fourier / 智元 / Booster / 优必选 / 越疆 / 大疆 ...）
- **15+ 真实问答**（ROS2、SLAM、Unitree G1 编程、协作臂选型...）
- **15+ Wiki 词条**（ROS、SLAM、CosIng、协作机器人安全标准...）
- **10+ 开源项目**（Microban、roboto_origin、LEAP Hand、OttoDIY、robolaunch...）
- **8 大分类、20 品牌、50 标签**

---

## 🗺️ 路线图

### v1.0 (本次)
全栈 5 模块 + 双语 + AI 助手 v1 + 种子数据 + Docker

### v2.0 (next 3-6 month)
- 完整支付 / 物流 / RFQ 闭环
- 邮件通知 / 推送
- 高级会员 / 推广位
- 移动 App

### v3.0 (6-12 month)
- 数字孪生展厅
- 深度 AI 选型（Multi-Agent RAG）
- 公开数据 API
- 区域化运营

---

## 📜 License

MIT

---

## 🌟 致谢

数据来源：竞品分析包括 robotmp.com, BotInfo.ai, Robotix Market, RobotBids, Qviro, UnchainedRobotics, RoboMarket.ae, Robot-Forum.com, ROS Discourse, r/robotics, ROS Components, 机器之家, E-Bot Hub, RoboParts, wuhanjia/robot-project, Microban, roboto_origin, LEAP Hand, RUKA, ORCA, Aero Hand, RAPID Hand, OttoDIY, robolaunch, Trossen Robotics, RobotShop, V社区, 创客智造, 古月居。
