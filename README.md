# Sub2API 额度监控（dsh-sub2api-quota）

[English](README_EN.md) | 中文

一个面向 DeepSeek Harness 的独立插件：在界面右下角放一颗**液位圆球**，显示当前
Sub2API 额度**还剩多少**（优先 5 小时窗口，其次 1 天窗口）；鼠标悬浮展开卡片，查看
5 小时、1 天、7 天、1 个月各窗口的剩余额度与重置倒计时。

- 作者：LingBrian
- 许可证：MIT
- 支持：DeepSeek Harness Desktop（Windows 11 优先）与 DSH Web
- 不修改 DSH 本体，不修改 Sub2API 本体，不需要额外部署服务

![悬浮圆球与悬浮卡片](docs/preview.svg)

## 它做什么

插件只向你配置的端点发起一次请求：

```
GET {baseURL}/v1/usage
Authorization: Bearer {apiKey}
```

然后把 Sub2API 返回的两种模式（`quota_limited` 与 `unrestricted`）统一成内部的
`QuotaWindow` 模型：

| 窗口 | 来源 | 说明 |
| --- | --- | --- |
| `5h` / `1d` / `7d` | API Key 速率限制 | 滚动窗口，接口给出 `reset_at` 时才显示倒计时 |
| `1d` / `7d` / `1m` | 用户订阅 | 日 / 周 / 月限额；`1m` 是订阅月度额度，**不是**滚动 30 天 |
| `total` | API Key 总额度或钱包余额 | 钱包余额没有限额，只显示余额 |

规则：

- **圆球和卡片都看“剩余”比例**，液位也按剩余量填充，数字与液面含义一致。
- 已用百分比 = `used / limit × 100`，剩余百分比 = `remaining / limit × 100`；
  UI 只做 0–100 的显示裁剪，原始数值保留用于诊断。
- 接口没有上报的窗口显示 **N/A**，不会伪造 0% 或 100%。
- 圆球只读短窗口：**优先 5 小时 Key 窗口，其次 1 天窗口**（Key 的日限额优先于订阅日限额），
  并在球内标注窗口名（`1天`），所以只有订阅额度的端点也会显示百分比而不是 N/A。
  7 天和 1 个月窗口只在卡片里查看，**不会**被当成圆球的读取对象。要严格只看 5 小时窗口，
  可在设置里把“圆球读取”改为“仅 5 小时 Key 窗口”（缺失时显示灰色 N/A）。
- 液位颜色仍按**已用**比例分档（已用 < 60% 绿、60%–85% 黄、≥ 85% 红），所以绿色始终
  表示“还宽裕”，红色表示“快用尽”。
- 接口没有给出重置时间时**隐藏倒计时**，不会根据窗口开始时间猜测。
- API Key 窗口与订阅窗口同时存在时，卡片每行都会标注来源，并显示口径提示，不会
  不提示地混合。
- 插件展示的是 **Sub2API 自身的额度**，不是上游服务商（例如 OpenCode Go）的真实额度。
- 请求失败时保留最后一次成功快照，并明确标记“数据已过期”；失败绝不会把额度写成 0 或 100。

## 安装

### 方式一：插件管理器安装本地目录

1. 在 DSH 中打开 **Plugins**（插件）页面；
2. 选择 **Add plugin**（添加插件），指向本仓库目录（包含 `package.json` 的那一层）；
3. 启用后新开一个会话，右下角出现圆球。

### 方式二：从 npm 安装（推荐）

```bash
dsh plugin --profile desktop add dsh-sub2api-quota
# Web 配置：dsh plugin --profile web add dsh-sub2api-quota
```

npm 包页面：<https://www.npmjs.com/package/dsh-sub2api-quota>。也可以直接在插件管理器的
“添加插件”里填入包名 `dsh-sub2api-quota`。

### 方式三：通过 GitHub 仓库地址安装

在支持 `dsh plugin add` 的 Web CLI 中：

```bash
dsh plugin --profile web add https://github.com/LingBrian/dsh-sub2api-quota
```

仓库已提交构建产物 `lib/index.js` 与 `lib/client.js`，因此直接从 Git 安装即可加载，
无需额外的构建步骤。

### 方式四：安装打包好的压缩包

```bash
npm pack            # 生成 dsh-sub2api-quota-<version>.tgz
dsh plugin --profile web add ./dsh-sub2api-quota-<version>.tgz
```

## 配置

打开 **设置 → Sub2API 额度**（Settings → Sub2API quota）。页面分四块：

1. **显示与行为**：是否显示圆球、水波动画、是否显示金额、是否显示重置倒计时、
   自动刷新间隔（15–3600 秒，默认 60）、圆球大小（24–64 px，默认 36）、重置圆球位置。
2. **额度口径**：额度来源（自动 / 仅 API Key / 仅订阅）、圆球读取哪个窗口
   （默认“自动”：优先 5 小时 Key 窗口，其次 1 天窗口，绝不会回退到 7 天或 1 个月，
   并在圆球上标注窗口名；也可锁定为“仅 5 小时窗口”，缺失时显示灰色 N/A）、界面语言、
   模拟数据。
3. **端点**：显示名称、Base URL、凭据引用名、API Key、连接测试。
4. **诊断**：最近一次请求状态、最近一次成功时间、配置警告、插件版本。

### Base URL 的写法

以下写法都会被规范化到同一个端点，不会出现 `/v1/v1/usage`：

| 输入 | 实际请求 |
| --- | --- |
| `https://example.com` | `https://example.com/v1/usage` |
| `https://example.com/` | 同上 |
| `https://example.com/v1` | 同上 |
| `https://example.com/v1/usage` | 同上 |
| `https://example.com/sub2api` | `https://example.com/sub2api/v1/usage` |
| `https://example.com/sub2api/v1/` | 同上 |

反向代理路径前缀会被保留；查询串与片段会被丢弃；只接受 `http` 与 `https`。

### API Key 放在哪里

- API Key 写入 **DSH 凭据管理器**（默认 `$DSH_HOME/.credentials.yaml`，
  引用名默认 `SUB2API_API_KEY`），由 Host 在每次请求前解析。
- 密钥**不会**出现在客户端 JavaScript、localStorage、插件配置、日志、测试样例或
  本仓库中；设置页只显示“已保存 / 来源 / 掩码预览”。
- 也可以直接复用环境变量：把凭据引用名设为已有的变量名（例如 `SUB2API_API_KEY`），
  在启动 DSH 前导出同名环境变量即可，无需在插件里写入密钥。

## 圆球与悬浮卡片

- 默认位置：右下角，距右边缘 20 px、底部 24 px；直径默认 36 px。
- 真正的圆形液位：SVG `clipPath` + 液体填充，从底部向顶部增长；**液面高度 = 剩余百分比**，
  球心数字也是剩余百分比（优先 5 小时窗口，其次 1 天窗口，并标注 `5h`/`1天`）。
- 颜色按**已用**比例分档（健康度信号）：已用 < 60% 绿色 `#22C55E`，60%–85% 黄色
  `#EAB308`，≥ 85% 红色 `#EF4444`，无数据灰色。
- 液面有缓慢水波动画；额度变化时约 300 ms 过渡；尊重
  `prefers-reduced-motion`，也可在设置里关闭。
- 可拖动；松开时保存位置，重启后恢复；窗口缩放时自动收回可视区域；
  方向键可微调（Shift 加速），`Enter`/`Space` 固定面板，`Esc` 关闭。
- 卡片宽 262 px，会根据圆球位置自动上下翻转，避免超出窗口。

## 刷新与异常

- 插件加载后立即请求一次；之后按配置间隔自动刷新（Host 每 5 秒检查一次是否到期）。
- 手动刷新与自动刷新共用同一份缓存与同一个在途请求（并发请求会合并）。
- 网络超时默认 10 秒；`429` 优先遵守 `Retry-After`，其他临时错误使用有上限的指数退避
  （2 s 起，最大 60 s）。
- 401 / 403 / 404 / JSON 异常 / 结构异常会显示明确的状态，并保留上一次成功的数据，
  提示“数据已过期”。

## 安全设计

- Host 注册一个独立的 Connection RPC 通道 `/sub2api-quota`，它经过 DSH 的
  Host/Origin 校验与浏览器鉴权；客户端只能调用固定端点，**不能传入任意 URL**，
  因此插件不是开放代理。
- 只向配置的端点发送 `Authorization`，且**不跟随重定向**（避免把密钥转发到其他域名）。
- 不关闭 CORS、不关闭 TLS 校验、不使用 Electron 私有 IPC、不读取内部凭据文件。
- 客户端不持有密钥；`usage` 返回的数据结构里没有任何凭据字段。

### 传输通道的实现

Host 把 `/sub2api-quota` 前缀路由注册在 `webServer` 上，并在每个请求上先调用
`connection.requestRejection()` 完成 DSH 的 Host/Origin 与浏览器会话校验，通过后才解析
`client-request` 信封（`{ type, rpcId, method, payload }`）并应答 `server-response`。
请求体上限 64 KiB，非 `POST`、非 `application/json`、端点与路径不一致都会被拒绝。

本版本**没有**使用 `connection.rpc.handle()`：它注册路由时会通过服务的影子上下文读
`webServer`，在插件消费者上下文里会抛
`cannot get property "webServer" without inject`（当前 DSH 版本中没有内置包使用这条路径）。
自建路由 + `requestRejection()` 保持同一套线上格式与同一道鉴权栅栏，见
[`src/host/rpc-http.ts`](src/host/rpc-http.ts)。

## 开发

```bash
pnpm install          # 开发依赖：esbuild / typescript / react（仅测试用）
pnpm run build        # 生成 lib/index.js 与 lib/client.js
pnpm run typecheck    # tsc --noEmit
pnpm test             # node --test（含 Host、共享逻辑与客户端 bundle 测试）
pnpm run check        # build + typecheck + test + 打包门禁
pnpm run pack         # 生成 .artifacts/*.tgz
```

目录：

```
src/host/       Host 入口、配置、凭据、HTTP、缓存/退避、RPC
src/client/     悬浮圆球、悬浮卡片、快捷设置、设置页、样式
src/shared/     URL 规范化、用量解析、格式化、类型、模拟数据
tests/          单元测试与客户端 bundle 集成测试
docs/           详情页图片与说明
```

### 模拟数据

设置页把“模拟数据”设为 0% / 25% / 50% / 75% / 100% 可以在没有真实账号时检查液位
效果。模拟数据默认关闭；开启后圆球与卡片都会显示 **SIMULATED / 模拟数据** 标识。

## 已知限制

- 第一版只展示**当前激活配置**的额度；多配置可以保存，但不能同时显示。
- 订阅窗口的日 / 周 / 月重置时间接口没有下发（只给了 `weekly_window_start`），
  因此订阅行不显示倒计时；只有 API Key 窗口的 `reset_at` 会显示倒计时。
- 钱包余额模式没有限额，因此没有百分比；没有 5 小时/1 天窗口时圆球保持灰色 N/A。
- 插件不缓存到磁盘：DSH 重启后需要一次成功请求才有数据（失败时显示“未配置/失败”状态）。

## 许可证

[MIT](LICENSE)。第三方声明见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
