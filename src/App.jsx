import { Canvas } from '@react-three/fiber'
import { Stats } from '@react-three/drei'
import { Suspense } from 'react'
import Rover from './components/Rover'
import CaveSystem from './components/CaveSystem'
import GasZones from './components/GasZones'
import Telemetry from './components/UI/Telemetry'
import GasSensors from './components/UI/GasSensors'
import './App.css'

function App() {
  return (
    <>
      <div className="info">
        <h1>Cave Exploration Rover</h1>
        <div className="controls-info">
          <p><strong>Rover:</strong> WASD or Arrow Keys to move | Space to brake</p>
          <p><strong>Speed:</strong> Hold Shift for 2x speed | Hold Ctrl for 0.5x speed</p>
          <p><strong>Camera:</strong> I/K = Height | J/L = Rotate</p>
          <p><strong>Mission:</strong> Explore cave tunnels and detect gas pockets</p>
        </div>
      </div>

      <Telemetry />
      <GasSensors />

      <Canvas
        shadows
        camera={{ position: [8, 8, 8], fov: 75 }}
        style={{ background: '#0a0805' }}
      >
        <Suspense fallback={null}>
          {/* Cave Lighting - Very dark with limited visibility */}

          {/* Minimal ambient light for deep cave atmosphere */}
          <ambientLight intensity={0.5} color="#ffffff" />

          {/* Dim entrance light from above */}
          <directionalLight
            position={[0, 20, 0]}
            intensity={0.4}
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
            shadow-camera-far={60}
            shadow-camera-left={-60}
            shadow-camera-right={60}
            shadow-camera-top={60}
            shadow-camera-bottom={-60}
            shadow-bias={-0.0001}
            color="#aa8866"
          />

          {/* Subtle hemisphere for cave ambiance */}
          <hemisphereLight
            skyColor="#443322"
            groundColor="#1a1410"
            intensity={0.3}
          />

          {/* Sparse cave lights - only a few scattered */}
          {[
            [-30, 8, -25], [25, 8, 30], [-15, 7, 40],
            [35, 9, -15], [0, 8, 0]
          ].map((pos, i) => (
            <group key={i}>
              <pointLight
                position={pos}
                intensity={0.4}
                distance={15}
                color="#ff9944"
                decay={2}
              />
              {/* Dim light fixture */}
              <mesh position={pos}>
                <sphereGeometry args={[0.15, 8, 8]} />
                <meshStandardMaterial
                  color="#ff9944"
                  emissive="#ff7722"
                  emissiveIntensity={1}
                />
              </mesh>
            </group>
          ))}

          {/* Dense fog for cave atmosphere - limited visibility */}
          <fog attach="fog" args={['#0a0805', 10, 40]} />

          {/* Cave environment */}
          <CaveSystem />
          <GasZones />
          <Rover />

          {/* Stats for debugging */}
          <Stats />
        </Suspense>
      </Canvas>
    </>
  )
}

export default App
