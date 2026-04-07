# 校园卡商户自动对账看板

校园一卡通商户端对账管理平台，对接 POS 系统与财务网关，自动化完成日常对账、异常标注与退款处理。

## 功能特性

| 模块 | 说明 |
|------|------|
| 对账看板 | 顶部统计卡：今日交易笔数 / 已平账金额 / 异常预警 |
| 自动对账 | 一键与网关比对数据，2 秒动画模拟异步校验过程 |
| 异常处理 | 金额不符自动标红，点击「人工介入/退款」弹出确认框 |
| 周期筛选 | 按对账业务日（2026-04-01 / 02 / 03）切换可见记录 |
| 商户筛选 | 按类别「食堂类 / 商超零售 / 饮品连锁」过滤 |
| 关键字搜索 | 顶部搜索框支持按交易流水号或商户名称实时过滤 |
| Toast 提示 | 操作完成后右侧弹出提示，5 秒自动消失 |

## 技术栈

- **框架** [Next.js 15](https://nextjs.org/)（App Router）
- **语言** TypeScript
- **样式** Tailwind CSS v4
- **图标** Lucide React
- **运行时** React 19

## 本地运行

```bash
# 克隆 / 下载后
npm install

# 开发模式（http://localhost:3000）
npm run dev

# 生产构建
npm run build

# 生产预览
npm run start
```

## 部署到 Vercel（推荐）

Vercel 与 Next.js 同源，零配置即可上线。

### 方式一：GitHub 联动（推荐，自动部署）

1. 在 GitHub 新建一个空仓库（`campus-card-settlement-admin`），将项目代码推上去：
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/<你的用户名>/campus-card-settlement-admin.git
   git branch -M main
   git push -u origin main
   ```

2. 打开 [vercel.com](https://vercel.com)，用 GitHub 账号登录，点击 **"Add New Project"** → **"Import Git Repository"**，找到刚才的仓库，点击 **"Import"**。

3. Vercel 会自动检测到 Next.js 框架，Framework Preset 填写 `Next.js`，点击 **"Deploy"** 等待约 1 分钟。

4. 部署完成后得到一个类似 `https://your-project.vercel.app` 的公网地址，可分享给任何人访问。往 GitHub 推送新代码后 Vercel 会自动重新部署。

### 方式二：Vercel CLI 部署（无需 GitHub）

```bash
# 安装 CLI
npm i -g vercel

# 登录
npx vercel login

# 交互式部署（按提示一路回车）
npx vercel

# 生产环境部署
npx vercel --prod
```

> 提示：免费 Hobby 计划即可满足演示与小规模使用。

## 项目结构

```
校园卡系统/
├── app/
│   ├── globals.css        # Tailwind 全局样式 + CSS 变量
│   ├── layout.tsx         # 根布局（字体、HTML 结构）
│   └── page.tsx          # 对账看板主页面（全部交互逻辑）
├── components/
│   └── layout/
│       ├── header.tsx    # 顶部导航（含搜索框）
│       └── sidebar.tsx   # 左侧边栏
├── next.config.ts        # Next.js 配置
├── vercel.json           # Vercel 部署配置（本文件）
├── package.json
└── tsconfig.json
```

## 数据说明

当前演示数据为 `ROW_TEMPLATE` 中的 10 条固定记录（2026-04-01 ~ 04-03 三个业务日），位于 `app/page.tsx` 顶部。

每条记录包含字段：

| 字段 | 说明 |
|------|------|
| `id` | 交易流水号（ORD-YYYYMMDDHHMMSSXXX） |
| `time` | 交易时间 |
| `tradeDate` | 对账业务日（YYYY-MM-DD） |
| `category` | 商户类别：`canteen` / `retail` / `coffee` |
| `merchant` | 商户名称 |
| `systemAmount` | 系统记录金额 |
| `posAmount` | POS 端实收金额 |
| `status` | 对账状态：`pending` / `ok` / `mismatch` / `refunded` |

接入真实后端时，将 `ROW_TEMPLATE` 替换为 `fetch()` 调用即可。

## 扩展建议

- **接入后端 API**：将 `rows` state 改为 `useEffect` 初始化时请求后端接口
- **分页**：当数据量超过 20 条时添加分页器
- **导出 Excel**：引入 `xlsx` 库，对过滤后的 `filteredRows` 导出
- **持久化**：使用 `localStorage` 保存对账状态，避免刷新后状态丢失
- **多语言**：用 `next-intl` 支持简体中文 / English 切换
