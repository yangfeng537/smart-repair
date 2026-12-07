# 智能报修小助手（一个人也能完整交付的版本）

一个办公设备报修网站：登录后提交报修、同组共享、修改处理状态、按状态筛选，并在报修详情里生成三条 AI 排查建议（跟随报修保存）。

技术栈：Next.js 14（App Router）+ Tailwind CSS + Supabase（Auth / Postgres / RLS）+ 任意 OpenAI 兼容 AI 服务 + Vercel。

> 这是《练习四 协作开发之AI版》的**单人可完成版**：把原来 A（页面/上线）与 B（数据/AI）两个人的工作合并成一条开发线，仍然保留 `main / work / 特性分支` 的提交纪律和自测记录。配套提示词见 [`docs/单人开发提示词.md`](docs/单人开发提示词.md)。

## 一、5 分钟先在本地跑起来

需要 Node.js 18 以上（本项目在 Node 22 验证）。

```powershell
cd smart-repair
npm install
npm run dev
```

打开 <http://localhost:3000>，用演示账号登录：

| 账号 | 密码 | 说明 |
| --- | --- | --- |
| `a@demo.com` | `demo1234` | G1 组，A 同学 |
| `b@demo.com` | `demo1234` | G1 组，与 A 共享数据 |
| `c@demo.com` | `demo1234` | G2 组，用来验证组间隔离 |

**没配 Supabase 时自动进入“本地演示模式”**：

- 数据保存在项目目录的 `.data/db.json`，刷新、重启都还在；
- 登录用演示账号，会话存在 Cookie 里；
- AI 没有密钥，返回**明确标注“模拟结果”**的三条建议；
- 想清空数据，删掉 `.data/db.json` 再刷新即可。

演示模式不是生产方案：密码是明文比对，线上也无法写文件。正式交付请按下面步骤接 Supabase。

## 二、功能与验收对照

| 练习四验收项 | 本项目的实现 |
| --- | --- |
| 必填提醒 | 表单服务端 + 浏览器双重校验，描述少于 5 个字会被拦下，不生成空单 |
| 共享报修 | 同 `group_code` 账号看到同一份列表与详情 |
| 状态同步 | 详情页三个状态按钮即时保存，刷新后仍生效 |
| 状态筛选 | 列表顶部“全部 / 待处理 / 处理中 / 已完成”，刷新后回到“全部” |
| AI 建议 | 详情页按钮生成三条与设备、故障描述相关的建议，生成中禁用按钮 |
| 建议保存 | 建议存进报修记录，刷新或同组另一账号打开同一单仍能看到 |
| 失败处理 | 生成失败只提示，原报修和已有建议不丢失；保存失败单独提示 |
| 访问范围 | 未登录跳登录页；跨组查看返回“找不到这条报修”；跨组生成建议被拒绝 |
| 秘密与临时内容 | AI 密钥只在服务端环境变量，代码与仓库里没有密钥；模拟结果有标识 |

## 三、正式接入 Supabase

1. 在 <https://supabase.com> 新建项目（或使用老师提供的课堂项目，能复用就不要重复建）。
2. 项目 → **SQL Editor** → 新建查询，整段执行 [`supabase/schema.sql`](supabase/schema.sql)。它会建表、建索引、加注册触发器、开启 RLS 并写好组内读写策略。
3. **Authentication → Users** 建两个测试用户（或让同学自行注册）。
   - 课堂环境可在 **Authentication → Providers → Email** 关闭 “Confirm email”，省去收邮件确认；生产环境不要关。
4. 在 SQL Editor 里把两个测试账号放进同一组（脚本末尾有注释示例）：

   ```sql
   update public.profiles set group_code = 'G1'
     where email in ('test-a@example.com', 'test-b@example.com');
   ```

   需要第三个“无权账号”做越权测试时，给它另一个组，例如 `G2`。

5. 项目 → **Project Settings → API** 复制 `Project URL` 和 `anon public key`，写入 `.env.local`：

   ```ini
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
   ```

6. 重启 `npm run dev`。`NEXT_PUBLIC_` 变量在**构建时**内联，改完必须重启（部署则要重新构建）。
7. 用两个账号分别登录验证：A 提交、B 能看到并改状态；再用 G2 账号确认看不到 G1 的数据。

> `anon key` 会进入浏览器，这是正常的；**`service_role key` 绝不能写进任何 `NEXT_PUBLIC_` 变量、代码或仓库**。

## 四、接入真实 AI 建议

在 `.env.local`（以及 Vercel 环境变量）里配置：

```ini
AI_API_KEY=你的密钥
AI_BASE_URL=https://api.openai.com/v1
AI_MODEL=gpt-4o-mini
```

`AI_BASE_URL` 只要兼容 OpenAI 的 `/chat/completions` 即可，例如 DeepSeek、火山方舟等；模型名按服务商实际名称填。不配置密钥时，页面显示的是**模拟建议**，不能当作“真实 AI 已接通”的证据。

密钥只放在服务端环境变量中，不加 `NEXT_PUBLIC_` 前缀；浏览器只调用本站的 Server Action，不直接接触密钥。改完密钥要重新部署，让新版本读到新配置。

## 五、部署到 Vercel

1. 把仓库推到 GitHub（私有仓库即可），Vercel → **Add New Project** → 导入该仓库。
2. 在 Vercel 的 **Environment Variables** 里配置：
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `AI_API_KEY`、`AI_BASE_URL`、`AI_MODEL`
3. **Settings → Git → Production Branch** 保持 `main`。
4. Deploy。首次部署若 `main` 只有 README 会构建失败，这不算“网站已上线”；等代码合入 `main` 后再部署，或用分支预览验证。
5. 部署成功后打开正式网址，按验收表复测一遍。

注意：**Vercel 上必须配置 Supabase**。演示模式依赖本地文件写入，线上文件系统只读，提交报修会失败并给出提示。

## 六、项目结构

```
smart-repair/
├── app/
│   ├── actions.ts          # 登录、建单、改状态、生成建议（Server Actions）
│   ├── login/              # 登录页
│   ├── repairs/            # 列表 / 新建 / 详情
│   └── layout.tsx
├── components/             # 页头、状态徽章、表单、状态按钮、AI 面板
├── lib/
│   ├── store.ts            # 存储选择：有 Supabase 用数据库，否则本地演示
│   ├── supabase-store.ts   # 生产数据层（RLS 生效）
│   ├── demo-store.ts       # 本地演示数据层（.data/db.json）
│   ├── ai.ts               # AI 调用、解析、模拟建议与安全边界
│   └── types.ts            # 状态、字段、选项
├── supabase/schema.sql     # 建表 + RLS + 触发器
├── docs/                   # 单人提示词、分工卡、AI 约定、测试记录、报告
└── .env.example
```

数据访问统一走 `lib/store.ts`，页面和 Action 不直接碰数据库；这样“本地演示”和“正式 Supabase”是同一套界面与流程。

## 七、单人开发也要保留的分支纪律

即使只有一个人，也建议按下面的顺序提交，方便回退和写报告：

1. `main`：只放验收通过的版本，初始化后不直接改。
2. `work`：集成分支，每完成一个阶段合入一次。
3. `feat/xxx`：每个阶段一条（`feat/framework`、`feat/data`、`feat/ui`、`feat/ai`、`feat/filter`、`feat/docs`）。

每个阶段：改完 → 本地自测 → 写明“做了什么 / 怎么试 / 通过什么 / 没完成什么” → 合入 `work`；全部验收通过后再 `work → main` 发布。

一个人做没有“队友交叉检查”，报告里不要编造队友和检查意见；用**自测记录 + 可复现步骤 + 截图/日志**替代，并如实标注未测项。

## 八、常见问题

| 现象 | 原因与处理 |
| --- | --- |
| 登录成功但列表为空、提示未分配小组 | 该账号的 `profiles.group_code` 还是 `UNASSIGNED`，按第三节第 4 步设置 |
| 配了 Supabase 还在演示模式 | 变量名写错或没重启/没重新构建；`NEXT_PUBLIC_` 是构建期内联 |
| 点“获取排查建议”提示模拟结果 | 没配 `AI_API_KEY`；配置后需重启或重新部署 |
| AI 提示“服务暂时不可用” | 检查 `AI_BASE_URL`、模型名、额度与服务端日志；不要在浏览器里找密钥 |
| 预览环境和正式环境数据一样 | 共用了同一个 Supabase 项目，预览也会改真实数据，别拿它做破坏性测试 |
| 线上提交报修失败 | Vercel 演示模式无法写文件，必须配置 Supabase |
| 换组测试看不到数据 | RLS 与页面查询都按 `group_code` 过滤，这是预期行为 |

## 九、已验证到什么程度

- `npm run build` 通过（Next.js 14.2.15，TypeScript 严格模式）。
- 本地演示模式实测：错误密码被拒；A 登录后看到 3 条 G1 报修；B 能看到 A 修改后的状态与已保存建议；G2 报修对 A 不可见（列表与详情都看不到），跨组生成建议被拒；未登录访问列表跳转登录页；故障描述不足 5 字被拦下；新建报修后列表数量增加；筛选“待处理”只返回待处理条目，“全部”恢复完整列表。
- **未实测**：真实 AI 接口调用（当前环境没有密钥）、真实 Supabase 环境与 Vercel 部署。这两项需要你自己的账号与密钥，按第三、四、五节操作后补测，并写进报告。
