import { useFrame } from '@react-three/fiber';
import { useMemo, useRef, type MutableRefObject } from 'react';
import type { Group } from 'three';
import { CHEF_BY_ID } from '../game/recipes';
import type { ChefCharacterId, GameSimulationState, Item } from '../game/types';
import { ItemVisual } from './FoodModels';
import { getProceduralTextures } from './proceduralTextures';

function ChefToque() {
  const textures = useMemo(() => getProceduralTextures(), []);

  return (
    <group position={[0, 0.31, 0]}>
      {/* Folded soft toque headband */}
      <mesh castShadow position={[0, 0.045, 0]}>
        <cylinderGeometry args={[0.255, 0.242, 0.115, 24]} />
        <meshStandardMaterial color="#fffdf9" roughness={0.44} />
      </mesh>
      <mesh position={[0, 0.098, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.252, 0.014, 8, 24]} />
        <meshStandardMaterial color="#ece5d8" roughness={0.5} />
      </mesh>
      {/* Sculpted brass sunrise pin emblem on front */}
      <mesh position={[0, 0.048, 0.25]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.052, 0.052, 0.022, 18]} />
        <meshStandardMaterial
          map={textures.brassSunrise}
          metalness={0.62}
          roughness={0.26}
        />
      </mesh>
      {/* Three-lobed puffy white chef toque crown */}
      <mesh castShadow position={[0, 0.2, 0]}>
        <sphereGeometry args={[0.215, 22, 16]} />
        <meshStandardMaterial color="#ffffff" roughness={0.38} />
      </mesh>
      <mesh castShadow position={[-0.145, 0.175, 0.01]}>
        <sphereGeometry args={[0.165, 18, 14]} />
        <meshStandardMaterial color="#ffffff" roughness={0.38} />
      </mesh>
      <mesh castShadow position={[0.145, 0.175, 0.01]}>
        <sphereGeometry args={[0.165, 18, 14]} />
        <meshStandardMaterial color="#ffffff" roughness={0.38} />
      </mesh>
      <mesh castShadow position={[0, 0.16, -0.11]}>
        <sphereGeometry args={[0.15, 16, 12]} />
        <meshStandardMaterial color="#f8f6f0" roughness={0.42} />
      </mesh>
    </group>
  );
}

function CharacterHeadDetails({ characterId }: { characterId: ChefCharacterId }) {
  const def = CHEF_BY_ID[characterId];

  return (
    <group>
      {/* Oversized chibi head */}
      <mesh castShadow>
        <sphereGeometry args={[0.325, 24, 20]} />
        <meshStandardMaterial color={def.skinOrFurColor} roughness={0.48} />
      </mesh>

      {/* Polished dark oval eyes with crisp dual catchlights */}
      {[-0.105, 0.105].map((x, idx) => (
        <group key={idx} position={[x, 0.025, 0.285]}>
          <mesh scale={[0.92, 1.12, 0.85]}>
            <sphereGeometry args={[0.048, 14, 14]} />
            <meshStandardMaterial color="#151822" roughness={0.12} />
          </mesh>
          <mesh position={[0.016, 0.02, 0.036]}>
            <sphereGeometry args={[0.015, 8, 8]} />
            <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.55} />
          </mesh>
          <mesh position={[-0.012, -0.014, 0.035]}>
            <sphereGeometry args={[0.008, 6, 6]} />
            <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.35} />
          </mesh>
        </group>
      ))}

      {/* Species & human details matching Prompt 02 */}
      {characterId === 'owl' && (
        <>
          <mesh position={[-0.108, 0.025, 0.242]}>
            <sphereGeometry args={[0.122, 16, 14]} />
            <meshStandardMaterial color={def.secondaryColor} roughness={0.52} />
          </mesh>
          <mesh position={[0.108, 0.025, 0.242]}>
            <sphereGeometry args={[0.122, 16, 14]} />
            <meshStandardMaterial color={def.secondaryColor} roughness={0.52} />
          </mesh>
          {/* One raised curious owl brow */}
          <mesh position={[-0.11, 0.125, 0.295]} rotation={[0, 0, 0.18]}>
            <capsuleGeometry args={[0.018, 0.075, 4, 8]} />
            <meshStandardMaterial color="#5d3922" roughness={0.55} />
          </mesh>
          <mesh position={[0.11, 0.145, 0.295]} rotation={[0, 0, -0.25]}>
            <capsuleGeometry args={[0.018, 0.075, 4, 8]} />
            <meshStandardMaterial color="#5d3922" roughness={0.55} />
          </mesh>
          {/* Glossy saffron beak */}
          <mesh castShadow position={[0, -0.04, 0.34]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.056, 0.115, 10]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.32} />
          </mesh>
          {[-0.245, 0.245].map((x, i) => (
            <mesh
              key={i}
              castShadow
              position={[x, 0.22, -0.01]}
              rotation={[0, 0, x < 0 ? 0.48 : -0.48]}
            >
              <coneGeometry args={[0.085, 0.175, 8]} />
              <meshStandardMaterial color="#6e442b" roughness={0.52} />
            </mesh>
          ))}
        </>
      )}

      {characterId === 'raccoon' && (
        <>
          <mesh position={[0, 0.028, 0.245]} scale={[1.38, 0.56, 0.48]}>
            <sphereGeometry args={[0.185, 18, 14]} />
            <meshStandardMaterial color="#272c38" roughness={0.52} />
          </mesh>
          <mesh position={[0, -0.09, 0.275]} scale={[1.18, 0.78, 0.88]}>
            <sphereGeometry args={[0.115, 16, 14]} />
            <meshStandardMaterial color="#f6eee2" roughness={0.5} />
          </mesh>
          <mesh position={[0, -0.068, 0.368]}>
            <sphereGeometry args={[0.038, 12, 12]} />
            <meshStandardMaterial color="#1f2430" roughness={0.18} />
          </mesh>
          {[-0.225, 0.225].map((x, i) => (
            <group key={i} position={[x, 0.245, -0.02]}>
              <mesh castShadow>
                <sphereGeometry args={[0.098, 14, 14]} />
                <meshStandardMaterial color="#8c94a3" roughness={0.52} />
              </mesh>
              <mesh position={[0, -0.005, 0.045]}>
                <sphereGeometry args={[0.062, 10, 10]} />
                <meshStandardMaterial color="#f2e6d8" roughness={0.55} />
              </mesh>
            </group>
          ))}
        </>
      )}

      {characterId === 'curls' && (
        <>
          {[
            [-0.255, 0.165, 0.08],
            [0.255, 0.165, 0.08],
            [-0.285, 0.055, -0.02],
            [0.285, 0.055, -0.02],
            [-0.185, 0.205, -0.18],
            [0.185, 0.205, -0.18],
            [0, 0.185, -0.265],
            [-0.21, -0.03, -0.16],
            [0.21, -0.03, -0.16],
          ].map(([x, y, z], i) => (
            <mesh key={i} castShadow position={[x, y, z]}>
              <sphereGeometry args={[0.108, 14, 14]} />
              <meshStandardMaterial color="#231712" roughness={0.62} />
            </mesh>
          ))}
          {[-0.165, 0.165].map((x, i) => (
            <mesh key={i} position={[x, -0.055, 0.275]}>
              <sphereGeometry args={[0.042, 10, 10]} />
              <meshStandardMaterial color="#d47260" roughness={0.55} />
            </mesh>
          ))}
          {/* Happy curved smile */}
          <mesh position={[0, -0.09, 0.305]} rotation={[0.15, 0, Math.PI]}>
            <torusGeometry args={[0.055, 0.015, 8, 14, Math.PI]} />
            <meshStandardMaterial color="#fff9f0" roughness={0.3} />
          </mesh>
        </>
      )}

      {characterId === 'cat' && (
        <>
          <mesh position={[0, -0.09, 0.275]} scale={[1.22, 0.72, 0.76]}>
            <sphereGeometry args={[0.115, 16, 14]} />
            <meshStandardMaterial color="#fff3dc" roughness={0.48} />
          </mesh>
          <mesh position={[0, -0.06, 0.356]}>
            <sphereGeometry args={[0.034, 12, 12]} />
            <meshStandardMaterial color="#f472b6" roughness={0.22} />
          </mesh>
          {/* Cheek stripes */}
          {[-0.24, 0.24].map((x, idx) => (
            <group key={idx} position={[x, -0.03, 0.18]} rotation={[0, x < 0 ? -0.5 : 0.5, 0]}>
              <mesh position={[0, 0.025, 0]}>
                <boxGeometry args={[0.09, 0.022, 0.02]} />
                <meshStandardMaterial color="#c26319" roughness={0.55} />
              </mesh>
              <mesh position={[0, -0.025, 0]}>
                <boxGeometry args={[0.08, 0.022, 0.02]} />
                <meshStandardMaterial color="#c26319" roughness={0.55} />
              </mesh>
            </group>
          ))}
          {/* Triangular ginger ears with warm peach inner triangles */}
          {[-0.23, 0.23].map((x, i) => (
            <group key={i} position={[x, 0.265, 0]} rotation={[0, 0, x < 0 ? 0.32 : -0.32]}>
              <mesh castShadow>
                <coneGeometry args={[0.1, 0.2, 4]} />
                <meshStandardMaterial color="#ea8c38" roughness={0.48} />
              </mesh>
              <mesh position={[0, -0.01, 0.035]}>
                <coneGeometry args={[0.055, 0.12, 4]} />
                <meshStandardMaterial color="#fbcfe8" roughness={0.5} />
              </mesh>
            </group>
          ))}
        </>
      )}

      {characterId === 'beard' && (
        <>
          <mesh castShadow position={[0, -0.155, 0.165]} scale={[1.18, 0.88, 0.92]}>
            <sphereGeometry args={[0.215, 18, 14]} />
            <meshStandardMaterial color="#9a3412" roughness={0.62} />
          </mesh>
          {/* Sculpted auburn mustache */}
          {[-0.06, 0.06].map((x, idx) => (
            <mesh key={idx} position={[x, -0.08, 0.32]} rotation={[0, 0, x < 0 ? 0.28 : -0.28]}>
              <capsuleGeometry args={[0.032, 0.07, 6, 10]} />
              <meshStandardMaterial color="#b4411b" roughness={0.58} />
            </mesh>
          ))}
          {[-0.105, 0.105].map((x, i) => (
            <mesh key={i} position={[x, 0.115, 0.295]} rotation={[0, 0, x < 0 ? 0.12 : -0.12]}>
              <boxGeometry args={[0.118, 0.042, 0.042]} />
              <meshStandardMaterial color="#8f391b" roughness={0.58} />
            </mesh>
          ))}
        </>
      )}

      {characterId === 'wheelchair' && (
        <>
          {[
            [-0.27, 0.12, 0.02],
            [0.27, 0.12, 0.02],
            [-0.23, 0.02, -0.16],
            [0.23, 0.02, -0.16],
            [0, 0.06, -0.28],
            [-0.14, 0.14, -0.23],
            [0.14, 0.14, -0.23],
          ].map(([x, y, z], i) => (
            <mesh key={i} castShadow position={[x, y, z]} rotation={[0.3, 0, x < 0 ? 0.3 : -0.3]}>
              <capsuleGeometry args={[0.052, 0.145, 6, 10]} />
              <meshStandardMaterial color="#1d1411" roughness={0.62} />
            </mesh>
          ))}
          <mesh position={[0, -0.088, 0.305]} rotation={[0.15, 0, Math.PI]}>
            <torusGeometry args={[0.056, 0.015, 8, 14, Math.PI]} />
            <meshStandardMaterial color="#fff9f0" roughness={0.3} />
          </mesh>
        </>
      )}

      <ChefToque />
    </group>
  );
}

function WheelchairRig() {
  return (
    <group position={[0, 0.24, -0.02]}>
      {/* Teal cushion seat & padded backrest */}
      <mesh castShadow position={[0, 0.06, 0]}>
        <boxGeometry args={[0.47, 0.085, 0.45]} />
        <meshStandardMaterial color="#1d9a9e" roughness={0.38} />
      </mesh>
      <mesh castShadow position={[0, 0.29, -0.215]}>
        <boxGeometry args={[0.45, 0.39, 0.075]} />
        <meshStandardMaterial color="#14777b" roughness={0.44} />
      </mesh>
      {/* Side armrests */}
      {[-0.24, 0.24].map((x, idx) => (
        <mesh key={idx} castShadow position={[x, 0.23, -0.02]}>
          <boxGeometry args={[0.045, 0.05, 0.38]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} />
        </mesh>
      ))}
      {/* Fitted footplate */}
      <mesh castShadow position={[0, -0.14, 0.26]}>
        <boxGeometry args={[0.35, 0.04, 0.16]} />
        <meshStandardMaterial color="#334155" metalness={0.4} roughness={0.42} />
      </mesh>
      {/* Two large spoked rear wheels + gleaming chrome push rims */}
      {[-0.295, 0.295].map((x, i) => (
        <group key={i} position={[x, 0, -0.04]} rotation={[0, 0, Math.PI / 2]}>
          <mesh castShadow>
            <torusGeometry args={[0.215, 0.036, 12, 28]} />
            <meshStandardMaterial color="#1e293b" roughness={0.58} />
          </mesh>
          <mesh position={[0, x < 0 ? 0.03 : -0.03, 0]}>
            <torusGeometry args={[0.168, 0.016, 10, 26]} />
            <meshStandardMaterial color="#f1f5f9" metalness={0.85} roughness={0.16} />
          </mesh>
          {/* Crossed metal spokes */}
          {[0, Math.PI / 3, (2 * Math.PI) / 3].map((angle, s) => (
            <mesh key={s} rotation={[0, angle, 0]}>
              <boxGeometry args={[0.36, 0.014, 0.016]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.25} />
            </mesh>
          ))}
          <mesh>
            <cylinderGeometry args={[0.05, 0.05, 0.065, 14]} />
            <meshStandardMaterial color="#e0b248" metalness={0.75} roughness={0.22} />
          </mesh>
        </group>
      ))}
      {/* Two small front casters */}
      {[-0.19, 0.19].map((x, i) => (
        <mesh key={i} position={[x, -0.16, 0.2]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.066, 0.066, 0.042, 16]} />
          <meshStandardMaterial color="#334155" roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

interface ChefModelProps {
  simRef: MutableRefObject<GameSimulationState>;
  slot: 0 | 1;
  characterId: ChefCharacterId;
  heldItem: Item | null;
  isActiveControl: boolean;
}

export function ChefModel({
  simRef,
  slot,
  characterId,
  heldItem,
  isActiveControl,
}: ChefModelProps) {
  const rootRef = useRef<Group>(null);
  const bodyRef = useRef<Group>(null);
  const leftArmRef = useRef<Group>(null);
  const rightArmRef = useRef<Group>(null);
  const leftLegRef = useRef<Group>(null);
  const rightLegRef = useRef<Group>(null);
  const chevronRef = useRef<Group>(null);

  const def = CHEF_BY_ID[characterId];

  useFrame((clockState) => {
    const chef = simRef.current.chefs[slot];
    if (!rootRef.current) return;

    rootRef.current.position.set(chef.x, 0, chef.z);

    // Smooth angle interpolation for turning
    const targetRot = chef.facingAngle;
    const currentRot = rootRef.current.rotation.y;
    let diff = targetRot - currentRot;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    rootRef.current.rotation.y = currentRot + diff * 0.3;

    const speed = Math.hypot(chef.velocityX, chef.velocityZ);
    const moving = speed > 0.2;
    const dashing = chef.dashTimer > 0;
    const t = clockState.clock.elapsedTime;
    const bob = moving ? Math.abs(Math.sin(chef.walkCycle)) * 0.085 : Math.sin(t * 2.8 + slot) * 0.014;

    if (bodyRef.current) {
      bodyRef.current.position.y = (def.usesWheelchair ? 0.14 : 0) + bob;
      bodyRef.current.rotation.z = moving ? Math.sin(chef.walkCycle) * 0.065 : 0;
      bodyRef.current.rotation.x = dashing ? 0.18 : 0;
      const sx = dashing ? 0.94 : 1;
      const sy = dashing ? 1.07 : 1;
      bodyRef.current.scale.set(sx, sy, 1 / sx);
    }

    const swing = moving ? Math.sin(chef.walkCycle) * 0.68 : 0;
    if (leftArmRef.current && rightArmRef.current) {
      if (chef.heldItem) {
        leftArmRef.current.rotation.x = -0.95;
        rightArmRef.current.rotation.x = -0.95;
      } else if (chef.isChopping || chef.isWashing) {
        leftArmRef.current.rotation.x = -0.5;
        rightArmRef.current.rotation.x = -0.7 + Math.sin(t * 24) * 0.58;
      } else {
        leftArmRef.current.rotation.x = swing;
        rightArmRef.current.rotation.x = -swing;
      }
    }

    if (leftLegRef.current && rightLegRef.current) {
      leftLegRef.current.rotation.x = -swing * 0.85;
      rightLegRef.current.rotation.x = swing * 0.85;
    }

    if (chevronRef.current) {
      chevronRef.current.position.y = 1.76 + Math.sin(t * 5.2) * 0.075;
      chevronRef.current.rotation.y = t * 2.1;
    }
  });

  return (
    <group ref={rootRef}>
      {/* Ground contact ambient occlusion shadow disc */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <circleGeometry args={[0.36, 24]} />
        <meshBasicMaterial color="#1f1526" transparent opacity={0.28} depthWrite={false} />
      </mesh>

      {/* Luminous floor selection ring + forward facing pointer */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.026, 0]}>
        <ringGeometry args={[0.38, isActiveControl ? 0.49 : 0.45, 36]} />
        <meshStandardMaterial
          color={def.scarfColor}
          emissive={def.scarfColor}
          emissiveIntensity={isActiveControl ? 0.85 : 0.28}
          roughness={0.25}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.028, 0.54]}>
        <circleGeometry args={[0.11, 3]} />
        <meshStandardMaterial
          color={def.scarfColor}
          emissive={def.scarfColor}
          emissiveIntensity={isActiveControl ? 0.9 : 0.35}
        />
      </mesh>

      {/* Active chef floating indicator crystal */}
      {isActiveControl && (
        <group ref={chevronRef} position={[0, 1.76, 0]}>
          <mesh rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.135, 0.22, 4]} />
            <meshStandardMaterial
              color={def.scarfColor}
              emissive={def.scarfColor}
              emissiveIntensity={0.6}
              roughness={0.18}
            />
          </mesh>
        </group>
      )}

      {def.usesWheelchair && <WheelchairRig />}

      <group ref={bodyRef}>
        {/* Capsule torso with satin chef jacket */}
        <mesh castShadow position={[0, 0.56, 0]}>
          <capsuleGeometry args={[0.225, 0.22, 12, 20]} />
          <meshStandardMaterial color={def.jacketColor} roughness={0.46} />
        </mesh>

        {/* Crisp white apron with rounded front pocket & waist bow */}
        <mesh castShadow position={[0, 0.51, 0.092]}>
          <cylinderGeometry
            args={[0.218, 0.236, 0.35, 22, 1, false, -Math.PI * 0.45, Math.PI * 0.9]}
          />
          <meshStandardMaterial color="#fffdf9" roughness={0.42} />
        </mesh>
        <mesh position={[0, 0.44, 0.245]}>
          <boxGeometry args={[0.19, 0.115, 0.036]} />
          <meshStandardMaterial color="#f2ece0" roughness={0.48} />
        </mesh>
        {/* Waist bow at back */}
        <mesh position={[-0.055, 0.5, -0.235]} rotation={[0, 0, 0.35]}>
          <boxGeometry args={[0.11, 0.058, 0.045]} />
          <meshStandardMaterial color="#fffdf9" roughness={0.46} />
        </mesh>
        <mesh position={[0.055, 0.5, -0.235]} rotation={[0, 0, -0.35]}>
          <boxGeometry args={[0.11, 0.058, 0.045]} />
          <meshStandardMaterial color="#fffdf9" roughness={0.46} />
        </mesh>

        {/* Colorful neckerchief scarf with tucked knot */}
        <mesh castShadow position={[0, 0.77, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.192, 0.058, 12, 24]} />
          <meshStandardMaterial color={def.scarfColor} roughness={0.38} />
        </mesh>
        <mesh castShadow position={[0.135, 0.71, 0.165]} rotation={[0.35, 0.2, -0.4]}>
          <coneGeometry args={[0.064, 0.16, 10]} />
          <meshStandardMaterial color={def.scarfColor} roughness={0.38} />
        </mesh>

        {/* Species tail for raccoon / cat */}
        {characterId === 'raccoon' && (
          <group position={[0.085, 0.39, -0.29]} rotation={[0.52, 0.36, -0.25]}>
            <mesh castShadow>
              <capsuleGeometry args={[0.088, 0.27, 8, 14]} />
              <meshStandardMaterial color="#9ca3af" roughness={0.58} />
            </mesh>
            {[-0.08, 0.02, 0.11].map((y, idx) => (
              <mesh key={idx} position={[0, y, 0]}>
                <cylinderGeometry args={[0.093, 0.093, 0.042, 14]} />
                <meshStandardMaterial color="#252a36" roughness={0.62} />
              </mesh>
            ))}
          </group>
        )}
        {characterId === 'cat' && (
          <mesh castShadow position={[0, 0.44, -0.29]} rotation={[0.72, 0, 0]}>
            <capsuleGeometry args={[0.058, 0.29, 8, 14]} />
            <meshStandardMaterial color="#ea8c38" roughness={0.5} />
          </mesh>
        )}

        {/* Head */}
        <group position={[0, 1.07, 0]}>
          <CharacterHeadDetails characterId={characterId} />
        </group>

        {/* Stubby arms with soft mitten hands */}
        <group ref={leftArmRef} position={[-0.275, 0.67, 0]}>
          <mesh castShadow position={[0, -0.11, 0]}>
            <capsuleGeometry args={[0.074, 0.13, 8, 14]} />
            <meshStandardMaterial color={def.jacketColor} roughness={0.46} />
          </mesh>
          <mesh castShadow position={[0, -0.22, 0.02]}>
            <sphereGeometry args={[0.088, 14, 14]} />
            <meshStandardMaterial color={def.skinOrFurColor} roughness={0.44} />
          </mesh>
        </group>
        <group ref={rightArmRef} position={[0.275, 0.67, 0]}>
          <mesh castShadow position={[0, -0.11, 0]}>
            <capsuleGeometry args={[0.074, 0.13, 8, 14]} />
            <meshStandardMaterial color={def.jacketColor} roughness={0.46} />
          </mesh>
          <mesh castShadow position={[0, -0.22, 0.02]}>
            <sphereGeometry args={[0.088, 14, 14]} />
            <meshStandardMaterial color={def.skinOrFurColor} roughness={0.44} />
          </mesh>
        </group>

        {/* Standing chef rounded dark navy kitchen clogs */}
        {!def.usesWheelchair && (
          <>
            <group ref={leftLegRef} position={[-0.11, 0.24, 0]}>
              <mesh castShadow position={[0, -0.11, 0.03]} scale={[0.95, 0.85, 1.25]}>
                <capsuleGeometry args={[0.075, 0.1, 8, 12]} />
                <meshPhysicalMaterial color="#1e293b" roughness={0.4} />
              </mesh>
            </group>
            <group ref={rightLegRef} position={[0.11, 0.24, 0]}>
              <mesh castShadow position={[0, -0.11, 0.03]} scale={[0.95, 0.85, 1.25]}>
                <capsuleGeometry args={[0.075, 0.1, 8, 12]} />
                <meshPhysicalMaterial color="#1e293b" roughness={0.4} />
              </mesh>
            </group>
          </>
        )}

        {/* Held item right in front of chef's mitten hands */}
        {heldItem && (
          <group position={[0, 0.57, 0.49]}>
            <ItemVisual item={heldItem} scale={1.1} />
          </group>
        )}
      </group>
    </group>
  );
}
