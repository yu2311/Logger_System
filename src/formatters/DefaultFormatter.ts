import { ILogFormatter, LogEntry, LogLevelName } from '../types';

/**
 * 默认格式化器：输出 `[时间] [等级] (scope) 正文` 这样一行纯文本。
 *
 * 例：`[2026-06-23T05:12:33.001Z] [INFO] (auth) user logged in`
 *
 * 之所以做成一个独立的类并实现 ILogFormatter，是为了让「长什么样」
 * 与「写到哪」分离——想换成 JSON 行格式，只需再写一个 JsonFormatter。
 */
export class DefaultFormatter implements ILogFormatter {
  format(entry: LogEntry): string {
    const time = entry.timestamp.toISOString();
    const level = LogLevelName[entry.level];
    const scope = entry.scope ? ` (${entry.scope})` : '';
    return `[${time}] [${level}]${scope} ${entry.message}`;
  }
}
