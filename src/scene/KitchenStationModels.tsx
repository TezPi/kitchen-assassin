import { RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef, type MutableRefObject } from 'react';
import type { Group } from 'three';
import { TURNTABLE_PAD_RADIUS } from '../game/engine';
import { KITCHEN_PALETTE } from '../game/kitchenGrid';
import type { GameSimulationState, RawIngredient, StationState } from '../game/types';
import { ItemVisual } from './FoodModels';

function ProgressBar3D({
  progress,
  color,
  y = 1.48,
}: {
  progress: number;
  color: string;
  y?: number;
}) {
  const clamped = Math.max(0.02, Math.min(1, progress));
  return (
    <group position={[0, y, 0]} rotation={[-0.45, 0, 0]}>
      <mesh>
        <boxGeometry args={[0.78, 0.13, 0.05]} />
        <meshStandardMaterial color="#1b2234" roughness={0.6} />
      </mesh>
      <mesh position={[-(0.72 * (1 - clamped)) / 2, 0, 0.03]}>
        <boxGeometry args={[0.72 * clamped, 0.085, 0.03]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.35}
          roughness={0.3}
        />
      </mesh>
    </group>
  );
}

function BinPreview({ ingredient }: { ingredient: RawIngredient }) {
  return (
    <group position={[0, 0.86, 0]}>
      <ItemVisual item={{ kind: 'ingredient', ingredient }} scale={0.95} />
    </group>
  );
}

function StoveFlames({ intensity }: { intensity: number }) {
  const flameRef = useRef<Group>(null);

  useFrame((state) => {
    if (!flameRef.current) return;
    const t = state.clock.elapsedTime;
    const pulse = 0.85 + Math.sin(t * 16) * 0.18;
    flameRef.current.scale.set(
      intensity * pulse,
      intensity * (0.9 + Math.cos(t * 19) * 0.22),
      intensity * pulse,
    );
    flameRef.current.rotation.y = t * 3.2;
  });

  return (
    <group ref={flameRef} position={[0, 1.0, 0]}>
      <mesh position={[0, 0.22, 0]}>
        <coneGeometry args={[0.25, 0.52, 7]} />
        <meshStandardMaterial
          color="#ff6b00"
          emissive="#ff5400"
          emissiveIntensity={1.2}
          roughness={0.3}
        />
      </mesh>
      <mesh position={[0.1, 0.16, 0.06]} rotation={[0.2, 0.4, -0.25]}>
        <coneGeometry args={[0.14, 0.36, 6]} />
        <meshStandardMaterial
          color="#ffd166"
          emissive="#ffbe0b"
          emissiveIntensity={1.1}
          roughness={0.3}
        />
      </mesh>
      <mesh position={[-0.1, 0.18, -0.05]} rotation={[-0.2, -0.3, 0.22]}>
        <coneGeometry args={[0.13, 0.34, 6]} />
        <meshStandardMaterial
          color="#ff9f1c"
          emissive="#ff7b00"
          emissiveIntensity={1.1}
          roughness={0.3}
        />
      </mesh>
    </group>
  );
}

function StationCabinetBase({
  highlighted,
  woodCrate = false,
}: {
  highlighted: boolean;
  woodCrate?: boolean;
}) {
  return (
    <group position={[0, 0.42, 0]}>
      <RoundedBox
        castShadow
        receiveShadow
        args={[0.94, 0.74, 0.94]}
        radius={0.07}
        smoothness={3}
      >
        <meshStandardMaterial
          color={woodCrate ? '#c68b4b' : KITCHEN_PALETTE.tealCabinet}
          emissive={highlighted ? '#38bdf8' : '#000000'}
          emissiveIntensity={highlighted ? 0.25 : 0}
          roughness={woodCrate ? 0.68 : 0.42}
        />
      </RoundedBox>
      {/* Brass sunrise emblem cabinet pull on camera-facing front */}
      <mesh position={[0, 0.08, 0.48]}>
        <cylinderGeometry args={[0.075, 0.075, 0.03, 14]} />
        <meshStandardMaterial
          color={KITCHEN_PALETTE.brassSunrise}
          metalness={0.7}
          roughness={0.26}
        />
      </mesh>
      {/* Creamy ivory rounded worktop (omitted for wooden crates) */}
      {!woodCrate && (
        <RoundedBox
          castShadow
          receiveShadow
          position={[0, 0.4, 0]}
          args={[0.98, 0.11, 0.98]}
          radius={0.035}
          smoothness={3}
        >
          <meshStandardMaterial
            color={highlighted ? '#fffef4' : KITCHEN_PALETTE.ivoryCounter}
            emissive={highlighted ? '#fde047' : '#000000'}
            emissiveIntensity={highlighted ? 0.18 : 0}
            roughness={0.34}
          />
        </RoundedBox>
      )}
    </group>
  );
}

function AnimatedCleaver({ active }: { active: boolean }) {
  const knifeRef = useRef<Group>(null);
  useFrame((state) => {
    if (!knifeRef.current) return;
    if (active) {
      knifeRef.current.rotation.z = -0.25 + Math.abs(Math.sin(state.clock.elapsedTime * 22)) * 0.7;
      knifeRef.current.position.y = 0.96 + Math.abs(Math.sin(state.clock.elapsedTime * 22)) * 0.12;
    } else {
      knifeRef.current.rotation.z = 0;
      knifeRef.current.position.y = 0.93;
    }
  });

  return (
    <group ref={knifeRef} position={[0.24, 0.93, 0.06]} rotation={[0, -0.5, 0]}>
      <mesh castShadow position={[0, 0.05, 0]}>
        <boxGeometry args={[0.24, 0.12, 0.022]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh castShadow position={[0.17, 0.06, 0]}>
        <cylinderGeometry args={[0.028, 0.032, 0.13, 10]} />
        <meshStandardMaterial color="#6b3f24" roughness={0.7} />
      </mesh>
    </group>
  );
}

export function StationMesh({
  station,
  highlighted,
}: {
  station: StationState;
  highlighted: boolean;
}) {
  const isWoodBin = station.type === 'bin';

  return (
    <group position={[station.worldX, 0, station.worldZ]}>
      <StationCabinetBase highlighted={highlighted} woodCrate={isWoodBin} />

      {/* Bin top wood lip + floating produce preview */}
      {station.type === 'bin' && station.binIngredient && (
        <>
          <mesh position={[0, 0.81, 0]}>
            <boxGeometry args={[0.92, 0.08, 0.92]} />
            <meshStandardMaterial color="#a66c31" roughness={0.72} />
          </mesh>
          <BinPreview ingredient={station.binIngredient} />
        </>
      )}

      {/* Cutting board + cleaver */}
      {station.type === 'cutting_board' && (
        <>
          <RoundedBox
            castShadow
            receiveShadow
            position={[-0.04, 0.9, 0]}
            args={[0.68, 0.065, 0.58]}
            radius={0.02}
            smoothness={2}
          >
            <meshStandardMaterial color="#d49d62" roughness={0.62} />
          </RoundedBox>
          <AnimatedCleaver active={station.isActiveWork} />
        </>
      )}

      {/* Retro gas stove with glowing burner & frying pan */}
      {station.type === 'stove' && (
        <group position={[0, 0.88, 0]}>
          <mesh position={[0, 0.02, 0]}>
            <boxGeometry args={[0.78, 0.04, 0.78]} />
            <meshStandardMaterial color="#273142" roughness={0.5} />
          </mesh>
          {/* Glowing burner coil */}
          <mesh position={[0, 0.045, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.22, 0.032, 8, 20]} />
            <meshStandardMaterial
              color={station.item ? '#ff5722' : '#475569'}
              emissive={station.item ? '#ff3d00' : '#000000'}
              emissiveIntensity={station.item ? 0.95 : 0}
              roughness={0.35}
            />
          </mesh>
          {/* Satin steel frying pan */}
          <mesh castShadow position={[0, 0.09, 0]}>
            <cylinderGeometry args={[0.31, 0.27, 0.09, 22]} />
            <meshStandardMaterial color="#475569" metalness={0.65} roughness={0.32} />
          </mesh>
          <mesh castShadow position={[0.39, 0.11, 0.1]} rotation={[0, -0.25, 0.15]}>
            <boxGeometry args={[0.3, 0.04, 0.065]} />
            <meshStandardMaterial color="#1f2937" roughness={0.55} />
          </mesh>
        </group>
      )}

      {/* Deep stainless steel sink */}
      {station.type === 'sink' && (
        <group position={[0, 0.88, 0]}>
          <mesh position={[0, 0.01, 0]}>
            <boxGeometry args={[0.72, 0.06, 0.68]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.72} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.045, 0]}>
            <boxGeometry args={[0.58, 0.015, 0.54]} />
            <meshStandardMaterial
              color={station.isActiveWork ? '#7dd3fc' : '#38bdf8'}
              roughness={0.2}
              metalness={0.1}
            />
          </mesh>
          {/* Curved faucet */}
          <mesh castShadow position={[-0.28, 0.22, 0]}>
            <cylinderGeometry args={[0.035, 0.04, 0.36, 10]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.8} roughness={0.18} />
          </mesh>
          <mesh castShadow position={[-0.17, 0.38, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.03, 0.03, 0.24, 10]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.8} roughness={0.18} />
          </mesh>
        </group>
      )}

      {/* Serving conveyor belt with yellow hazard stripes */}
      {station.type === 'serving' && (
        <group position={[0, 0.89, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.92, 0.09, 0.86]} />
            <meshStandardMaterial color="#272c38" roughness={0.62} />
          </mesh>
          {[-0.3, -0.1, 0.1, 0.3].map((x, idx) => (
            <mesh key={idx} position={[x, 0.05, 0]}>
              <boxGeometry args={[0.06, 0.015, 0.72]} />
              <meshStandardMaterial color="#64748b" roughness={0.4} />
            </mesh>
          ))}
          {[-0.41, 0.41].map((z, idx) => (
            <mesh key={idx} position={[0, 0.06, z]}>
              <boxGeometry args={[0.92, 0.07, 0.08]} />
              <meshStandardMaterial color="#facc15" roughness={0.4} />
            </mesh>
          ))}
          {/* Green delivery chevron arrow */}
          <mesh position={[0.1, 0.058, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <coneGeometry args={[0.18, 0.28, 3]} />
            <meshStandardMaterial
              color="#7ae3c7"
              emissive="#34d399"
              emissiveIntensity={0.45}
            />
          </mesh>
        </group>
      )}

      {/* Trash bin chute */}
      {station.type === 'trash' && (
        <group position={[0, 0.88, 0]}>
          <mesh position={[0, 0.02, 0]}>
            <boxGeometry args={[0.68, 0.06, 0.68]} />
            <meshStandardMaterial color="#ef4444" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.055, 0]}>
            <boxGeometry args={[0.52, 0.02, 0.52]} />
            <meshStandardMaterial color="#111827" roughness={0.9} />
          </mesh>
        </group>
      )}

      {/* Clean Plate Rack stack */}
      {station.type === 'plate_rack' &&
        Array.from({ length: Math.min(5, station.plateStack) }).map((_, idx) => (
          <group key={idx} position={[0, 0.88 + idx * 0.06, 0]}>
            <ItemVisual item={{ kind: 'plate', contents: [] }} />
          </group>
        ))}

      {/* Dirty Plate Return stack */}
      {station.type === 'plate_return' &&
        Array.from({ length: Math.min(5, station.plateStack) }).map((_, idx) => (
          <group key={idx} position={[0, 0.88 + idx * 0.06, 0]}>
            <ItemVisual item={{ kind: 'dirty_plate' }} />
          </group>
        ))}

      {/* Active item sitting on counter / board / stove / sink */}
      {station.item && (
        <group position={[0, station.type === 'stove' ? 0.96 : 0.9, 0]}>
          <ItemVisual item={station.item} />
        </group>
      )}

      {/* Stylized flames on burning stove */}
      {station.fireLevel > 0 && <StoveFlames intensity={station.fireLevel} />}

      {/* World-space 3D progress bars */}
      {station.type === 'cutting_board' && station.progress > 0 && (
        <ProgressBar3D progress={station.progress} color="#4ade80" />
      )}
      {station.type === 'sink' && station.progress > 0 && (
        <ProgressBar3D progress={station.progress} color="#38bdf8" />
      )}
      {station.type === 'stove' && station.fireLevel > 0 && (
        <ProgressBar3D progress={station.fireLevel} color="#ef4444" y={1.68} />
      )}
      {station.type === 'stove' &&
        station.fireLevel === 0 &&
        station.item?.kind === 'ingredient' &&
        station.item.ingredient === 'raw_patty' &&
        station.progress > 0 && (
          <ProgressBar3D progress={station.progress} color="#f59e0b" />
        )}
      {station.type === 'stove' &&
        station.fireLevel === 0 &&
        station.item?.kind === 'ingredient' &&
        station.item.ingredient === 'cooked_patty' && (
          <ProgressBar3D
            progress={station.burnProgress > 0.2 ? station.burnProgress : 1}
            color={
              station.burnProgress > 0.55
                ? '#ef4444'
                : station.burnProgress > 0.2
                  ? '#f97316'
                  : '#22c55e'
            }
          />
        )}
    </group>
  );
}

export function CentralTurntable3D({
  simRef,
  pads,
  targetedPads,
}: {
  simRef: MutableRefObject<GameSimulationState>;
  pads: GameSimulationState['turntablePads'];
  targetedPads: number[];
}) {
  const rotorRef = useRef<Group>(null);

  useFrame(() => {
    if (rotorRef.current) {
      rotorRef.current.rotation.y = -simRef.current.turntableAngle;
    }
  });

  return (
    <group position={[0, 0.44, 0]}>
      {/* Teal stationary turntable pedestal */}
      <mesh receiveShadow castShadow position={[0, -0.1, 0]}>
        <cylinderGeometry args={[1.08, 1.15, 0.68, 36]} />
        <meshStandardMaterial color={KITCHEN_PALETTE.tealCabinet} roughness={0.42} />
      </mesh>

      {/* Rotating honey-maple circular wooden turntable */}
      <group ref={rotorRef}>
        <mesh receiveShadow castShadow position={[0, 0.34, 0]}>
          <cylinderGeometry args={[1.06, 1.06, 0.16, 36]} />
          <meshStandardMaterial color={KITCHEN_PALETTE.honeyMapleDark} roughness={0.55} />
        </mesh>
        {/* Polished brass central axle */}
        <mesh castShadow position={[0, 0.46, 0]}>
          <cylinderGeometry args={[0.17, 0.2, 0.12, 24]} />
          <meshStandardMaterial
            color={KITCHEN_PALETTE.brassSunrise}
            metalness={0.72}
            roughness={0.24}
          />
        </mesh>
        {/* Two curved mint direction markers engraved on rim */}
        {[Math.PI / 4, (5 * Math.PI) / 4].map((angle, i) => (
          <mesh
            key={i}
            position={[Math.cos(angle) * 0.9, 0.43, Math.sin(angle) * 0.9]}
            rotation={[Math.PI / 2, 0, -angle]}
          >
            <coneGeometry args={[0.08, 0.18, 3]} />
            <meshStandardMaterial
              color={KITCHEN_PALETTE.mintArrow}
              emissive={KITCHEN_PALETTE.mintArrow}
              emissiveIntensity={0.35}
            />
          </mesh>
        ))}

        {/* Four wedge serving pads carrying real 3D items */}
        {pads.map((pad) => {
          const px = Math.cos(pad.baseAngle) * TURNTABLE_PAD_RADIUS;
          const pz = Math.sin(pad.baseAngle) * TURNTABLE_PAD_RADIUS;
          const isTargeted = targetedPads.includes(pad.index);
          return (
            <group key={pad.index} position={[px, 0.44, pz]}>
              <mesh receiveShadow castShadow>
                <cylinderGeometry args={[0.29, 0.31, 0.05, 20]} />
                <meshStandardMaterial
                  color={isTargeted ? '#fffef0' : KITCHEN_PALETTE.ivoryCounter}
                  emissive={isTargeted ? '#fde047' : '#000000'}
                  emissiveIntensity={isTargeted ? 0.32 : 0}
                  roughness={0.35}
                />
              </mesh>
              {pad.item && (
                <group position={[0, 0.03, 0]}>
                  <ItemVisual item={pad.item} />
                </group>
              )}
            </group>
          );
        })}
      </group>
    </group>
  );
}
