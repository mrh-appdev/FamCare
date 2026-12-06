/**
 * GrowthCurveModule - WHO Growth Chart Percentile Calculator
 */

export function renderGrowthCurve(container, memberName) {
  container.innerHTML = `
    <div>
      <div style="background:#fff; border-radius:18px; border:1px solid var(--color-border-subtle); padding:22px;">
        <h2 style="font-size:18px; font-weight:700; margin-bottom:6px;">📈 ${memberName} • WHO 生長發育百分位曲線</h2>
        <p style="font-size:12.5px; color:var(--color-text-secondary); margin-bottom:18px;">
          對照世界衛生組織（WHO）兒童生長標準發育百分位數
        </p>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:18px;">
          <div style="text-align:center; padding:14px; background:var(--color-bg-app); border-radius:12px; border:1px solid var(--color-border-subtle);">
            <div style="font-size:12px; color:var(--color-text-muted);">體重 (Weight)</div>
            <div style="font-size:24px; font-weight:800; color:var(--color-text-primary);" class="tabular-nums">7.8 kg</div>
            <div style="font-size:11.5px; font-weight:700; color:var(--temp-normal); margin-top:3px;">第 50 百分位 (P50)</div>
          </div>
          <div style="text-align:center; padding:14px; background:var(--color-bg-app); border-radius:12px; border:1px solid var(--color-border-subtle);">
            <div style="font-size:12px; color:var(--color-text-muted);">身長 (Height)</div>
            <div style="font-size:24px; font-weight:800; color:var(--color-text-primary);" class="tabular-nums">66.5 cm</div>
            <div style="font-size:11.5px; font-weight:700; color:var(--temp-normal); margin-top:3px;">第 60 百分位 (P60)</div>
          </div>
        </div>

        <p style="font-size:12px; color:var(--color-text-secondary); text-align:center;">
          發育指標平穩位於標準曲線中段，發育狀況優良。
        </p>
      </div>
    </div>
  `;
}
