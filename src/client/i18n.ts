/**
 * Client text.
 *
 * Every visible string lives here in both baseline locales. The dictionaries are
 * also registered with `ctx.locale` so the plugin owns a real namespace, while
 * the resolver below honours the plugin's own `language` preference (`auto`
 * follows the DSH locale) because the ball and the panel must be readable even
 * when the shell is in a third language.
 */

/** The plugin's locale namespace. */
export const NS = 'sub2api-quota'

/** Supported UI languages. */
export type UiLanguage = 'en' | 'zh'

/** One flat dictionary. */
export type Dictionary = Record<string, string>

/** English dictionary. */
export const EN: Dictionary = {
  'section.label': 'Sub2API quota',
  'section.description': 'Monitors the subscription and key quota of one Sub2API endpoint.',

  'ball.ariaSimulated': 'Sub2API quota, simulated data',
  'ball.title': 'Sub2API quota',
  'ball.titleDetail': 'Sub2API quota, {window} window ({source}): {percent} remaining',

  'common.unknown': 'N/A',
  'common.save': 'Save',
  'common.cancel': 'Cancel',
  'common.remove': 'Remove',
  'common.add': 'Add',
  'common.close': 'Close',
  'common.test': 'Test connection',
  'common.testing': 'Testing…',
  'common.loading': 'Loading…',
  'common.saved': 'Saved',
  'common.saveFailed': 'Could not save',
  'common.simulated': 'SIMULATED',
  'common.source': 'Source: {source}',
  'common.settings': 'Settings',
  'common.back': 'Back',

  'unit.day': 'd',
  'unit.hour': 'h',
  'unit.minute': 'm',
  'unit.second': 's',

  'window.5h': '5h',
  'window.1d': '1d',
  'window.7d': '7d',
  'window.1m': '1m',
  'window.total': 'Total',

  'tag.5h': '5h',
  'tag.1d': '1d',
  'tag.7d': '7d',
  'tag.1m': '1m',
  'tag.total': 'Σ',

  'quota.remaining': 'Remaining {percent}%',
  'quota.amounts': '{remaining} of {limit}',
  'quota.remainderOnly': '{remaining} left',
  'quota.unlimited': 'Unlimited',
  'quota.noLimit': 'No limit',
  'quota.resetIn': 'Resets in {time}',
  'quota.resetAt': 'Resets at {time}',
  'quota.noReset': 'No reset time provided',
  'quota.expiredAt': 'Expired {time}',

  'source.api-key': 'API key',
  'source.subscription': 'Subscription',
  'source.wallet': 'Wallet',

  'panel.mixed': 'API key and subscription quotas are different dimensions; each row is labeled.',
  'panel.stale': 'Showing the last successful reading; the newest request failed.',
  'panel.updated': 'Updated {time}',
  'panel.never': 'never',
  'panel.refresh': 'Refresh',
  'panel.refreshing': 'Refreshing…',
  'panel.settings': 'Settings',
  'panel.expires': 'Subscription ends {time}',
  'panel.keyExpires': 'API key ends {time}',
  'panel.no5h': 'This endpoint reports no 5h window, and the ball is set to read the 5h window only.',
  'panel.noShortWindow': 'This endpoint reports no 5h or 1d window, so the ball stays at N/A; the card still lists every window it does report.',
  'panel.hint': 'Click the ball to pin, Esc to close',

  'status.ok': 'OK',
  'status.unconfigured': 'Not configured',
  'status.unauthorized': 'API key rejected (401)',
  'status.forbidden': 'Access denied (403)',
  'status.not-found': 'Endpoint not found (404)',
  'status.rate-limited': 'Rate limited (429)',
  'status.server-error': 'Server error',
  'status.network': 'Network error',
  'status.timeout': 'Request timed out',
  'status.redirect': 'Unexpected redirect',
  'status.bad-json': 'Response was not JSON',
  'status.bad-shape': 'Unexpected response shape',

  'quotaState.exhausted': 'Quota exhausted',
  'quotaState.expired': 'Subscription expired',
  'quotaState.invalid': 'Key is not valid',
  'quotaState.unlimited': 'Unlimited',

  'quick.title': 'Quick settings',
  'quick.activeProfile': 'Active profile',
  'quick.interval': 'Refresh every {seconds}s',
  'quick.ballSize': 'Ball size',
  'quick.showAmounts': 'Show amounts',
  'quick.animate': 'Animate liquid',
  'quick.showReset': 'Show reset countdowns',
  'quick.fullSettings': 'All settings: Settings → Sub2API quota',
  'quick.disabled': 'The floating ball is disabled.',

  'settings.title': 'Sub2API quota',
  'settings.intro': 'Reads GET {endpoint} with a stored API key and shows the result in the floating ball. The key is stored by the DSH credential provider and never leaves the Host process.',
  'settings.enabled': 'Enable the floating ball',
  'settings.enabledHint': 'Hides the ball and the hover card; the Host keeps refreshing no more than needed.',
  'settings.profiles': 'Sub2API endpoints',
  'settings.profilesHint': 'Only the active endpoint is displayed in the ball. The first version shows the active configuration only.',
  'settings.profileName': 'Display name',
  'settings.baseUrl': 'Base URL',
  'settings.baseUrlHint': 'Accepts a host, a /v1 root, a full /v1/usage URL, or a reverse-proxy prefix.',
  'settings.credentialRef': 'Credential reference',
  'settings.credentialRefHint': 'A name such as SUB2API_API_KEY. The value is stored by DSH, not in this plugin.',
  'settings.apiKey': 'API key',
  'settings.apiKeyPlaceholder': 'Paste the key to store it',
  'settings.apiKeyStored': 'Stored ({masked})',
  'settings.apiKeyBadgeOn': 'Key saved',
  'settings.apiKeyBadgeOff': 'No key',
  'settings.apiKeyFromEnv': 'Resolved from {source}',
  'settings.sourceFile': 'the credential file',
  'settings.sourceEnv': 'an environment variable',
  'settings.sourceUnknown': 'the DSH credential provider',
  'settings.apiKeyMissing': 'Not set',
  'settings.apiKeyClear': 'Remove stored key',
  'settings.apiKeyClearShort': 'Remove',
  'settings.apiKeyHint': 'Stored through the DSH credential provider; never written to configuration, localStorage, logs, or this page.',
  'settings.active': 'Active',
  'settings.makeActive': 'Make active',
  'settings.addProfile': 'Add endpoint',
  'settings.resolvedEndpoint': 'Requests {url}',
  'settings.interval': 'Auto refresh interval (seconds)',
  'settings.intervalHint': '15–3600 seconds, default 60.',
  'settings.ballSize': 'Ball size (px)',
  'settings.ballSizeValue': '{size} px',
  'settings.resetPosition': 'Reset ball position',
  'settings.resetPositionHint': 'Moves the ball back to the bottom-right corner.',
  'settings.behaviour': 'Behaviour',
  'settings.showAmounts': 'Show remaining and total amounts',
  'settings.showReset': 'Show reset countdowns when the endpoint provides a reset time',
  'settings.animate': 'Animate the liquid surface',
  'settings.animateHint': 'Turning this off (or the system reduced-motion preference) stops the wave and the 300 ms level transition.',
  'settings.quotaSource': 'Quota dimension',
  'settings.quotaSourceAuto': 'Auto (label every dimension)',
  'settings.quotaSourceApiKey': 'API key windows only',
  'settings.quotaSourceSubscription': 'Subscription windows only',
  'settings.quotaSourceHint': 'API key windows (5h/1d/7d) and subscription windows (daily/weekly/monthly) are never mixed silently.',
  'settings.ballMetric': 'Ball reads (remaining %)',
  'settings.ballMetric5h': '5h key window only (gray N/A when missing)',
  'settings.ballMetricAuto': '5h first, then a 1d window',
  'settings.ballMetricHint': 'The ball shows remaining percent and fills the liquid to that level: the 5h key window first, then a 1d window. It never falls back to 7d or 1m; open the card for those.',
  'settings.language': 'Language',
  'settings.languageAuto': 'Follow DSH',
  'settings.languageEn': 'English',
  'settings.languageZh': '中文',
  'settings.mock': 'Simulated data',
  'settings.mockOff': 'Off (real requests)',
  'settings.mockWarn': 'Simulated mode replaces every number with a generated scenario. The ball and the panel show a SIMULATED badge; never leave it on for real monitoring.',
  'settings.diagnostics': 'Diagnostics',
  'settings.lastRequest': 'Last request: {status}',
  'settings.lastSuccess': 'Last success: {time}',
  'settings.version': 'Version {version}',
  'settings.warnings': 'Configuration warnings',
  'settings.testOk': 'OK in {ms} ms{mode}',
  'settings.testFailed': '{status} after {ms} ms: {message}',
  'settings.testMode': ', mode {mode}',
  'settings.testNeedsConfig': 'Save the endpoint and key before testing.',
  'settings.writeUnavailable': 'This profile does not expose a writable settings form; values below are read-only.',
  'settings.profileRemoved': 'Removed {name}',

  'icon.label': 'Sub2API quota',
}

/** Chinese dictionary. */
export const ZH: Dictionary = {
  'section.label': 'Sub2API 额度',
  'section.description': '监控单个 Sub2API 端点的订阅与 API Key 额度。',

  'ball.ariaSimulated': 'Sub2API 额度，模拟数据',
  'ball.title': 'Sub2API 额度',
  'ball.titleDetail': 'Sub2API 额度，{window}窗口（{source}）：剩余 {percent}',

  'common.unknown': 'N/A',
  'common.save': '保存',
  'common.cancel': '取消',
  'common.remove': '删除',
  'common.add': '添加',
  'common.close': '关闭',
  'common.test': '测试连接',
  'common.testing': '测试中…',
  'common.loading': '加载中…',
  'common.saved': '已保存',
  'common.saveFailed': '保存失败',
  'common.simulated': '模拟数据',
  'common.source': '来源：{source}',
  'common.settings': '设置',
  'common.back': '返回',

  'unit.day': '天',
  'unit.hour': '小时',
  'unit.minute': '分',
  'unit.second': '秒',

  'window.5h': '5 小时',
  'window.1d': '1 天',
  'window.7d': '7 天',
  'window.1m': '1 个月',
  'window.total': '总额度',

  'tag.5h': '5h',
  'tag.1d': '1天',
  'tag.7d': '7天',
  'tag.1m': '1月',
  'tag.total': '总',

  'quota.remaining': '剩余 {percent}%',
  'quota.amounts': '{remaining} / {limit}',
  'quota.remainderOnly': '剩余 {remaining}',
  'quota.unlimited': '无限制',
  'quota.noLimit': '未设置限额',
  'quota.resetIn': '{time}后重置',
  'quota.resetAt': '{time} 重置',
  'quota.noReset': '接口未提供重置时间',
  'quota.expiredAt': '{time} 已过期',

  'source.api-key': 'API Key',
  'source.subscription': '订阅',
  'source.wallet': '钱包余额',

  'panel.mixed': 'API Key 额度与订阅额度是两种口径，每一行都标注了来源。',
  'panel.stale': '正在显示最后一次成功的数据；最新请求失败了。',
  'panel.updated': '更新于 {time}',
  'panel.never': '尚未成功',
  'panel.refresh': '刷新',
  'panel.refreshing': '刷新中…',
  'panel.settings': '设置',
  'panel.expires': '订阅到期：{time}',
  'panel.keyExpires': 'Key 到期：{time}',
  'panel.no5h': '该端点没有上报 5 小时窗口，而圆球被设为只读取 5 小时窗口。',
  'panel.noShortWindow': '该端点没有上报 5 小时或 1 天窗口，圆球保持 N/A；卡片仍会列出接口上报的所有窗口。',
  'panel.hint': '点击圆球可固定，Esc 关闭',

  'status.ok': '正常',
  'status.unconfigured': '未配置',
  'status.unauthorized': 'API Key 无效（401）',
  'status.forbidden': '拒绝访问（403）',
  'status.not-found': '接口不存在（404）',
  'status.rate-limited': '请求过于频繁（429）',
  'status.server-error': '服务端错误',
  'status.network': '网络错误',
  'status.timeout': '请求超时',
  'status.redirect': '意外的重定向',
  'status.bad-json': '响应不是 JSON',
  'status.bad-shape': '响应结构不符合预期',

  'quotaState.exhausted': '额度已用尽',
  'quotaState.expired': '订阅已过期',
  'quotaState.invalid': 'Key 不可用',
  'quotaState.unlimited': '无限制',

  'quick.title': '快捷设置',
  'quick.activeProfile': '当前配置',
  'quick.interval': '每 {seconds} 秒刷新',
  'quick.ballSize': '圆球大小',
  'quick.showAmounts': '显示金额',
  'quick.animate': '水波动画',
  'quick.showReset': '显示重置倒计时',
  'quick.fullSettings': '全部设置：设置 → Sub2API 额度',
  'quick.disabled': '悬浮圆球已关闭。',

  'settings.title': 'Sub2API 额度',
  'settings.intro': '使用已保存的 API Key 请求 GET {endpoint}，并把结果显示在悬浮圆球上。API Key 由 DSH 凭据管理器保存，不会离开 Host 进程。',
  'settings.enabled': '启用悬浮圆球',
  'settings.enabledHint': '关闭后隐藏圆球与悬浮卡片，Host 只做最低限度的刷新。',
  'settings.profiles': 'Sub2API 端点',
  'settings.profilesHint': '圆球只显示当前激活的端点。第一版仅展示当前激活配置的额度。',
  'settings.profileName': '显示名称',
  'settings.baseUrl': 'Base URL',
  'settings.baseUrlHint': '支持域名、/v1 根地址、完整 /v1/usage 地址，或反向代理路径前缀。',
  'settings.credentialRef': '凭据引用名',
  'settings.credentialRefHint': '例如 SUB2API_API_KEY。真正的值由 DSH 保存，不写在本插件里。',
  'settings.apiKey': 'API Key',
  'settings.apiKeyPlaceholder': '粘贴 Key 以保存',
  'settings.apiKeyStored': '已保存（{masked}）',
  'settings.apiKeyBadgeOn': 'Key 已保存',
  'settings.apiKeyBadgeOff': '未设置 Key',
  'settings.apiKeyFromEnv': '来自 {source}',
  'settings.sourceFile': '凭据文件',
  'settings.sourceEnv': '环境变量',
  'settings.sourceUnknown': 'DSH 凭据管理器',
  'settings.apiKeyMissing': '未设置',
  'settings.apiKeyClear': '删除已保存的 Key',
  'settings.apiKeyClearShort': '删除',
  'settings.apiKeyHint': '通过 DSH 凭据管理器保存，绝不写入配置、localStorage、日志或本页面。',
  'settings.active': '当前',
  'settings.makeActive': '设为当前',
  'settings.addProfile': '添加端点',
  'settings.resolvedEndpoint': '请求 {url}',
  'settings.interval': '自动刷新间隔（秒）',
  'settings.intervalHint': '15–3600 秒，默认 60。',
  'settings.ballSize': '圆球大小（px）',
  'settings.ballSizeValue': '{size} px',
  'settings.resetPosition': '重置圆球位置',
  'settings.resetPositionHint': '把圆球放回右下角。',
  'settings.behaviour': '显示与行为',
  'settings.showAmounts': '显示剩余额度与总额度',
  'settings.showReset': '接口提供重置时间时显示倒计时',
  'settings.animate': '水波动画',
  'settings.animateHint': '关闭该项（或系统启用减少动态效果）后不再播放水波，也不再做 300ms 液位过渡。',
  'settings.quotaSource': '额度口径',
  'settings.quotaSourceAuto': '自动（每行标注来源）',
  'settings.quotaSourceApiKey': '仅 API Key 窗口',
  'settings.quotaSourceSubscription': '仅订阅窗口',
  'settings.quotaSourceHint': 'API Key 窗口（5h/1d/7d）与订阅窗口（日/周/月）不会被无提示地混合。',
  'settings.ballMetric': '圆球读取（剩余百分比）',
  'settings.ballMetric5h': '仅 5 小时 Key 窗口（缺失时显示灰色 N/A）',
  'settings.ballMetricAuto': '5 小时优先，其次取 1 天窗口',
  'settings.ballMetricHint': '圆球显示剩余百分比，液位也按剩余量填充：优先 5 小时 Key 窗口，其次取 1 天窗口；不会回退到 7 天或 1 个月，这两项请在卡片中查看。',
  'settings.language': '语言',
  'settings.languageAuto': '跟随 DSH',
  'settings.languageEn': 'English',
  'settings.languageZh': '中文',
  'settings.mock': '模拟数据',
  'settings.mockOff': '关闭（真实请求）',
  'settings.mockWarn': '模拟模式会用生成的场景替换所有数字，圆球与面板会显示“模拟数据”标识；请勿在真实监控时开启。',
  'settings.diagnostics': '诊断',
  'settings.lastRequest': '最近一次请求：{status}',
  'settings.lastSuccess': '最近一次成功：{time}',
  'settings.version': '版本 {version}',
  'settings.warnings': '配置警告',
  'settings.testOk': '连接正常，耗时 {ms} ms{mode}',
  'settings.testFailed': '{status}，耗时 {ms} ms：{message}',
  'settings.testMode': '，模式 {mode}',
  'settings.testNeedsConfig': '请先保存端点与 Key 再测试。',
  'settings.writeUnavailable': '当前配置没有可写的设置表单，下面的值只能查看。',
  'settings.profileRemoved': '已删除 {name}',

  'icon.label': 'Sub2API 额度',
}

/**
 * Fill `{name}` placeholders.
 *
 * @param template - dictionary string.
 * @param params - replacement values.
 * @returns the interpolated string.
 */
export function interpolate(template: string, params?: Record<string, string | number>): string {
  if (params === undefined) return template
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = params[key]
    return value === undefined ? match : String(value)
  })
}

/**
 * Create the translator for one language with English fallback.
 *
 * @param lang - resolved language.
 * @returns a translate function.
 */
export function translator(lang: UiLanguage): (key: string, params?: Record<string, string | number>) => string {
  const primary = lang === 'zh' ? ZH : EN
  return (key, params) => interpolate(primary[key] ?? EN[key] ?? key, params)
}
