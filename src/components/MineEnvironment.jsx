import { useMemo } from 'react'
import * as THREE from 'three'

function Floor() {
  const terrain = useMemo(() => {
    const geometry = new THREE.PlaneGeometry(80, 80, 80, 80)
    const vertices = geometry.attributes.position.array

    // Add more subtle, realistic terrain variations
    for (let i = 0; i < vertices.length; i += 3) {
      const x = vertices[i]
      const y = vertices[i + 1]
      // Gentler terrain - small bumps and variations
      vertices[i + 2] = Math.random() * 0.15 + Math.sin(x * 0.3) * 0.1 + Math.cos(y * 0.4) * 0.08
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
        color="#3d2f20"
        roughness={0.98}
        metalness={0.02}
        envMapIntensity={0.2}
      />
    </mesh>
  )
}

function Rocks() {
  const rocks = useMemo(() => {
    const rockData = []
    const colors = ['#5a5a5a', '#4a4a4a', '#3d3d3d', '#656565', '#504030']
    for (let i = 0; i < 45; i++) {
      const size = Math.random() * 0.5 + 0.15
      rockData.push({
        position: [
          Math.random() * 60 - 30,
          size * 0.35, // Partially buried in ground
          Math.random() * 60 - 30
        ],
        rotation: [
          Math.random() * Math.PI,
          Math.random() * Math.PI,
          Math.random() * Math.PI
        ],
        size,
        color: colors[Math.floor(Math.random() * colors.length)],
        roughness: 0.85 + Math.random() * 0.1,
        metalness: 0.05 + Math.random() * 0.1
      })
    }
    return rockData
  }, [])

  return (
    <>
      {rocks.map((rock, i) => (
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
            roughness={rock.roughness}
            metalness={rock.metalness}
          />
        </mesh>
      ))}
    </>
  )
}

function Walls() {
  return (
    <>
      {/* Left wall */}
      <mesh position={[-35, 5, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[70, 10]} />
        <meshStandardMaterial color="#2d1f12" roughness={0.97} metalness={0.03} />
      </mesh>

      {/* Right wall */}
      <mesh position={[35, 5, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[70, 10]} />
        <meshStandardMaterial color="#2d1f12" roughness={0.97} metalness={0.03} />
      </mesh>

      {/* Back wall */}
      <mesh position={[0, 5, -35]} receiveShadow>
        <planeGeometry args={[70, 10]} />
        <meshStandardMaterial color="#2d1f12" roughness={0.97} metalness={0.03} />
      </mesh>

      {/* Front wall */}
      <mesh position={[0, 5, 35]} rotation={[0, Math.PI, 0]} receiveShadow>
        <planeGeometry args={[70, 10]} />
        <meshStandardMaterial color="#2d1f12" roughness={0.97} metalness={0.03} />
      </mesh>

      {/* Ceiling */}
      <mesh position={[0, 10, 0]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[70, 70]} />
        <meshStandardMaterial color="#1a1410" roughness={0.95} metalness={0.05} />
      </mesh>
    </>
  )
}

function SupportBeams() {
  const beams = useMemo(() => {
    const beamData = []
    for (let i = -30; i <= 30; i += 10) {
      beamData.push(
        // Left vertical
        { position: [-34, 5, i], args: [0.3, 10, 0.3], key: `left-${i}` },
        // Right vertical
        { position: [34, 5, i], args: [0.3, 10, 0.3], key: `right-${i}` },
        // Horizontal support
        { position: [0, 9.7, i], args: [68, 0.3, 0.3], key: `top-${i}` }
      )
    }
    return beamData
  }, [])

  return (
    <>
      {beams.map((beam) => (
        <mesh key={beam.key} position={beam.position} castShadow>
          <boxGeometry args={beam.args} />
          <meshStandardMaterial color="#6B4423" roughness={0.85} metalness={0.15} />
        </mesh>
      ))}
    </>
  )
}

export default function MineEnvironment() {
  return (
    <group>
      <Floor />
      <Rocks />
      <Walls />
      <SupportBeams />
    </group>
  )
}
