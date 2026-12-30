import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { Group } from 'three';
import type { ThemeId } from '../game/types';
import { getProceduralTextures, scrollAnimatedTexture } from './proceduralTextures';

function VolcanicMineBackdrop() {
  const textures = useMemo(() => getProceduralTextures(), []);
  const cartRef = useRef<Group>(null);
  const embersRef = useRef<Group>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    scrollAnimatedTexture('lavaFlow', delta * 0.045, delta * 0.015);

    if (cartRef.current) {
      cartRef.current.position.x = -6.2 + Math.sin(t * 0.42) * 2.4;
      cartRef.current.rotation.z = Math.sin(t * 5) * 0.02;
    }
    if (embersRef.current) {
      embersRef.current.position.y = ((t * 0.65) % 4.5) - 2.8;
    }
  });

  const corners: [number, number][] = [
    [-4.95, -4.95],
    [4.95, -4.95],
    [-4.95, 4.95],
    [4.95, 4.95],
  ];

  return (
    <>
      <color attach="background" args={['#22172e']} />
      <fog attach="fog" args={['#22172e', 20, 44]} />

      {/* Lightweight rising glowing cavern ember motes */}
      <group ref={embersRef} position={[0, -2.0, 0]}>
        {[
          [-6.4, 0.5, -4.8],
          [6.8, 1.2, -3.6],
          [-6.2, 2.0, 3.8],
          [6.4, 0.8, 4.2],
          [-2.0, 1.6, -6.4],
          [2.8, 2.4, -6.0],
        ].map(([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]}>
            <octahedronGeometry args={[0.11, 0]} />
            <meshBasicMaterial color={i % 2 === 0 ? '#ffb703' : '#ff6b00'} />
          </mesh>
        ))}
      </group>

      {/* Forged iron anchor brackets & thick suspension chains */}
      {corners.map(([cx, cz], idx) => (
        <group key={idx} position={[cx, 0, cz]}>
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.32, 0.36, 0.22, 12]} />
            <meshStandardMaterial color="#374151" metalness={0.78} roughness={0.32} />
          </mesh>
          {[0, 1, 2, 3, 4, 5, 6].map((link) => (
            <mesh
              key={link}
              castShadow
              position={[0, 0.42 + link * 0.72, 0]}
              rotation={[0, link % 2 === 0 ? 0 : Math.PI / 2, 0]}
            >
              <torusGeometry args={[0.22, 0.078, 10, 18]} />
              <meshStandardMaterial color="#4b5563" metalness={0.76} roughness={0.3} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Basalt cavern floor with glowing flowing molten lava rivers */}
      <group position={[0, -4.2, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[56, 56]} />
          <meshStandardMaterial color="#1d1328" roughness={0.95} />
        </mesh>
        {[-6.4, -0.4, 6.0].map((z, i) => (
          <mesh key={i} rotation={[-Math.PI / 2, 0, 0.1 * (i - 1)]} position={[0, 0.06, z]}>
            <planeGeometry args={[52, 2.4]} />
            <meshStandardMaterial
              map={textures.lavaFlow}
              emissive="#ff5e00"
              emissiveMap={textures.lavaFlow}
              emissiveIntensity={1.15}
              roughness={0.35}
            />
          </mesh>
        ))}
      </group>

      {/* Dim plum faceted basalt spires & glowing 3-shard amber crystal clusters */}
      {[
        [-8.6, -2.0, -5.8, 2.3, 5.6],
        [8.6, -1.9, -5.2, 2.4, 5.8],
        [-8.9, -2.4, 4.4, 2.1, 4.5],
        [8.8, -2.2, 4.9, 2.1, 4.9],
        [-2.4, -2.3, -8.5, 2.7, 5.1],
        [3.6, -2.2, -8.6, 2.5, 5.3],
      ].map(([x, y, z, r, h], idx) => (
        <group key={idx} position={[x, y, z]}>
          <mesh receiveShadow>
            <cylinderGeometry args={[r * 0.62, r, h, 7]} />
            <meshStandardMaterial color="#38274a" roughness={0.86} />
          </mesh>
          <mesh position={[r * 0.48, -h * 0.15, 0.3]}>
            <cylinderGeometry args={[r * 0.35, r * 0.55, h * 0.65, 6]} />
            <meshStandardMaterial color="#2c1e3b" roughness={0.9} />
          </mesh>
          {/* Multi-shard glowing amber crystal cluster */}
          <group position={[0.15, h * 0.48, 0.18]}>
            <mesh rotation={[0.15, 0.5, 0.12]}>
              <octahedronGeometry args={[0.62, 0]} />
              <meshStandardMaterial
                color="#fbbf24"
                emissive="#f59e0b"
                emissiveIntensity={0.85}
                roughness={0.14}
              />
            </mesh>
            <mesh position={[0.42, -0.18, 0.25]} rotation={[0.4, 0.8, -0.45]}>
              <octahedronGeometry args={[0.36, 0]} />
              <meshStandardMaterial
                color="#fcd34d"
                emissive="#f59e0b"
                emissiveIntensity={0.75}
                roughness={0.16}
              />
            </mesh>
          </group>
        </group>
      ))}

      {/* Steel track rails & animated rolling ore cart */}
      <group position={[-6.2, -2.15, -7.2]}>
        {[-0.36, 0.36].map((z, i) => (
          <mesh key={i} position={[0, 0, z]}>
            <boxGeometry args={[8.5, 0.08, 0.08]} />
            <meshStandardMaterial color="#64748b" metalness={0.75} roughness={0.35} />
          </mesh>
        ))}
        {[-3.4, -2.2, -1.0, 0.2, 1.4, 2.6, 3.6].map((x, i) => (
          <mesh key={i} position={[x, -0.05, 0]}>
            <boxGeometry args={[0.24, 0.07, 1.05]} />
            <meshStandardMaterial color="#593620" roughness={0.85} />
          </mesh>
        ))}
      </group>
      <group ref={cartRef} position={[-6.2, -1.62, -7.2]}>
        <mesh>
          <boxGeometry args={[1.38, 0.72, 0.94]} />
          <meshStandardMaterial color="#64748b" metalness={0.62} roughness={0.38} />
        </mesh>
        <mesh position={[0, 0.44, 0]}>
          <dodecahedronGeometry args={[0.46, 0]} />
          <meshStandardMaterial
            color="#fbbf24"
            emissive="#f59e0b"
            emissiveIntensity={0.78}
            roughness={0.2}
          />
        </mesh>
        {[-0.45, 0.45].map((x) =>
          [-0.48, 0.48].map((z) => (
            <mesh key={`${x}-${z}`} position={[x, -0.4, z]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.16, 0.16, 0.08, 12]} />
              <meshStandardMaterial color="#1f2937" metalness={0.7} roughness={0.35} />
            </mesh>
          )),
        )}
      </group>
    </>
  );
}

function HotAirBalloonBackdrop() {
  const textures = useMemo(() => getProceduralTextures(), []);
  const cloudsRef = useRef<Group>(null);
  const distantBalloonRef = useRef<Group>(null);
  const streamersRef = useRef<Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (cloudsRef.current) {
      cloudsRef.current.position.x = Math.sin(t * 0.22) * 1.6;
    }
    if (distantBalloonRef.current) {
      distantBalloonRef.current.position.y = 2.4 + Math.sin(t * 0.85) * 0.38;
    }
    if (streamersRef.current) {
      streamersRef.current.rotation.y = Math.sin(t * 3.8) * 0.14;
    }
  });

  const ropeCorners: [number, number][] = [
    [-5.18, -5.18],
    [5.18, -5.18],
    [-5.18, 5.18],
    [5.18, 5.18],
  ];

  return (
    <>
      <color attach="background" args={['#f5bea0']} />
      <fog attach="fog" args={['#f5bea0', 26, 56]} />

      {/* Golden-hour peach & lavender sky dome */}
      <mesh>
        <sphereGeometry args={[46, 24, 18]} />
        <meshBasicMaterial map={textures.sunsetSky} side={THREE.BackSide} depthWrite={false} />
      </mesh>

      {/* Braided wicker outer gondola sitting cleanly beneath floor tiles */}
      <mesh position={[0, -0.54, 0]}>
        <boxGeometry args={[10.65, 0.88, 10.65]} />
        <meshStandardMaterial
          map={textures.wickerWeave}
          bumpMap={textures.wickerBump}
          bumpScale={0.045}
          roughness={0.78}
        />
      </mesh>
      {/* Woven wicker outer railing beams around all 4 sides */}
      {[
        [0, 0.08, -5.24, 10.7, 0.38, 0.28],
        [0, 0.08, 5.24, 10.7, 0.38, 0.28],
        [-5.24, 0.08, 0, 0.28, 0.38, 10.7],
        [5.24, 0.08, 0, 0.28, 0.38, 10.7],
      ].map(([x, y, z, w, h, d], idx) => (
        <mesh key={idx} castShadow position={[x, y, z]}>
          <boxGeometry args={[w, h, d]} />
          <meshStandardMaterial
            map={textures.wickerWeave}
            bumpMap={textures.wickerBump}
            bumpScale={0.04}
            roughness={0.76}
          />
        </mesh>
      ))}

      {/* Teal leather corner straps with polished brass rivets, rising ropes & sandbags */}
      {ropeCorners.map(([cx, cz], idx) => (
        <group key={idx} position={[cx, 0, cz]}>
          <mesh position={[0, -0.25, 0]}>
            <boxGeometry args={[0.48, 1.12, 0.48]} />
            <meshStandardMaterial color="#1d9a9e" roughness={0.44} />
          </mesh>
          {/* Brass rivets */}
          {[-0.35, 0.1].map((ry, rIdx) => (
            <mesh key={rIdx} position={[cx > 0 ? 0.25 : -0.25, ry, 0]}>
              <sphereGeometry args={[0.055, 8, 8]} />
              <meshStandardMaterial color="#e0b248" metalness={0.8} roughness={0.22} />
            </mesh>
          ))}
          {/* Thick rising corner ropes */}
          <mesh
            position={[cx * 0.14, 3.8, cz * 0.14]}
            rotation={[cz < 0 ? -0.18 : 0.18, 0, cx < 0 ? 0.18 : -0.18]}
          >
            <cylinderGeometry args={[0.095, 0.105, 8.6, 12]} />
            <meshStandardMaterial color="#c9a16d" roughness={0.84} />
          </mesh>
          {/* Hanging burlap sandbag with rope tie */}
          <group position={[cx * 0.08, -0.58, cz * 0.08]}>
            <mesh scale={[1, 1.18, 1]}>
              <sphereGeometry args={[0.34, 14, 12]} />
              <meshStandardMaterial color="#d8c098" roughness={0.82} />
            </mesh>
            <mesh position={[0, 0.34, 0]}>
              <torusGeometry args={[0.14, 0.04, 8, 14]} />
              <meshStandardMaterial color="#9a6b35" roughness={0.8} />
            </mesh>
          </group>
        </group>
      ))}

      {/* Fluttering coral streamers & hanging brass bell outside railing */}
      <group ref={streamersRef}>
        {ropeCorners.map(([cx, cz], idx) => (
          <mesh key={idx} position={[cx + 0.52, 1.45, cz]} rotation={[0, 0, -0.22]}>
            <boxGeometry args={[1.05, 0.16, 0.04]} />
            <meshStandardMaterial color="#fb7185" roughness={0.48} />
          </mesh>
        ))}
      </group>
      {/* Hanging brass bell on outer left rail clearly visible in frame */}
      <group position={[-5.55, 0.34, -1.8]}>
        <mesh>
          <coneGeometry args={[0.22, 0.32, 14]} />
          <meshStandardMaterial color="#e0b248" metalness={0.82} roughness={0.2} />
        </mesh>
        <mesh position={[0, -0.17, 0]}>
          <sphereGeometry args={[0.065, 10, 10]} />
          <meshStandardMaterial color="#b48120" metalness={0.8} roughness={0.25} />
        </mesh>
      </group>

      {/* Soft misty sunlit distant patchwork fields far below cloud break */}
      <group position={[0, -11.5, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[56, 56]} />
          <meshStandardMaterial color="#d9b99e" roughness={0.95} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-5, 0.05, 2]}>
          <planeGeometry args={[12, 10]} />
          <meshStandardMaterial color="#c9be93" roughness={0.95} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[7, 0.05, -5]}>
          <planeGeometry args={[11, 9]} />
          <meshStandardMaterial color="#e5c59c" roughness={0.95} />
        </mesh>
      </group>

      {/* Sculpted peach & lavender clouds drifting below */}
      <group ref={cloudsRef} position={[0, -4.4, 0]}>
        {[
          [-9.2, 0.2, -5.8, 2.8, '#ffe5d4'],
          [-2.8, -0.4, -8.5, 3.1, '#e8d4f8'],
          [6.8, 0.1, -6.4, 2.9, '#ffe2cc'],
          [-8.8, -0.2, 5.4, 3.0, '#e8d4f8'],
          [7.8, 0.3, 5.7, 3.2, '#ffead9'],
          [0.4, -0.8, 8.6, 3.3, '#e8d4f8'],
        ].map(([x, y, z, r, col], idx) => (
          <group key={idx} position={[x as number, y as number, z as number]}>
            <mesh>
              <sphereGeometry args={[r as number, 18, 14]} />
              <meshStandardMaterial color={col as string} roughness={0.92} />
            </mesh>
            <mesh position={[(r as number) * 0.68, -0.32, 0.4]}>
              <sphereGeometry args={[(r as number) * 0.72, 16, 12]} />
              <meshStandardMaterial color={col as string} roughness={0.92} />
            </mesh>
            <mesh position={[-(r as number) * 0.62, -0.38, -0.35]}>
              <sphereGeometry args={[(r as number) * 0.64, 14, 10]} />
              <meshStandardMaterial color={col as string} roughness={0.92} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Distant striped teal-and-gold hot-air balloon */}
      <group ref={distantBalloonRef} position={[9.6, 2.4, -9.2]} scale={1.0}>
        <mesh>
          <sphereGeometry args={[1.65, 22, 18]} />
          <meshStandardMaterial color="#1d9a9e" roughness={0.42} />
        </mesh>
        <mesh position={[0, 0.1, 0]}>
          <torusGeometry args={[1.62, 0.24, 12, 26]} />
          <meshStandardMaterial color="#f7c948" roughness={0.4} />
        </mesh>
        <mesh position={[0, -1.65, 0]}>
          <cylinderGeometry args={[0.52, 0.35, 0.55, 14]} />
          <meshStandardMaterial color="#fb7185" roughness={0.45} />
        </mesh>
        <mesh position={[0, -2.4, 0]}>
          <boxGeometry args={[0.72, 0.65, 0.72]} />
          <meshStandardMaterial map={textures.wickerWeave} roughness={0.8} />
        </mesh>
      </group>
    </>
  );
}

function PirateShipBackdrop() {
  const textures = useMemo(() => getProceduralTextures(), []);
  const wavesRef = useRef<Group>(null);
  const pennantRef = useRef<Group>(null);
  const fishRef = useRef<Group>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    scrollAnimatedTexture('oceanWaves', -delta * 0.09, delta * 0.03);

    if (wavesRef.current) {
      wavesRef.current.position.y = -1.36 + Math.sin(t * 1.7) * 0.12;
    }
    if (pennantRef.current) {
      pennantRef.current.rotation.y = Math.sin(t * 3.8) * 0.24;
    }
    if (fishRef.current) {
      fishRef.current.position.x = 2.0 + Math.sin(t * 0.8) * 2.2;
      fishRef.current.position.z = 7.4 + Math.cos(t * 0.8) * 0.6;
    }
  });

  return (
    <>
      <color attach="background" args={['#38bdf8']} />
      <fog attach="fog" args={['#56ccf2', 26, 56]} />

      {/* Sunny sky dome */}
      <mesh>
        <sphereGeometry args={[48, 24, 16]} />
        <meshBasicMaterial map={textures.sunnySky} side={THREE.BackSide} depthWrite={false} />
      </mesh>

      {/* Dark planked pirate ship hull cradling the kitchen */}
      <mesh receiveShadow position={[0, -0.62, 0]}>
        <boxGeometry args={[11.3, 1.08, 10.95]} />
        <meshStandardMaterial map={textures.darkHullPlanks} roughness={0.72} />
      </mesh>
      {/* Brass portholes along front hull */}
      {[-3.4, -1.2, 1.2, 3.4].map((x, idx) => (
        <group key={idx} position={[x, -0.58, 5.5]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.24, 0.055, 8, 18]} />
            <meshStandardMaterial color="#e0b248" metalness={0.78} roughness={0.22} />
          </mesh>
          <mesh>
            <circleGeometry args={[0.2, 14]} />
            <meshStandardMaterial color="#1e3a5f" roughness={0.12} />
          </mesh>
        </group>
      ))}

      {/* Pointed bow extending right + wooden bowsprit + sleepy seagull */}
      <mesh position={[6.9, -0.46, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[3.45, 3.3, 4]} />
        <meshStandardMaterial map={textures.darkHullPlanks} roughness={0.75} />
      </mesh>
      <mesh castShadow position={[8.65, 0.36, 0]} rotation={[0, 0, -1.24]}>
        <cylinderGeometry args={[0.14, 0.24, 3.9, 14]} />
        <meshStandardMaterial color="#6e4429" roughness={0.68} />
      </mesh>
      {/* Cute sleepy gull perched visibly on bow rail (Prompt 05) */}
      <group position={[6.75, 0.36, -0.25]}>
        <mesh castShadow scale={[1.2, 0.85, 0.85]}>
          <sphereGeometry args={[0.2, 12, 10]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.5} />
        </mesh>
        <mesh castShadow position={[0.18, 0.14, 0]}>
          <sphereGeometry args={[0.12, 10, 10]} />
          <meshStandardMaterial color="#ffffff" roughness={0.48} />
        </mesh>
        <mesh position={[0.31, 0.12, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <coneGeometry args={[0.045, 0.12, 6]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.4} />
        </mesh>
        <mesh position={[-0.04, 0.04, 0.15]} rotation={[0.2, 0, 0]}>
          <boxGeometry args={[0.22, 0.1, 0.04]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.55} />
        </mesh>
      </group>

      {/* Lashed wooden barrel under outer front rail */}
      <group position={[-4.2, -0.05, 5.75]} rotation={[0, 0.3, Math.PI / 2]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.36, 0.36, 0.85, 14]} />
          <meshStandardMaterial color="#7c4724" roughness={0.75} />
        </mesh>
        {[-0.25, 0.25].map((y, idx) => (
          <mesh key={idx} position={[0, y, 0]}>
            <cylinderGeometry args={[0.375, 0.375, 0.06, 14]} />
            <meshStandardMaterial color="#374151" metalness={0.7} roughness={0.35} />
          </mesh>
        ))}
      </group>

      {/* Raised stern deck (left side) with mast, furled sail, coral pennant, helm wheel & coiled rope */}
      <group position={[-6.45, 0.12, 0]}>
        <mesh receiveShadow>
          <boxGeometry args={[2.35, 1.28, 10.6]} />
          <meshStandardMaterial map={textures.darkHullPlanks} roughness={0.74} />
        </mesh>
        <mesh castShadow position={[-0.35, 3.2, 0]}>
          <cylinderGeometry args={[0.24, 0.35, 6.2, 16]} />
          <meshStandardMaterial color="#754729" roughness={0.68} />
        </mesh>
        <mesh castShadow position={[-0.35, 4.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.28, 0.28, 5.6, 16]} />
          <meshStandardMaterial color="#fbf4e4" roughness={0.62} />
        </mesh>
        <group ref={pennantRef} position={[-0.35, 6.0, 0]}>
          <mesh position={[-0.95, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <coneGeometry args={[0.34, 1.95, 4]} />
            <meshStandardMaterial color="#fb7185" roughness={0.46} />
          </mesh>
        </group>
        {/* Spoked ship's helm wheel */}
        <group position={[0.75, 1.28, 0]} rotation={[0, Math.PI / 2, 0]}>
          <mesh castShadow>
            <torusGeometry args={[0.52, 0.075, 10, 20]} />
            <meshStandardMaterial color="#b7793d" roughness={0.5} />
          </mesh>
          {[0, Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4].map((a, idx) => (
            <mesh key={idx} rotation={[0, 0, a]}>
              <cylinderGeometry args={[0.032, 0.032, 1.32, 8]} />
              <meshStandardMaterial color="#965e29" roughness={0.55} />
            </mesh>
          ))}
          <mesh>
            <cylinderGeometry args={[0.12, 0.12, 0.12, 14]} />
            <meshStandardMaterial color="#e0b248" metalness={0.78} roughness={0.22} />
          </mesh>
        </group>
        {/* Coiled maritime rope & brass compass */}
        <mesh position={[0.45, 0.72, 2.8]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.35, 0.09, 10, 18]} />
          <meshStandardMaterial color="#d4b078" roughness={0.85} />
        </mesh>
      </group>

      {/* Animated layered turquoise waves + scalloped bow foam + swimming school of fish */}
      <group ref={wavesRef} position={[0, -1.36, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[68, 68]} />
          <meshStandardMaterial
            map={textures.oceanWaves}
            roughness={0.2}
            metalness={0.08}
          />
        </mesh>
        {/* Scalloped white bow foam arc */}
        {[
          [8.1, 0.14, -2.0, 0.95],
          [8.6, 0.16, -0.9, 1.05],
          [8.9, 0.18, 0, 1.15],
          [8.6, 0.16, 0.9, 1.05],
          [8.1, 0.14, 2.0, 0.95],
          [-6.5, 0.12, -6.5, 0.85],
          [-2.0, 0.12, 6.8, 0.9],
        ].map(([x, y, z, r], i) => (
          <mesh key={i} position={[x, y, z]} scale={[1.55, 0.25, 1.15]}>
            <sphereGeometry args={[r, 14, 10]} />
            <meshStandardMaterial color="#f0fdfa" roughness={0.4} />
          </mesh>
        ))}

        {/* Small school of bright reef fish visible in calmer water */}
        <group ref={fishRef} position={[2.0, 0.06, 7.4]}>
          {[
            [0, 0, 0],
            [-0.45, 0, 0.35],
            [-0.65, 0, -0.25],
          ].map(([fx, fy, fz], idx) => (
            <mesh key={idx} position={[fx, fy, fz]} scale={[1.4, 0.3, 0.65]}>
              <sphereGeometry args={[0.18, 10, 8]} />
              <meshStandardMaterial color="#fb923c" roughness={0.35} />
            </mesh>
          ))}
        </group>
      </group>
    </>
  );
}

export function EnvironmentThemes({ theme }: { theme: ThemeId }) {
  switch (theme) {
    case 'volcanic':
      return <VolcanicMineBackdrop />;
    case 'balloon':
      return <HotAirBalloonBackdrop />;
    case 'pirate':
      return <PirateShipBackdrop />;
  }
}
