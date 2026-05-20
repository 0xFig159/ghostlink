# GhostLink

Sui 原生隐形社交图谱基础设施的私密关系协议。

GhostLink 演示了关系对象、隐藏群组、基于能力的访问、ZK 成员证明、实时活动以及 Sui Move 协议模块。

## 技术栈

- `apps/web`: Vite, React, TypeScript, React Router, Zustand, TanStack Query, React Flow, Framer Motion, Sui dApp Kit
- `apps/server`: Bun, Hono, Drizzle ORM, SQLite, Zod, SSE, Sui TS SDK 中继服务
- `packages/shared`: 共享 API 和领域类型
- `contracts/ghostlink`: Sui Move 模块，定义关系、能力、隐藏群组、群组成员和成员证明对象

## 本地开发

```bash
bun install
bun run seed
bun run dev:server
bun run dev:web
```

默认地址：

- Web: `http://localhost:5173`
- API: `http://localhost:3000`
- SSE: `http://localhost:3000/api/events/stream`

## 环境配置

将 `.env.example` 复制为 `.env` 或直接设置环境变量。

```bash
PORT=3000
DATABASE_URL=./data/app.db
SUI_NETWORK=testnet
SUI_PACKAGE_ID=0xcaeef4140d37e57d1e7e51fb2e49f833fed5412d89d194062709a086e096b325
SUI_RELAYER_PRIVATE_KEY=suiprivkey...
SUI_CLI_PATH=sui
PROOF_SIGNING_SECRET=change-me-for-production
DEMO_MODE=true
```

前端：

```bash
VITE_API_BASE_URL=http://localhost:3000
VITE_SUI_NETWORK=testnet
```

## MVP 演示流程

1. 创建或接受信任关系。
2. 检查关系能力和私有图谱边。
3. 创建隐藏群组并邀请成员。
4. 生成 ZK 成员证明。
5. 验证证明并解锁受限演示内容。
6. 查看模拟中继发出的 Sui 对象引用。

## Sui Overflow 2026 材料

黑客松提交文案、路演稿、评委问答、演示脚本、视频拍摄清单和最终检查表位于 `docs/hackathon/README.md`。

## 中继模式

`DEMO_MODE=true` 保持应用完全本地化，发出确定性的演示 Sui 对象引用。

测试网写入模式：

1. 发布 `contracts/ghostlink`。
2. 设置 `DEMO_MODE=false`。
3. 将 `SUI_PACKAGE_ID` 设置为 `0xcaeef4140d37e57d1e7e51fb2e49f833fed5412d89d194062709a086e096b325`。
4. 可选：将 `SUI_RELAYER_PRIVATE_KEY` 设置为有 gas 的 Sui `suiprivkey...` Ed25519 密钥。如果不设置，API 会通过本地 `sui` CLI 中继交易。

完整发布清单见 `docs/testnet-deployment.md`。非演示模式下，如果缺少包 ID 或中继私钥，API 会直接失败，避免把本地模拟对象误认为测试网写入。

测试网模式下，服务器调用：

- `ghostlink::protocol::record_relationship`
- `ghostlink::protocol::record_hidden_group`
- `ghostlink::protocol::record_membership_proof`

证明使用 `ghostlink-merkle-v1` 方案：每个隐藏群组成员由持久化的加盐承诺表示，群组根是版本化的 Merkle 根，验证检查 Merkle 路径、公共信号、nullifier 唯一性、过期时间和通过 `PROOF_SIGNING_SECRET` 的验证者认证。witness secret 由客户端生成并保存在本地，不再由服务端派生。证明仅揭示群组哈希/根/nullifier，不揭示钱包地址、成员列表或关系图谱。

API 边界已为 SNARK 准备。`circuits/membership.circom` 定义了可替换的成员证明电路，并复用相同的公共信号结构。

## 国际化

应用支持中英文切换。语言选择器位于顶部导航栏。

- 自动检测浏览器语言
- 选择保存在 localStorage
- 翻译文件位于 `apps/web/src/locales/`
