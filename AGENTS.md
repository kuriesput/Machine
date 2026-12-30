# AGENTS.md — Machine

## 项目一句话

Machine 是第 27 组（G27）的《软件开发项目实训》课程项目：**本地目录快照比对器（CLI/TUI）**。对目标目录生成 SHA-256 内容快照，并比较两次快照的新增/删除/修改清单。当前阶段：**spec（需求与设计已合并，准备进入迭代 1/闸门签字）**；成员：kuriesput（组长）、tenga00。

## 命令

- 安装依赖：`pnpm install`
- 运行测试：`pnpm test`（Vitest）
- 类型检查：`pnpm check`；静态检查：`pnpm lint`
- 提交前验证：`pnpm verify`（check → lint → test）
- 启动 CLI：待第一轮闸门签字后实现；当前 `src/cli.ts` 是占位
- 课程门禁：`node tools/plan-check.mjs`、`node tools/gate-check.mjs`、`node tools/ac-coverage.mjs --iter N`、`node tools/publish.mjs N`
- 课程命令（Pi TUI）：`/topic`、`/needs`、`/gate N`、`/approve N`、`/done`；签字只能由学生本人输入

## 约定

- 技术栈固定：TypeScript / Node 22 + Zod + Vitest + TypeORM + better-sqlite3 + pnpm；CLI/TUI 本地工具，不选 Web/Fastify。
- 包管理器：只允许使用 **pnpm**。
- 测试：Vitest；验收测试只走真实入口（不直接 import `src/domain`/`src/infra` 造终态），新测试放 `tests/` 或 `tests/unit/`。
- 数据：TypeORM Code First；只写带 `@Entity`/`@Column` 的实体类，由 `synchronize()` 自动建表；不手写 DDL、不做 migration、不预建全库；`dropSchema` 必须为 `false`。
- 团队与分支：2 人组（kuriesput / tenga00）；每轮开工先 `git pull --rebase`，从最新 `main` 开 `iter-NN`；所有进入 `main` 的改动走 PR，CI 四检查（pi-review / gate / plan / verify）通过后由人 Merge commit，禁止 Squash、`--force`、`--no-verify`、删别人提交。
- 岗位轮换：判据岗 迭代 1/3/5 = kuriesput，迭代 2/4 = tenga00；集成+门禁岗相反；一个 AC 只有一个负责人，签字只能由学生本人完成。
- 课程流程：`/topic` → `/needs` → PRD/迭代计划（已合并）→ 第一轮 `/gate 2` 起草 A 区、学生审 B 区并 `/approve 2` → 实体/测试/实现 → 证据/覆盖/抽验/推送。写 `src/` 前必须有有效签字闸门。
- 禁止事项：不要提交 `.env`、`*.key`、`node_modules/`、`.tmp/`、`*.db*`；不要把 API Key、Token、密码写进仓库任何文件，也不要提交 `~/.pi/agent/auth.json`；不要绕过 CI、分支保护或课程闸门；不要私自改动 `.github/workflows/` 的审查逻辑或 `tools/` 门禁。

## 文档位置

- 需求与设计：`docs/选题说明.md`、`docs/需求文档.md`、`docs/整体迭代计划.md`
- 盘问记录：`docs/grill/`（含 `_sessions.md`）；不要手改已有记录，续接另开新记录
- 轨迹与证据：`docs/trace/`、`docs/iter-NN/`；答辩材料：`docs/defense/`
- 模板：`templates/`；课程手册在课程包目录
- 跨 Agent 规则：`CLAUDE.md`、`.cursorrules`、`.trae/rules/project_rules.md` 与课程工具链保持同步

## 环境

- Node：≥22.19；CI 固定 Node 22；本机验证 Node 26.15.1（兼容运行）；pnpm 12.31.0（CI workflow 使用 pnpm 9 读取 lockfile v9）。
- 需要的环境变量（只写名字，不写值）：`API_KEY`、`API_BASE_URL` —— 仅 GitHub Actions Secrets 或本地环境变量，仓库内不保存。
