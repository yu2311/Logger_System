/**
 * 使用示例。
 *
 * 运行：
 *   npm run example      （ts-node 直接跑）
 *   或 npm run build && node dist/examples/usage.js
 */
import {
  Logger,
  LogLevel,
  ConsoleTransport,
  FileTransport,
} from '../src';

// ——— 1. 最简用法：开箱即用，默认只输出到 console ———
const logger = new Logger();

logger.verbose('应用启动中…');
logger.info('服务已监听 :3000');
logger.warning('磁盘使用率达到 80%');
logger.error('数据库连接失败');

// ——— 2. 记录可序列化对象（非字符串） ———
logger.info({ userId: 42, action: 'login', ok: true });
logger.error(new Error('支付网关超时'));

console.log('\n— — — 切换为 Info 级别、并同时写入「文件」 — — —\n');

// ——— 3. 同时输出到 console 与（模拟的）文件，各自设不同最低等级 ———
const appLogger = new Logger({
  minLevel: LogLevel.Info, // 全局丢弃 verbose
  transports: [
    new ConsoleTransport(LogLevel.Info), // 控制台：Info 及以上
    new FileTransport('app.log', LogLevel.Warning), // 文件：仅 Warning/Error
  ],
});

appLogger.verbose('这条会被全局过滤，看不到');
appLogger.info('这条只进控制台');
appLogger.warning('这条同时进控制台和 app.log');
appLogger.error('这条也同时进两处');

console.log('\n— — — 带 scope 的子 logger — — —\n');

// ——— 4. 为每个模块派生带名字的子 logger ———
const authLog = appLogger.child('auth');
const payLog = appLogger.child('payment');
authLog.info('用户 42 登录成功');
payLog.error('退款失败：订单不存在');
