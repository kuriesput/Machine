# 代码导览图 · 第 27 组 · 本地目录快照比对器

> 当前状态：**骨架**（半天 2 开工前）。尚未创建实体类或业务代码；实体类只随每轮**已签字 AC** 增量添加。
> 维护时点：骨架建立时（本文件）；每轮闸门签字后补实体/关键文件；答辩前补全逐轮实体清单与自动建表说明。

## 目录树（当前骨架）

```text
Machine/
├─ package.json                    # 四个固定脚本：check / lint / test / verify
├─ pnpm-lock.yaml                  # 依赖锁
├─ tsconfig.json                   # strict + experimentalDecorators + noEmit
├─ vitest.config.ts                # node 环境；空骨架阶段 passWithNoTests
├─ .gitignore                      # node_modules / dist / *.db / *.db-shm / *.db-wal 等
├─ src/
│  ├─ entities/                    # 空：实体类等本轮 AC 签字后才出现
│  ├─ domain/                      # 空：Zod schema 与纯规则待后续轮次
│  ├─ use-cases/                   # 空：用例入口待后续轮次
│  ├─ infra/
│  │  └─ data-source.ts            # createDataSource(database = ':memory:')
│  └─ cli.ts                       # CLI 入口占位（命令待迭代实现）
├─ tests/
│  ├─ *.test.ts                    # 验收测试（尚未创建；第一轮签字后添加）
│  └─ unit/                        # 单元测试（尚未创建）
├─ docs/
│  ├─ 选题说明.md
│  ├─ 需求文档.md
│  ├─ 整体迭代计划.md
│  ├─ grill/                       # 选题、需求盘问记录与索引
│  ├─ trace/                       # coding 轨迹
│  └─ defense/
│     └─ code-map.md               # 本文件
├─ templates/                      # 课程模板（不随业务代码改动）
├─ tools/                          # 课程门禁脚本（不随业务代码改动）
└─ .github/workflows/
   ├─ pi-agent.yml                 # PR 自动审查 / /pi
   └─ ci.yml                       # 课程三闸：gate / plan / verify
```

## 关键文件说明（骨架阶段）

| 文件 | 作用 | 当前状态 |
|---|---|---|
| `src/infra/data-source.ts` | **唯一** DataSource 组装处；默认 `:memory:` 供测试用 | 已配置 `type: 'better-sqlite3'`、`synchronize: true`、`dropSchema: false`；`entities: []`，后续每轮只追加已签字 AC 需要的实体 |
| `src/entities/` | 带 `@Entity` / `@Column` 的实体类；表结构唯一真源 | **空**。等 AC 签字后再写，不预建表、不手写 DDL、不做 migration |
| `src/domain/` | Zod 入口校验 schema、不碰 IO 的纯规则 | 待后续轮次 |
| `src/use-cases/` | 一个业务动作一个入口；验收测试默认打这一层 | 待后续轮次 |
| `src/infra/` | DataSource、文件系统访问等基础设施 | 当前仅 `data-source.ts` |
| `src/cli.ts` | CLI 入口：参数解析 → 调用例 → 退出码/输出 | 占位注释；不写业务规则 |
| `package.json` | 只有 `check`、`lint`、`test`、`verify` 四个脚本 | 已就绪；`pnpm verify` 本地通过 |
| `docs/defense/code-map.md` | 本文件：目录树 + 关键文件 + 逐轮实体/表清单 | 骨架已记录；每轮签字后补 |

## DataSource 配置（唯一组装处）

```ts
// src/infra/data-source.ts
return new DataSource({
  type: 'better-sqlite3',
  database,             // 运行时用文件或 :memory:；由调用方传入
  entities: [],         // 每轮新增实体类后在此追加
  synchronize: true,    // 由实体类自动生成/更新表结构
  dropSchema: false,    // 禁止清空数据
});
```

- 本地 SQLite，无数据库服务；不写 migration，不手写 `CREATE TABLE`。
- 列类型在实体上显式标注；不依赖 `emitDecoratorMetadata`，不引 `reflect-metadata`。
- 测试默认用 `:memory:` 真库；需要验证“重启后数据仍在”时用临时文件建库、关闭后重开。

## 逐轮增量的实体类与自动生成的表结构

| 迭代 | 已签字 AC | 新增实体 / 字段 | 依据 / 约束说明 |
|---|---|---|---|
| —— | —— | 骨架阶段：无实体类 | 等第 1 轮闸门签字后补 |

> 每加一个实体/字段，把“被哪条 AC 逼出来的、唯一约束用什么、删除关联怎么办、谁能改、验收测试怎么造 Given”写进本轮 `gate.md` B 区或本文件。本文件不另做设计文档。
