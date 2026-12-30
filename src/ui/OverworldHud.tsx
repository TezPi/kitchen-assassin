import { CHEF_ROSTER, LEVELS } from '../game/recipes';
import { countTotalStars, type SaveProgressMap } from '../game/storage';
import type { ChefCharacterId, ControlMode, LevelId } from '../game/types';

interface OverworldHudProps {
  selectedLevel: LevelId;
  controlMode: ControlMode;
  chefSelections: [ChefCharacterId, ChefCharacterId];
  progress: SaveProgressMap;
  muted: boolean;
  onSelectLevel: (id: LevelId) => void;
  onChangeControlMode: (mode: ControlMode) => void;
  onSelectChef: (slot: 0 | 1, id: ChefCharacterId) => void;
  onToggleMute: () => void;
  onStartLevel: () => void;
}

export function OverworldHud({
  selectedLevel,
  controlMode,
  chefSelections,
  progress,
  muted,
  onSelectLevel,
  onChangeControlMode,
  onSelectChef,
  onToggleMute,
  onStartLevel,
}: OverworldHudProps) {
  const activeLevel = LEVELS.find((l) => l.id === selectedLevel) ?? LEVELS[0];
  const totalStars = countTotalStars(progress);
  const maxStars = LEVELS.length * 3;
  const levelRecord = progress[selectedLevel];

  return (
    <div className="overworld-hud">
      {/* Top Bar: Title emblem left, STORY star ribbon right (Prompt 06!) */}
      <header className="overworld-top">
        <div className="brand-plaque">
          <span className="sunrise-badge" aria-hidden="true">☀</span>
          <div>
            <h1 className="brand-title">Bếp Trên Mây</h1>
            <p className="brand-sub">Kitchen Assassin · Co-op 3D Cooking</p>
          </div>
        </div>

        <div className="overworld-top-right">
          <button
            type="button"
            id="btn-overworld-sound"
            className="hud-pill-btn"
            onClick={onToggleMute}
          >
            {muted ? '🔇' : '🔊'}
          </button>
          <div className="arcade-ribbon arcade-ribbon--story" aria-label="Tổng số sao">
            <span className="story-label">STORY</span>
            <span className="story-star" aria-hidden="true">★</span>
            <span className="ribbon-digits">
              {totalStars}/{maxStars}
            </span>
          </div>
        </div>
      </header>

      {/* Bottom Dock: Level selector + Mode/Chef picker + Big Play CTA */}
      <section className="overworld-dock" aria-label="Cấu hình màn chơi">
        <div className="dock-levels">
          {LEVELS.map((level) => {
            const rec = progress[level.id];
            const isSelected = level.id === selectedLevel;
            return (
              <button
                key={level.id}
                type="button"
                id={`btn-level-${level.id}`}
                className={`level-chip ${isSelected ? 'level-chip--active' : ''}`}
                onClick={() => onSelectLevel(level.id)}
              >
                <span className="level-chip-code">{level.id}</span>
                <span className="level-chip-name">{level.name}</span>
                <span className="level-chip-stars" aria-label={`${rec?.stars ?? 0} sao`}>
                  {[0, 1, 2].map((i) => (
                    <span key={i} className={i < (rec?.stars ?? 0) ? 'star-on' : 'star-off'}>
                      ★
                    </span>
                  ))}
                </span>
              </button>
            );
          })}
        </div>

        <div className="dock-main-row">
          <div className="dock-level-info">
            <div className="dock-level-heading">
              <h2>
                {activeLevel.id} · {activeLevel.name}
              </h2>
              {levelRecord && (
                <span className="best-score-tag">Kỷ lục: {levelRecord.bestScore}</span>
              )}
            </div>
            <p className="dock-level-desc">{activeLevel.subtitle}</p>
            <p className="dock-thresholds">
              Mục tiêu sao: ★ {activeLevel.starThresholds[0]} · ★★{' '}
              {activeLevel.starThresholds[1]} · ★★★ {activeLevel.starThresholds[2]}
            </p>
          </div>

          <div className="dock-config">
            <div className="mode-toggle" role="group" aria-label="Chế độ chơi">
              <button
                type="button"
                id="btn-mode-1p"
                className={`mode-btn ${controlMode === '1p' ? 'mode-btn--active' : ''}`}
                onClick={() => onChangeControlMode('1p')}
              >
                1P Đổi 2 Bếp
              </button>
              <button
                type="button"
                id="btn-mode-2p"
                className={`mode-btn ${controlMode === '2p' ? 'mode-btn--active' : ''}`}
                onClick={() => onChangeControlMode('2p')}
              >
                2P Co-op
              </button>
            </div>

            <div className="chef-selectors">
              {([0, 1] as const).map((slot) => (
                <div key={slot} className="chef-slot-row">
                  <span className="chef-slot-label">Bếp {slot + 1}:</span>
                  <div className="chef-swatch-list">
                    {CHEF_ROSTER.map((chef) => {
                      const picked = chefSelections[slot] === chef.id;
                      const takenByOther = chefSelections[slot === 0 ? 1 : 0] === chef.id;
                      return (
                        <button
                          key={chef.id}
                          type="button"
                          className={`chef-swatch ${picked ? 'chef-swatch--picked' : ''}`}
                          style={{ '--swatch': chef.scarfColor } as React.CSSProperties}
                          disabled={takenByOther}
                          title={`${chef.name} (${chef.speciesLabel})`}
                          onClick={() => onSelectChef(slot, chef.id)}
                        >
                          {chef.shortName}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            id="btn-start-game"
            className="start-cta-btn"
            onClick={onStartLevel}
          >
            Vào Bếp Ngay!
          </button>
        </div>
      </section>
    </div>
  );
}
