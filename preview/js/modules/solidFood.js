/**
 * SolidFoodModule - Pure HTML5 Weaning Food Exploration & Allergy Tracker
 */

export function renderSolidFood(container, memberName) {
  const items = [
    { name: '南瓜泥', date: '11月10日', status: 'pass', note: '吞嚥順暢，無排斥' },
    { name: '馬鈴薯 / 薯仔泥', date: '11月18日', status: 'pass', note: '適應良好，排便正常' },
    { name: '富士蘋果泥', date: '11月25日', status: 'pass', note: '微甜適應好' },
    { name: '熟蛋黃 (微量 1/8 顆)', date: '12月04日', status: 'warn', note: '嘴角有些微紅疹，暫緩觀察 3 天' }
  ];

  container.innerHTML = `
    <div>
      <div style="background:#fff; border-radius:18px; border:1px solid var(--color-border-subtle); padding:22px;">
        <h2 style="font-size:18px; font-weight:700; margin-bottom:6px;">🥣 ${memberName} • 副食品與過敏探索紀錄</h2>
        <p style="font-size:12.5px; color:var(--color-text-secondary); margin-bottom:16px;">
          食材單一添加、循序漸進，觀察排便與皮膚過敏反應
        </p>

        <div style="display:flex; flex-direction:column; gap:10px;">
          ${items.map(item => `
            <div style="display:flex; align-items:center; justify-content:space-between; padding:12px 14px; border:1px solid var(--color-border-subtle); border-radius:10px; background:#FAF7F2;">
              <div>
                <div style="font-weight:700; font-size:14.5px;">${item.name}</div>
                <div style="font-size:11.5px; color:var(--color-text-secondary); margin-top:2px;">
                  ${item.date} 嘗試 • ${item.note}
                </div>
              </div>
              <span class="tag-badge" style="background:${item.status === 'pass' ? 'var(--temp-normal-bg)' : 'var(--temp-high-fever-bg)'}; color:${item.status === 'pass' ? 'var(--temp-normal)' : 'var(--temp-high-fever)'}; border:1px solid ${item.status === 'pass' ? 'var(--temp-normal-border)' : 'var(--temp-high-fever-border)'};">
                ${item.status === 'pass' ? '✓ 安全適應' : '⚠️ 輕微敏感'}
              </span>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}
