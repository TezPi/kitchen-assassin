import { RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Group } from 'three';
import { LEVELS } from '../game/recipes';
import type { SaveProgressMap } from '../game/storage';
import type { LevelId } from '../game/types';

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
      <mesh castShadow position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.12, 0.17, 0.7, 8]} />
        <meshStandardMaterial color="#7a4c2d" roughness={0.78} />
      </mesh>
      <mesh castShadow position={[0, 0.9, 0]}>
        <sphereGeometry args={[0.52, 14, 12]} />
        <meshStandardMaterial color={color} roughness={0.68} />
      </mesh>
      <mesh castShadow position={[0.28, 0.74, 0.18]}>
        <sphereGeometry args={[0.32, 12, 10]} />
        <meshStandardMaterial color={color} roughness={0.68} />
      </mesh>
    </group>
  );
}

function FoodTruck({ targetPos }: { targetPos: [number, number, number] }) {
  const truckRef = useRef<Group>(null);

  useFrame((state, delta) => {
    if (!truckRef.current) return;
    const t = Math.min(1, delta * 3.8);
    const cur = truckRef.current.position;
    const targetX = targetPos[0];
    const targetY = targetPos[1] + 0.38;
    const targetZ = targetPos[2] + 0.55;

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

    // Gentle idle engine bounce
    truckRef.current.position.y += Math.sin(state.clock.elapsedTime * 7) * 0.015;
  });

  return (
    <group ref={truckRef} position={[-4.6, 0.58, 2.75]} rotation={[0, 0.85, 0]}>
      {/* Chunky yellow-and-white food truck body */}
      <RoundedBox castShadow position={[0, 0.36, 0]} args={[0.92, 0.55, 1.48]} radius={0.14}>
        <meshStandardMaterial color="#f7c948" roughness={0.35} />
      </RoundedBox>
      <RoundedBox castShadow position={[0, 0.68, -0.05]} args={[0.88, 0.34, 1.32]} radius={0.1}>
        <meshStandardMaterial color="#fffdf7" roughness={0.4} />
      </RoundedBox>
      {/* Striped teal serving awning */}
      <mesh castShadow position={[0.52, 0.68, -0.08]} rotation={[0, 0, -0.42]}>
        <boxGeometry args={[0.38, 0.06, 0.78]} />
        <meshStandardMaterial color="#1d9a9e" roughness={0.45} />
      </mesh>
      {/* Brass sunrise emblem on nose */}
      <mesh position={[0, 0.38, 0.76]}>
        <cylinderGeometry args={[0.11, 0.11, 0.04, 16]} />
        <meshStandardMaterial color="#d4a441" metalness={0.7} roughness={0.25} />
      </mesh>
      {/* Rounded glowing headlights */}
      {[-0.27, 0.27].map((x, idx) => (
        <mesh key={idx} position={[x, 0.33, 0.75]}>
          <sphereGeometry args={[0.09, 12, 10]} />
          <meshStandardMaterial color="#fff8c5" emissive="#fde047" emissiveIntensity={0.65} />
        </mesh>
      ))}
      {/* Four chunky wheels with teal hubcaps */}
      {[
        [-0.48, 0.16, 0.44],
        [0.48, 0.16, 0.44],
        [-0.48, 0.16, -0.44],
        [0.48, 0.16, -0.44],
      ].map(([x, y, z], idx) => (
        <group key={idx} position={[x, y, z]} rotation={[0, 0, Math.PI / 2]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.2, 0.2, 0.14, 16]} />
            <meshStandardMaterial color="#1e293b" roughness={0.7} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.1, 0.1, 0.16, 14]} />
            <meshStandardMaterial color="#1d9a9e" roughness={0.35} />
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
      bladesRef.current.rotation.z -= delta * 1.1;
    }
  });
  return (
    <group position={position}>
      <mesh castShadow position={[0, 0.85, 0]}>
        <cylinderGeometry args={[0.32, 0.48, 1.7, 10]} />
        <meshStandardMaterial color="#fbf4e4" roughness={0.6} />
      </mesh>
      <mesh castShadow position={[0, 1.85, 0]}>
        <coneGeometry args={[0.42, 0.55, 10]} />
        <meshStandardMaterial color="#dc2626" roughness={0.5} />
      </mesh>
      <group ref={bladesRef} position={[0, 1.45, 0.42]}>
        {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((a, idx) => (
          <mesh key={idx} rotation={[0, 0, a]} position={[0, 0, 0]}>
            <boxGeometry args={[0.16, 1.4, 0.05]} />
            <meshStandardMaterial color="#d4a441" roughness={0.5} />
          </mesh>
        ))}
      </group>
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
  useFrame((state) => {
    if (ringRef.current) {
      const s = selected ? 1.08 + Math.sin(state.clock.elapsedTime * 5) * 0.08 : 1;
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
      {/* Interactive brass route medallion */}
      <group ref={ringRef}>
        <mesh castShadow receiveShadow position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.78, 0.85, 0.18, 24]} />
          <meshStandardMaterial
            color={selected ? '#f7c948' : '#fbf4e4'}
            emissive={selected ? '#f59e0b' : '#000000'}
            emissiveIntensity={selected ? 0.35 : 0}
            roughness={0.35}
          />
        </mesh>
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[0.58, 0.58, 0.04, 24]} />
          <meshStandardMaterial color={accentColor} roughness={0.45} />
        </mesh>
      </group>

      {/* Cream marker flag */}
      <mesh castShadow position={[-0.52, 0.82, -0.35]}>
        <cylinderGeometry args={[0.045, 0.045, 1.5, 10]} />
        <meshStandardMaterial color="#d4a441" metalness={0.65} roughness={0.3} />
      </mesh>
      <RoundedBox castShadow position={[-0.1, 1.25, -0.35]} args={[0.85, 0.52, 0.08]} radius={0.04}>
        <meshStandardMaterial color="#fff9eb" roughness={0.42} />
      </RoundedBox>

      {/* Earned star pips hovering cleanly over pedestal */}
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[(i - 1) * 0.32, 0.58, -0.78]} rotation={[0, 0.4, 0]}>
          <octahedronGeometry args={[0.13, 0]} />
          <meshStandardMaterial
            color={i < stars ? '#facc15' : '#64748b'}
            emissive={i < stars ? '#eab308' : '#000000'}
            emissiveIntensity={i < stars ? 0.6 : 0}
            roughness={0.28}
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
  const activeDef = LEVELS.find((l) => l.id === selectedLevel) ?? LEVELS[0];

  return (
    <>
      <color attach="background" args={['#5cc5f2']} />
      <ambientLight intensity={0.85} />
      <directionalLight
        castShadow
        position={[9, 16, 10]}
        intensity={1.55}
        color="#fff6e0"
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-8, 6, -6]} intensity={0.42} color="#c4f1f9" />

      {/* Glossy sky-blue water base */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.35, 0]}>
        <planeGeometry args={[48, 48]} />
        <meshStandardMaterial color="#38bdf8" roughness={0.22} metalness={0.08} />
      </mesh>

      <group position={[0.4, 0, -1.65]}>
        {/* Island 1: Felt-like green Market Meadow (1-1) */}
      <RoundedBox receiveShadow castShadow position={[-4.5, -0.15, 2.2]} args={[5.4, 0.72, 4.8]} radius={0.35}>
        <meshStandardMaterial color="#67c259" roughness={0.86} />
      </RoundedBox>

      {/* Arched wooden bridge between 1-1 and 1-2 */}
      <group position={[-1.9, 0.2, 1.1]} rotation={[0, -0.42, 0]}>
        <RoundedBox castShadow receiveShadow args={[2.3, 0.24, 1.1]} radius={0.06}>
          <meshStandardMaterial color="#b7793d" roughness={0.72} />
        </RoundedBox>
        {[-0.48, 0.48].map((z, idx) => (
          <mesh key={idx} castShadow position={[0, 0.24, z]}>
            <boxGeometry args={[2.1, 0.14, 0.1]} />
            <meshStandardMaterial color="#8f5829" roughness={0.75} />
          </mesh>
        ))}
      </group>

      {/* Island 2: Pink Blossom Grove (1-2) */}
      <RoundedBox receiveShadow castShadow position={[0.4, -0.08, 0.0]} args={[4.8, 0.76, 4.4]} radius={0.35}>
        <meshStandardMaterial color="#73cc60" roughness={0.86} />
      </RoundedBox>

      {/* Island 3: Purple-grey Terraced Cliff + Mint Portal (1-5) */}
      <RoundedBox receiveShadow castShadow position={[2.8, 0.28, -3.1]} args={[5.2, 1.55, 4.4]} radius={0.32}>
        <meshStandardMaterial color="#7b6f93" roughness={0.82} />
      </RoundedBox>
      <RoundedBox receiveShadow position={[2.8, 1.0, -3.1]} args={[4.6, 0.2, 3.8]} radius={0.18}>
        <meshStandardMaterial color="#58b35e" roughness={0.86} />
      </RoundedBox>

      {/* Glowing mint portal framed by stone arch behind 1-5 */}
      <group position={[3.6, 2.0, -4.2]} rotation={[0, -0.3, 0]}>
        <mesh castShadow>
          <torusGeometry args={[1.05, 0.24, 10, 20, Math.PI]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.2, 0]}>
          <circleGeometry args={[0.85, 24]} />
          <meshStandardMaterial
            color="#7ae3c7"
            emissive="#34d399"
            emissiveIntensity={0.9}
            roughness={0.2}
          />
        </mesh>
      </group>

      {/* Continuous S-shaped ochre road pads connecting landmarks */}
      {[
        [-4.5, 0.22, 2.2, 0],
        [-3.2, 0.22, 1.7, -0.4],
        [-0.7, 0.31, 0.6, -0.45],
        [0.4, 0.31, 0.1, 0.2],
        [1.5, 0.52, -1.2, 0.55],
        [2.3, 0.85, -2.3, 0.5],
      ].map(([x, y, z, rot], idx) => (
        <mesh key={idx} receiveShadow position={[x, y, z]} rotation={[0, rot, 0]}>
          <cylinderGeometry args={[0.68, 0.72, 0.06, 18]} />
          <meshStandardMaterial color="#e0b36a" roughness={0.78} />
        </mesh>
      ))}

      {/* Cotton-ball trees in vibrant tabletop clusters */}
      <CottonTree position={[-6.1, 0.2, 1.0]} color="#ea580c" scale={1.1} />
      <CottonTree position={[-5.7, 0.2, 3.6]} color="#0d9488" scale={0.95} />
      <CottonTree position={[-1.0, 0.28, -1.3]} color="#ec4899" scale={1.15} />
      <CottonTree position={[1.9, 0.28, 1.4]} color="#f472b6" scale={1.0} />
      <CottonTree position={[2.2, 0.28, -0.9]} color="#10b981" scale={0.9} />
      <CottonTree position={[0.9, 1.1, -4.1]} color="#d946ef" scale={1.05} />
      <CottonTree position={[4.7, 1.1, -2.4]} color="#ea580c" scale={0.95} />

      {/* Miniature windmill on the market meadow */}
      <SpinningWindmill position={[-6.1, 0.2, 2.7]} />

      {/* Interactive level flags */}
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

        {/* Chunky yellow-and-white food truck driving between selected stops */}
        <FoodTruck targetPos={activeDef.overworldPos} />
      </group>
    </>
  );
}
