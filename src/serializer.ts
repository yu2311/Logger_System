import { Loggable } from './types';

/**
 * 把任意 Loggable 数据安全地转换为字符串。
 *
 * 设计要点：
 * - 字符串原样返回，避免给纯文本加上多余的引号；
 * - Error 提取 message + stack，保留排查价值；
 * - 其余对象走 JSON.stringify；若包含循环引用导致失败，
 *   则退回到 String(value)，保证日志「永不抛错」——
 *   日志系统本身不应该成为应用崩溃的来源。
 */
export function serialize(value: Loggable): string {
  if (typeof value === 'string') {
    return value;
  }
  if (value instanceof Error) {
    return value.stack ? `${value.message}\n${value.stack}` : value.message;
  }
  if (value === null) {
    return 'null';
  }
  if (value === undefined) {
    return 'undefined';
  }
  try {
    return JSON.stringify(value);
  } catch {
    // 例如循环引用：兜底为 String()，不让序列化失败冒泡到调用方。
    return String(value);
  }
}
