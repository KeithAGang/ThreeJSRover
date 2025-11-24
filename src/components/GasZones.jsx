import { useMemo } from 'react'
import { caveLayout } from './CaveSystem'

// Generate gas zones based on cave chamber layout
const gasZonesData = caveLayout.chambers
  .filter(chamber => chamber.hasGas)
  .map(chamber => ({
    position: [chamber.center[0], 0.05, chamber.center[1]],
    radius: chamber.radius * 0.7, // Gas doesn't fill entire chamber
    type: chamber.hasGas,
    maxPPM: chamber.hasGas === 'co' ? 300 + Math.random() * 150 :
            chamber.hasGas === 'methane' ? 450 + Math.random() * 200 :
            180 + Math.random() * 100,
    color: chamber.hasGas === 'co' ? 0xff0000 :
           chamber.hasGas === 'methane' ? 0xffff00 : 0x888888
  }))

export default function GasZones() {
  return (
    <>
      {gasZonesData.map((zone, i) => (
        <group key={i} position={zone.position}>
          {/* Main gas zone indicator */}
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[zone.radius, zone.radius, 0.05, 32]} />
            <meshBasicMaterial
              color={zone.color}
              transparent
              opacity={0.15}
            />
          </mesh>

          {/* Outer glow ring */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
            <ringGeometry args={[zone.radius * 0.9, zone.radius * 1.1, 32]} />
            <meshBasicMaterial
              color={zone.color}
              transparent
              opacity={0.2}
              side={2}
            />
          </mesh>

          {/* Center warning marker */}
          <mesh position={[0, 0.3, 0]}>
            <sphereGeometry args={[0.15, 16, 16]} />
            <meshStandardMaterial
              color={zone.color}
              emissive={zone.color}
              emissiveIntensity={0.8}
              transparent
              opacity={0.6}
            />
          </mesh>
        </group>
      ))}
    </>
  )
}

export { gasZonesData }
