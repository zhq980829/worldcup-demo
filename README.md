# World Cup Prediction Demo

这是一个世界杯比赛预测原型，当前目标是验证用户从「选择比赛」到「排阵容」再到「生成预测结果和海报」的完整流程。

当前项目是前端优先的 MVP，已经具备产品演示能力，但还没有完成真正生产环境所需的后端、数据库读取、正式模型和数据同步。

## 当前能力

- 选择主队、对手和比赛轮次
- 选择阵型
- 设置战术变量
  - 防守 / 进攻
  - 反击 / 控球
  - 低位 / 高位
- 手动拖拽或点击选择球员
- 一键加载常见阵容
- 根据用户排阵行为判断娱乐版 / 专业版输出
- 生成比赛过程、比分、数据、MVP 和阵容评价
- 结果页支持继续追问
- 生成可下载的比赛预测图片
- 球员头像支持本地图片和姓名缩写兜底

## 技术栈

- React 18
- TypeScript
- Vite
- Tailwind CSS
- lucide-react

## 本地启动

先进入项目目录：

```bash
cd /Users/lemon/Documents/PRD/worldcup-demo-main
```

安装依赖：

```bash
npm install
```

配置 Gemini API Key：

```bash
cp .env.example .env.local
```

然后在 `.env.local` 中填入：

```text
GEMINI_API_KEY=你的 Gemini API Key
GEMINI_MODEL=gemini-3.1-flash-lite
```

启动开发服务：

```bash
npm run dev
```

启动成功后访问：

```text
http://localhost:5173/worldcup
```

注意：`npm run dev` 必须在项目目录执行。如果在用户根目录 `~` 执行，会出现 `Missing script: "dev"`。

## 常用命令

类型检查：

```bash
npm run check
```

生产构建：

```bash
npm run build
```

本地预览构建产物：

```bash
npm run preview
```

代码检查：

```bash
npm run lint
```

## 关键页面

主入口：

```text
/worldcup
```

相关文件：

- `src/pages/WorldCup.tsx`：世界杯预测主流程
- `src/components/worldcup/StepSetup.tsx`：比赛、阵型、战术选择
- `src/components/worldcup/StepLineup.tsx`：球员选择入口和底部操作
- `src/components/worldcup/LineupPitch.tsx`：阵容沙盘和球员拖拽
- `src/components/worldcup/StepMatch.tsx`：结果页、追问、比赛数据
- `src/utils/matchSim.ts`：本地比赛模拟逻辑
- `src/utils/poster.ts`：结果图片生成
- `src/utils/worldcupData.ts`：当前静态国家、阵型、球员和战术数据

## 数据现状

当前葡萄牙球员数据来自手动种子，前端仍主要读取静态数据：

- `src/utils/worldcupData.ts`
- `database/seeds/portugal-2026-squad.json`
- `database/seeds/portugal-2026-squad.sql`

数据库结构草案在：

- `database/schema.sql`

当前已有的表结构包括：

- `teams`
- `players`
- `team_squad_members`
- `data_sync_logs`

下一步需要把前端静态球员数据迁移为 API + 数据库读取。

## 头像策略

不建议把图片二进制直接存进数据库。

推荐方式：

- 图片文件放在 `public/player-avatars/`、对象存储或 CDN
- 数据库存图片路径、来源、作者、许可证等元信息
- 前端读取头像失败时，自动回退到球员名字简写头像

相关文件：

- `database/seeds/player-avatar-sources.json`
- `database/seeds/player-avatar-manifest.json`
- `database/seeds/player-avatar-updates.sql`
- `scripts/resolve-player-avatar-sources.mjs`
- `scripts/sync-player-avatars.mjs`

解析头像来源：

```bash
npm run resolve:avatars
```

下载并生成本地裁剪头像：

```bash
npm run sync:avatars
```

如果当前网络环境不能访问 Wikimedia 或外部图片源，头像脚本可能无法同步完整数据。

## 预测逻辑现状

当前比赛预测优先调用：

```text
/api/match
```

如果接口不可用，会回退到本地模拟逻辑 `src/utils/matchSim.ts`。

结果页追问会优先调用：

```text
/api/chat
```

如果接口不可用，会回退到前端本地回答逻辑。

当前后端模型接入：

- Gemini API
- Key 通过 `GEMINI_API_KEY` 读取
- 模型通过 `GEMINI_MODEL` 配置，默认 `gemini-3.1-flash-lite`
- API Key 只允许放在服务端环境变量中，不能写入前端代码
- 本地 `npm run dev` 已通过 Vite 中间件支持 `/api/match` 和 `/api/chat`
- 线上部署到 Vercel 时，`api/*.ts` 会作为 Serverless Functions 运行

当前模拟逻辑会考虑：

- 球员能力值
- 阵型和首发
- 比赛轮次
- 战术变量
- 随机种子

这套逻辑适合 MVP 演示，不等于真实足球预测模型。

## 后续生产化任务

建议按以下顺序继续：

1. 补最小后端 API
   - `/api/match`
   - `/api/chat`
   - `/api/teams`
   - `/api/players`

2. 接数据库
   - 优先 Supabase Postgres
   - 先把葡萄牙球员数据迁入数据库
   - 前端改为从 API 读取球员

3. 接模型和数据源
   - MVP：规则模型 + LLM 文案
   - 后续：Sportmonks / API-Football / 自建 Poisson 或 Dixon-Coles 模型

4. 增加埋点
   - 入口点击
   - 阵型选择
   - 战术滑杆调整
   - 一键加载阵容
   - 进入比赛
   - 图片下载
   - 追问次数

5. 部署上线
   - 前端优先 Vercel
   - 数据库优先 Supabase
   - API key 必须放环境变量，不能写进前端代码

## 重要限制

- 当前大部分球队数据仍是静态数据
- 当前只有葡萄牙队数据相对完整
- 当前头像未全部本地化
- 当前预测不是正式赔率模型
- 当前结果应用于娱乐和产品验证，不应用于投注或严肃决策
