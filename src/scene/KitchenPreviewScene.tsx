import { OrbitControls, RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import type { Group } from 'three';
import {
  KITCHEN_PALETTE,
  TILE_SIZE,
  createStarterKitchenLayout,
} from '../game/kitchenGrid';

function CentralTurntable() {
  const rotorRef = useRef<Group>(null);

  useFrame((_, delta) => {
    if (rotorRef.current) {
      rotorRef.current.rotation.y -= delta * 0.45;
    }
  });

  return (
    <group position={[0, 0.42, 0]}>
      <mesh receiveShadow castShadow position={[0, -0.18, 0]}>
        <cylinderGeometry args={[1.05, 1.12, 0.44, 32]} />
        <meshStandardMaterial color={KITCHEN_PALETTE.tealCabinet} roughness={0.45} />
      </mesh>
      <group ref={rotorRef}>
        <mesh receiveShadow castShadow position={[0, 0.14, 0]}>
          <cylinderGeometry args={[1.0, 1.0, 0.16, 32]} />
          <meshStandardMaterial color={KITCHEN_PALETTE.honeyMapleDark} roughness={0.55} />
        </mesh>
        <mesh castShadow position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.16, 0.18, 0.12, 24]} />
          <meshStandardMaterial
            color={KITCHEN_PALETTE.brassSunrise}
            metalness={0.65}
            roughness={0.28}
          />
        </mesh>
        {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((angle) => (
          <mesh
            key={angle}
            castShadow
            position={[Math.cos(angle) * 0.62, 0.24, Math.sin(angle) * 0.62]}
          >
            <cylinderGeometry args={[0.24, 0.26, 0.05, 24]} />
            <meshStandardMaterial color={KITCHEN_PALETTE.ivoryCounter} roughness={0.35} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function KitchenPreviewScene() {
  const tiles = useMemo(() => createStarterKitchenLayout(), []);

  return (
    <>
      <color attach="background" args={[KITCHEN_PALETTE.plumBasalt]} />
      <ambientLight intensity={0.7} />
      <directionalLight
        castShadow
        position={[8, 14, 7]}
        intensity={1.6}
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-8, 6, -6]} intensity={0.45} color="#a6f0ea" />

      <group>
        {tiles.map(({ coord, kind, world }) => {
          const isEven = (coord.col + coord.row) % 2 === 0;
          const floorColor = isEven
            ? KITCHEN_PALETTE.honeyMapleLight
            : KITCHEN_PALETTE.honeyMapleDark;

          return (
            <group key={`${coord.col}-${coord.row}`} position={[world.x, 0, world.z]}>
              <mesh receiveShadow position={[0, -0.05, 0]}>
                <boxGeometry args={[TILE_SIZE * 0.98, 0.1, TILE_SIZE * 0.98]} />
                <meshStandardMaterial color={floorColor} roughness={0.7} />
              </mesh>

              {kind === 'counter' && (
                <group position={[0, 0.42, 0]}>
                  <RoundedBox
                    castShadow
                    receiveShadow
                    args={[0.94, 0.72, 0.94]}
                    radius={0.08}
                    smoothness={3}
                  >
                    <meshStandardMaterial
                      color={KITCHEN_PALETTE.tealCabinet}
                      roughness={0.45}
                    />
                  </RoundedBox>
                  <RoundedBox
                    castShadow
                    receiveShadow
                    position={[0, 0.4, 0]}
                    args={[0.98, 0.12, 0.98]}
                    radius={0.04}
                    smoothness={3}
                  >
                    <meshStandardMaterial
                      color={KITCHEN_PALETTE.ivoryCounter}
                      roughness={0.35}
                    />
                  </RoundedBox>
                </group>
              )}
            </group>
          );
        })}

        <CentralTurntable />
      </group>

      <OrbitControls
        enablePan={false}
        minDistance={8}
        maxDistance={22}
        maxPolarAngle={Math.PI / 2.25}
      />
    </>
  );
}
