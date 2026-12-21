# v0.7.0 精简验证
- node tests/nine.cjs 检查 27 路 × 2 站位 × 2 距离 × 3 形态，另查停帧丢弃输入和超时冷却。路线可输入不代表必连。
- node tests/thunder613.cjs 保留雷火双绝专项检查。
- Chrome 通过 tests/browser-nine.cjs 对照两版同帧画面，验证四条路线、键盘普攻与觉醒，录制为预设站位、资源下的半速无声画面。未验证真人对战平衡。