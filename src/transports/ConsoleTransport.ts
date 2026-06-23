import { ILogFormatter, ILogTransport, LogEntry, LogLevel } from '../types';
import { DefaultFormatter } from '../formatters/DefaultFormatter';

/**
 * 控制台输出。当前阶段日志即输出至 console（题目要求）。
 *
 * 按等级选择不同的 console 方法（warn/error），让浏览器与终端能用
 * 原生的高亮与堆栈能力。formatter 可注入，默认用 DefaultFormatter。
 */
export class ConsoleTransport implements ILogTransport {
  readonly minLevel: LogLevel;
  private readonly formatter: ILogFormatter;

  constructor(minLevel: LogLevel = LogLevel.Verbose, formatter: ILogFormatter = new DefaultFormatter()) {
    this.minLevel = minLevel;
    this.formatter = formatter;
  }

  write(entry: LogEntry): void {
    const line = this.formatter.format(entry);
    switch (entry.level) {
      case LogLevel.Error:
        console.error(line);
        break;
      case LogLevel.Warning:
        console.warn(line);
        break;
      case LogLevel.Info:
        console.info(line);
        break;
      default:
        console.log(line);
    }
  }
}
