import { ILogFormatter, ILogTransport, LogEntry, LogLevel } from '../types';
import { DefaultFormatter } from '../formatters/DefaultFormatter';

/**
 * 题目提供的「原生文件写入」模拟函数。
 *
 * 真实实现里这里会是 fs.writeSync / fs.appendFileSync 之类的同步写盘，
 * 现阶段只打印一行，证明数据确实流到了「文件层」。
 */
export function NativeFileWriteSync(filePath: string, buffer: string): void {
  console.log(`[File IO ${filePath}] ${buffer}`);
}

/**
 * 文件输出（当前为模拟实现）。
 *
 * 这正是题目所说「架构需具备未来扩展至写入文件的可能性」的落地证明：
 * 它和 ConsoleTransport 实现同一个 ILogTransport 接口，因此 Logger
 * 完全不需要知道日志到底是进了控制台还是文件——
 * 把 NativeFileWriteSync 换成真正的 fs 同步写入即为生产实现。
 */
export class FileTransport implements ILogTransport {
  readonly minLevel: LogLevel;
  private readonly filePath: string;
  private readonly formatter: ILogFormatter;

  constructor(
    filePath: string,
    minLevel: LogLevel = LogLevel.Info,
    formatter: ILogFormatter = new DefaultFormatter(),
  ) {
    this.filePath = filePath;
    this.minLevel = minLevel;
    this.formatter = formatter;
  }

  write(entry: LogEntry): void {
    const line = this.formatter.format(entry);
    // 加换行模拟「逐行追加写入」。真实实现替换为 fs.appendFileSync 即可。
    NativeFileWriteSync(this.filePath, line + '\n');
  }
}
