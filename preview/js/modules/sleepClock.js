/**
 * SleepClockModule - Pure HTML5 / SVG 24-hour Circular Sleep Clock
 * Visualises nighttime deep sleep and daytime naps without canvas or external libs.
 */

export function renderSleepClock(container, memberName, totalHours = 13.5) {
  container.innerHTML = `
    <div>
      <div style="background:#fff; border-radius:18px; border:1px solid var(--color-border-subtle); padding:24px; text-align:center;">
        <h2 style="font-size:18px; font-weight:700; margin-bottom:6px;">🌙 ${memberName} • 24小時睡眠時鐘</h2>
        <p style="font-size:12.5px; color:var(--color-text-secondary); margin-bottom:18px;">
          清晰透視晝夜節律與小睡間隔
        </p>

        <svg viewBox="0 0 200 200" width="230" height="230" style="margin:0 auto; display:block;">
          <!-- Base Track -->
          <circle cx="100" cy="100" r="78" fill="none" stroke="#E8DECE" stroke-width="18" />
          <!-- Night Sleep: 22:00 - 07:00 (~9h) -->
          <circle cx="100" cy="100" r="78" fill="none" stroke="#4338CA" stroke-width="18" stroke-dasharray="290 500" stroke-dashoffset="60" stroke-linecap="round" />
          <!-- Nap: 13:00 - 15:00 (~2h) -->
          <circle cx="100" cy="100" r="78" fill="none" stroke="#818CF8" stroke-width="18" stroke-dasharray="65 500" stroke-dashoffset="370" stroke-linecap="round" />
          
          <!-- Centre Metrics -->
          <text x="100" y="96" text-anchor="middle" font-size="22" font-weight="800" fill="#2C2623" class="tabular-nums">${totalHours}h</text>
          <text x="100" y="116" text-anchor="middle" font-size="11" font-weight="600" fill="#6B615B">今日累計睡眠</text>
        </svg>

        <div style="display:flex; justify-content:center; gap:18px; margin-top:16px; font-size:12px; font-weight:600;">
          <span style="color:#4338CA;">● 夜間深睡 (10h)</span>
          <span style="color:#818CF8;">● 白天小睡 (3.5h)</span>
        </div>
      </div>
    </div>
  `;
}
