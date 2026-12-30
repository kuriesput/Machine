# 代码导览图 · 第 27 组 · 本地目录快照比对器

> 当前状态：**迭代 2（分支 `iter-02`）已完成 AC-1.1.1 / AC-1.1.2 的测试与实现**。闸门由 `kuriesput` 于 2026-12-30 签字；本轮证据见 `docs/iter-02/evidence.md`。
> 维护时点：骨架建立时、首次实体/用例落地后（本文件）；后续每轮闸门签字后再补实体、用例与测试，答辩前复核。

## 目录树（迭代 2 落地后）

```text
Machine/
├─ package.json                    # check / lint / test / verify / snapshot 脚本
├─ pnpm-lock.yaml                  # 依赖锁
├─ pnpm-workspace.yaml             # 包列表与 pnpm 12 的依赖构建许可
├─ tsconfig.json                   # strict + experimentalDecorators + noEmit
├─ vitest.config.ts                # node 环境；只运行 tests/**/*.test.ts
├─ .gitignore                      # 依赖、构建、数据库、日志、轨迹标记等忽略规则
├─ src/
│  ├─ entities/
│  │  ├─ Snapshot.ts               # @Entity('snapshots')
│  │  └─ FileEntry.ts              # @Entity('file_entries')
│  ├─ domain/
│  │  └─ hash-file.ts              # 纯 SHA-256 计算
│  ├─ use-cases/
│  │  └─ take-snapshot.ts          # 生成快照并落库的用例入口
│  ├─ infra/
│  │  ├─ data-source.ts            # 唯一 DataSource 组装处
│  │  └─ scan-directory.ts         # 递归扫描目录、读取文件并计算哈希
│  └─ cli.ts                       # runCli：`snapshot take` 的真实入口
├─ tests/
│  ├─ take.test.ts                 # AC-1.1.1 / AC-1.1.2 验收测试
│  └─ unit/
│     └─ hash-file.test.ts         # hashFile 的 TDD 单元测试
├─ docs/
│  ├─ 选题说明.md
│  ├─ 需求文档.md
│  ├─ 整体迭代计划.md
│  ├─ grill/                       # 选题、需求盘问记录与索引
│  ├─ trace/                       # coding 轨迹
│  ├─ iter-02/
│  │  ├─ gate.md                   # 第 2 轮判据闸门（A 区、学生 B 区与签字）
│  │  └─ evidence.md               # 红 → 绿 → 变异 → 恢复绿 的证据
│  └─ defense/
│     └─ code-map.md               # 本文件
├─ templates/                      # 课程模板（不随业务代码改动）
├─ tools/                          # 课程门禁脚本（不随业务代码改动）
└─ .github/workflows/
   ├─ pi-agent.yml                 # PR 自动审查 / /pi
   └─ ci.yml                       # 课程三闸：gate / plan / verify
```

## 关键文件说明（迭代 2）

| 文件 | 作用 | 当前状态 |
|---|---|---|
| `src/infra/data-source.ts` | **唯一** DataSource 组装处；测试用 `:memory:`，CLI 用文件库 | `type: 'better-sqlite3'`、`entities: [Snapshot, FileEntry]`、`synchronize: true`、`dropSchema: false`；后续每轮只追加已签字 AC 需要的实体 |
| `src/entities/Snapshot.ts` | 快照实体，表 `snapshots` | 字段 `id`（自增主键）、`name`（`varchar(255)`） |
| `src/entities/FileEntry.ts` | 快照中的文件条目实体，表 `file_entries` | 字段 `id`（自增主键）、`snapshotId`（`integer`）、`path`（`varchar(1024)`）、`size`（`integer`）、`hash`（`varchar(64)`）；本轮无唯一约束、无关联、无删除规则 |
| `src/domain/hash-file.ts` | 纯哈希规则，不碰 IO | `hashFile()` 返回 64 位小写 SHA-256 十六进制；本轮 A3 变异点 |
| `src/infra/scan-directory.ts` | 文件系统访问：递归扫描、读文件、计算哈希 | 包含子目录与隐藏文件；文件符号链接按链接自身路径记录，大小/哈希取目标内容；不进入目录符号链接；只在内存中返回条目，不写库 |
| `src/use-cases/take-snapshot.ts` | 一个业务动作一个入口；验收测试走 CLI，CLI 调用本用例 | 先完整扫描并计算哈希，再在一个事务里写 `Snapshot` 与全部 `FileEntry`；扫描或事务失败不留半份快照 |
| `src/cli.ts` | CLI 真实入口：参数解析 → 调用用例 → 退出码/输出 | `runCli(argv, options?)` 支持 `snapshot take --name <名称> [--db <数据库路径>] <目标目录>`；默认数据库 `~/.machine/snapshots.sqlite`；测试用临时 `--db` 隔离 |
| `tests/take.test.ts` | 验收测试，走 CLI 真实入口并使用真实 SQLite | 第 12 行 `AC-1.1.1`：子目录/隐藏文件/路径/大小/SHA-256；第 30 行 `AC-1.1.2`：指向目录外文件的符号链接。符号链接夹具在 Windows 上需管理员终端或开发者模式 |
| `tests/unit/hash-file.test.ts` | `hashFile()` 的 TDD 单元测试 | 断言 `root` 的 SHA-256 固定值；红、绿均有证据 |
| `package.json` | 脚本与依赖声明 | `check`、`lint`、`test`、`verify`；新增 `snapshot`（`tsx src/cli.ts snapshot`）；已补 `@types/node`、`@types/better-sqlite3`、`tsx` |
| `docs/iter-02/evidence.md` | 本轮的接缝说明、失败原文、变异与恢复记录 | 已有两条验收测试和 `hashFile` 单元测试的红/绿证据，以及 `sha256` → `md5` 的变异证据 |
| `docs/defense/code-map.md` | 本文件：目录树 + 关键文件 + 逐轮实体/表清单 | 已补迭代 2 的新增文件与实体 |

## DataSource 配置（唯一组装处）

```ts
// src/infra/data-source.ts
return new DataSource({
  type: 'better-sqlite3',
  database,                  // 测试用 :memory:；CLI 用文件路径
  entities: [Snapshot, FileEntry],
  synchronize: true,         // 由实体类自动生成/更新表结构
  dropSchema: false,         // 禁止清空数据
});
```

- 本地 SQLite，无数据库服务；不写 migration，不手写 `CREATE TABLE`。
- 列类型在实体上显式标注；不依赖 `emitDecoratorMetadata`，不引 `reflect-metadata`。
- 验收测试用临时文件建库，以便测试进程内能同时用 `better-sqlite3` 校验落库结果；`createDataSource()` 的默认 `:memory:` 供需要内存库的调用使用。
- CLI 在打开数据库前创建数据库所在目录；`--db` 由调用方/测试指定，默认数据库不写进被扫描目录。

## 逐轮增量的实体类与自动生成的表结构

| 迭代 | 已签字 AC | 新增实体 / 字段 | 表名与依据 / 约束说明 |
|---|---|---|---|
| iter-02 | AC-1.1.1、AC-1.1.2 | `Snapshot`：`id`、`name`；`FileEntry`：`id`、`snapshotId`、`path`、`size`、`hash` | `@Entity('snapshots')`、`@Entity('file_entries')`；由 `synchronize: true` 自动建表。两条 AC 都需要“快照名 + 该快照下的文件路径/大小/哈希”。B 区核对该轮不设唯一约束、无删除关联，因此没有 `@Unique`、`@ManyToOne` 或级联删除；`snapshotId` 仅作为普通整数列。验收测试的 Given 用临时目录（含子目录、隐藏文件、外部目标文件的符号链接）和临时数据库路径构造。 |

> 每加一个实体/字段，把“被哪条 AC 逼出来的、唯一约束用什么、删除关联怎么办、谁能改、验收测试怎么造 Given”写进本轮 `gate.md` B 区或本文件。本文件不另做设计文档。
