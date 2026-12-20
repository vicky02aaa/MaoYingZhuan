# 猫影传 PixelFX 重构路线

**Goal:** 用官方 pixelfx 的双缓冲、确定性粒子、act、moves、sprite sheet 和检查工具，逐步替换猫影传现有的 `pixel6510.png`、`pixel658.png`、`pixel659.png` 与散落 Canvas 特效函数。

**Current evidence:** 猫影传当前在 `src/fists.js`、`src/inkfx.js`、`src/paint.js` 中直接调用三套 PNG 图集、`stamp659`、`pixelImpact`、`burstRing`、`skyRing` 和大量 Canvas 路径；战斗事件通过 `combat.js::fx()` 生成短生命周期对象。官方 pixelfx 当前仓库为 `patch-gg/pixelfx`，已提供 `src/core/index.js`、`createFx`、`createAct`、`chain`、`Particles/Bits/Lights`、`drawBack`、`render.mjs`、`act.mjs` 和 `check.mjs`。

## 重构原则

- 先保留战斗判定和事件编号，PixelFX 只消费事件，不参与伤害、资源、控制和碰撞。
- 用 `createFrame/clearFrame/composite` 建立一个特效帧缓冲；角色和场景仍由猫影传现有 Canvas 绘制，特效按 back/character/front 三层合成。
- 纯时间函数用 `draw(p,t,o)`；带粒子、碎片、烟尘、落地和光源的效果用 `create(o)`；带角色动作的攻击用 `act` 或 `moves`。
- 所有随机来自 pixelfx `Rng(o.seed)`，禁止 `Math.random()`；同一个战斗事件使用 `effectSeed = matchSeed + eventId`。
- 逻辑坐标继续采用猫影传 640×360 画布，PixelFX 局部原点固定为脚底、枪口、武器尖端或命中点，并记录 pivot。
- 关闭特效时保留现有 `guard/parry/break/hit/status` 的最低限度反馈。

## 阶段 P0：建立 PixelFX 运行适配层

**修改范围：** 新增 `src/pixelfx/runtime.js`、`src/pixelfx/events.js`；修改 `build.py`、`client.js`、`src/paint.js`。

**工作：** vendoring 官方 `pixelfx/src/core` 和首批 effect；建立 `FxHost`，提供 `spawn(id, options)`, `update(dt)`, `draw(layer)`, `clear()`；把 `combat.js::fx()` 事件映射为 host 事件；增加 canvas 尺寸、缩放、flip、palette 和 seed 转换。

**验收：** 一个 `impact` 效果可以在离线 HTML 中播放、停止、回收；不改变任何战斗数值；关闭特效后旧反馈仍存在；Node 可验证事件生命周期和确定性。

## 阶段 P1：替换命中、格挡、破防和落地

**参考库：** `melee/sword-slash`、`impacts/*`、`dust/*`、`explosions/small-explosion`。

**工作：** 将 `pixelImpact()`、`burstRing()`、`hitFlare()`、`guard()`、`break()`、落地 dust 和 slam 事件改为 PixelFX effects；命中事件携带 `x/y/direction/element/rank/eventId`；重击使用 `act.hits.stop/shake/push` 与现有 `combat.freeze` 对接，避免两个系统重复停顿。

**验收：** 普通命中、重击、格挡、精准格挡、破防、落地、墙撞各有一个固定种子回归；同一事件连续播放像素结果一致；效果结束后 host 无残留。

## 阶段 P2：替换远招和元素状态

**参考库：** `fire/*`、`ice/*`、`poison/*`、`lightning/*`、`shadow/*`、`projectiles/*`、`status/*`。

**工作：** 将 `src/inkfx.js` 中远招路线和状态图集拆为独立 effect；远招使用 `src/fx/moves/` 的 `chain` 组织蓄力、发射、飞行、命中、消散；状态效果区分 `drawBack`、角色附着和地面残留；以 `palette` 实现角色元素色，不再为每种状态硬编码 PNG 行号。

**验收：** 十名角色至少各有一个远招完成 chain；灼烧、冻结、流血、毒、雷印、风障六种状态在低画质和关闭特效时仍有文字/图标信息；远招命中判定仍由 `combat.js` 决定。

## 阶段 P3：用 acts 重构角色攻击演出

**参考库：** `melee/*`、`src/fx/moves/` 和官方 `docs/AUTHORING.md` 的 act 规范。

**工作：** 为十侠的代表性招式建立 attack effect + `act`；把当前角色骨架的起手、命中、收势、残影和武器拖尾从 `paint.js` 中拆出；对夜叉绫优先实现锁镰挥击、毒雾伏击和追击。每个 act 使用负时间 wind-up、命中 freeze、shake、push 和 recovery。

**验收：** `node tools/act.mjs <id>` 可连续查看动作；`node tools/check.mjs <id>` clean；攻击命中点与 combat 事件的固定帧一致；角色手、武器和效果发射点不漂移。

## 阶段 P4：图集导出与引擎内缓存

**工作：** 对不需要实时跟随的效果运行 `node tools/render.mjs <id> --sheet`，保留 PNG/JSON、fps 和 pivot；在浏览器中按 effect id + palette + quality 缓存；保留运行时版本给移动目标、拖尾和需要实例化的效果。

**验收：** 图集与运行时首帧位置一致；不重复创建 Image、Path2D 或粒子池；四档画质有明确 effect budget；效果对象在一轮结束后可复用。

## 阶段 P5：删除旧图集和收口

**删除条件：** 所有 `pixel6510.png`、`pixel658.png`、`pixel659.png` 的调用点已迁移；`stamp659`、`pixelImpact` 和旧路线表没有生产调用；旧资产只在历史记录中保留。

**验收：** Node 回归、浏览器按键回归、Pixelfx `check`、离线构建、HTML 哈希、四档性能和关闭特效可读性全部通过；三次渲染/查看/修正记录保留在 `tests/pixelfx/`。

## 推荐实际版本

1. **v0.6.6-pfx.1**：P0 + P1，先替换命中反馈和地面效果。
2. **v0.6.6-pfx.2**：P2，替换远招和状态效果。
3. **v0.6.6-pfx.3**：P3，重做十侠代表性攻击和夜叉绫 act。
4. **v0.6.6-pfx.4**：P4 + P5，图集、缓存、性能和旧资产清理。

这条路线才是“用 pixelfx 重构猫影传”：先建立适配层，再按事件类别迁移，最后用 act 和 moves 重做角色攻击，而不是继续增加一套 PNG 图集。
