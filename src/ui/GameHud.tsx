import { CHEF_BY_ID, RECIPES } from '../game/recipes';
import type { GameHudSnapshot, PlateIngredient } from '../game/types';

const INGREDIENT_CHIP: Record<
  PlateIngredient,
  { label: string; bg: string; fg: string }
> = {
  bun: { label: 'Bánh', bg: '#e8ad56', fg: '#3b2007' },
  cooked_patty: { label: 'Thịt', bg: '#7c3f20', fg: '#fff8ec' },
  cheese: { label: 'Phô mai', bg: '#f7c948', fg: '#422905' },
  chopped_lettuce: { label: 'Rau', bg: '#4eb849', fg: '#0c2e0a' },
  chopped_tomato: { label: 'Cà chua', bg: '#e63946', fg: '#fff5f5' },
};

function BurgerPictogram({ hasCheese, hasLettuce, hasTomato }: {
  hasCheese: boolean;
  hasLettuce: boolean;
  hasTomato: boolean;
}) {
  return (
    <svg viewBox="0 0 48 40" className="ticket-burger-svg" aria-hidden="true">
      {/* Top sesame bun */}
      <path d="M8 17 C8 7 40 7 40 17 Z" fill="#df9232" stroke="#965611" strokeWidth="1.6" />
      <circle cx="18" cy="12" r="1.3" fill="#fff7db" />
      <circle cx="25" cy="10.5" r="1.3" fill="#fff7db" />
      <circle cx="31" cy="12.5" r="1.3" fill="#fff7db" />
      {hasLettuce && (
        <path
          d="M7 19 Q13 16 18 19 Q24 16 30 19 Q36 16 41 19 L40 22 L8 22 Z"
          fill="#4eb849"
        />
      )}
      {hasTomato && <rect x="10" y="20" width="28" height="3.6" rx="1.8" fill="#e63946" />}
      {hasCheese && (
        <polygon points="8,22 40,22 36,27 24,25 12,27" fill="#f7c948" />
      )}
      {/* Grilled patty */}
      <rect x="8" y="24" width="32" height="6" rx="3" fill="#6e361c" />
      {/* Bottom bun */}
      <path d="M9 30 L39 30 C39 35 9 35 9 30 Z" fill="#e8ad56" stroke="#965611" strokeWidth="1.4" />
    </svg>
  );
}

function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.ceil(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function timerBarColor(ratio: number): string {
  if (ratio > 0.65) return '#22c55e';
  if (ratio > 0.45) return '#84cc16';
  if (ratio > 0.28) return '#eab308';
  if (ratio > 0.14) return '#f97316';
  return '#ef4444';
}

interface GameHudProps {
  hud: GameHudSnapshot;
  muted: boolean;
  onToggleMute: () => void;
  onOpenPause: () => void;
  onSwitchChef: () => void;
}

export function GameHud({
  hud,
  muted,
  onToggleMute,
  onOpenPause,
  onSwitchChef,
}: GameHudProps) {
  const isUrgent = hud.timeRemainingSec <= 20;
  const activeChefDef = CHEF_BY_ID[hud.chefSelections[hud.activeChefSlot]];

  return (
    <div className="game-hud" aria-label="Giao diện trong màn chơi">
      {/* Top-Left: Horizontal row of up to 5 clipped-corner ivory order tickets */}
      <section className="orders-strip" aria-label="Danh sách đơn hàng">
        {hud.orders.map((order) => {
          const recipe = RECIPES[order.recipeId];
          const ratio = Math.max(0, Math.min(1, order.remainingSec / order.totalSec));
          const barColor = timerBarColor(ratio);
          return (
            <article key={order.id} className="order-ticket">
              <div className="ticket-timer-track">
                <div
                  className="ticket-timer-fill"
                  style={{
                    width: `${ratio * 100}%`,
                    backgroundColor: barColor,
                  }}
                />
              </div>
              <div className="ticket-body">
                <BurgerPictogram
                  hasCheese={recipe.ingredients.includes('cheese')}
                  hasLettuce={recipe.ingredients.includes('chopped_lettuce')}
                  hasTomato={recipe.ingredients.includes('chopped_tomato')}
                />
                <div className="ticket-name">{recipe.shortLabel}</div>
                <div className="ticket-ingredients">
                  {recipe.ingredients.map((ing) => {
                    const chip = INGREDIENT_CHIP[ing];
                    return (
                      <span
                        key={ing}
                        className="ing-chip"
                        style={{ backgroundColor: chip.bg, color: chip.fg }}
                      >
                        {chip.label}
                      </span>
                    );
                  })}
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* Top-Right: Compact action controls */}
      <div className="hud-top-actions">
        {hud.controlMode === '1p' ? (
          <button
            type="button"
            id="btn-switch-chef"
            className="hud-pill-btn"
            onClick={(e) => {
              e.currentTarget.blur();
              onSwitchChef();
            }}
            title="Chuyển đầu bếp (phím Tab)"
          >
            <span
              className="chef-dot"
              style={{ backgroundColor: activeChefDef.scarfColor }}
            />
            <span>{activeChefDef.name}</span>
            <kbd>Tab</kbd>
          </button>
        ) : (
          <div className="hud-mode-tag">2P Co-op</div>
        )}
        <button
          type="button"
          id="btn-toggle-sound"
          className="hud-pill-btn"
          onClick={(e) => {
            e.currentTarget.blur();
            onToggleMute();
          }}
          aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
        >
          {muted ? '🔇 Tắt tiếng' : '🔊 Âm thanh'}
        </button>
        <button
          type="button"
          id="btn-pause"
          className="hud-pill-btn"
          onClick={(e) => {
            e.currentTarget.blur();
            onOpenPause();
          }}
        >
          ⏸ Tạm dừng
        </button>
      </div>

      {/* Top-Center: Fire banner & event toasts */}
      <div className="hud-notices" aria-live="polite">
        {hud.hasActiveFire && (
          <div className="fire-alert-banner" role="alert">
            🔥 BẾP ĐANG CHÁY! Cầm bình cứu hỏa (cạnh bếp) và giữ phím F để xịt bọt!
          </div>
        )}
        {hud.toasts.map((toast) => (
          <div key={toast.id} className={`hud-toast hud-toast--${toast.tone}`}>
            {toast.text}
          </div>
        ))}
      </div>

      {/* Bottom-Left: Gold coin + slanted cobalt score & TIP ribbon */}
      <div className="hud-bottom-left">
        <div className="arcade-ribbon arcade-ribbon--score">
          <svg viewBox="0 0 36 36" className="ribbon-icon" aria-hidden="true">
            <circle cx="18" cy="18" r="16" fill="#f7c948" stroke="#9a6412" strokeWidth="2.5" />
            <circle cx="18" cy="18" r="11" fill="#fde047" />
            <text
              x="18"
              y="23"
              textAnchor="middle"
              fontSize="14"
              fontWeight="800"
              fill="#9a6412"
            >
              ★
            </text>
          </svg>
          <span className="ribbon-digits">{hud.score}</span>
          <span className="ribbon-tip">TIP x{hud.tipMultiplier}</span>
        </div>
      </div>

      {/* Bottom-Center: Compact keyboard control strip */}
      <div className="controls-hint-bar">
        {hud.controlMode === '1p' ? (
          <span>
            <kbd>WASD</kbd>/<kbd>↑↓←→</kbd> Đi · <kbd>E</kbd>/<kbd>Space</kbd> Cầm/Đặt/Giao ·{' '}
            <kbd>F</kbd> Thái/Rửa/Xịt lửa · <kbd>Q</kbd> Lướt · <kbd>Tab</kbd> Đổi đầu bếp
          </span>
        ) : (
          <span>
            <strong>P1:</strong> <kbd>WASD</kbd> <kbd>E</kbd> <kbd>F</kbd> <kbd>LShift</kbd> ·{' '}
            <strong>P2:</strong> <kbd>↑↓←→</kbd> <kbd>Enter</kbd> <kbd>/</kbd> <kbd>RShift</kbd>
          </span>
        )}
      </div>

      {/* Bottom-Right: Cartoon hourglass + slanted cobalt timer ribbon */}
      <div className="hud-bottom-right">
        <div
          className={`arcade-ribbon arcade-ribbon--timer ${isUrgent ? 'arcade-ribbon--urgent' : ''}`}
        >
          <svg viewBox="0 0 32 36" className="ribbon-icon" aria-hidden="true">
            <rect x="6" y="3" width="20" height="4" rx="2" fill="#d4a441" />
            <rect x="6" y="29" width="20" height="4" rx="2" fill="#d4a441" />
            <path d="M9 7 L23 7 L18 18 L23 29 L9 29 L14 18 Z" fill="#e0f2fe" stroke="#94a3b8" strokeWidth="1.5" />
            <path d="M12 10 L20 10 L16 17 Z" fill="#f7c948" />
            <path d="M11 28 L21 28 L16 21 Z" fill="#f7c948" />
          </svg>
          <span className="ribbon-digits">{formatClock(hud.timeRemainingSec)}</span>
        </div>
      </div>
    </div>
  );
}
