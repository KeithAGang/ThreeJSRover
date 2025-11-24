import { useMemo } from 'react'
import * as THREE from 'three'
import { createNoise2D } from 'simplex-noise'

// Create noise generator once
const noise2D = createNoise2D()

// Define cave layout - chambers and tunnels
const caveLayout = {
  // Main chambers (open areas with gas zones)
  chambers: [
    { id: 'start', center: [0, 0], radius: 8, hasGas: null },
    { id: 'north', center: [0, 30], radius: 10, hasGas: 'methane' },
    { id: 'northeast', center: [30, 25], radius: 7, hasGas: 'smoke' },
    { id: 'east', center: [40, -10], radius: 9, hasGas: 'smoke' },
    { id: 'southeast', center: [25, -30], radius: 6, hasGas: 'co' },
    { id: 'south', center: [-5, -35], radius: 8, hasGas: 'methane' },
    { id: 'southwest', center: [-30, -25], radius: 7, hasGas: 'co' },
    { id: 'west', center: [-35, 5], radius: 10, hasGas: 'co' },
    { id: 'northwest', center: [-25, 30], radius: 8, hasGas: 'methane' },
    { id: 'central', center: [10, -5], radius: 6, hasGas: 'co' }
  ],

  // Tunnels connecting chambers
  tunnels: [
    { from: [0, 0], to: [0, 30], width: 4 },         // start to north
    { from: [0, 30], to: [30, 25], width: 3.5 },     // north to northeast
    { from: [30, 25], to: [40, -10], width: 3 },     // northeast to east
    { from: [40, -10], to: [25, -30], width: 3.5 },  // east to southeast
    { from: [25, -30], to: [-5, -35], width: 3 },    // southeast to south
    { from: [-5, -35], to: [-30, -25], width: 3.5 }, // south to southwest
    { from: [-30, -25], to: [-35, 5], width: 4 },    // southwest to west
    { from: [-35, 5], to: [-25, 30], width: 3.5 },   // west to northwest
    { from: [-25, 30], to: [0, 30], width: 3 },      // northwest to north
    { from: [0, 0], to: [10, -5], width: 3 },        // start to central
    { from: [10, -5], to: [30, 25], width: 2.5 }     // central to northeast
  ]
}

// Cave floor with varied height
function CaveFloor() {
  const terrain = useMemo(() => {
    const geometry = new THREE.PlaneGeometry(100, 100, 50, 50)
    const vertices = geometry.attributes.position.array

    for (let i = 0; i < vertices.length; i += 3) {
      const x = vertices[i]
      const z = vertices[i + 1]

      // Gentler terrain variation
      const noise1 = noise2D(x * 0.03, z * 0.03) * 0.5
      const noise2 = noise2D(x * 0.08, z * 0.08) * 0.2

      vertices[i + 2] = noise1 + noise2
    }

    geometry.attributes.position.needsUpdate = true
    geometry.computeVertexNormals()
    return geometry
  }, [])

  return (
    <mesh
      name="floor"
      rotation={[-Math.PI / 2, 0, 0]}
      receiveShadow
      geometry={terrain}
      position={[0, 0, 0]}
    >
      <meshStandardMaterial
        color="#2a1f18"
        roughness={0.98}
        metalness={0.02}
      />
    </mesh>
  )
}

// Tunnel walls - create corridor system
function TunnelWalls() {
  const walls = useMemo(() => {
    const wallMeshes = []

    caveLayout.tunnels.forEach((tunnel, idx) => {
      const [x1, z1] = tunnel.from
      const [x2, z2] = tunnel.to

      const dx = x2 - x1
      const dz = z2 - z1
      const length = Math.sqrt(dx * dx + dz * dz)
      const angle = Math.atan2(dz, dx)

      const centerX = (x1 + x2) / 2
      const centerZ = (z1 + z2) / 2

      // Left wall
      wallMeshes.push({
        key: `tunnel-${idx}-left`,
        position: [
          centerX - Math.sin(angle) * tunnel.width,
          4,
          centerZ + Math.cos(angle) * tunnel.width
        ],
        rotation: [0, angle, 0],
        scale: [length + 2, 8, 0.5]
      })

      // Right wall
      wallMeshes.push({
        key: `tunnel-${idx}-right`,
        position: [
          centerX + Math.sin(angle) * tunnel.width,
          4,
          centerZ - Math.cos(angle) * tunnel.width
        ],
        rotation: [0, angle, 0],
        scale: [length + 2, 8, 0.5]
      })
    })

    return wallMeshes
  }, [])

  return (
    <>
      {walls.map((wall) => (
        <mesh
          key={wall.key}
          position={wall.position}
          rotation={wall.rotation}
          castShadow
          receiveShadow
        >
          <boxGeometry args={wall.scale} />
          <meshStandardMaterial
            color="#3a2618"
            roughness={0.95}
            metalness={0.05}
          />
        </mesh>
      ))}
    </>
  )
}

// Chamber walls - circular boundary walls for open areas
function ChamberWalls() {
  const walls = useMemo(() => {
    const wallSegments = []

    caveLayout.chambers.forEach((chamber) => {
      const [cx, cz] = chamber.center
      const segments = 16

      for (let i = 0; i < segments; i++) {
        const angle1 = (i / segments) * Math.PI * 2
        const angle2 = ((i + 1) / segments) * Math.PI * 2

        const x1 = cx + Math.cos(angle1) * chamber.radius
        const z1 = cz + Math.sin(angle1) * chamber.radius
        const x2 = cx + Math.cos(angle2) * chamber.radius
        const z2 = cz + Math.sin(angle2) * chamber.radius

        const centerX = (x1 + x2) / 2
        const centerZ = (z1 + z2) / 2
        const length = Math.sqrt((x2-x1)*(x2-x1) + (z2-z1)*(z2-z1))
        const angle = Math.atan2(z2 - z1, x2 - x1)

        // Only create wall if not near a tunnel entrance
        let isTunnelEntrance = false
        caveLayout.tunnels.forEach(tunnel => {
          const [tx1, tz1] = tunnel.from
          const [tx2, tz2] = tunnel.to

          const dist1 = Math.sqrt((centerX-tx1)*(centerX-tx1) + (centerZ-tz1)*(centerZ-tz1))
          const dist2 = Math.sqrt((centerX-tx2)*(centerX-tx2) + (centerZ-tz2)*(centerZ-tz2))

          if (dist1 < chamber.radius * 1.2 || dist2 < chamber.radius * 1.2) {
            isTunnelEntrance = true
          }
        })

        if (!isTunnelEntrance) {
          wallSegments.push({
            key: `${chamber.id}-wall-${i}`,
            position: [centerX, 4, centerZ],
            rotation: [0, angle, 0],
            scale: [length, 8, 0.5]
          })
        }
      }
    })

    return wallSegments
  }, [])

  return (
    <>
      {walls.map((wall) => (
        <mesh
          key={wall.key}
          position={wall.position}
          rotation={wall.rotation}
          castShadow
          receiveShadow
        >
          <boxGeometry args={wall.scale} />
          <meshStandardMaterial
            color="#3a2618"
            roughness={0.95}
            metalness={0.05}
          />
        </mesh>
      ))}
    </>
  )
}

// Cave ceiling
function CaveCeiling() {
  const ceiling = useMemo(() => {
    const geometry = new THREE.PlaneGeometry(100, 100, 40, 40)
    const vertices = geometry.attributes.position.array

    for (let i = 0; i < vertices.length; i += 3) {
      const x = vertices[i]
      const z = vertices[i + 1]
      vertices[i + 2] = noise2D(x * 0.05, z * 0.05) * 1.5 - 0.3
    }

    geometry.attributes.position.needsUpdate = true
    geometry.computeVertexNormals()
    return geometry
  }, [])

  return (
    <mesh
      rotation={[Math.PI / 2, 0, 0]}
      position={[0, 10, 0]}
      receiveShadow
      geometry={ceiling}
    >
      <meshStandardMaterial
        color="#1a1410"
        roughness={0.95}
        metalness={0.05}
      />
    </mesh>
  )
}

// Rocks and formations in chambers
function ChamberFormations() {
  const formations = useMemo(() => {
    const data = []
    const colors = ['#5a5a5a', '#4a4a4a', '#3d3d3d', '#656565', '#504030']

    caveLayout.chambers.forEach(chamber => {
      const [cx, cz] = chamber.center
      const count = Math.floor(chamber.radius * 2)

      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2
        const distance = Math.random() * (chamber.radius - 2)
        const x = cx + Math.cos(angle) * distance
        const z = cz + Math.sin(angle) * distance
        const size = 0.3 + Math.random() * 0.8

        data.push({
          position: [x, size * 0.4, z],
          size,
          rotation: [Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI],
          color: colors[Math.floor(Math.random() * colors.length)]
        })
      }
    })

    return data
  }, [])

  return (
    <>
      {formations.map((rock, i) => (
        <mesh
          key={i}
          position={rock.position}
          rotation={rock.rotation}
          castShadow
          receiveShadow
        >
          <dodecahedronGeometry args={[rock.size, 0]} />
          <meshStandardMaterial
            color={rock.color}
            roughness={0.9}
            metalness={0.1}
          />
        </mesh>
      ))}
    </>
  )
}

// Glowing markers in some chambers
function ChamberLights() {
  const lights = useMemo(() => {
    return caveLayout.chambers
      .filter(chamber => chamber.hasGas)
      .map(chamber => ({
        position: chamber.center,
        color: chamber.hasGas === 'co' ? '#ff6666' :
               chamber.hasGas === 'methane' ? '#ffff66' : '#888888'
      }))
  }, [])

  return (
    <>
      {lights.map((light, i) => (
        <group key={i} position={[light.position[0], 1, light.position[1]]}>
          <pointLight
            intensity={0.3}
            distance={8}
            color={light.color}
          />
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshStandardMaterial
              color={light.color}
              emissive={light.color}
              emissiveIntensity={1}
            />
          </mesh>
        </group>
      ))}
    </>
  )
}

export default function CaveSystem() {
  return (
    <group>
      <CaveFloor />
      <TunnelWalls />
      <ChamberWalls />
      <CaveCeiling />
      <ChamberFormations />
      <ChamberLights />
    </group>
  )
}

// Export chamber data for gas zone placement
export { caveLayout }
