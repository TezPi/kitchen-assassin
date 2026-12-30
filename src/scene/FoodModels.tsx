import { useMemo } from 'react';
import type { IngredientType, Item, PlateIngredient } from '../game/types';
import { getProceduralTextures } from './proceduralTextures';

const SESAME_SEEDS: [number, number, number, number][] = [
  [0.09, 0.242, 0.06, 0.3],
  [-0.095, 0.238, 0.075, -0.4],
  [0.015, 0.264, -0.065, 0.8],
  [-0.065, 0.244, -0.085, 1.2],
  [0.115, 0.226, -0.045, -0.7],
  [-0.01, 0.258, 0.095, 0.2],
  [0.055, 0.252, -0.01, -0.2],
];

function SesameBun({ scale = 1 }: { scale?: number }) {
  return (
    <group scale={scale}>
      {/* Toasted golden bottom bun */}
      <mesh castShadow receiveShadow position={[0, 0.045, 0]}>
        <cylinderGeometry args={[0.24, 0.22, 0.075, 22]} />
        <meshStandardMaterial color="#e8ad56" roughness={0.52} />
      </mesh>
      {/* Subtle cream crumb seam */}
      <mesh position={[0, 0.09, 0]}>
        <cylinderGeometry args={[0.232, 0.232, 0.022, 22]} />
        <meshStandardMaterial color="#f6deb1" roughness={0.7} />
      </mesh>
      {/* Glossy glazed brioche dome */}
      <mesh castShadow position={[0, 0.105, 0]} scale={[1, 0.64, 1]}>
        <sphereGeometry args={[0.252, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial
          color="#e08f2c"
          roughness={0.34}
        />
      </mesh>
      {SESAME_SEEDS.map(([x, y, z, rot], idx) => (
        <mesh key={idx} position={[x, y, z]} rotation={[0.2, rot, 0.1]} scale={[1.4, 0.55, 0.85]}>
          <sphereGeometry args={[0.015, 8, 6]} />
          <meshStandardMaterial color="#fff8dd" roughness={0.42} />
        </mesh>
      ))}
    </group>
  );
}

function IngredientMesh({ ingredient }: { ingredient: IngredientType }) {
  const textures = useMemo(() => getProceduralTextures(), []);

  switch (ingredient) {
    case 'bun':
      return <SesameBun />;

    case 'lettuce':
      return (
        <group position={[0, 0.14, 0]}>
          {/* Core crisp cabbage ball */}
          <mesh castShadow>
            <sphereGeometry args={[0.16, 16, 12]} />
            <meshStandardMaterial color="#72d95c" roughness={0.45} />
          </mesh>
          {/* Six ruffled outer lettuce leaves */}
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = (i / 6) * Math.PI * 2;
            return (
              <mesh
                key={i}
                castShadow
                position={[Math.cos(a) * 0.12, -0.01 + (i % 2) * 0.03, Math.sin(a) * 0.12]}
                rotation={[0.35 * Math.sin(a), a, 0.35 * Math.cos(a)]}
                scale={[1.1, 0.72, 0.95]}
              >
                <dodecahedronGeometry args={[0.135, 1]} />
                <meshStandardMaterial
                  color={i % 2 === 0 ? '#4eb849' : '#5fd154'}
                  roughness={0.42}
                />
              </mesh>
            );
          })}
        </group>
      );

    case 'chopped_lettuce':
      return (
        <group position={[0, 0.045, 0]}>
          {[
            [0, 0, 0, 0.3, '#4eb849'],
            [0.085, 0.024, 0.055, 1.15, '#6cd95e'],
            [-0.085, 0.022, -0.045, -0.6, '#58c74f'],
            [0.02, 0.042, -0.075, 2.05, '#7ee36f'],
            [-0.05, 0.038, 0.065, -1.4, '#46ad41'],
          ].map(([x, y, z, rot, color], i) => (
            <mesh
              key={i}
              castShadow
              position={[x as number, y as number, z as number]}
              rotation={[0.08, rot as number, 0.06]}
            >
              <boxGeometry args={[0.25, 0.038, 0.1]} />
              <meshStandardMaterial
                color={color as string}
                roughness={0.38}
              />
            </mesh>
          ))}
        </group>
      );

    case 'tomato':
      return (
        <group position={[0, 0.155, 0]}>
          <mesh castShadow scale={[1.1, 0.86, 1.1]}>
            <sphereGeometry args={[0.2, 22, 16]} />
            <meshStandardMaterial
              color="#e63342"
              roughness={0.18}
            />
          </mesh>
          {/* Five-leaf green star calyx */}
          {[0, 1, 2, 3, 4].map((i) => {
            const a = (i / 5) * Math.PI * 2;
            return (
              <mesh
                key={i}
                position={[Math.cos(a) * 0.055, 0.17, Math.sin(a) * 0.055]}
                rotation={[0.45, -a, 0]}
              >
                <boxGeometry args={[0.09, 0.018, 0.035]} />
                <meshStandardMaterial color="#2f9e44" roughness={0.5} />
              </mesh>
            );
          })}
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.018, 0.024, 0.065, 8]} />
            <meshStandardMaterial color="#247c35" roughness={0.55} />
          </mesh>
        </group>
      );

    case 'chopped_tomato':
      return (
        <group position={[0, 0.035, 0]}>
          <mesh castShadow position={[-0.065, 0, 0.045]}>
            <cylinderGeometry args={[0.165, 0.165, 0.042, 22]} />
            <meshStandardMaterial
              map={textures.tomatoSliceTop}
              roughness={0.2}
            />
          </mesh>
          <mesh castShadow position={[0.065, 0.042, -0.04]} rotation={[0.06, 0.4, -0.04]}>
            <cylinderGeometry args={[0.155, 0.155, 0.042, 22]} />
            <meshStandardMaterial
              map={textures.tomatoSliceTop}
              roughness={0.2}
            />
          </mesh>
        </group>
      );

    case 'cheese':
      return (
        <group position={[0, 0.035, 0]} rotation={[0, 0.35, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.35, 0.044, 0.35]} />
            <meshStandardMaterial
              color="#f9c83c"
              roughness={0.24}
            />
          </mesh>
          {/* Decorative cheddar bevel fold */}
          <mesh castShadow position={[0.04, 0.03, 0.04]} rotation={[0.05, 0.2, -0.05]}>
            <boxGeometry args={[0.29, 0.025, 0.29]} />
            <meshStandardMaterial color="#ffd559" roughness={0.25} />
          </mesh>
        </group>
      );

    case 'raw_patty':
      return (
        <group position={[0, 0.058, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.23, 0.235, 0.09, 22]} />
            <meshStandardMaterial color="#dc737c" roughness={0.58} />
          </mesh>
          {[
            [-0.08, 0.046, 0.05],
            [0.09, 0.046, -0.04],
            [-0.02, 0.046, -0.09],
          ].map(([x, y, z], i) => (
            <mesh key={i} position={[x, y, z]} rotation={[0, i * 0.7, 0]}>
              <boxGeometry args={[0.07, 0.008, 0.024]} />
              <meshStandardMaterial color="#f6c4c8" roughness={0.6} />
            </mesh>
          ))}
        </group>
      );

    case 'cooked_patty':
      return (
        <group position={[0, 0.06, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.235, 0.235, 0.098, 22]} />
            <meshStandardMaterial
              color="#6f3418"
              roughness={0.38}
            />
          </mesh>
          {[-0.09, 0, 0.09].map((z, idx) => (
            <mesh key={idx} position={[0, 0.052, z]}>
              <boxGeometry args={[0.35, 0.012, 0.026]} />
              <meshStandardMaterial color="#2f1307" roughness={0.75} />
            </mesh>
          ))}
        </group>
      );

    case 'burnt_patty':
      return (
        <group position={[0, 0.06, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.215, 0.23, 0.092, 14]} />
            <meshStandardMaterial color="#1f1c1e" roughness={0.94} />
          </mesh>
          <mesh position={[0.05, 0.048, -0.03]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={0.75} />
          </mesh>
        </group>
      );
  }
}

function PlatedBurger({ contents }: { contents: PlateIngredient[] }) {
  const textures = useMemo(() => getProceduralTextures(), []);

  const hasBun = contents.includes('bun');
  const hasPatty = contents.includes('cooked_patty');
  const hasCheese = contents.includes('cheese');
  const hasLettuce = contents.includes('chopped_lettuce');
  const hasTomato = contents.includes('chopped_tomato');

  let y = 0.055;
  const elements: { key: string; y: number }[] = [];

  if (hasBun) {
    elements.push({ key: 'bottom-bun', y });
    y += 0.068;
  }
  if (hasPatty) {
    elements.push({ key: 'patty', y });
    y += 0.088;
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
      {/* Gleaming double-rim porcelain white plate */}
      <mesh castShadow receiveShadow position={[0, 0.024, 0]}>
        <cylinderGeometry args={[0.35, 0.25, 0.048, 28]} />
        <meshStandardMaterial
          color="#fffefa"
          roughness={0.14}
        />
      </mesh>
      <mesh position={[0, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.255, 0.012, 8, 28]} />
        <meshStandardMaterial color="#e5ded0" roughness={0.35} />
      </mesh>

      {elements.map((layer) => {
        switch (layer.key) {
          case 'bottom-bun':
            return (
              <mesh key={layer.key} castShadow position={[0, layer.y + 0.032, 0]}>
                <cylinderGeometry args={[0.235, 0.215, 0.068, 22]} />
                <meshStandardMaterial color="#e8ad56" roughness={0.5} />
              </mesh>
            );
          case 'patty':
            return (
              <mesh key={layer.key} castShadow position={[0.02, layer.y + 0.042, 0]}>
                <cylinderGeometry args={[0.242, 0.24, 0.088, 22]} />
                <meshStandardMaterial
                  color="#6e3317"
                  roughness={0.36}
                />
              </mesh>
            );
          case 'cheese':
            return (
              <mesh
                key={layer.key}
                castShadow
                position={[0, layer.y + 0.018, 0.01]}
                rotation={[0.05, 0.72, -0.04]}
              >
                <boxGeometry args={[0.38, 0.034, 0.38]} />
                <meshStandardMaterial
                  color="#fbca36"
                  roughness={0.2}
                />
              </mesh>
            );
          case 'tomato':
            return (
              <mesh key={layer.key} castShadow position={[-0.025, layer.y + 0.022, 0.02]}>
                <cylinderGeometry args={[0.205, 0.205, 0.044, 22]} />
                <meshStandardMaterial
                  map={textures.tomatoSliceTop}
                  roughness={0.18}
                />
              </mesh>
            );
          case 'lettuce':
            return (
              <group key={layer.key} position={[0, layer.y + 0.02, 0]}>
                <mesh castShadow rotation={[0, 0.2, 0]}>
                  <cylinderGeometry args={[0.275, 0.24, 0.048, 10]} />
                  <meshStandardMaterial color="#52c449" roughness={0.36} />
                </mesh>
                <mesh castShadow position={[0.03, 0.01, -0.02]} rotation={[0, 0.75, 0]}>
                  <cylinderGeometry args={[0.26, 0.22, 0.042, 9]} />
                  <meshStandardMaterial color="#71dc63" roughness={0.38} />
                </mesh>
              </group>
            );
          case 'top-bun':
            return (
              <group key={layer.key} position={[0, layer.y, 0]}>
                <mesh castShadow scale={[1, 0.66, 1]}>
                  <sphereGeometry args={[0.248, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
                  <meshStandardMaterial
                    color="#e08e29"
                    roughness={0.32}
                  />
                </mesh>
                {SESAME_SEEDS.slice(0, 6).map(([sx, sy, sz, rot], i) => (
                  <mesh
                    key={i}
                    position={[sx * 0.94, sy - 0.11, sz * 0.94]}
                    rotation={[0.2, rot, 0.1]}
                    scale={[1.35, 0.55, 0.85]}
                  >
                    <sphereGeometry args={[0.014, 8, 6]} />
                    <meshStandardMaterial color="#fff8dd" roughness={0.4} />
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
      <mesh castShadow receiveShadow position={[0, 0.024, 0]}>
        <cylinderGeometry args={[0.34, 0.25, 0.048, 24]} />
        <meshStandardMaterial color="#d8ccb8" roughness={0.62} />
      </mesh>
      <mesh position={[0.06, 0.051, 0.04]}>
        <cylinderGeometry args={[0.12, 0.12, 0.01, 14]} />
        <meshStandardMaterial color="#7b4e2d" roughness={0.7} />
      </mesh>
      <mesh position={[-0.09, 0.051, -0.06]}>
        <cylinderGeometry args={[0.085, 0.085, 0.01, 12]} />
        <meshStandardMaterial color="#a16c42" roughness={0.72} />
      </mesh>
      <mesh position={[0.02, 0.052, -0.11]}>
        <cylinderGeometry args={[0.05, 0.05, 0.01, 10]} />
        <meshStandardMaterial color="#588142" roughness={0.7} />
      </mesh>
    </group>
  );
}

function ExtinguisherMesh() {
  return (
    <group position={[0, 0.23, 0]}>
      {/* Glossy red enamel cylinder */}
      <mesh castShadow>
        <cylinderGeometry args={[0.132, 0.142, 0.42, 22]} />
        <meshStandardMaterial
          color="#dc2626"
          roughness={0.22}
          metalness={0.12}
        />
      </mesh>
      {/* Cream identification label band */}
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.138, 0.14, 0.11, 22]} />
        <meshStandardMaterial color="#fff9eb" roughness={0.42} />
      </mesh>
      {/* Rounded shoulder dome */}
      <mesh castShadow position={[0, 0.21, 0]}>
        <sphereGeometry args={[0.132, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial
          color="#dc2626"
          roughness={0.22}
        />
      </mesh>
      {/* Dark protective rubber foot ring */}
      <mesh position={[0, -0.21, 0]}>
        <cylinderGeometry args={[0.145, 0.148, 0.04, 22]} />
        <meshStandardMaterial color="#1f2937" roughness={0.75} />
      </mesh>
      {/* Polished brass valve & squeeze handle */}
      <mesh castShadow position={[0, 0.34, 0]}>
        <cylinderGeometry args={[0.048, 0.058, 0.085, 14]} />
        <meshStandardMaterial color="#e0b248" metalness={0.78} roughness={0.22} />
      </mesh>
      <mesh castShadow position={[0.075, 0.39, 0]} rotation={[0, 0, -0.35]}>
        <boxGeometry args={[0.16, 0.028, 0.042]} />
        <meshStandardMaterial color="#1e293b" roughness={0.48} />
      </mesh>
      {/* Cream pressure gauge dial with tiny red needle */}
      <mesh position={[0, 0.34, 0.062]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.042, 0.042, 0.026, 16]} />
        <meshStandardMaterial color="#fbf4e4" roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.34, 0.076]} rotation={[0, 0, 0.5]}>
        <boxGeometry args={[0.04, 0.008, 0.008]} />
        <meshStandardMaterial color="#dc2626" />
      </mesh>
      {/* Curved hose & flared horn nozzle */}
      <mesh castShadow position={[-0.1, 0.29, 0.05]} rotation={[0.4, 0.3, 0.9]}>
        <torusGeometry args={[0.085, 0.022, 8, 16, Math.PI * 0.8]} />
        <meshStandardMaterial color="#111827" roughness={0.6} />
      </mesh>
      <mesh castShadow position={[-0.155, 0.21, 0.11]} rotation={[0.55, 0, 0.78]}>
        <coneGeometry args={[0.068, 0.17, 14]} />
        <meshStandardMaterial color="#111827" roughness={0.5} />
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
