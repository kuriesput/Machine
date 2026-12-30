# Machine

> 第 27 组（G27）《软件开发项目实训》课程项目

## 选题

当前阶段：**需求与设计（spec）**。

题目：**本地目录快照比对器（CLI / TUI）**。对目标目录生成 SHA-256 内容快照，并比较两次快照输出新增、删除、修改清单；本机运行，不依赖外网。

需求与设计文档：`docs/选题说明.md`、`docs/需求文档.md`、`docs/整体迭代计划.md`（草稿，待团队审阅）。

## 小组成员

成员已加入 GitHub 仓库 Collaborators；后续分工见 `docs/整体迭代计划.md` §4，组成员记录以 `.grill.json` 的 `members` 字段为准。

| 角色 | 姓名 | GitHub |
|---|---|---|
| 组长 | kuriesput | [kuriesput](https://github.com/kuriesput) |
| 组员 | tenga00 | [tenga00](https://github.com/tenga00) |

## 如何运行

项目已进入实现准备阶段，骨架配置与 CI 已就绪；业务代码随每轮已签字的 AC 提交。安装依赖、运行提交前门禁：

```bash
pnpm install
pnpm verify
```

`pnpm verify` 依次运行类型检查、静态检查和全部测试；数据库文件、`node_modules/` 和构建产物不会提交。

## 课程流程

选题 → 需求 → 测试驱动开发，对应仓库级命令 `/topic`、`/needs`、`/tdd`。详细流程见课程手册与 `.pi/prompts/`。
