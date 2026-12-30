import { useEffect, useRef } from 'react';
import { LEVELS } from '../game/recipes';
import type { ControlMode, GameHudSnapshot, LevelId } from '../game/types';

interface PauseDialogProps {
  open: boolean;
  controlMode: ControlMode;
  onResume: () => void;
  onRestart: () => void;
  onExitToMap: () => void;
}

export function PauseDialog({
  open,
  controlMode,
  onResume,
  onRestart,
  onExitToMap,
}: PauseDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      id="pause-dialog"
      className="game-modal"
      aria-labelledby="pause-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onResume();
      }}
    >
      <div className="modal-card">
        <h1 id="pause-dialog-title" className="modal-heading">
          Tạm Dừng Ca Bếp
        </h1>

        <div className="controls-guide">
          <h2>Hướng dẫn điều khiển ({controlMode === '1p' ? '1P Đổi 2 Bếp' : '2P Co-op'})</h2>
          {controlMode === '1p' ? (
            <ul>
              <li>
                <kbd>WASD</kbd> hoặc <kbd>↑ ↓ ← →</kbd> — Di chuyển đầu bếp đang chọn
              </li>
              <li>
                <kbd>E</kbd> hoặc <kbd>Space</kbd> — Lấy nguyên liệu / Đặt xuống / Ghép vào đĩa / Giao món
              </li>
              <li>
                <kbd>F</kbd> (giữ) — Thái xà lách & cà chua / Rửa đĩa bẩn / Xịt bình cứu hỏa
              </li>
              <li>
                <kbd>Q</kbd> hoặc <kbd>Shift</kbd> — Lướt nhanh (Dash)
              </li>
              <li>
                <kbd>Tab</kbd> — Chuyển qua lại giữa 2 đầu bếp
              </li>
            </ul>
          ) : (
            <ul>
              <li>
                <strong>Đầu bếp 1:</strong> <kbd>WASD</kbd> đi · <kbd>E</kbd> cầm/đặt ·{' '}
                <kbd>F</kbd> thái/rửa/xịt · <kbd>Left Shift</kbd> lướt
              </li>
              <li>
                <strong>Đầu bếp 2:</strong> <kbd>↑↓←→</kbd> đi · <kbd>Enter</kbd> cầm/đặt ·{' '}
                <kbd>/</kbd> thái/rửa/xịt · <kbd>Right Shift</kbd> lướt
              </li>
            </ul>
          )}
          <p className="guide-tip">
            Mẹo: Dùng <strong>bàn xoay gỗ ở giữa</strong> để chuyền nguyên liệu qua lại thật nhanh, và nhớ nhấc thịt chín khỏi bếp trước khi bốc cháy!
          </p>
        </div>

        <div className="modal-actions">
          <button
            type="button"
            className="modal-btn modal-btn--primary"
            autoFocus
            onClick={onResume}
          >
            Tiếp tục chơi
          </button>
          <button type="button" className="modal-btn" onClick={onRestart}>
            Chơi lại màn
          </button>
          <button type="button" className="modal-btn" onClick={onExitToMap}>
            Về bản đồ
          </button>
        </div>
      </div>
    </dialog>
  );
}

interface ShiftSummaryDialogProps {
  open: boolean;
  hud: GameHudSnapshot;
  onRestart: () => void;
  onNextLevel: (nextId: LevelId) => void;
  onExitToMap: () => void;
}

export function ShiftSummaryDialog({
  open,
  hud,
  onRestart,
  onNextLevel,
  onExitToMap,
}: ShiftSummaryDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const currentIdx = LEVELS.findIndex((l) => l.id === hud.levelId);
  const nextLevel =
    currentIdx >= 0 && currentIdx < LEVELS.length - 1 ? LEVELS[currentIdx + 1] : null;

  return (
    <dialog
      ref={dialogRef}
      id="summary-dialog"
      className="game-modal"
      aria-labelledby="summary-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onExitToMap();
      }}
    >
      <div className="modal-card modal-card--summary">
        <h1 id="summary-dialog-title" className="modal-heading">
          Hết Ca Nấu!
        </h1>

        <div className="summary-stars" aria-label={`Đạt ${hud.earnedStars} trên 3 sao`}>
          {[0, 1, 2].map((idx) => (
            <span
              key={idx}
              className={`summary-star ${idx < hud.earnedStars ? 'summary-star--lit' : ''}`}
            >
              ★
            </span>
          ))}
        </div>

        <div className="summary-score-big">{hud.score} điểm</div>

        <dl className="summary-stats">
          <div>
            <dt>Đơn hoàn thành</dt>
            <dd>{hud.ordersCompleted}</dd>
          </div>
          <div>
            <dt>Chuỗi TIP cao nhất</dt>
            <dd>x{Math.min(4, 1 + hud.bestStreak)}</dd>
          </div>
          <div>
            <dt>Đơn quá giờ</dt>
            <dd>{hud.ordersExpired}</dd>
          </div>
          <div>
            <dt>Đám cháy đã dập</dt>
            <dd>{hud.firesExtinguished}</dd>
          </div>
        </dl>

        <div className="modal-actions">
          {nextLevel && (
            <button
              type="button"
              className="modal-btn modal-btn--primary"
              autoFocus
              onClick={() => onNextLevel(nextLevel.id)}
            >
              Màn tiếp: {nextLevel.id} {nextLevel.name}
            </button>
          )}
          <button
            type="button"
            className={`modal-btn ${!nextLevel ? 'modal-btn--primary' : ''}`}
            autoFocus={!nextLevel}
            onClick={onRestart}
          >
            Chơi lại màn này
          </button>
          <button type="button" className="modal-btn" onClick={onExitToMap}>
            Về bản đồ
          </button>
        </div>
      </div>
    </dialog>
  );
}
