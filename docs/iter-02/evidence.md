# 迭代 2 · 证据

> 本轮实现的是 AC-1.1.1 / AC-1.1.2（生成快照并落库）。
> 文件符号链接测试需要 Windows 管理员权限（或开发者模式）；以下红、绿、变异输出均在**管理员终端**运行，已去掉 ANSI 颜色控制符。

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

### AC-1.1.1 生成快照并记录路径、大小、SHA-256 · 绿

```text
 ✓ tests/unit/hash-file.test.ts (1 test) 2ms
 ✓ tests/take.test.ts (2 tests) 56ms

 Test Files  2 passed (2)
      Tests  3 passed (3)
   Start at  15:33:34
```

<!-- ev AC-1.1.1 green 2026-12-30T15:33:34+08:00 -->

### AC-1.1.2 符号链接按目标内容记录 · 绿

同上一次管理员终端运行：`tests/take.test.ts` 的两条验收测试与 `tests/unit/hash-file.test.ts` 均通过。

<!-- ev AC-1.1.2 green 2026-12-30T15:33:34+08:00 -->

### unit hash-file.test.ts · 绿

```text
 ✓ tests/unit/hash-file.test.ts (1 test) 2ms

 Test Files  2 passed (2)
      Tests  3 passed (3)
   Start at  15:33:34
```

<!-- ev unit hash-file.test.ts green 2026-12-30T15:33:34+08:00 -->

### 变异：`src/domain/hash-file.ts` 的 `sha256` 改为 `md5` · 红

按闸门 A3，将 `hashFile()` 中 `crypto.createHash('sha256')` 的算法名临时改为 `md5`，重新运行测试。两条验收测试的 SHA-256 断言和单元测试都变红；测试中 `afterEach` 清理临时目录时还出现 2 条 EPERM 次生错误，主失败仍是哈希断言。

```text
 ❯ tests/unit/hash-file.test.ts (1 test | 1 failed) 5ms
 ❯ tests/take.test.ts (2 tests | 2 failed) 270ms

 FAIL  tests/take.test.ts > AC-1.1.1 生成快照并记录路径、大小、SHA-256 @ac AC-1.1.1
AssertionError: expected [ { path: '.hidden.txt', … }, … ] to deeply equal [ … ]

-     "hash": "e564b4081d7a9ea4b00dada53bdae70c99b87b6fce869f0c3dd4d2bfa1e53e1c",
+     "hash": "662f707d5491e9bce8238a6c0be92190",
 ❯ tests/take.test.ts:23:33

 FAIL  tests/take.test.ts > AC-1.1.2 符号链接按目标内容记录 @ac AC-1.1.2
AssertionError: expected [ { path: 'link.txt', size: 6, … } ] to deeply equal [ … ]

-     "hash": "34a04005bcaf206eec990bd9637d9fdb6725e0a0c0d4aebf003f17f4c956eb5c",
+     "hash": "42aefbae01d2dfd981f7da7d823d689e",
 ❯ tests/take.test.ts:41:33

 FAIL  tests/unit/hash-file.test.ts > hashFile > returns the lowercase SHA-256 hex digest of the given bytes
AssertionError: expected '63a9f0ea7bb98050796b649e85481845' to be '4813494d137e1631bba301d5acab6e7bb7aa74ce1185d456565ef51d737677b2'
 ❯ tests/unit/hash-file.test.ts:6:43

 Test Files  2 failed (2)
      Tests  3 failed (3)
   Start at  15:33:59
```

<!-- ev AC-1.1.1 mutation 2026-12-30T15:33:59+08:00 -->
<!-- ev AC-1.1.2 mutation 2026-12-30T15:33:59+08:00 -->

### 恢复 SHA-256 后重新运行 · 绿

```text
 Test Files  2 passed (2)
      Tests  3 passed (3)
   Start at  15:34:00
```

`src/domain/hash-file.ts` 已恢复为 `crypto.createHash('sha256')`。
