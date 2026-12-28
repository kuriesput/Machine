# AGENTS.md — Machine

## 项目一句话

Machine 是第 27 组（G27）的《软件开发项目实训》课程项目，当前处于 **选题（topic）** 阶段；选题确定后在这里补充“做什么、给谁用”。

## 命令

- 安装依赖：`pnpm install`（技术栈确定后更新）
- 运行测试：`pnpm test`（测试框架确定后更新）
- 构建 / 启动：待技术栈确定后补充
- 代码检查（lint / typecheck）：待技术栈确定后补充

## 约定

- 包管理器：只允许使用 **pnpm**
- 测试框架：待选题 / 技术栈确定后补充；新测试放在 `tests/`
- 分支与提交：所有改动走功能分支 + PR；禁止直接 push `main`；提交使用 Conventional Commits（如 `feat:`、`fix:`、`docs:`、`chore:`）
- 课程流程：先 `/topic` 选题，再 `/needs <题目>` 收敛需求，之后按轮次用 `/tdd <轮次>` 推进；写 `src/` 前遵守课程闸门与签字流程
- 禁止事项：不要提交 `.env`、`*.key`、`node_modules/`、`.tmp/`；不要把 API Key、Token、密码写进仓库任何文件，也不要提交 `~/.pi/agent/auth.json`；不要绕过 CI、分支保护或课程闸门；不要私自改动 `.github/workflows/` 的审查逻辑

## 文档位置

- 领域词汇表 / 决策记录：`docs/`（ADR 放 `docs/adr/`）
- Spec 与 tickets 的去向：按课程约定放入 `docs/`，模板见 `templates/`
- 跨 Agent 规则：`CLAUDE.md`、`.cursorrules`、`.trae/rules/project_rules.md` 与课程工具链保持同步

## 环境

- Node 版本：≥ 22.19（本机验证 26.15.1）
- 需要的环境变量（只写名字，不写值）：`API_KEY`、`API_BASE_URL` —— 只通过 GitHub Actions Secrets 或本地环境变量注入，仓库内不保存
