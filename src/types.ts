/**
 * 日志等级。
 *
 * 使用「数值枚举」而非字符串枚举，是为了让等级天然可比较：
 * 设定一个 minLevel 后，只需 `entry.level >= minLevel` 即可完成过滤，
 * 无需额外的映射表。数值越大代表越严重。
 */
export enum LogLevel {
  Verbose = 0,
  Info = 1,
  Warning = 2,
  Error = 3,
}

/** 等级 -> 可读名称，供格式化输出使用。 */
export const LogLevelName: Record<LogLevel, string> = {
  [LogLevel.Verbose]: 'VERBOSE',
  [LogLevel.Info]: 'INFO',
  [LogLevel.Warning]: 'WARNING',
  [LogLevel.Error]: 'ERROR',
};

/**
 * 允许写入日志的数据类型。
 *
 * 题目假设「只会记录字符串或可序列化为字符串的数据」，因此这里用 unknown，
 * 由 serializer 负责把非字符串安全地转成字符串（见 serializer.ts）。
 */
export type Loggable = unknown;

/**
 * 一条结构化日志记录。
 *
 * Logger 产出 LogEntry，再交给各个 Transport 决定如何落地。
 * 这种「结构化中间表示」让格式化与输出目的地彻底解耦：
 * 同一条 entry 可以被 Console 彩色打印，也可以被 File 写成纯文本。
 */
export interface LogEntry {
  /** 日志等级。 */
  readonly level: LogLevel;
  /** 已序列化为字符串的日志正文。 */
  readonly message: string;
  /** 产生时间。 */
  readonly timestamp: Date;
  /** 可选的来源标签，便于区分模块，例如 'auth'、'payment'。 */
  readonly scope?: string;
}

/**
 * 格式化策略：把结构化的 LogEntry 渲染成一行字符串。
 *
 * 抽象成接口后，更换输出样式（纯文本 / JSON / 带颜色）只需替换实现，
 * 不必改动 Logger 或 Transport。
 */
export interface ILogFormatter {
  format(entry: LogEntry): string;
}

/**
 * 输出目的地策略（Strategy 模式的核心）。
 *
 * 这是「未来可扩展到写文件」的关键扩展点：
 * 现在有 ConsoleTransport，将来要写文件 / 发远程，只需新增一个实现，
 * Logger 本身一行都不用改。
 */
export interface ILogTransport {
  /** 该 transport 自身的最低输出等级，可独立于 Logger 进行过滤。 */
  readonly minLevel: LogLevel;
  /** 接收一条日志记录并将其落地。 */
  write(entry: LogEntry): void;
}
