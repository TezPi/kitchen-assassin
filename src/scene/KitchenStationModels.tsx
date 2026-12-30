import { RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef, type MutableRefObject } from 'react';
import type { Group } from 'three';
import { TURNTABLE_PAD_RADIUS } from '../game/engine';
import { KITCHEN_PALETTE } from '../game/kitchenGrid';
import type { GameSimulationState, RawIngredient, StationState } from '../game/types';
import { ItemVisual } from './FoodModels';
import { getProceduralTextures, scrollAnimatedTexture } from './proceduralTextures';

function ProgressBar3D({
  progress,
  color,
  y = 1.54,
}: {
  progress: number;
  color: string;
  y?: number;
}) {
  const clamped = Math.max(0.02, Math.min(1, progress));
  return (
    <group position={[0, y, 0]} rotation={[-0.48, 0, 0]}>
      <RoundedBox args={[0.84, 0.16, 0.06]} radius={0.03} smoothness={2}>
        <meshStandardMaterial color="#162138" roughness={0.45} />
      </RoundedBox>
      <mesh position={[-(0.74 * (1 - clamped)) / 2, 0, 0.034]}>
        <boxGeometry args={[0.74 * clamped, 0.095, 0.022]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.45}
          roughness={0.25}
        />
      </mesh>
    </group>
  );
}

function ProduceBinMound({ ingredient }: { ingredient: RawIngredient }) {
  return (
    <group position={[0, 0.84, 0]}>
      <group position={[-0.17, 0.02, -0.08]} rotation={[0, 0.3, 0]}>
        <ItemVisual item={{ kind: 'ingredient', ingredient }} scale={0.76} />
      </group>
      <group position={[0.16, 0.02, -0.06]} rotation={[0, -0.5, 0]}>
        <ItemVisual item={{ kind: 'ingredient', ingredient }} scale={0.76} />
      </group>
      <group position={[0, 0.06, 0.11]} rotation={[0, 0.15, 0]}>
        <ItemVisual item={{ kind: 'ingredient', ingredient }} scale={0.82} />
      </group>
    </group>
  );
}

function StoveFlames({ intensity }: { intensity: number }) {
  const flameRef = useRef<Group>(null);

  useFrame((state) => {
    if (!flameRef.current) return;
    const t = state.clock.elapsedTime;
    const pulse = 0.86 + Math.sin(t * 16) * 0.16;
    flameRef.current.scale.set(
      intensity * pulse,
      intensity * (0.92 + Math.cos(t * 19) * 0.2),
      intensity * pulse,
    );
    flameRef.current.rotation.y = t * 3.4;
  });

  return (
    <group ref={flameRef} position={[0, 1.0, 0]}>
      <pointLight intensity={1.8 * intensity} distance={4} color="#ff7b00" position={[0, 0.3, 0]} />
      <mesh position={[0, 0.24, 0]}>
        <coneGeometry args={[0.26, 0.56, 8]} />
        <meshStandardMaterial
          color="#ff6b00"
          emissive="#ff4800"
          emissiveIntensity={1.35}
          roughness={0.28}
        />
      </mesh>
      <mesh position={[0.11, 0.18, 0.07]} rotation={[0.22, 0.4, -0.25]}>
        <coneGeometry args={[0.15, 0.38, 7]} />
        <meshStandardMaterial
          color="#ffd166"
          emissive="#ffbe0b"
          emissiveIntensity={1.2}
          roughness={0.28}
        />
      </mesh>
      <mesh position={[-0.1, 0.2, -0.06]} rotation={[-0.2, -0.35, 0.24]}>
        <coneGeometry args={[0.14, 0.36, 7]} />
        <meshStandardMaterial
          color="#ff9f1c"
          emissive="#ff7b00"
          emissiveIntensity={1.2}
          roughness={0.28}
        />
      </mesh>
    </group>
  );
}

function StationCabinetBase({
  highlighted,
  binIngredient,
}: {
  highlighted: boolean;
  binIngredient?: RawIngredient;
}) {
  const textures = useMemo(() => getProceduralTextures(), []);

  if (binIngredient) {
    return (
      <group position={[0, 0.42, 0]}>
        {/* Wooden slatted produce crate */}
        <RoundedBox castShadow receiveShadow args={[0.94, 0.78, 0.94]} radius={0.05} smoothness={2}>
          <meshStandardMaterial
            map={textures.woodCrateSide}
            emissive={highlighted ? '#fde047' : '#000000'}
            emissiveIntensity={highlighted ? 0.2 : 0}
            roughness={0.68}
          />
        </RoundedBox>
        {/* Bold camera-facing ingredient pictogram plaque */}
        <mesh position={[0, 0.02, 0.476]}>
          <planeGeometry args={[0.76, 0.68]} />
          <meshStandardMaterial map={textures.binIcons[binIngredient]} roughness={0.5} />
        </mesh>
        {/* Recessed wooden crate collar rim */}
        <mesh position={[0, 0.41, 0]}>
          <boxGeometry args={[0.95, 0.08, 0.95]} />
          <meshStandardMaterial color="#8f541f" roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.43, 0]}>
          <boxGeometry args={[0.78, 0.05, 0.78]} />
          <meshStandardMaterial color="#593212" roughness={0.85} />
        </mesh>
      </group>
    );
  }

  return (
    <group position={[0, 0.42, 0]}>
      {/* Turquoise teal Shaker cabinet body */}
      <RoundedBox castShadow receiveShadow args={[0.94, 0.74, 0.94]} radius={0.055} smoothness={1}>
        <meshStandardMaterial
          map={textures.tealCabinetFront}
          emissive={highlighted ? '#38bdf8' : '#000000'}
          emissiveIntensity={highlighted ? 0.26 : 0}
          roughness={0.34}
          metalness={0.08}
        />
      </RoundedBox>
      {/* Brass sunrise emblem cabinet pull on camera-facing front */}
      <mesh position={[0, 0.14, 0.478]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.095, 0.095, 0.03, 14]} />
        <meshStandardMaterial
          map={textures.brassSunrise}
          metalness={0.68}
          roughness={0.24}
        />
      </mesh>
      {/* Thick rounded creamy ivory marble countertop */}
      <RoundedBox
        castShadow
        receiveShadow
        position={[0, 0.405, 0]}
        args={[0.985, 0.115, 0.985]}
        radius={0.035}
        smoothness={1}
      >
        <meshStandardMaterial
          map={textures.ivoryMarble}
          emissive={highlighted ? '#fde047' : '#000000'}
          emissiveIntensity={highlighted ? 0.22 : 0}
          roughness={0.24}
          metalness={0.05}
        />
      </RoundedBox>
    </group>
  );
}

function AnimatedCleaver({ active }: { active: boolean }) {
  const knifeRef = useRef<Group>(null);
  useFrame((state) => {
    if (!knifeRef.current) return;
    if (active) {
      const wave = Math.abs(Math.sin(state.clock.elapsedTime * 24));
      knifeRef.current.rotation.z = -0.22 + wave * 0.72;
      knifeRef.current.position.y = 0.97 + wave * 0.14;
    } else {
      knifeRef.current.rotation.z = 0;
      knifeRef.current.position.y = 0.945;
    }
  });

  return (
    <group ref={knifeRef} position={[0.22, 0.945, 0.07]} rotation={[0, -0.52, 0]}>
      {/* Broad gleaming steel cleaver blade */}
      <mesh castShadow position={[0, 0.06, 0]}>
        <boxGeometry args={[0.26, 0.135, 0.02]} />
        <meshStandardMaterial color="#f1f5f9" metalness={0.86} roughness={0.16} />
      </mesh>
      {/* Blade spine highlight */}
      <mesh position={[0, 0.125, 0]}>
        <boxGeometry args={[0.26, 0.015, 0.024]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.78} roughness={0.25} />
      </mesh>
      {/* Sculpted hardwood handle with brass rivets */}
      <mesh castShadow position={[0.19, 0.07, 0]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.026, 0.11, 6, 10]} />
        <meshStandardMaterial color="#6e3c1f" roughness={0.62} />
      </mesh>
      {[-0.02, 0.03].map((x, idx) => (
        <mesh key={idx} position={[0.19 + x, 0.07, 0.027]}>
          <sphereGeometry args={[0.008, 8, 8]} />
          <meshStandardMaterial color="#e0b248" metalness={0.8} roughness={0.2} />
        </mesh>
      ))}
    </group>
  );
}

function ConveyorDeck() {
  const textures = useMemo(() => getProceduralTextures(), []);

  useFrame((_, delta) => {
    scrollAnimatedTexture('conveyorBelt', -delta * 0.48);
  });

  return (
    <group position={[0, 0.9, 0]}>
      {/* Scrolling ribbed graphite rubber belt */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.92, 0.095, 0.84]} />
        <meshStandardMaterial map={textures.conveyorBelt} roughness={0.55} />
      </mesh>
      {/* Polished silver belt rollers at both ends */}
      {[-0.45, 0.45].map((x, idx) => (
        <mesh key={idx} position={[x, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.052, 0.052, 0.84, 14]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.82} roughness={0.18} />
        </mesh>
      ))}
      {/* Crisp yellow-and-black hazard striped side rails */}
      {[-0.425, 0.425].map((z, idx) => (
        <mesh key={idx} castShadow position={[0, 0.06, z]}>
          <boxGeometry args={[0.94, 0.085, 0.08]} />
          <meshStandardMaterial map={textures.hazardStripes} roughness={0.42} />
        </mesh>
      ))}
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
  const textures = useMemo(() => getProceduralTextures(), []);

  return (
    <group position={[station.worldX, 0, station.worldZ]}>
      <StationCabinetBase
        highlighted={highlighted}
        binIngredient={station.type === 'bin' ? station.binIngredient : undefined}
      />

      {/* Target highlight glowing rim on worktop when chef faces this station */}
      {highlighted && (
        <mesh position={[0, 0.895, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.42, 0.48, 4]} />
          <meshBasicMaterial color="#fde047" transparent opacity={0.8} />
        </mesh>
      )}

      {/* Produce mound inside open wooden bin */}
      {station.type === 'bin' && station.binIngredient && (
        <ProduceBinMound ingredient={station.binIngredient} />
      )}

      {/* End-grain chopping block with recessed juice groove + cleaver */}
      {station.type === 'cutting_board' && (
        <>
          <RoundedBox
            castShadow
            receiveShadow
            position={[-0.04, 0.915, 0]}
            args={[0.72, 0.072, 0.62]}
            radius={0.022}
            smoothness={2}
          >
            <meshStandardMaterial map={textures.butcherBlock} roughness={0.58} />
          </RoundedBox>
          <AnimatedCleaver active={station.isActiveWork} />
        </>
      )}

      {/* Retro teal enamel gas stove with cast-iron spider grate & frying pan */}
      {station.type === 'stove' && (
        <group position={[0, 0.89, 0]}>
          {/* Dark cast-iron stove deck */}
          <RoundedBox args={[0.82, 0.045, 0.82]} radius={0.015} smoothness={2} position={[0, 0.02, 0]}>
            <meshStandardMaterial color="#1f2937" metalness={0.35} roughness={0.48} />
          </RoundedBox>
          {/* Glowing spiral burner coil */}
          <mesh position={[0, 0.048, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.21, 0.03, 10, 24]} />
            <meshStandardMaterial
              color={station.item ? '#ff5722' : '#475569'}
              emissive={station.item ? '#ff3d00' : '#000000'}
              emissiveIntensity={station.item ? 1.15 : 0}
              roughness={0.32}
            />
          </mesh>
          {/* Chunky crossed cast-iron spider grate */}
          {[0, Math.PI / 2].map((rot, idx) => (
            <mesh key={idx} position={[0, 0.062, 0]} rotation={[0, rot, 0]}>
              <boxGeometry args={[0.68, 0.022, 0.045]} />
              <meshStandardMaterial color="#111827" metalness={0.45} roughness={0.55} />
            </mesh>
          ))}
          {/* Front retro temperature control dials */}
          {[-0.22, 0.22].map((x, idx) => (
            <mesh key={idx} position={[x, -0.09, 0.48]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.048, 0.052, 0.04, 14]} />
              <meshStandardMaterial color="#1f2937" roughness={0.38} />
            </mesh>
          ))}
          {/* Heavy satin steel frying pan with copper trim rim */}
          <mesh castShadow position={[0, 0.11, 0]}>
            <cylinderGeometry args={[0.32, 0.275, 0.095, 24]} />
            <meshStandardMaterial color="#374151" metalness={0.68} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.068, 0]}>
            <cylinderGeometry args={[0.28, 0.28, 0.02, 24]} />
            <meshStandardMaterial color="#c97a40" metalness={0.75} roughness={0.26} />
          </mesh>
          <mesh castShadow position={[0.4, 0.13, 0.1]} rotation={[0, -0.25, 0.16]}>
            <capsuleGeometry args={[0.032, 0.26, 6, 10]} />
            <meshStandardMaterial color="#111827" roughness={0.5} />
          </mesh>
        </group>
      )}

      {/* Deep satin stainless steel sink with ribbed drain ledge & hot/cold taps */}
      {station.type === 'sink' && (
        <group position={[0, 0.89, 0]}>
          <RoundedBox args={[0.78, 0.065, 0.72]} radius={0.02} smoothness={2} position={[0, 0.012, 0]}>
            <meshStandardMaterial color="#cbd5e1" metalness={0.78} roughness={0.22} />
          </RoundedBox>
          {/* Glossy aqua dishwater surface */}
          <mesh position={[-0.08, 0.048, 0]}>
            <boxGeometry args={[0.48, 0.014, 0.54]} />
            <meshStandardMaterial
              color={station.isActiveWork ? '#7dd3fc' : '#38bdf8'}
              roughness={0.14}
              metalness={0.12}
            />
          </mesh>
          {/* Ribbed draining ledge grooves */}
          {[-0.18, -0.09, 0, 0.09, 0.18].map((z, idx) => (
            <mesh key={idx} position={[0.26, 0.048, z]}>
              <boxGeometry args={[0.16, 0.012, 0.024]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.75} roughness={0.28} />
            </mesh>
          ))}
          {/* Soapy foam bubbles floating in sink */}
          {[
            [-0.14, 0.07, -0.1, 0.048],
            [0.02, 0.07, 0.08, 0.042],
            [-0.05, 0.07, -0.15, 0.036],
            [-0.2, 0.07, 0.12, 0.04],
          ].map(([x, y, z, r], idx) => (
            <mesh key={idx} position={[x, y, z]}>
              <sphereGeometry args={[r, 10, 8]} />
              <meshStandardMaterial color="#f0f9ff" roughness={0.25} />
            </mesh>
          ))}
          {/* Curved chrome gooseneck faucet + red/blue taps */}
          <mesh castShadow position={[-0.3, 0.21, 0]}>
            <cylinderGeometry args={[0.036, 0.042, 0.34, 12]} />
            <meshStandardMaterial color="#f1f5f9" metalness={0.85} roughness={0.16} />
          </mesh>
          <mesh castShadow position={[-0.22, 0.38, 0]} rotation={[0, 0, 0]}>
            <torusGeometry args={[0.085, 0.03, 10, 14, Math.PI]} />
            <meshStandardMaterial color="#f1f5f9" metalness={0.85} roughness={0.16} />
          </mesh>
          <mesh position={[-0.3, 0.08, -0.13]}>
            <cylinderGeometry args={[0.034, 0.034, 0.06, 10]} />
            <meshStandardMaterial color="#ef4444" roughness={0.35} />
          </mesh>
          <mesh position={[-0.3, 0.08, 0.13]}>
            <cylinderGeometry args={[0.034, 0.034, 0.06, 10]} />
            <meshStandardMaterial color="#3b82f6" roughness={0.35} />
          </mesh>
        </group>
      )}

      {/* Serving conveyor with scrolling belt & hazard guards */}
      {station.type === 'serving' && <ConveyorDeck />}

      {/* Glossy red-rimmed stainless steel trash chute */}
      {station.type === 'trash' && (
        <group position={[0, 0.89, 0]}>
          <RoundedBox args={[0.72, 0.07, 0.72]} radius={0.025} smoothness={1} position={[0, 0.02, 0]}>
            <meshStandardMaterial color="#dc2626" roughness={0.26} metalness={0.1} />
          </RoundedBox>
          <mesh position={[0, 0.058, 0]}>
            <boxGeometry args={[0.52, 0.02, 0.52]} />
            <meshStandardMaterial color="#111827" roughness={0.92} />
          </mesh>
        </group>
      )}

      {/* Clean Plate Rack stack */}
      {station.type === 'plate_rack' &&
        Array.from({ length: Math.min(5, station.plateStack) }).map((_, idx) => (
          <group key={idx} position={[0, 0.89 + idx * 0.058, 0]}>
            <ItemVisual item={{ kind: 'plate', contents: [] }} />
          </group>
        ))}

      {/* Dirty Plate Return stack */}
      {station.type === 'plate_return' &&
        Array.from({ length: Math.min(5, station.plateStack) }).map((_, idx) => (
          <group key={idx} position={[0, 0.89 + idx * 0.058, 0]}>
            <ItemVisual item={{ kind: 'dirty_plate' }} />
          </group>
        ))}

      {/* Active item sitting on counter / board / stove / sink */}
      {station.item && (
        <group position={[0, station.type === 'stove' ? 0.99 : 0.92, 0]}>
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
        <ProgressBar3D progress={station.fireLevel} color="#ef4444" y={1.72} />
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
  const textures = useMemo(() => getProceduralTextures(), []);

  useFrame(() => {
    if (rotorRef.current) {
      rotorRef.current.rotation.y = -simRef.current.turntableAngle;
    }
  });

  return (
    <group position={[0, 0.44, 0]}>
      {/* Teal sculpted turntable base with brass trim collar */}
      <mesh receiveShadow castShadow position={[0, -0.1, 0]}>
        <cylinderGeometry args={[1.09, 1.18, 0.68, 32]} />
        <meshStandardMaterial
          color={KITCHEN_PALETTE.tealCabinet}
          roughness={0.34}
          metalness={0.08}
        />
      </mesh>
      <mesh position={[0, -0.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.18, 0.045, 8, 32]} />
        <meshStandardMaterial color="#e0b248" metalness={0.75} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.24, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.1, 0.032, 8, 32]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.78} roughness={0.22} />
      </mesh>

      {/* Rotating hand-painted honey-maple wooden turntable with inlaid mint arrows */}
      <group ref={rotorRef}>
        <mesh receiveShadow castShadow position={[0, 0.34, 0]}>
          <cylinderGeometry args={[1.08, 1.08, 0.16, 32]} />
          <meshStandardMaterial map={textures.turntableTop} roughness={0.48} />
        </mesh>

        {/* Sculpted polished brass central axle hub + sunrise medallion */}
        <mesh castShadow position={[0, 0.45, 0]}>
          <cylinderGeometry args={[0.175, 0.21, 0.11, 20]} />
          <meshStandardMaterial color="#e0b248" metalness={0.78} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.51, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.15, 20]} />
          <meshStandardMaterial
            map={textures.brassSunrise}
            metalness={0.62}
            roughness={0.26}
          />
        </mesh>

        {/* Four ceramic serving pads carrying live 3D items */}
        {pads.map((pad) => {
          const px = Math.cos(pad.baseAngle) * TURNTABLE_PAD_RADIUS;
          const pz = Math.sin(pad.baseAngle) * TURNTABLE_PAD_RADIUS;
          const isTargeted = targetedPads.includes(pad.index);
          return (
            <group key={pad.index} position={[px, 0.44, pz]}>
              <mesh receiveShadow castShadow>
                <cylinderGeometry args={[0.3, 0.32, 0.048, 20]} />
                <meshStandardMaterial
                  color={isTargeted ? '#fffef2' : KITCHEN_PALETTE.ivoryCounter}
                  emissive={isTargeted ? '#fde047' : '#000000'}
                  emissiveIntensity={isTargeted ? 0.35 : 0}
                  roughness={0.22}
                  metalness={0.05}
                />
              </mesh>
              {pad.item && (
                <group position={[0, 0.035, 0]}>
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
