# 迭代 2 · 证据

> 本轮实现的是 AC-1.1.1 / AC-1.1.2（生成快照并落库）。
> 文件符号链接测试需要 Windows 管理员权限（或开发者模式）；以下红灯输出在**管理员终端**运行，已去掉 ANSI 颜色控制符。

### 本轮接缝

- **AC-1.1.1（验收层）**：`tests/take.test.ts:12`，公开边界是 `runCli` 的 `snapshot take --name <name> --db <path> <dir>`；抓子目录 / 隐藏文件是否被纳入、路径是否相对且用 `/`、大小与 SHA-256 是否落库、快照名 `v1` 与条目数是否恰好；不覆盖文件符号链接（由下一条负责）。
- **AC-1.1.2（验收层）**：`tests/take.test.ts:30`，公开边界同上；抓指向目录外文件的符号链接是否以**链接自身路径**记录，且大小/哈希取自目标文件内容、不额外生成目标路径条目。
- **unit 层**：闸门 A3 已点名的纯函数 `hashFile()`；测它的公开输入→输出（内容字节 → 64 位小写 SHA-256），不测文件读取或 CLI。

### AC-1.1.1 生成快照并记录路径、大小、SHA-256 · 红

```text
FAIL  tests/take.test.ts > AC-1.1.1 生成快照并记录路径、大小、SHA-256 @ac AC-1.1.1
AssertionError: expected 1 to be +0 // Object.is equality

- Expected
+ Received

- 0
+ 1

 ❯ tests/take.test.ts:20:35
     18|   fs.writeFileSync(path.join(dir, '.hidden.txt'), 'hidden');
     19|   const dbPath = path.join(dbDir, 'snapshots.sqlite');
     20|   expect(await take(dir, dbPath)).toBe(0);
       |                                   ^
```

<!-- ev AC-1.1.1 red 2026-12-30T15:32:20+08:00 -->

### AC-1.1.2 符号链接按目标内容记录 · 红

```text
FAIL  tests/take.test.ts > AC-1.1.2 符号链接按目标内容记录 @ac AC-1.1.2
AssertionError: expected 1 to be +0 // Object.is equality

- Expected
+ Received

- 0
+ 1

 ❯ tests/take.test.ts:38:35
     36|   fs.symlinkSync(target, path.join(dir, 'link.txt'), 'file');
     37|   const dbPath = path.join(dbDir, 'snapshots.sqlite');
     38|   expect(await take(dir, dbPath)).toBe(0);
       |                                   ^
```

<!-- ev AC-1.1.2 red 2026-12-30T15:32:20+08:00 -->

### unit hash-file.test.ts · 红

```text
FAIL  tests/unit/hash-file.test.ts > hashFile > returns the lowercase SHA-256 hex digest of the given bytes
AssertionError: expected '' to be '4813494d137e1631bba301d5acab6e7bb7aa74ce1185d456565ef51d737677b2' // Object.is equality
 ❯ tests/unit/hash-file.test.ts:6:43
```

<!-- ev unit hash-file.test.ts red 2026-12-30T15:32:20+08:00 -->

```text
 Test Files  2 failed (2)
      Tests  3 failed (3)
```
