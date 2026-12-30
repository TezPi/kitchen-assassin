import { Canvas } from '@react-three/fiber';
import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import * as THREE from 'three';
import { arcadeAudio } from './game/audio';
import { createGameState, extractHudSnapshot } from './game/engine';
import { loadProgress, saveLevelResult, type SaveProgressMap } from './game/storage';
import type {
  ChefCharacterId,
  ControlMode,
  GameHudSnapshot,
  GameSimulationState,
  LevelId,
} from './game/types';
import { KitchenGameScene } from './scene/KitchenGameScene';
import { OverworldScene } from './scene/OverworldScene';
import { GameHud } from './ui/GameHud';
import { PauseDialog, ShiftSummaryDialog } from './ui/ModalDialogs';
import { OverworldHud } from './ui/OverworldHud';

interface SceneBoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<
  { children: ReactNode },
  SceneBoundaryState
> {
  state: SceneBoundaryState = { hasError: false };

  static getDerivedStateFromError(): SceneBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="scene-fallback" role="alert">
          <div>
            <h1>Bếp Trên Mây · Kitchen Assassin</h1>
            <p>Không thể khởi tạo WebGL trên trình duyệt này.</p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

type ScreenMode = 'overworld' | 'playing';

export function App() {
  const [screen, setScreen] = useState<ScreenMode>('overworld');
  const [selectedLevel, setSelectedLevel] = useState<LevelId>('1-1');
  const [controlMode, setControlMode] = useState<ControlMode>('1p');
  const [chefSelections, setChefSelections] = useState<
    [ChefCharacterId, ChefCharacterId]
  >(['owl', 'raccoon']);
  const [progress, setProgress] = useState<SaveProgressMap>(() => loadProgress());
  const [muted, setMuted] = useState<boolean>(false);
  const [sessionNonce, setSessionNonce] = useState<number>(0);

  const [initialSim, setInitialSim] = useState<GameSimulationState>(() =>
    createGameState('1-1', '1p', ['owl', 'raccoon']),
  );
  const simRef = useRef<GameSimulationState>(initialSim);
  const [hud, setHud] = useState<GameHudSnapshot>(() =>
    extractHudSnapshot(initialSim),
  );
  const savedShiftRef = useRef<boolean>(false);

  const startLevel = useCallback(
    (levelId: LevelId) => {
      arcadeAudio.unlock();
      arcadeAudio.playUiClick();
      const fresh = createGameState(levelId, controlMode, chefSelections);
      simRef.current = fresh;
      savedShiftRef.current = false;
      setInitialSim(fresh);
      setSelectedLevel(levelId);
      setHud(extractHudSnapshot(fresh));
      setSessionNonce((n) => n + 1);
      setScreen('playing');
    },
    [chefSelections, controlMode],
  );

  const handleToggleMute = useCallback(() => {
    const nextMuted = arcadeAudio.toggleMute();
    setMuted(nextMuted);
    if (!nextMuted) {
      arcadeAudio.playUiClick();
    }
  }, []);

  const handleTogglePause = useCallback(() => {
    const sim = simRef.current;
    if (sim.phase === 'finished') return;
    sim.phase = sim.phase === 'paused' ? 'playing' : 'paused';
    setHud(extractHudSnapshot(sim));
  }, []);

  const handleSwitchChef = useCallback(() => {
    const sim = simRef.current;
    if (sim.controlMode !== '1p' || sim.phase !== 'playing') return;
    sim.activeChefSlot = sim.activeChefSlot === 0 ? 1 : 0;
    arcadeAudio.playUiClick();
    setHud(extractHudSnapshot(sim));
  }, []);

  const handleSelectChef = useCallback(
    (slot: 0 | 1, id: ChefCharacterId) => {
      arcadeAudio.unlock();
      arcadeAudio.playUiClick();
      setChefSelections((prev) => {
        const next: [ChefCharacterId, ChefCharacterId] = [...prev];
        next[slot] = id;
        return next;
      });
    },
    [],
  );

  // Persist earned stars whenever a shift finishes
  useEffect(() => {
    if (screen === 'playing' && hud.phase === 'finished' && !savedShiftRef.current) {
      savedShiftRef.current = true;
      const updated = saveLevelResult(hud.levelId, hud.score, hud.earnedStars);
      setProgress(updated);
    }
  }, [hud.earnedStars, hud.levelId, hud.phase, hud.score, screen]);

  return (
    <main className="app-shell">
      <div className="canvas-layer">
        <SceneErrorBoundary>
          {screen === 'overworld' ? (
            <Canvas
              key="overworld-canvas"
              shadows
              dpr={[1, 1.5]}
              gl={{
                antialias: true,
                toneMapping: THREE.ACESFilmicToneMapping,
                toneMappingExposure: 1.04,
              }}
              camera={{ position: [-1.1, 13.8, 12.4], fov: 38 }}
            >
              <OverworldScene
                selectedLevel={selectedLevel}
                progress={progress}
                onSelectLevel={(id) => {
                  arcadeAudio.unlock();
                  arcadeAudio.playUiClick();
                  setSelectedLevel(id);
                }}
              />
            </Canvas>
          ) : (
            <Canvas
              key={`play-canvas-${sessionNonce}`}
              shadows
              dpr={[1, 1.5]}
              gl={{
                antialias: true,
                toneMapping: THREE.ACESFilmicToneMapping,
                toneMappingExposure: 1.06,
              }}
              camera={{ position: [2.1, 13.6, 10.8], fov: 34 }}
            >
              <KitchenGameScene
                simRef={simRef}
                initialState={initialSim}
                onHudUpdate={setHud}
                onTogglePause={handleTogglePause}
              />
            </Canvas>
          )}
        </SceneErrorBoundary>
      </div>

      {screen === 'overworld' ? (
        <OverworldHud
          selectedLevel={selectedLevel}
          controlMode={controlMode}
          chefSelections={chefSelections}
          progress={progress}
          muted={muted}
          onSelectLevel={(id) => {
            arcadeAudio.unlock();
            arcadeAudio.playUiClick();
            setSelectedLevel(id);
          }}
          onChangeControlMode={(mode) => {
            arcadeAudio.unlock();
            arcadeAudio.playUiClick();
            setControlMode(mode);
          }}
          onSelectChef={handleSelectChef}
          onToggleMute={handleToggleMute}
          onStartLevel={() => startLevel(selectedLevel)}
        />
      ) : (
        <>
          <GameHud
            hud={hud}
            muted={muted}
            onToggleMute={handleToggleMute}
            onOpenPause={handleTogglePause}
            onSwitchChef={handleSwitchChef}
          />
          <PauseDialog
            open={hud.phase === 'paused'}
            controlMode={hud.controlMode}
            onResume={handleTogglePause}
            onRestart={() => startLevel(hud.levelId)}
            onExitToMap={() => {
              arcadeAudio.playUiClick();
              setScreen('overworld');
            }}
          />
          <ShiftSummaryDialog
            open={hud.phase === 'finished'}
            hud={hud}
            onRestart={() => startLevel(hud.levelId)}
            onNextLevel={(nextId) => startLevel(nextId)}
            onExitToMap={() => {
              arcadeAudio.playUiClick();
              setScreen('overworld');
            }}
          />
        </>
      )}
    </main>
  );
}

export default App;
