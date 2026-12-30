import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Group } from 'three';
import type { ThemeId } from '../game/types';

function VolcanicMineBackdrop() {
  const lavaRef = useRef<Group>(null);
  const cartRef = useRef<Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (lavaRef.current) {
      lavaRef.current.position.y = -4.2 + Math.sin(t * 1.4) * 0.08;
    }
    if (cartRef.current) {
      cartRef.current.position.x = -7.5 + Math.sin(t * 0.45) * 1.8;
    }
  });

  const corners: [number, number][] = [
    [-4.9, -4.9],
    [4.9, -4.9],
    [-4.9, 4.9],
    [4.9, 4.9],
  ];

  return (
    <>
      <color attach="background" args={['#241930']} />
      <fog attach="fog" args={['#241930', 19, 40]} />

      {/* Thick iron chains suspending the island at all four corners */}
      {corners.map(([cx, cz], idx) => (
        <group key={idx} position={[cx, 0, cz]}>
          {[0, 1, 2, 3, 4, 5, 6].map((link) => (
            <mesh
              key={link}
              position={[0, 0.5 + link * 0.72, 0]}
              rotation={[0, link % 2 === 0 ? 0 : Math.PI / 2, 0]}
            >
              <torusGeometry args={[0.22, 0.075, 8, 16]} />
              <meshStandardMaterial color="#4b5563" metalness={0.7} roughness={0.35} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Glowing molten lava rivers far below */}
      <group ref={lavaRef} position={[0, -4.2, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[52, 52]} />
          <meshStandardMaterial color="#1f1529" roughness={0.95} />
        </mesh>
        {[-6.5, 0, 6.2].map((z, i) => (
          <mesh key={i} rotation={[-Math.PI / 2, 0, 0.12 * (i - 1)]} position={[0, 0.05, z]}>
            <planeGeometry args={[48, 1.9]} />
            <meshStandardMaterial
              color="#ff6b1a"
              emissive="#ff5400"
              emissiveIntensity={1.25}
              roughness={0.3}
            />
          </mesh>
        ))}
      </group>

      {/* Dim plum basalt spires and glowing amber crystals around the cavern */}
      {[
        [-8.5, -2.2, -5.8, 2.2, 5.2],
        [8.6, -2.0, -5.4, 2.4, 5.5],
        [-8.8, -2.5, 4.4, 2.1, 4.4],
        [8.8, -2.3, 4.8, 2.0, 4.8],
        [-2.2, -2.5, -8.4, 2.6, 4.8],
        [3.4, -2.4, -8.6, 2.4, 5.0],
      ].map(([x, y, z, r, h], idx) => (
        <group key={idx} position={[x, y, z]}>
          <mesh>
            <cylinderGeometry args={[r * 0.65, r, h, 7]} />
            <meshStandardMaterial color="#362647" roughness={0.88} />
          </mesh>
          <mesh position={[0.2, h * 0.48, 0.2]} rotation={[0.2, 0.6, 0.15]}>
            <octahedronGeometry args={[0.58, 0]} />
            <meshStandardMaterial
              color="#fbbf24"
              emissive="#f59e0b"
              emissiveIntensity={0.85}
              roughness={0.2}
            />
          </mesh>
        </group>
      ))}

      {/* Miniature ore cart on a distant track */}
      <group ref={cartRef} position={[-7.5, -1.6, -7.2]}>
        <mesh>
          <boxGeometry args={[1.3, 0.75, 0.9]} />
          <meshStandardMaterial color="#64748b" metalness={0.55} roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.45, 0]}>
          <dodecahedronGeometry args={[0.42, 0]} />
          <meshStandardMaterial
            color="#fbbf24"
            emissive="#f59e0b"
            emissiveIntensity={0.7}
            roughness={0.25}
          />
        </mesh>
      </group>
    </>
  );
}

function HotAirBalloonBackdrop() {
  const cloudsRef = useRef<Group>(null);
  const distantBalloonRef = useRef<Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (cloudsRef.current) {
      cloudsRef.current.position.x = Math.sin(t * 0.22) * 1.4;
    }
    if (distantBalloonRef.current) {
      distantBalloonRef.current.position.y = 2.6 + Math.sin(t * 0.9) * 0.35;
    }
  });

  const ropeCorners: [number, number][] = [
    [-5.15, -5.15],
    [5.15, -5.15],
    [-5.15, 5.15],
    [5.15, 5.15],
  ];

  return (
    <>
      <color attach="background" args={['#f4b89c']} />
      <fog attach="fog" args={['#f4b89c', 22, 46]} />

      {/* Braided wicker outer gondola frame sitting cleanly beneath floor tiles */}
      <mesh position={[0, -0.52, 0]}>
        <boxGeometry args={[10.55, 0.84, 10.55]} />
        <meshStandardMaterial color="#b7793d" roughness={0.82} />
      </mesh>
      {/* Woven wicker outer rim beams around the 10x10 deck */}
      {[
        [0, 0.08, -5.22, 10.6, 0.36, 0.24],
        [0, 0.08, 5.22, 10.6, 0.36, 0.24],
        [-5.22, 0.08, 0, 0.24, 0.36, 10.6],
        [5.22, 0.08, 0, 0.24, 0.36, 10.6],
      ].map(([x, y, z, w, h, d], idx) => (
        <mesh key={idx} position={[x, y, z]}>
          <boxGeometry args={[w, h, d]} />
          <meshStandardMaterial color="#a96b30" roughness={0.82} />
        </mesh>
      ))}
      {/* Teal leather corner straps with brass rivets */}
      {ropeCorners.map(([cx, cz], idx) => (
        <group key={idx} position={[cx, 0, cz]}>
          <mesh position={[0, -0.25, 0]}>
            <boxGeometry args={[0.45, 1.05, 0.45]} />
            <meshStandardMaterial color="#1d9a9e" roughness={0.5} />
          </mesh>
          {/* Rising corner ropes */}
          <mesh
            position={[cx * 0.14, 3.6, cz * 0.14]}
            rotation={[cz < 0 ? -0.18 : 0.18, 0, cx < 0 ? 0.18 : -0.18]}
          >
            <cylinderGeometry args={[0.09, 0.09, 8.2, 10]} />
            <meshStandardMaterial color="#c9a16d" roughness={0.85} />
          </mesh>
          {/* Hanging sandbag */}
          <mesh position={[cx * 0.06, -0.5, cz * 0.06]}>
            <sphereGeometry args={[0.34, 12, 10]} />
            <meshStandardMaterial color="#d8c39e" roughness={0.8} />
          </mesh>
          {/* Coral streamer */}
          <mesh position={[0.45, 1.4, 0]} rotation={[0, 0, -0.25]}>
            <boxGeometry args={[0.9, 0.14, 0.05]} />
            <meshStandardMaterial color="#fb7185" roughness={0.5} />
          </mesh>
        </group>
      ))}

      {/* Sunlit peach & lavender puffy clouds drifting far below */}
      <group ref={cloudsRef} position={[0, -4.5, 0]}>
        {[
          [-9, 0.2, -6, 2.8, '#fde2cf'],
          [-3, -0.4, -8.5, 3.1, '#e6d2f5'],
          [6.5, 0.1, -6.5, 2.9, '#fde2cf'],
          [-8.5, -0.2, 5.5, 3.0, '#e6d2f5'],
          [7.5, 0.3, 5.8, 3.2, '#ffe8d6'],
          [0, -0.8, 8.5, 3.4, '#e6d2f5'],
        ].map(([x, y, z, r, col], idx) => (
          <group key={idx} position={[x as number, y as number, z as number]}>
            <mesh>
              <sphereGeometry args={[r as number, 16, 12]} />
              <meshStandardMaterial color={col as string} roughness={0.9} />
            </mesh>
            <mesh position={[(r as number) * 0.7, -0.35, 0.4]}>
              <sphereGeometry args={[(r as number) * 0.72, 14, 10]} />
              <meshStandardMaterial color={col as string} roughness={0.9} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Distant striped hot-air balloon in upper-right sky */}
      <group ref={distantBalloonRef} position={[9.5, 2.6, -9.2]} scale={0.95}>
        <mesh>
          <sphereGeometry args={[1.65, 20, 16]} />
          <meshStandardMaterial color="#1d9a9e" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.1, 0]}>
          <torusGeometry args={[1.62, 0.22, 10, 24]} />
          <meshStandardMaterial color="#f7c948" roughness={0.45} />
        </mesh>
        <mesh position={[0, -2.35, 0]}>
          <boxGeometry args={[0.7, 0.65, 0.7]} />
          <meshStandardMaterial color="#b7793d" roughness={0.8} />
        </mesh>
      </group>
    </>
  );
}

function PirateShipBackdrop() {
  const wavesRef = useRef<Group>(null);
  const pennantRef = useRef<Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (wavesRef.current) {
      wavesRef.current.position.y = -1.35 + Math.sin(t * 1.6) * 0.14;
      wavesRef.current.position.x = Math.cos(t * 0.8) * 0.35;
    }
    if (pennantRef.current) {
      pennantRef.current.rotation.y = Math.sin(t * 3.5) * 0.22;
    }
  });

  return (
    <>
      <color attach="background" args={['#38bdf8']} />
      <fog attach="fog" args={['#38bdf8', 24, 48]} />

      {/* Dark timber pirate ship hull cradling the kitchen */}
      <mesh position={[0, -0.58, 0]}>
        <boxGeometry args={[11.2, 1.05, 10.9]} />
        <meshStandardMaterial color="#5b3722" roughness={0.78} />
      </mesh>
      {/* Pointed bow extending right + bowsprit */}
      <mesh position={[6.8, -0.42, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[3.4, 3.2, 4]} />
        <meshStandardMaterial color="#4e2e1b" roughness={0.78} />
      </mesh>
      <mesh position={[8.6, 0.35, 0]} rotation={[0, 0, -1.25]}>
        <cylinderGeometry args={[0.14, 0.22, 3.8, 12]} />
        <meshStandardMaterial color="#6e4429" roughness={0.72} />
      </mesh>

      {/* Raised stern deck (left side) with mast, furled sail & coral pennant */}
      <group position={[-6.4, 0.15, 0]}>
        <mesh>
          <boxGeometry args={[2.3, 1.25, 10.5]} />
          <meshStandardMaterial color="#633c24" roughness={0.78} />
        </mesh>
        {/* Wooden mast outside playable grid */}
        <mesh position={[-0.35, 3.2, 0]}>
          <cylinderGeometry args={[0.24, 0.34, 6.2, 14]} />
          <meshStandardMaterial color="#754729" roughness={0.72} />
        </mesh>
        {/* Yardarm with furled cream sail */}
        <mesh position={[-0.35, 4.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.26, 0.26, 5.4, 14]} />
          <meshStandardMaterial color="#fbf4e4" roughness={0.65} />
        </mesh>
        {/* Coral pennant fluttering left */}
        <group ref={pennantRef} position={[-0.35, 6.0, 0]}>
          <mesh position={[-0.95, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <coneGeometry args={[0.32, 1.9, 4]} />
            <meshStandardMaterial color="#fb7185" roughness={0.5} />
          </mesh>
        </group>
        {/* Ship's helm wheel */}
        <mesh position={[0.75, 1.25, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.52, 0.08, 10, 18]} />
          <meshStandardMaterial color="#b7793d" roughness={0.55} />
        </mesh>
      </group>

      {/* Layered translucent turquoise ocean waves */}
      <group ref={wavesRef} position={[0, -1.35, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[60, 60]} />
          <meshStandardMaterial color="#14b8a6" roughness={0.28} metalness={0.08} />
        </mesh>
        {/* Sculpted white bow foam arcs */}
        {[
          [8.1, 0.12, -1.6],
          [8.5, 0.14, 0],
          [8.1, 0.12, 1.6],
          [-6.2, 0.1, -6.4],
          [2.0, 0.1, 6.8],
        ].map(([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]} scale={[1.6, 0.28, 1.2]}>
            <sphereGeometry args={[0.9, 14, 10]} />
            <meshStandardMaterial color="#e6fffa" roughness={0.45} />
          </mesh>
        ))}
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
