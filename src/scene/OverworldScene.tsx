import { RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import type { Group } from 'three';
import { LEVELS } from '../game/recipes';
import type { SaveProgressMap } from '../game/storage';
import type { LevelId } from '../game/types';
import { StudioLighting } from './StudioLighting';
import { getProceduralTextures, scrollAnimatedTexture } from './proceduralTextures';

function CottonTree({
  position,
  color,
  scale = 1,
}: {
  position: [number, number, number];
  color: string;
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh castShadow position={[0, 0.34, 0]}>
        <cylinderGeometry args={[0.11, 0.18, 0.68, 10]} />
        <meshStandardMaterial color="#7a4c2d" roughness={0.76} />
      </mesh>
      <mesh castShadow position={[0, 0.92, 0]}>
        <sphereGeometry args={[0.52, 14, 12]} />
        <meshStandardMaterial color={color} roughness={0.62} />
      </mesh>
      <mesh castShadow position={[0.28, 0.74, 0.18]}>
        <sphereGeometry args={[0.34, 12, 10]} />
        <meshStandardMaterial color={color} roughness={0.62} />
      </mesh>
      <mesh castShadow position={[-0.24, 0.76, -0.14]}>
        <sphereGeometry args={[0.3, 10, 10]} />
        <meshStandardMaterial color={color} roughness={0.64} />
      </mesh>
    </group>
  );
}

function FoodTruck({ targetPos }: { targetPos: [number, number, number] }) {
  const truckRef = useRef<Group>(null);
  const textures = useMemo(() => getProceduralTextures(), []);

  useFrame((state, delta) => {
    if (!truckRef.current) return;
    const t = Math.min(1, delta * 3.8);
    const cur = truckRef.current.position;
    const targetX = targetPos[0];
    const targetY = targetPos[1] + 0.14;
    const targetZ = targetPos[2] + 0.65;

    const dx = targetX - cur.x;
    const dz = targetZ - cur.z;
    cur.x += dx * t;
    cur.y += (targetY - cur.y) * t;
    cur.z += dz * t;

    if (Math.hypot(dx, dz) > 0.05) {
      const desiredAngle = Math.atan2(dx, dz);
      let diff = desiredAngle - truckRef.current.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      truckRef.current.rotation.y += diff * Math.min(1, delta * 6);
    }

    truckRef.current.position.y += Math.sin(state.clock.elapsedTime * 7.5) * 0.012;
  });

  return (
    <group ref={truckRef} position={[-4.5, 0.35, 2.85]} rotation={[0, 0.85, 0]}>
      {/* Ground contact shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <planeGeometry args={[1.25, 1.85]} />
        <meshBasicMaterial color="#1f1526" transparent opacity={0.28} depthWrite={false} />
      </mesh>

      {/* Satin-plastic yellow lower chassis */}
      <RoundedBox castShadow position={[0, 0.38, 0]} args={[0.96, 0.54, 1.54]} radius={0.12} smoothness={1}>
        <meshStandardMaterial color="#f7c948" roughness={0.26} metalness={0.08} />
      </RoundedBox>
      {/* Cream upper cab */}
      <RoundedBox castShadow position={[0, 0.74, -0.06]} args={[0.9, 0.38, 1.36]} radius={0.09} smoothness={1}>
        <meshStandardMaterial color="#fffdf7" roughness={0.3} />
      </RoundedBox>
      {/* Glossy windshield glass */}
      <mesh position={[0, 0.7, 0.625]}>
        <boxGeometry args={[0.72, 0.24, 0.04]} />
        <meshStandardMaterial color="#7dd3fc" roughness={0.14} metalness={0.22} />
      </mesh>
      {/* Serving counter window on right side */}
      <mesh position={[0.46, 0.68, -0.1]}>
        <boxGeometry args={[0.04, 0.24, 0.68]} />
        <meshStandardMaterial color="#1e293b" roughness={0.4} />
      </mesh>
      {/* Teal & cream striped serving awning */}
      <mesh castShadow position={[0.58, 0.8, -0.1]} rotation={[0, 0, -0.38]}>
        <boxGeometry args={[0.42, 0.06, 0.84]} />
        <meshStandardMaterial map={textures.stripedAwning} roughness={0.45} />
      </mesh>
      {/* Chrome front bumper */}
      <RoundedBox position={[0, 0.19, 0.79]} args={[0.88, 0.11, 0.12]} radius={0.04} smoothness={1}>
        <meshStandardMaterial color="#e2e8f0" metalness={0.82} roughness={0.2} />
      </RoundedBox>
      {/* Polished brass sunrise badge on front nose */}
      <mesh position={[0, 0.41, 0.78]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.13, 0.13, 0.035, 16]} />
        <meshStandardMaterial map={textures.brassSunrise} metalness={0.68} roughness={0.22} />
      </mesh>
      {/* Rounded glowing headlights */}
      {[-0.29, 0.29].map((x, idx) => (
        <mesh key={idx} position={[x, 0.36, 0.77]}>
          <sphereGeometry args={[0.095, 12, 10]} />
          <meshStandardMaterial color="#fff8c5" emissive="#fde047" emissiveIntensity={0.8} />
        </mesh>
      ))}
      {/* Trailing toybox dust puffs behind rear wheels */}
      <mesh position={[-0.22, 0.14, -1.05]}>
        <sphereGeometry args={[0.16, 10, 8]} />
        <meshStandardMaterial color="#fff9eb" transparent opacity={0.8} roughness={0.8} />
      </mesh>
      <mesh position={[0.16, 0.12, -1.28]}>
        <sphereGeometry args={[0.11, 10, 8]} />
        <meshStandardMaterial color="#fff9eb" transparent opacity={0.62} roughness={0.8} />
      </mesh>
      {/* Four chunky wheels with teal hubcaps */}
      {[
        [-0.5, 0.18, 0.45],
        [0.5, 0.18, 0.45],
        [-0.5, 0.18, -0.45],
        [0.5, 0.18, -0.45],
      ].map(([x, y, z], idx) => (
        <group key={idx} position={[x, y, z]} rotation={[0, 0, Math.PI / 2]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.21, 0.21, 0.15, 16]} />
            <meshStandardMaterial color="#1e293b" roughness={0.68} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.11, 0.11, 0.17, 14]} />
            <meshStandardMaterial color="#1d9a9e" roughness={0.28} metalness={0.12} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function SpinningWindmill({ position }: { position: [number, number, number] }) {
  const bladesRef = useRef<Group>(null);
  useFrame((_, delta) => {
    if (bladesRef.current) {
      bladesRef.current.rotation.z -= delta * 1.15;
    }
  });
  return (
    <group position={position}>
      <mesh castShadow position={[0, 0.85, 0]}>
        <cylinderGeometry args={[0.32, 0.5, 1.75, 12]} />
        <meshStandardMaterial color="#fbf4e4" roughness={0.58} />
      </mesh>
      <mesh castShadow position={[0, 1.9, 0]}>
        <coneGeometry args={[0.45, 0.62, 12]} />
        <meshStandardMaterial color="#dc2626" roughness={0.46} />
      </mesh>
      <group ref={bladesRef} position={[0, 1.48, 0.44]}>
        <mesh>
          <cylinderGeometry args={[0.09, 0.09, 0.12, 12]} />
          <meshStandardMaterial color="#e0b248" metalness={0.75} roughness={0.24} />
        </mesh>
        {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((a, idx) => (
          <group key={idx} rotation={[0, 0, a]}>
            <mesh position={[0, 0.42, 0]}>
              <boxGeometry args={[0.06, 0.86, 0.04]} />
              <meshStandardMaterial color="#7c4724" roughness={0.7} />
            </mesh>
            <mesh position={[0.1, 0.48, 0.02]}>
              <boxGeometry args={[0.16, 0.66, 0.02]} />
              <meshStandardMaterial color="#fff9eb" roughness={0.55} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

function TurningWaterwheel({ position }: { position: [number, number, number] }) {
  const wheelRef = useRef<Group>(null);
  useFrame((_, delta) => {
    if (wheelRef.current) {
      wheelRef.current.rotation.x += delta * 1.4;
    }
  });
  return (
    <group ref={wheelRef} position={position}>
      <mesh rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.46, 0.065, 8, 16]} />
        <meshStandardMaterial color="#8f5829" roughness={0.7} />
      </mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <mesh key={i} position={[0, Math.cos(a) * 0.46, Math.sin(a) * 0.46]} rotation={[a, 0, 0]}>
            <boxGeometry args={[0.24, 0.13, 0.05]} />
            <meshStandardMaterial color="#b7793d" roughness={0.72} />
          </mesh>
        );
      })}
    </group>
  );
}

function LevelFlagNode({
  levelId,
  position,
  selected,
  stars,
  onSelect,
}: {
  levelId: LevelId;
  position: [number, number, number];
  selected: boolean;
  stars: number;
  onSelect: (id: LevelId) => void;
}) {
  const ringRef = useRef<Group>(null);
  const textures = useMemo(() => getProceduralTextures(), []);

  useFrame((state) => {
    if (ringRef.current) {
      const s = selected ? 1.09 + Math.sin(state.clock.elapsedTime * 5) * 0.08 : 1;
      ringRef.current.scale.set(s, 1, s);
    }
  });

  const accentColor =
    levelId === '1-1' ? '#f97316' : levelId === '1-2' ? '#ec4899' : '#14b8a6';

  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(levelId);
      }}
    >
      <group ref={ringRef}>
        <mesh castShadow receiveShadow position={[0, 0.07, 0]}>
          <cylinderGeometry args={[0.8, 0.88, 0.14, 24]} />
          <meshStandardMaterial
            color={selected ? '#f7c948' : '#fbf4e4'}
            emissive={selected ? '#f59e0b' : '#000000'}
            emissiveIntensity={selected ? 0.35 : 0}
            roughness={0.28}
            metalness={0.1}
          />
        </mesh>
        <mesh position={[0, 0.15, 0]}>
          <cylinderGeometry args={[0.58, 0.58, 0.04, 24]} />
          <meshStandardMaterial color={accentColor} roughness={0.4} />
        </mesh>
      </group>

      {/* Polished brass flagpole & numbered cream flag ("1-1", "1-2", "1-5") */}
      <mesh castShadow position={[-0.58, 0.82, -0.36]}>
        <cylinderGeometry args={[0.045, 0.05, 1.55, 10]} />
        <meshStandardMaterial color="#e0b248" metalness={0.75} roughness={0.24} />
      </mesh>
      <mesh position={[-0.58, 1.62, -0.36]}>
        <sphereGeometry args={[0.08, 10, 10]} />
        <meshStandardMaterial color="#f7c948" metalness={0.75} roughness={0.22} />
      </mesh>
      {/* Flag board with crisp navy numeral facing the camera */}
      <mesh castShadow position={[-0.08, 1.28, -0.36]}>
        <boxGeometry args={[0.96, 0.6, 0.08]} />
        <meshStandardMaterial color="#fff9eb" roughness={0.4} />
      </mesh>
      <mesh position={[-0.08, 1.28, -0.315]}>
        <planeGeometry args={[0.92, 0.56]} />
        <meshStandardMaterial map={textures.flagLabels[levelId]} roughness={0.42} />
      </mesh>

      {/* Floating star gems */}
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[(i - 1) * 0.34, 0.56, -0.82]} rotation={[0, 0.4, 0]}>
          <octahedronGeometry args={[0.14, 0]} />
          <meshStandardMaterial
            color={i < stars ? '#facc15' : '#94a3b8'}
            emissive={i < stars ? '#eab308' : '#000000'}
            emissiveIntensity={i < stars ? 0.65 : 0}
            roughness={0.24}
            metalness={0.25}
          />
        </mesh>
      ))}
    </group>
  );
}

interface OverworldSceneProps {
  selectedLevel: LevelId;
  progress: SaveProgressMap;
  onSelectLevel: (id: LevelId) => void;
}

export function OverworldScene({
  selectedLevel,
  progress,
  onSelectLevel,
}: OverworldSceneProps) {
  const textures = useMemo(() => getProceduralTextures(), []);
  const activeDef = LEVELS.find((l) => l.id === selectedLevel) ?? LEVELS[0];

  useFrame((_, delta) => {
    scrollAnimatedTexture('oceanWaves', delta * 0.03);
  });

  return (
    <>
      <color attach="background" args={['#5cc5f2']} />
      <StudioLighting theme="overworld" />

      {/* Glossy animated sky-blue stream base (seamless across widened shadow frustum) */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.35, 0]}>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial
          map={textures.oceanWaves}
          color="#67d5f7"
          roughness={0.32}
          metalness={0.05}
        />
      </mesh>

      <group position={[0.45, 0, -0.55]}>
        {/* Stepping stones near riverbanks */}
        {[
          [-2.2, -0.26, 2.7],
          [-1.5, -0.26, 2.3],
          [-0.9, -0.26, 1.9],
          [2.7, -0.26, 0.2],
          [3.1, -0.26, -0.5],
        ].map(([x, y, z], idx) => (
          <mesh key={idx} receiveShadow position={[x, y, z]}>
            <cylinderGeometry args={[0.26, 0.3, 0.14, 10]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.72} />
          </mesh>
        ))}

        {/* Island 1: Felt-textured green Market Meadow (exact top at y = 0.20) */}
        <RoundedBox receiveShadow castShadow position={[-4.5, -0.32, 2.2]} args={[5.6, 0.52, 5.0]} radius={0.18} smoothness={1}>
          <meshStandardMaterial color="#8f5d38" roughness={0.85} />
        </RoundedBox>
        <RoundedBox receiveShadow castShadow position={[-4.5, -0.01, 2.2]} args={[5.45, 0.42, 4.85]} radius={0.14} smoothness={1}>
          <meshStandardMaterial map={textures.feltGrass} roughness={0.88} />
        </RoundedBox>

        {/* Miniature red timber gate near meadow */}
        <group position={[-3.05, 0.21, 1.55]} rotation={[0, -0.45, 0]}>
          {[-0.45, 0.45].map((x, idx) => (
            <mesh key={idx} castShadow position={[x, 0.35, 0]}>
              <cylinderGeometry args={[0.06, 0.07, 0.72, 8]} />
              <meshStandardMaterial color="#dc2626" roughness={0.5} />
            </mesh>
          ))}
          <mesh castShadow position={[0, 0.68, 0]}>
            <boxGeometry args={[1.18, 0.12, 0.14]} />
            <meshStandardMaterial color="#dc2626" roughness={0.5} />
          </mesh>
        </group>

        {/* Arched plank wooden bridge + turning waterwheel */}
        <group position={[-1.85, 0.22, 1.1]} rotation={[0, -0.44, 0]}>
          <RoundedBox castShadow receiveShadow args={[1.75, 0.22, 1.1]} radius={0.05} smoothness={1}>
            <meshStandardMaterial map={textures.darkHullPlanks} roughness={0.68} />
          </RoundedBox>
          {[-0.48, 0.48].map((z, idx) => (
            <mesh key={idx} castShadow position={[0, 0.22, z]}>
              <boxGeometry args={[1.65, 0.13, 0.1]} />
              <meshStandardMaterial color="#8f5829" roughness={0.72} />
            </mesh>
          ))}
        </group>
        <TurningWaterwheel position={[-1.75, 0.02, 1.98]} />

        {/* Island 2: Pink Blossom Grove (exact top at y = 0.27) */}
        <RoundedBox receiveShadow castShadow position={[0.4, -0.25, 0.0]} args={[5.0, 0.58, 4.6]} radius={0.18} smoothness={1}>
          <meshStandardMaterial color="#8c5f3f" roughness={0.85} />
        </RoundedBox>
        <RoundedBox receiveShadow castShadow position={[0.4, 0.06, 0.0]} args={[4.82, 0.42, 4.42]} radius={0.14} smoothness={1}>
          <meshStandardMaterial map={textures.feltGrass} color="#8fe079" roughness={0.88} />
        </RoundedBox>

        {/* Island 3: Purple-grey Terraced Cliff + Mint Portal (exact top at y = 1.12) */}
        <RoundedBox receiveShadow castShadow position={[2.8, 0.24, -3.1]} args={[5.35, 1.56, 4.55]} radius={0.22} smoothness={1}>
          <meshStandardMaterial color="#7b6f93" roughness={0.8} />
        </RoundedBox>
        <RoundedBox receiveShadow position={[2.8, 1.0, -3.1]} args={[4.75, 0.24, 3.95]} radius={0.1} smoothness={1}>
          <meshStandardMaterial map={textures.feltGrass} color="#68c76c" roughness={0.86} />
        </RoundedBox>

        {/* Stone arch & glowing mint portal behind 1-5 (cleanly framed in viewport) */}
        <group position={[3.5, 1.98, -4.15]} rotation={[0, -0.25, 0]}>
          <mesh castShadow>
            <torusGeometry args={[0.96, 0.23, 10, 20, Math.PI]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.76} />
          </mesh>
          <mesh position={[0, 0.16, 0]}>
            <circleGeometry args={[0.78, 24]} />
            <meshStandardMaterial
              color="#7ae3c7"
              emissive="#2dd4bf"
              emissiveIntensity={1.05}
              roughness={0.2}
            />
          </mesh>
        </group>

        {/* Continuous S-shaped ochre road sitting cleanly ON TOP of every island */}
        {[
          [-4.5, 0.23, 2.2, 0],
          [-3.7, 0.23, 1.85, -0.4],
          [-2.95, 0.23, 1.55, -0.42],
          [-0.8, 0.3, 0.55, -0.44],
          [-0.15, 0.3, 0.25, -0.25],
          [0.4, 0.3, 0.0, 0.2],
          [1.0, 0.32, -0.65, 0.5],
          [1.55, 0.58, -1.25, 0.55],
          [2.1, 0.92, -2.0, 0.52],
          [2.5, 1.15, -2.55, 0.4],
        ].map(([x, y, z, rot], idx) => (
          <mesh key={idx} receiveShadow position={[x, y, z]} rotation={[0, rot, 0]}>
            <cylinderGeometry args={[0.62, 0.66, 0.055, 18]} />
            <meshStandardMaterial map={textures.overworldRoad} roughness={0.76} />
          </mesh>
        ))}

        {/* Two unnumbered brass route studs between 1-2 and 1-5 (Prompt 06) */}
        {[
          [1.28, 0.42, -0.92],
          [1.86, 0.76, -1.68],
        ].map(([x, y, z], idx) => (
          <mesh key={idx} castShadow position={[x, y, z]}>
            <cylinderGeometry args={[0.18, 0.22, 0.1, 14]} />
            <meshStandardMaterial color="#e0b248" metalness={0.76} roughness={0.22} />
          </mesh>
        ))}

        {/* Cotton-ball trees in vibrant tabletop clusters */}
        <CottonTree position={[-6.1, 0.21, 1.0]} color="#ea580c" scale={1.1} />
        <CottonTree position={[-5.7, 0.21, 3.55]} color="#0d9488" scale={0.95} />
        <CottonTree position={[-1.0, 0.28, -1.25]} color="#ec4899" scale={1.12} />
        <CottonTree position={[1.9, 0.28, 1.35]} color="#f472b6" scale={1.0} />
        <CottonTree position={[2.15, 0.28, -0.9]} color="#10b981" scale={0.9} />
        <CottonTree position={[0.95, 1.12, -4.0]} color="#d946ef" scale={1.02} />
        <CottonTree position={[4.65, 1.12, -2.35]} color="#ea580c" scale={0.94} />

        {/* Spinning windmill on market meadow */}
        <SpinningWindmill position={[-6.1, 0.21, 2.7]} />

        {/* Interactive level flags with crisp navy numerals */}
        {LEVELS.map((level) => (
          <LevelFlagNode
            key={level.id}
            levelId={level.id}
            position={level.overworldPos}
            selected={selectedLevel === level.id}
            stars={progress[level.id]?.stars ?? 0}
            onSelect={onSelectLevel}
          />
        ))}

        {/* Detailed yellow-and-white food truck */}
        <FoodTruck targetPos={activeDef.overworldPos} />
      </group>
    </>
  );
}
