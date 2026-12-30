import { useFrame } from '@react-three/fiber';
import { useRef, type MutableRefObject } from 'react';
import type { Group } from 'three';
import { CHEF_BY_ID } from '../game/recipes';
import type { ChefCharacterId, GameSimulationState, Item } from '../game/types';
import { ItemVisual } from './FoodModels';

function ChefToque() {
  return (
    <group position={[0, 0.32, 0]}>
      {/* Folded toque headband */}
      <mesh castShadow position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.25, 0.24, 0.11, 20]} />
        <meshStandardMaterial color="#fffdf9" roughness={0.42} />
      </mesh>
      {/* Brass sunrise emblem pin on front */}
      <mesh position={[0, 0.045, 0.245]}>
        <cylinderGeometry args={[0.045, 0.045, 0.02, 16]} />
        <meshStandardMaterial color="#d4a441" metalness={0.7} roughness={0.25} />
      </mesh>
      {/* Three-lobed puffy toque crown */}
      <mesh castShadow position={[0, 0.19, 0]}>
        <sphereGeometry args={[0.21, 18, 14]} />
        <meshStandardMaterial color="#ffffff" roughness={0.4} />
      </mesh>
      <mesh castShadow position={[-0.14, 0.17, 0]}>
        <sphereGeometry args={[0.16, 16, 12]} />
        <meshStandardMaterial color="#ffffff" roughness={0.4} />
      </mesh>
      <mesh castShadow position={[0.14, 0.17, 0]}>
        <sphereGeometry args={[0.16, 16, 12]} />
        <meshStandardMaterial color="#ffffff" roughness={0.4} />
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
        <sphereGeometry args={[0.32, 22, 18]} />
        <meshStandardMaterial color={def.skinOrFurColor} roughness={0.5} />
      </mesh>

      {/* Polished oval eyes with bright catchlights */}
      {[-0.1, 0.1].map((x, idx) => (
        <group key={idx} position={[x, 0.02, 0.28]}>
          <mesh>
            <sphereGeometry args={[0.045, 12, 12]} />
            <meshStandardMaterial color="#161822" roughness={0.18} />
          </mesh>
          <mesh position={[0.014, 0.016, 0.036]}>
            <sphereGeometry args={[0.014, 8, 8]} />
            <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.4} />
          </mesh>
        </group>
      ))}

      {/* Species & human character features matching Prompt 02 */}
      {characterId === 'owl' && (
        <>
          {/* Cream figure-eight eye discs */}
          <mesh position={[-0.105, 0.02, 0.24]}>
            <sphereGeometry args={[0.115, 14, 12]} />
            <meshStandardMaterial color={def.secondaryColor} roughness={0.55} />
          </mesh>
          <mesh position={[0.105, 0.02, 0.24]}>
            <sphereGeometry args={[0.115, 14, 12]} />
            <meshStandardMaterial color={def.secondaryColor} roughness={0.55} />
          </mesh>
          {/* Saffron beak */}
          <mesh castShadow position={[0, -0.04, 0.33]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.055, 0.11, 8]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.38} />
          </mesh>
          {/* Feathered ear tufts */}
          {[-0.24, 0.24].map((x, i) => (
            <mesh key={i} castShadow position={[x, 0.21, 0]} rotation={[0, 0, x < 0 ? 0.45 : -0.45]}>
              <coneGeometry args={[0.08, 0.16, 8]} />
              <meshStandardMaterial color="#6e442b" roughness={0.55} />
            </mesh>
          ))}
        </>
      )}

      {characterId === 'raccoon' && (
        <>
          {/* Charcoal continuous eye mask */}
          <mesh position={[0, 0.025, 0.245]} scale={[1.35, 0.56, 0.48]}>
            <sphereGeometry args={[0.18, 16, 12]} />
            <meshStandardMaterial color="#272c38" roughness={0.55} />
          </mesh>
          {/* Cream muzzle & dark nose */}
          <mesh position={[0, -0.09, 0.27]} scale={[1.15, 0.78, 0.85]}>
            <sphereGeometry args={[0.11, 14, 12]} />
            <meshStandardMaterial color="#f5ece0" roughness={0.55} />
          </mesh>
          <mesh position={[0, -0.07, 0.36]}>
            <sphereGeometry args={[0.036, 10, 10]} />
            <meshStandardMaterial color="#1f2430" roughness={0.3} />
          </mesh>
          {/* Rounded silver ears */}
          {[-0.22, 0.22].map((x, i) => (
            <mesh key={i} castShadow position={[x, 0.24, -0.02]}>
              <sphereGeometry args={[0.095, 12, 12]} />
              <meshStandardMaterial color="#8c94a3" roughness={0.55} />
            </mesh>
          ))}
        </>
      )}

      {characterId === 'curls' && (
        <>
          {/* Springy dark curls ring */}
          {[
            [-0.25, 0.16, 0.08],
            [0.25, 0.16, 0.08],
            [-0.28, 0.05, -0.02],
            [0.28, 0.05, -0.02],
            [-0.18, 0.2, -0.18],
            [0.18, 0.2, -0.18],
            [0, 0.18, -0.26],
          ].map(([x, y, z], i) => (
            <mesh key={i} castShadow position={[x, y, z]}>
              <sphereGeometry args={[0.105, 12, 12]} />
              <meshStandardMaterial color="#231712" roughness={0.7} />
            </mesh>
          ))}
          {/* Warm smile blush */}
          {[-0.16, 0.16].map((x, i) => (
            <mesh key={i} position={[x, -0.06, 0.27]}>
              <sphereGeometry args={[0.038, 10, 10]} />
              <meshStandardMaterial color="#c96b58" roughness={0.6} />
            </mesh>
          ))}
        </>
      )}

      {characterId === 'cat' && (
        <>
          {/* Cream muzzle & pink nose */}
          <mesh position={[0, -0.09, 0.27]} scale={[1.2, 0.72, 0.75]}>
            <sphereGeometry args={[0.11, 14, 12]} />
            <meshStandardMaterial color="#fff3dc" roughness={0.5} />
          </mesh>
          <mesh position={[0, -0.06, 0.35]}>
            <sphereGeometry args={[0.032, 10, 10]} />
            <meshStandardMaterial color="#f472b6" roughness={0.35} />
          </mesh>
          {/* Triangular ginger ears peeking beside toque */}
          {[-0.23, 0.23].map((x, i) => (
            <mesh key={i} castShadow position={[x, 0.26, 0]} rotation={[0, 0, x < 0 ? 0.32 : -0.32]}>
              <coneGeometry args={[0.095, 0.19, 4]} />
              <meshStandardMaterial color="#ea8c38" roughness={0.5} />
            </mesh>
          ))}
        </>
      )}

      {characterId === 'beard' && (
        <>
          {/* Rounded auburn beard */}
          <mesh castShadow position={[0, -0.15, 0.16]} scale={[1.15, 0.85, 0.9]}>
            <sphereGeometry args={[0.21, 16, 12]} />
            <meshStandardMaterial color="#9a3412" roughness={0.65} />
          </mesh>
          {/* Thick crescent brows */}
          {[-0.1, 0.1].map((x, i) => (
            <mesh key={i} position={[x, 0.11, 0.29]} rotation={[0, 0, x < 0 ? 0.12 : -0.12]}>
              <boxGeometry args={[0.11, 0.038, 0.04]} />
              <meshStandardMaterial color="#8f391b" roughness={0.6} />
            </mesh>
          ))}
        </>
      )}

      {characterId === 'wheelchair' && (
        <>
          {/* Short twist braids */}
          {[
            [-0.27, 0.12, 0.02],
            [0.27, 0.12, 0.02],
            [-0.23, 0.02, -0.16],
            [0.23, 0.02, -0.16],
            [0, 0.06, -0.28],
          ].map(([x, y, z], i) => (
            <mesh key={i} castShadow position={[x, y, z]} rotation={[0.3, 0, x < 0 ? 0.3 : -0.3]}>
              <capsuleGeometry args={[0.05, 0.14, 6, 10]} />
              <meshStandardMaterial color="#1d1411" roughness={0.65} />
            </mesh>
          ))}
        </>
      )}

      <ChefToque />
    </group>
  );
}

function WheelchairRig() {
  return (
    <group position={[0, 0.24, -0.02]}>
      {/* Teal seat frame & backrest */}
      <mesh castShadow position={[0, 0.06, 0]}>
        <boxGeometry args={[0.46, 0.08, 0.44]} />
        <meshStandardMaterial color="#1d9a9e" roughness={0.4} />
      </mesh>
      <mesh castShadow position={[0, 0.28, -0.21]}>
        <boxGeometry args={[0.44, 0.38, 0.07]} />
        <meshStandardMaterial color="#14777b" roughness={0.45} />
      </mesh>
      {/* Fitted footplate */}
      <mesh castShadow position={[0, -0.14, 0.26]}>
        <boxGeometry args={[0.34, 0.04, 0.16]} />
        <meshStandardMaterial color="#334155" roughness={0.45} />
      </mesh>
      {/* Two large rear wheels + silver push rims */}
      {[-0.29, 0.29].map((x, i) => (
        <group key={i} position={[x, 0, -0.04]} rotation={[0, 0, Math.PI / 2]}>
          <mesh castShadow>
            <torusGeometry args={[0.21, 0.036, 10, 24]} />
            <meshStandardMaterial color="#1e293b" roughness={0.55} />
          </mesh>
          <mesh position={[0, x < 0 ? 0.028 : -0.028, 0]}>
            <torusGeometry args={[0.165, 0.015, 8, 24]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.75} roughness={0.22} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.05, 0.05, 0.06, 12]} />
            <meshStandardMaterial color="#d4a441" metalness={0.65} roughness={0.25} />
          </mesh>
        </group>
      ))}
      {/* Two small front casters */}
      {[-0.19, 0.19].map((x, i) => (
        <mesh key={i} position={[x, -0.16, 0.2]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.065, 0.065, 0.04, 14]} />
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
    rootRef.current.rotation.y = currentRot + diff * 0.28;

    const speed = Math.hypot(chef.velocityX, chef.velocityZ);
    const moving = speed > 0.2;
    const bob = moving ? Math.abs(Math.sin(chef.walkCycle)) * 0.08 : 0;

    if (bodyRef.current) {
      bodyRef.current.position.y = (def.usesWheelchair ? 0.14 : 0) + bob;
      bodyRef.current.rotation.z = moving ? Math.sin(chef.walkCycle) * 0.06 : 0;
    }

    const swing = moving ? Math.sin(chef.walkCycle) * 0.65 : 0;
    const t = clockState.clock.elapsedTime;
    if (leftArmRef.current && rightArmRef.current) {
      if (chef.heldItem) {
        leftArmRef.current.rotation.x = -0.95;
        rightArmRef.current.rotation.x = -0.95;
      } else if (chef.isChopping || chef.isWashing) {
        leftArmRef.current.rotation.x = -0.5;
        rightArmRef.current.rotation.x = -0.7 + Math.sin(t * 22) * 0.55;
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
      chevronRef.current.position.y = 1.72 + Math.sin(t * 5) * 0.08;
      chevronRef.current.rotation.y = t * 1.8;
    }
  });

  return (
    <group ref={rootRef}>
      {/* Luminous floor selection ring matching scarf color */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
        <ringGeometry args={[0.37, isActiveControl ? 0.48 : 0.44, 32]} />
        <meshStandardMaterial
          color={def.scarfColor}
          emissive={def.scarfColor}
          emissiveIntensity={isActiveControl ? 0.75 : 0.25}
          roughness={0.3}
        />
      </mesh>

      {/* Active chef floating indicator chevron */}
      {isActiveControl && (
        <group ref={chevronRef} position={[0, 1.72, 0]}>
          <mesh rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.13, 0.2, 4]} />
            <meshStandardMaterial
              color={def.scarfColor}
              emissive={def.scarfColor}
              emissiveIntensity={0.65}
              roughness={0.25}
            />
          </mesh>
        </group>
      )}

      {def.usesWheelchair && <WheelchairRig />}

      <group ref={bodyRef}>
        {/* Capsule torso with colorful chef jacket */}
        <mesh castShadow position={[0, 0.56, 0]}>
          <capsuleGeometry args={[0.22, 0.22, 10, 18]} />
          <meshStandardMaterial color={def.jacketColor} roughness={0.5} />
        </mesh>

        {/* Crisp white apron & rounded front pocket */}
        <mesh castShadow position={[0, 0.51, 0.09]}>
          <cylinderGeometry args={[0.215, 0.23, 0.34, 18, 1, false, -Math.PI * 0.45, Math.PI * 0.9]} />
          <meshStandardMaterial color="#fffdf9" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.44, 0.24]}>
          <boxGeometry args={[0.18, 0.11, 0.035]} />
          <meshStandardMaterial color="#f1ede4" roughness={0.5} />
        </mesh>
        {/* Waist bow at back */}
        <mesh position={[0, 0.5, -0.23]}>
          <boxGeometry args={[0.14, 0.07, 0.05]} />
          <meshStandardMaterial color="#fffdf9" roughness={0.5} />
        </mesh>

        {/* Colorful neckerchief scarf */}
        <mesh castShadow position={[0, 0.77, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.19, 0.055, 10, 20]} />
          <meshStandardMaterial color={def.scarfColor} roughness={0.42} />
        </mesh>
        <mesh castShadow position={[0.13, 0.71, 0.16]} rotation={[0.35, 0.2, -0.4]}>
          <coneGeometry args={[0.06, 0.15, 8]} />
          <meshStandardMaterial color={def.scarfColor} roughness={0.42} />
        </mesh>

        {/* Species tail for raccoon / cat */}
        {characterId === 'raccoon' && (
          <group position={[0.08, 0.39, -0.28]} rotation={[0.5, 0.35, -0.25]}>
            <mesh castShadow>
              <capsuleGeometry args={[0.085, 0.26, 8, 12]} />
              <meshStandardMaterial color="#9ca3af" roughness={0.6} />
            </mesh>
            {[-0.08, 0.02, 0.11].map((y, idx) => (
              <mesh key={idx} position={[0, y, 0]}>
                <cylinderGeometry args={[0.09, 0.09, 0.04, 12]} />
                <meshStandardMaterial color="#272c38" roughness={0.65} />
              </mesh>
            ))}
          </group>
        )}
        {characterId === 'cat' && (
          <mesh castShadow position={[0, 0.44, -0.28]} rotation={[0.7, 0, 0]}>
            <capsuleGeometry args={[0.055, 0.28, 6, 12]} />
            <meshStandardMaterial color="#ea8c38" roughness={0.55} />
          </mesh>
        )}

        {/* Head */}
        <group position={[0, 1.07, 0]}>
          <CharacterHeadDetails characterId={characterId} />
        </group>

        {/* Left & Right stubby arms with mitten hands */}
        <group ref={leftArmRef} position={[-0.27, 0.67, 0]}>
          <mesh castShadow position={[0, -0.11, 0]}>
            <capsuleGeometry args={[0.072, 0.13, 6, 12]} />
            <meshStandardMaterial color={def.jacketColor} roughness={0.5} />
          </mesh>
          <mesh castShadow position={[0, -0.22, 0.02]}>
            <sphereGeometry args={[0.085, 12, 12]} />
            <meshStandardMaterial color={def.skinOrFurColor} roughness={0.45} />
          </mesh>
        </group>
        <group ref={rightArmRef} position={[0.27, 0.67, 0]}>
          <mesh castShadow position={[0, -0.11, 0]}>
            <capsuleGeometry args={[0.072, 0.13, 6, 12]} />
            <meshStandardMaterial color={def.jacketColor} roughness={0.5} />
          </mesh>
          <mesh castShadow position={[0, -0.22, 0.02]}>
            <sphereGeometry args={[0.085, 12, 12]} />
            <meshStandardMaterial color={def.skinOrFurColor} roughness={0.45} />
          </mesh>
        </group>

        {/* Legs & rounded dark navy kitchen clogs (standing chefs) */}
        {!def.usesWheelchair && (
          <>
            <group ref={leftLegRef} position={[-0.11, 0.24, 0]}>
              <mesh castShadow position={[0, -0.11, 0.02]}>
                <capsuleGeometry args={[0.075, 0.1, 6, 10]} />
                <meshStandardMaterial color="#1e293b" roughness={0.55} />
              </mesh>
            </group>
            <group ref={rightLegRef} position={[0.11, 0.24, 0]}>
              <mesh castShadow position={[0, -0.11, 0.02]}>
                <capsuleGeometry args={[0.075, 0.1, 6, 10]} />
                <meshStandardMaterial color="#1e293b" roughness={0.55} />
              </mesh>
            </group>
          </>
        )}

        {/* Held item right in front of chef's mitten hands */}
        {heldItem && (
          <group position={[0, 0.56, 0.48]}>
            <ItemVisual item={heldItem} scale={1.08} />
          </group>
        )}
      </group>
    </group>
  );
}
