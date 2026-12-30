import { Canvas } from '@react-three/fiber';
import { Component, type ReactNode } from 'react';
import { KitchenPreviewScene } from './scene/KitchenPreviewScene';

interface SceneBoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<
  { children: ReactNode },
  SceneBoundaryState
> {
  state: SceneBoundaryState = { hasError: false };

  static getDerivedStateFromError(): SceneBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="scene-fallback" role="alert">
          <div>
            <h1>Kitchen Assassin</h1>
            <p>WebGL could not be initialized in this browser context.</p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export function App() {
  return (
    <main className="app-shell">
      <header className="hud-overlay">
        <h1 className="hud-title">Kitchen Assassin</h1>
        <p className="hud-subtitle">10×10 Starter Kitchen · Three.js + React Three Fiber</p>
      </header>
      <SceneErrorBoundary>
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [8.5, 11.5, 10.5], fov: 36 }}
        >
          <KitchenPreviewScene />
        </Canvas>
      </SceneErrorBoundary>
    </main>
  );
}

export default App;
