import type { IngredientType, Item, PlateIngredient } from '../game/types';

function SesameBun({ scale = 1 }: { scale?: number }) {
  return (
    <group scale={scale}>
      <mesh castShadow position={[0, 0.055, 0]}>
        <cylinderGeometry args={[0.24, 0.23, 0.08, 18]} />
        <meshStandardMaterial color="#e8ad56" roughness={0.55} />
      </mesh>
      <mesh castShadow position={[0, 0.12, 0]} scale={[1, 0.62, 1]}>
        <sphereGeometry args={[0.25, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#df9232" roughness={0.42} />
      </mesh>
      {[
        [0.08, 0.245, 0.06],
        [-0.09, 0.24, 0.07],
        [0.02, 0.265, -0.07],
        [-0.06, 0.245, -0.08],
        [0.11, 0.23, -0.04],
      ].map(([x, y, z], idx) => (
        <mesh key={idx} position={[x, y, z]}>
          <sphereGeometry args={[0.018, 8, 8]} />
          <meshStandardMaterial color="#fff7db" roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

function IngredientMesh({ ingredient }: { ingredient: IngredientType }) {
  switch (ingredient) {
    case 'bun':
      return <SesameBun />;

    case 'lettuce':
      return (
        <group position={[0, 0.14, 0]}>
          <mesh castShadow>
            <dodecahedronGeometry args={[0.22, 1]} />
            <meshStandardMaterial color="#4eb849" roughness={0.5} />
          </mesh>
          <mesh castShadow position={[0.08, 0.05, 0.06]}>
            <dodecahedronGeometry args={[0.14, 0]} />
            <meshStandardMaterial color="#6dd45b" roughness={0.45} />
          </mesh>
        </group>
      );

    case 'chopped_lettuce':
      return (
        <group position={[0, 0.05, 0]}>
          {[
            [0, 0, 0, 0.3],
            [0.09, 0.02, 0.05, 1.1],
            [-0.09, 0.02, -0.04, -0.6],
            [0.02, 0.04, -0.08, 2.0],
          ].map(([x, y, z, rot], i) => (
            <mesh key={i} castShadow position={[x, y, z]} rotation={[0, rot, 0]}>
              <boxGeometry args={[0.24, 0.045, 0.11]} />
              <meshStandardMaterial color={i % 2 === 0 ? '#55c64b' : '#7ae067'} roughness={0.45} />
            </mesh>
          ))}
        </group>
      );

    case 'tomato':
      return (
        <group position={[0, 0.15, 0]}>
          <mesh castShadow scale={[1.08, 0.85, 1.08]}>
            <sphereGeometry args={[0.2, 18, 14]} />
            <meshStandardMaterial color="#e63946" roughness={0.22} metalness={0.05} />
          </mesh>
          <mesh position={[0, 0.17, 0]}>
            <cylinderGeometry args={[0.03, 0.07, 0.05, 6]} />
            <meshStandardMaterial color="#2f8f3c" roughness={0.6} />
          </mesh>
        </group>
      );

    case 'chopped_tomato':
      return (
        <group position={[0, 0.04, 0]}>
          <mesh castShadow position={[-0.06, 0, 0.04]}>
            <cylinderGeometry args={[0.16, 0.16, 0.045, 18]} />
            <meshStandardMaterial color="#e63946" roughness={0.22} />
          </mesh>
          <mesh castShadow position={[0.07, 0.04, -0.04]}>
            <cylinderGeometry args={[0.15, 0.15, 0.045, 18]} />
            <meshStandardMaterial color="#f25764" roughness={0.22} />
          </mesh>
        </group>
      );

    case 'cheese':
      return (
        <mesh castShadow position={[0, 0.04, 0]} rotation={[0, 0.35, 0]}>
          <boxGeometry args={[0.34, 0.05, 0.34]} />
          <meshStandardMaterial color="#f7c948" roughness={0.32} />
        </mesh>
      );

    case 'raw_patty':
      return (
        <mesh castShadow position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.23, 0.23, 0.09, 20]} />
          <meshStandardMaterial color="#d8707a" roughness={0.65} />
        </mesh>
      );

    case 'cooked_patty':
      return (
        <group position={[0, 0.06, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.23, 0.23, 0.095, 20]} />
            <meshStandardMaterial color="#6e361c" roughness={0.42} />
          </mesh>
          {[-0.09, 0, 0.09].map((z, idx) => (
            <mesh key={idx} position={[0, 0.05, z]}>
              <boxGeometry args={[0.34, 0.012, 0.028]} />
              <meshStandardMaterial color="#3c1b0c" roughness={0.7} />
            </mesh>
          ))}
        </group>
      );

    case 'burnt_patty':
      return (
        <mesh castShadow position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.22, 0.23, 0.09, 14]} />
          <meshStandardMaterial color="#232022" roughness={0.95} />
        </mesh>
      );
  }
}

function PlatedBurger({ contents }: { contents: PlateIngredient[] }) {
  const hasBun = contents.includes('bun');
  const hasPatty = contents.includes('cooked_patty');
  const hasCheese = contents.includes('cheese');
  const hasLettuce = contents.includes('chopped_lettuce');
  const hasTomato = contents.includes('chopped_tomato');

  let y = 0.055;
  const elements: { key: string; y: number }[] = [];

  if (hasBun) {
    elements.push({ key: 'bottom-bun', y });
    y += 0.065;
  }
  if (hasPatty) {
    elements.push({ key: 'patty', y });
    y += 0.085;
  }
  if (hasCheese) {
    elements.push({ key: 'cheese', y });
    y += 0.032;
  }
  if (hasTomato) {
    elements.push({ key: 'tomato', y });
    y += 0.045;
  }
  if (hasLettuce) {
    elements.push({ key: 'lettuce', y });
    y += 0.052;
  }
  if (hasBun) {
    elements.push({ key: 'top-bun', y });
  }

  return (
    <group>
      {/* Gleaming ceramic white plate */}
      <mesh castShadow receiveShadow position={[0, 0.025, 0]}>
        <cylinderGeometry args={[0.33, 0.26, 0.05, 24]} />
        <meshStandardMaterial color="#fffdf8" roughness={0.22} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0.052, 0]}>
        <cylinderGeometry args={[0.24, 0.24, 0.008, 24]} />
        <meshStandardMaterial color="#ece7dc" roughness={0.35} />
      </mesh>

      {elements.map((layer) => {
        switch (layer.key) {
          case 'bottom-bun':
            return (
              <mesh key={layer.key} castShadow position={[0, layer.y + 0.03, 0]}>
                <cylinderGeometry args={[0.23, 0.21, 0.065, 18]} />
                <meshStandardMaterial color="#e8ad56" roughness={0.5} />
              </mesh>
            );
          case 'patty':
            return (
              <mesh key={layer.key} castShadow position={[0.015, layer.y + 0.04, 0]}>
                <cylinderGeometry args={[0.235, 0.235, 0.085, 20]} />
                <meshStandardMaterial color="#6e361c" roughness={0.38} />
              </mesh>
            );
          case 'cheese':
            return (
              <mesh
                key={layer.key}
                castShadow
                position={[0, layer.y + 0.018, 0]}
                rotation={[0, 0.65, 0]}
              >
                <boxGeometry args={[0.36, 0.034, 0.36]} />
                <meshStandardMaterial color="#f7c948" roughness={0.25} />
              </mesh>
            );
          case 'tomato':
            return (
              <mesh key={layer.key} castShadow position={[-0.02, layer.y + 0.022, 0.01]}>
                <cylinderGeometry args={[0.2, 0.2, 0.044, 18]} />
                <meshStandardMaterial color="#e63946" roughness={0.2} />
              </mesh>
            );
          case 'lettuce':
            return (
              <mesh
                key={layer.key}
                castShadow
                position={[0, layer.y + 0.022, 0]}
                rotation={[0, 0.2, 0]}
              >
                <cylinderGeometry args={[0.25, 0.23, 0.048, 9]} />
                <meshStandardMaterial color="#55c64b" roughness={0.4} />
              </mesh>
            );
          case 'top-bun':
            return (
              <group key={layer.key} position={[0, layer.y, 0]}>
                <mesh castShadow scale={[1, 0.64, 1]}>
                  <sphereGeometry args={[0.24, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
                  <meshStandardMaterial color="#df9232" roughness={0.36} />
                </mesh>
                {[
                  [0.08, 0.13, 0.05],
                  [-0.08, 0.13, 0.07],
                  [0.02, 0.15, -0.07],
                  [-0.06, 0.135, -0.07],
                ].map(([sx, sy, sz], i) => (
                  <mesh key={i} position={[sx, sy, sz]}>
                    <sphereGeometry args={[0.017, 8, 8]} />
                    <meshStandardMaterial color="#fff8dd" roughness={0.45} />
                  </mesh>
                ))}
              </group>
            );
          default:
            return null;
        }
      })}
    </group>
  );
}

function DirtyPlateMesh() {
  return (
    <group>
      <mesh castShadow receiveShadow position={[0, 0.025, 0]}>
        <cylinderGeometry args={[0.33, 0.26, 0.05, 24]} />
        <meshStandardMaterial color="#ddd2be" roughness={0.65} />
      </mesh>
      <mesh position={[0.06, 0.053, 0.04]}>
        <cylinderGeometry args={[0.11, 0.11, 0.01, 14]} />
        <meshStandardMaterial color="#7d5333" roughness={0.75} />
      </mesh>
      <mesh position={[-0.09, 0.053, -0.05]}>
        <cylinderGeometry args={[0.08, 0.08, 0.01, 12]} />
        <meshStandardMaterial color="#9c6b43" roughness={0.75} />
      </mesh>
    </group>
  );
}

function ExtinguisherMesh() {
  return (
    <group position={[0, 0.24, 0]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.13, 0.14, 0.42, 18]} />
        <meshStandardMaterial color="#dc2626" roughness={0.28} metalness={0.18} />
      </mesh>
      <mesh castShadow position={[0, 0.22, 0]}>
        <sphereGeometry args={[0.13, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#dc2626" roughness={0.28} metalness={0.18} />
      </mesh>
      {/* Brass valve & squeeze lever */}
      <mesh castShadow position={[0, 0.34, 0]}>
        <cylinderGeometry args={[0.045, 0.055, 0.08, 12]} />
        <meshStandardMaterial color="#d4a441" metalness={0.65} roughness={0.28} />
      </mesh>
      <mesh castShadow position={[0.06, 0.39, 0]} rotation={[0, 0, -0.35]}>
        <boxGeometry args={[0.15, 0.03, 0.04]} />
        <meshStandardMaterial color="#1f2937" roughness={0.5} />
      </mesh>
      {/* Cream pressure gauge */}
      <mesh position={[0, 0.34, 0.06]}>
        <cylinderGeometry args={[0.038, 0.038, 0.025, 12]} />
        <meshStandardMaterial color="#fbf4e4" roughness={0.4} />
      </mesh>
      {/* Black nozzle cone */}
      <mesh castShadow position={[-0.14, 0.24, 0.09]} rotation={[0.5, 0, 0.8]}>
        <coneGeometry args={[0.06, 0.16, 12]} />
        <meshStandardMaterial color="#111827" roughness={0.55} />
      </mesh>
    </group>
  );
}

export function ItemVisual({ item, scale = 1 }: { item: Item; scale?: number }) {
  return (
    <group scale={scale}>
      {item.kind === 'ingredient' && <IngredientMesh ingredient={item.ingredient} />}
      {item.kind === 'plate' && <PlatedBurger contents={item.contents} />}
      {item.kind === 'dirty_plate' && <DirtyPlateMesh />}
      {item.kind === 'extinguisher' && <ExtinguisherMesh />}
    </group>
  );
}
