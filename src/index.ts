/**
 * 包入口：对外导出公共 API。
 *
 * 使用者只需 `import { Logger, LogLevel, ... } from 'logger-system'`，
 * 不必关心内部文件结构。
 */
export { Logger } from './Logger';
export type { LoggerOptions } from './Logger';
export { LogLevel } from './types';
export type { LogEntry, ILogTransport, ILogFormatter, Loggable } from './types';
export { DefaultFormatter } from './formatters/DefaultFormatter';
export { ConsoleTransport } from './transports/ConsoleTransport';
export { FileTransport, NativeFileWriteSync } from './transports/FileTransport';
export { serialize } from './serializer';
