import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { arcadeAudio } from '../game/audio';
import {
  createEmptyInput,
  drainSoundEvents,
  extractHudSnapshot,
  stepGameState,
} from '../game/engine';
import type {
  ChefCharacterId,
  ControlMode,
  GameHudSnapshot,
  GameSimulationState,
  Item,
  ParticleState,
  StationState,
  ThemeId,
  TurntablePadState,
} from '../game/types';
import { ChefModel } from './ChefModel';
import { EnvironmentThemes } from './EnvironmentThemes';
import { CentralTurntable3D, StationMesh } from './KitchenStationModels';
import { StudioLighting } from './StudioLighting';
import { getProceduralTextures } from './proceduralTextures';

interface SceneViewSnapshot {
  theme: ThemeId;
  controlMode: ControlMode;
  activeChefSlot: 0 | 1;
  stations: StationState[];
  turntablePads: TurntablePadState[];
  chefCharacters: [ChefCharacterId, ChefCharacterId];
  chefHeldItems: [Item | null, Item | null];
  targetedStationIds: string[];
  targetedPads: number[];
  particles: ParticleState[];
}

function buildSceneView(sim: GameSimulationState): SceneViewSnapshot {
  const activeChefs = sim.chefs.filter(
    (chef) => sim.controlMode === '2p' || chef.slot === sim.activeChefSlot,
  );
  return {
    theme: sim.level.theme,
    controlMode: sim.controlMode,
    activeChefSlot: sim.activeChefSlot,
    stations: sim.stations.map((st) => ({ ...st })),
    turntablePads: sim.turntablePads.map((pad) => ({ ...pad })),
    chefCharacters: [sim.chefs[0].characterId, sim.chefs[1].characterId],
    chefHeldItems: [sim.chefs[0].heldItem, sim.chefs[1].heldItem],
    targetedStationIds: activeChefs
      .map((chef) => chef.interactTargetId)
      .filter((id): id is string => id !== null),
    targetedPads: activeChefs
      .map((chef) => chef.interactTargetPad)
      .filter((pad): pad is number => pad !== null),
    particles: sim.particles.map((p) => ({ ...p })),
  };
}

interface KitchenGameSceneProps {
  simRef: MutableRefObject<GameSimulationState>;
  initialState: GameSimulationState;
  onHudUpdate: (snapshot: GameHudSnapshot) => void;
  onTogglePause: () => void;
}

export function KitchenGameScene({
  simRef,
  initialState,
  onHudUpdate,
  onTogglePause,
}: KitchenGameSceneProps) {
  const textures = useMemo(() => getProceduralTextures(), []);
  const [view, setView] = useState<SceneViewSnapshot>(() =>
    buildSceneView(initialState),
  );

  const pressedKeysRef = useRef<Set<string>>(new Set());
  const edgePressesRef = useRef<{
    p1Interact: boolean;
    p1Dash: boolean;
    p2Interact: boolean;
    p2Dash: boolean;
    switchChef: boolean;
  }>({
    p1Interact: false,
    p1Dash: false,
    p2Interact: false,
    p2Dash: false,
    switchChef: false,
  });

  const hudAccumRef = useRef(0);
  const visualAccumRef = useRef(0);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return;
      const code = event.code;

      if (code === 'Escape' || code === 'KeyP') {
        event.preventDefault();
        onTogglePause();
        return;
      }

      if (
        code === 'Space' ||
        code === 'Tab' ||
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight'
      ) {
        event.preventDefault();
      }

      arcadeAudio.unlock();
      pressedKeysRef.current.add(code);

      if (code === 'KeyE' || code === 'Space') {
        edgePressesRef.current.p1Interact = true;
      }
      if (code === 'KeyQ' || code === 'ShiftLeft') {
        edgePressesRef.current.p1Dash = true;
      }
      if (code === 'Enter' || code === 'Period') {
        edgePressesRef.current.p2Interact = true;
      }
      if (code === 'ShiftRight') {
        edgePressesRef.current.p2Dash = true;
      }
      if (code === 'Tab') {
        edgePressesRef.current.switchChef = true;
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      pressedKeysRef.current.delete(event.code);
    };

    const handleBlur = () => {
      pressedKeysRef.current.clear();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [onTogglePause]);

  useFrame((_, delta) => {
    const sim = simRef.current;
    const keys = pressedKeysRef.current;
    const edges = edgePressesRef.current;

    const input = createEmptyInput();
    if (sim.controlMode === '1p') {
      let mx = 0;
      let mz = 0;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;
      if (keys.has('KeyW') || keys.has('ArrowUp')) mz -= 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) mz += 1;
      input.players[0] = {
        moveX: mx,
        moveZ: mz,
        interactPressed: edges.p1Interact || edges.p2Interact,
        actionHeld: keys.has('KeyF') || keys.has('KeyC') || keys.has('Slash'),
        dashPressed: edges.p1Dash || edges.p2Dash,
      };
      input.switchChefPressed = edges.switchChef;
    } else {
      input.players[0] = {
        moveX: (keys.has('KeyD') ? 1 : 0) - (keys.has('KeyA') ? 1 : 0),
        moveZ: (keys.has('KeyS') ? 1 : 0) - (keys.has('KeyW') ? 1 : 0),
        interactPressed: edges.p1Interact,
        actionHeld: keys.has('KeyF'),
        dashPressed: edges.p1Dash,
      };
      input.players[1] = {
        moveX: (keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0),
        moveZ: (keys.has('ArrowDown') ? 1 : 0) - (keys.has('ArrowUp') ? 1 : 0),
        interactPressed: edges.p2Interact,
        actionHeld: keys.has('Slash') || keys.has('ControlRight'),
        dashPressed: edges.p2Dash,
      };
    }

    const hadEdge =
      edges.p1Interact ||
      edges.p1Dash ||
      edges.p2Interact ||
      edges.p2Dash ||
      edges.switchChef;
    edges.p1Interact = false;
    edges.p1Dash = false;
    edges.p2Interact = false;
    edges.p2Dash = false;
    edges.switchChef = false;

    const prevPhase = sim.phase;
    stepGameState(sim, input, delta);

    const sounds = drainSoundEvents(sim);
    for (const s of sounds) {
      arcadeAudio.play(s);
    }

    visualAccumRef.current += delta;
    if (hadEdge || sounds.length > 0 || visualAccumRef.current >= 0.05) {
      visualAccumRef.current = 0;
      setView(buildSceneView(sim));
    }

    hudAccumRef.current += delta;
    if (
      hadEdge ||
      sounds.length > 0 ||
      prevPhase !== sim.phase ||
      hudAccumRef.current >= 0.1
    ) {
      hudAccumRef.current = 0;
      onHudUpdate(extractHudSnapshot(sim));
    }
  });

  const targetedStationSet = new Set(view.targetedStationIds);

  return (
    <>
      <EnvironmentThemes theme={view.theme} />
      <StudioLighting theme={view.theme} />

      {/* 10x10 Handcrafted Honey-Maple Kitchen Floor Island */}
      <group>
        {/* Sturdy beveled walnut + steel trim sub-deck */}
        <mesh receiveShadow position={[0, -0.27, 0]}>
          <boxGeometry args={[10.22, 0.36, 10.22]} />
          <meshStandardMaterial color="#6e4220" roughness={0.72} />
        </mesh>
        <mesh position={[0, -0.46, 0]}>
          <boxGeometry args={[10.3, 0.08, 10.3]} />
          <meshStandardMaterial color="#475569" metalness={0.62} roughness={0.32} />
        </mesh>

        {/* Single baked 1024x1024 wood-grained 10x10 honey-maple floor with contact AO */}
        <mesh receiveShadow position={[0, -0.04, 0]}>
          <boxGeometry args={[10, 0.08, 10]} />
          <meshStandardMaterial map={textures.mapleFloorGrid} roughness={0.54} />
        </mesh>

        {/* Modular perimeter workstations */}
        {view.stations.map((station) => (
          <StationMesh
            key={station.id}
            station={station}
            highlighted={targetedStationSet.has(station.id)}
          />
        ))}

        {/* Rotating 4-pad circular wooden turntable */}
        <CentralTurntable3D
          simRef={simRef}
          pads={view.turntablePads}
          targetedPads={view.targetedPads}
        />

        {/* Two playable chibi chefs */}
        <ChefModel
          simRef={simRef}
          slot={0}
          characterId={view.chefCharacters[0]}
          heldItem={view.chefHeldItems[0]}
          isActiveControl={view.controlMode === '2p' || view.activeChefSlot === 0}
        />
        <ChefModel
          simRef={simRef}
          slot={1}
          characterId={view.chefCharacters[1]}
          heldItem={view.chefHeldItems[1]}
          isActiveControl={view.controlMode === '2p' || view.activeChefSlot === 1}
        />

        {/* Stylized 3D toybox particle puffs */}
        {view.particles.map((p) => {
          const life = 1 - p.age / p.maxAge;
          const s = Math.max(0.02, p.size * (0.45 + life * 0.75));
          return (
            <mesh key={p.id} position={[p.x, p.y, p.z]} scale={s}>
              {p.kind === 'sparkle' ? (
                <octahedronGeometry args={[1, 0]} />
              ) : (
                <sphereGeometry args={[1, 10, 8]} />
              )}
              <meshStandardMaterial
                color={p.color}
                emissive={
                  p.kind === 'flame' || p.kind === 'sparkle' ? p.color : '#000000'
                }
                emissiveIntensity={p.kind === 'flame' || p.kind === 'sparkle' ? 0.9 : 0}
                roughness={0.42}
                transparent
                opacity={Math.min(1, life * 1.25)}
              />
            </mesh>
          );
        })}
      </group>
    </>
  );
}
