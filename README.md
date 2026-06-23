# Logger System（TypeScript 日志系统）

一个用纯 TypeScript（零第三方依赖）实现的可扩展日志记录器。提供统一接口、四级日志，
并通过「可插拔的输出目的地」（Transport）让系统从「输出到 console」平滑扩展到「写入文件 / 远程」，
而无需改动核心代码。

> 佛山迈丹娜科技 — 综合开发者考试 · 任务一

---

## 目录结构

代码按职责分文件组织，没有把所有逻辑堆在一个文件里：

```
Logger_System/
├── src/
│   ├── types.ts                      # LogLevel 枚举、LogEntry、ILogTransport / ILogFormatter 接口
│   ├── serializer.ts                 # 把任意数据安全序列化为字符串（永不抛错）
│   ├── Logger.ts                     # Logger 核心类：统一接口 + 分发
│   ├── index.ts                      # 对外公共 API 出口
│   ├── formatters/
│   │   └── DefaultFormatter.ts       # 默认一行式文本格式化
│   └── transports/
│       ├── ConsoleTransport.ts       # 输出到 console（当前阶段）
│       └── FileTransport.ts          # 输出到文件（用 NativeFileWriteSync 模拟）
├── examples/
│   └── usage.ts                      # 使用示例
├── package.json
├── tsconfig.json
└── README.md
```

---

## 快速开始

```bash
npm install            # 安装开发依赖（typescript / ts-node / @types/node）
npm run example        # 直接运行示例（ts-node）
npm run build          # 编译到 dist/
```

> 注：项目本身**零运行时依赖**，上面的依赖仅用于编译和跑示例。

---

## 使用示例

### 1. 开箱即用（默认输出到 console）

```ts
import { Logger } from './src';

const logger = new Logger();

logger.verbose('应用启动中…');
logger.info('服务已监听 :3000');
logger.warning('磁盘使用率达到 80%');
logger.error('数据库连接失败');
```

### 2. 记录可序列化数据（非字符串）

```ts
logger.info({ userId: 42, action: 'login', ok: true });  // 自动 JSON 序列化
logger.error(new Error('支付网关超时'));                  // 自动提取 message + stack
```

### 3. 多目的地 + 分级过滤（同时进 console 和文件）

```ts
import { Logger, LogLevel, ConsoleTransport, FileTransport } from './src';

const logger = new Logger({
  minLevel: LogLevel.Info,                          // 全局丢弃 verbose
  transports: [
    new ConsoleTransport(LogLevel.Info),            // 控制台：Info 及以上
    new FileTransport('app.log', LogLevel.Warning), // 文件：仅 Warning / Error
  ],
});
```

### 4. 按模块派生带名字的子 logger

```ts
const authLog = logger.child('auth');
authLog.info('用户 42 登录成功');   // -> [INFO] (auth) 用户 42 登录成功
```

### 5. 运行时动态挂载新目的地

```ts
logger.addTransport(new FileTransport('errors.log', LogLevel.Error));
```

---

## 设计理念

### 1. 统一接口，三件事

`Logger` 的职责被刻意收窄，它只做三件事：

1. **接收调用并序列化** —— 把 `verbose/info/warning/error` 的入参转成统一的 `LogEntry`；
2. **全局过滤** —— 按 `minLevel` 丢弃不需要的日志（在序列化前就短路，省开销）；
3. **分发** —— 把 `LogEntry` 交给每个 Transport，由它们各自决定怎么落地。

它**不知道**日志最终去了哪里，这正是可扩展性的来源。

### 2. Strategy 模式 + 开闭原则

输出目的地被抽象成 `ILogTransport` 接口。`ConsoleTransport`、`FileTransport`
都是它的实现。**新增一种输出方式 = 新增一个实现类，Logger 代码一行都不用改**
（对扩展开放、对修改关闭）。

```
            Logger
              │  持有 ILogTransport[]
   ┌──────────┼──────────────┐
   ▼          ▼               ▼
Console     File          (未来) Http / Rotating File …
Transport   Transport
```

### 3. 关注点分离：格式 vs 目的地

「日志长什么样」（`ILogFormatter`）和「日志写到哪」（`ILogTransport`）是两件独立的事：

- 想换输出样式（纯文本 → JSON）：写一个新的 Formatter，注入即可；
- 想换输出位置（console → 文件）：写一个新的 Transport。

两者互不影响，可自由组合。

### 4. 数值化的日志等级

`LogLevel` 用数值枚举（Verbose=0 < Info < Warning < Error），等级过滤退化为一次
`level >= minLevel` 的比较，无需查表。Logger 有全局 `minLevel`，每个 Transport 还能
再设自己的 `minLevel` —— 于是「控制台显示 Info 以上、文件只存 Warning 以上」这种常见诉求
天然成立。

### 5. 日志系统自身永不崩溃

`serializer.ts` 对循环引用等异常情况做了兜底（`JSON.stringify` 失败时退回 `String()`）。
日志是排查问题的工具，它本身不应该成为新的故障源。

---

## 如何支持未来扩展

### 扩展到「写入文件」（题目核心要求）

`FileTransport` 已经是这条扩展路径的**完整骨架**，当前用题目给定的
`NativeFileWriteSync(filePath, buffer)` 做模拟。要变成真实写盘，只需把这一处替换：

```ts
// src/transports/FileTransport.ts —— 现在（模拟）
export function NativeFileWriteSync(filePath: string, buffer: string): void {
  console.log(`[File IO ${filePath}] ${buffer}`);
}

// 生产实现：换成 Node 的同步追加写入即可，其它代码无需变动
import * as fs from 'fs';
export function NativeFileWriteSync(filePath: string, buffer: string): void {
  fs.appendFileSync(filePath, buffer);
}
```

因为 `FileTransport` 与 `ConsoleTransport` 实现同一个 `ILogTransport` 接口，
Logger 完全感知不到这次变化。

### 其它可轻松接入的扩展方向

| 需求 | 做法 | 改动范围 |
| --- | --- | --- |
| 写入远程日志服务 | 新增 `HttpTransport implements ILogTransport` | 只加文件 |
| 文件按大小/日期切割 | 在 `FileTransport` 内部加 rotation 逻辑 | 单文件内 |
| 输出 JSON 行格式 | 新增 `JsonFormatter implements ILogFormatter` | 只加文件 |
| 异步/批量刷盘 | Transport 内部缓冲，定时 flush | 单文件内 |
| 按模块区分来源 | 已支持：`logger.child('scope')` | 无需改动 |

---

## API 速览

| 成员 | 说明 |
| --- | --- |
| `new Logger(options?)` | `options`: `minLevel` / `transports` / `scope` |
| `logger.verbose/info/warning/error(data)` | 写入四个等级；`data` 可为字符串或任意可序列化值 |
| `logger.addTransport(t)` | 运行时挂载新的输出目的地 |
| `logger.setMinLevel(level)` | 调整全局最低等级 |
| `logger.child(scope)` | 派生带固定来源标签、共享 transport 的子 logger |
