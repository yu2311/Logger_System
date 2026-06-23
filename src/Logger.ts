import { ILogTransport, Loggable, LogEntry, LogLevel } from './types';
import { serialize } from './serializer';
import { ConsoleTransport } from './transports/ConsoleTransport';

export interface LoggerOptions {
  /** Logger 全局最低输出等级，低于此等级的日志直接丢弃。默认 Verbose。 */
  minLevel?: LogLevel;
  /** 输出目的地列表。默认仅 ConsoleTransport。 */
  transports?: ILogTransport[];
  /** 默认 scope（来源标签），可被单条日志覆盖。 */
  scope?: string;
}

/**
 * 日志记录器：应用面向的统一入口。
 *
 * 职责被刻意收窄——它只做三件事：
 *   1. 接收调用、序列化数据、组装 LogEntry；
 *   2. 按 minLevel 做一层全局过滤；
 *   3. 把 entry 分发给每个 transport（transport 再做自己的等级过滤）。
 *
 * 它「不知道」日志最终去了哪里。新增输出目的地 = 新增一个 ILogTransport
 * 实现并 addTransport，Logger 代码无需改动（开闭原则）。
 */
export class Logger {
  private minLevel: LogLevel;
  private readonly transports: ILogTransport[];
  private readonly scope?: string;

  constructor(options: LoggerOptions = {}) {
    this.minLevel = options.minLevel ?? LogLevel.Verbose;
    this.transports = options.transports ?? [new ConsoleTransport()];
    this.scope = options.scope;
  }

  // ——— 统一的四个等级接口 ———

  verbose(data: Loggable): void {
    this.log(LogLevel.Verbose, data);
  }

  info(data: Loggable): void {
    this.log(LogLevel.Info, data);
  }

  warning(data: Loggable): void {
    this.log(LogLevel.Warning, data);
  }

  error(data: Loggable): void {
    this.log(LogLevel.Error, data);
  }

  // ——— 运行时配置 ———

  /** 动态增加一个输出目的地（例如运行中挂上 FileTransport）。 */
  addTransport(transport: ILogTransport): void {
    this.transports.push(transport);
  }

  /** 调整全局最低输出等级。 */
  setMinLevel(level: LogLevel): void {
    this.minLevel = level;
  }

  /**
   * 派生一个带固定 scope 的子 logger，与父级共享同一批 transport。
   * 适合「每个模块一个带名字的 logger」的用法。
   */
  child(scope: string): Logger {
    return new Logger({
      minLevel: this.minLevel,
      transports: this.transports,
      scope,
    });
  }

  // ——— 内部核心 ———

  private log(level: LogLevel, data: Loggable): void {
    if (level < this.minLevel) {
      return; // 全局过滤：连 entry 都不构造，省去无谓的序列化开销。
    }

    const entry: LogEntry = {
      level,
      message: serialize(data),
      timestamp: new Date(),
      scope: this.scope,
    };

    for (const transport of this.transports) {
      if (level >= transport.minLevel) {
        transport.write(entry);
      }
    }
  }
}
