import type { ThemeId } from '../game/types';

interface StudioLightingProps {
  theme: ThemeId | 'overworld';
}

/**
 * Fast, zero-stall Unity URP-style 4-point toybox studio lighting rig.
 * Avoids heavy runtime PMREM cubemap stalls on software WebGL while keeping crisp
 * warm key shadows, cool turquoise rim separation, and warm/cool hemisphere fill.
 */
export function StudioLighting({ theme }: StudioLightingProps) {
  const isVolcanic = theme === 'volcanic';
  const isBalloon = theme === 'balloon';
  const isOverworld = theme === 'overworld';

  const hemiSky = isVolcanic ? '#c4b5ea' : isBalloon ? '#ffe5c8' : '#d6f4ff';
  const hemiGround = isVolcanic ? '#8a391c' : isBalloon ? '#b894c8' : '#338882';
  const keyColor = isVolcanic ? '#ffebd1' : isBalloon ? '#ffdfba' : '#fff8ea';
  const fillColor = isVolcanic ? '#5eead4' : isBalloon ? '#93c5fd' : '#7dd3fc';
  const keyIntensity = isVolcanic ? 1.9 : isBalloon ? 2.0 : 2.05;
  const shadowExtent = isOverworld ? 14 : 9;

  return (
    <>
      <hemisphereLight args={[hemiSky, hemiGround, isVolcanic ? 0.78 : 0.96]} />

      {/* Warm upper-left key directional light */}
      <directionalLight
        castShadow
        position={[7.5, 15.5, 8.5]}
        intensity={keyIntensity}
        color={keyColor}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.03}
        shadow-camera-left={-shadowExtent}
        shadow-camera-right={shadowExtent}
        shadow-camera-top={shadowExtent}
        shadow-camera-bottom={-shadowExtent}
        shadow-camera-near={2}
        shadow-camera-far={38}
      />

      {/* Cool turquoise ambient fill */}
      <directionalLight position={[-9.5, 8.5, -7.5]} intensity={0.68} color={fillColor} />

      {/* Delicate overhead rim separating white chef toques & food silhouettes */}
      <directionalLight position={[0, 12, -10]} intensity={0.45} color="#fff3db" />

      {/* Warm lava glow under-bounce on volcanic cavern */}
      {isVolcanic && (
        <pointLight position={[0, -2.5, 0]} intensity={1.8} distance={20} color="#ff6b1a" />
      )}
    </>
  );
}
