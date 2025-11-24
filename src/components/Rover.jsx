import { useRef, useEffect, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import useRoverStore from '../store/useRoverStore'
import { caveLayout } from './CaveSystem'

// Model-based Rover
function ModelRover() {
  const [modelError, setModelError] = useState(false)
  const spotLightRef = useRef()
  const targetRef = useRef()
  const modelRef = useRef()

  let gltf
  try {
    gltf = useGLTF('/models/low_poly_rover.glb')
  } catch (error) {
    console.error('Failed to load rover model:', error)
    setModelError(true)
  }

  useEffect(() => {
    if (gltf?.scene) {
      gltf.scene.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true
          child.receiveShadow = true
        }
      })
    }
  }, [gltf])

  useEffect(() => {
    if (spotLightRef.current && targetRef.current) {
      spotLightRef.current.target = targetRef.current
    }
  }, [])

  // Fallback to procedural rover if model fails to load
  if (modelError || !gltf?.scene) {
    return <ProceduralRover />
  }

  return (
    <group>
      {/* The GLB Model */}
      <primitive
        ref={modelRef}
        object={gltf.scene.clone()}
        scale={[0.3, 0.3, 0.3]}
        position={[0, 0, 0]}
        rotation={[0, 0, 0]}
      />

      {/* Headlights - positioned to match rover front */}
      <pointLight position={[-0.2, 0.3, 0.4]} intensity={1.5} distance={3} color="#ffffaa" />
      <pointLight position={[0.2, 0.3, 0.4]} intensity={1.5} distance={3} color="#ffffaa" />

      {/* Main spotlight - pointing forward */}
      <spotLight
        ref={spotLightRef}
        position={[0, 0.4, 0.4]}
        angle={Math.PI / 4.5}
        penumbra={0.3}
        intensity={3}
        distance={30}
        castShadow
        color="#ffffdd"
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      {/* Spotlight target positioned in front of rover */}
      <object3D ref={targetRef} position={[0, 0, 8]} />

      {/* Sensor indicator lights */}
      <mesh position={[0, 0.5, 0.3]}>
        <sphereGeometry args={[0.02, 8, 8]} />
        <meshStandardMaterial color="#00ff00" emissive="#00ff00" emissiveIntensity={0.8} />
      </mesh>
    </group>
  )
}

// Procedural Rover (fallback if no model)
function ProceduralRover() {
  const spotLightRef = useRef()
  const targetRef = useRef()

  useEffect(() => {
    if (spotLightRef.current && targetRef.current) {
      spotLightRef.current.target = targetRef.current
    }
  }, [])

  return (
    <group>
      {/* Main chassis */}
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.4, 0.15, 0.6]} />
        <meshStandardMaterial
          color="#555555"
          metalness={0.6}
          roughness={0.5}
          emissive="#222222"
          emissiveIntensity={0.1}
        />
      </mesh>

      {/* Electronics bay */}
      <mesh position={[0, 0.315, -0.05]} castShadow>
        <boxGeometry args={[0.25, 0.08, 0.3]} />
        <meshStandardMaterial
          color="#2a6a2a"
          metalness={0.4}
          roughness={0.6}
          emissive="#1a3a1a"
          emissiveIntensity={0.2}
        />
      </mesh>

      {/* Wheels - 6 wheel design */}
      {[
        [-0.22, 0.08, 0.25],   // Front left
        [0.22, 0.08, 0.25],    // Front right
        [-0.22, 0.08, 0],      // Middle left
        [0.22, 0.08, 0],       // Middle right
        [-0.22, 0.08, -0.25],  // Rear left
        [0.22, 0.08, -0.25]    // Rear right
      ].map((pos, i) => (
        <mesh key={i} position={pos} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.08, 0.08, 0.06, 16]} />
          <meshStandardMaterial
            color="#333333"
            metalness={0.2}
            roughness={0.8}
            emissive="#111111"
            emissiveIntensity={0.05}
          />
        </mesh>
      ))}

      {/* Sensor housing */}
      <group position={[0, 0.39, 0.2]}>
        <mesh>
          <boxGeometry args={[0.15, 0.06, 0.1]} />
          <meshStandardMaterial
            color="#6a6a6a"
            metalness={0.7}
            roughness={0.3}
            emissive="#2a2a2a"
            emissiveIntensity={0.15}
          />
        </mesh>
        {/* Individual sensors */}
        {[-0.04, 0, 0.04].map((x, i) => (
          <mesh key={i} position={[x, 0.04, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 0.03, 8]} />
            <meshStandardMaterial
              color="#ff6666"
              metalness={0.8}
              roughness={0.2}
              emissive="#ff0000"
              emissiveIntensity={0.4}
            />
          </mesh>
        ))}
      </group>

      {/* Headlights */}
      <mesh position={[-0.15, 0.25, 0.32]}>
        <sphereGeometry args={[0.03, 8, 8]} />
        <meshStandardMaterial color="#ffffaa" emissive="#ffffaa" emissiveIntensity={0.8} />
      </mesh>
      <mesh position={[0.15, 0.25, 0.32]}>
        <sphereGeometry args={[0.03, 8, 8]} />
        <meshStandardMaterial color="#ffffaa" emissive="#ffffaa" emissiveIntensity={0.8} />
      </mesh>

      {/* Spotlight - pointing forward */}
      <spotLight
        ref={spotLightRef}
        position={[0, 0.3, 0.35]}
        angle={Math.PI / 5}
        penumbra={0.4}
        intensity={2}
        distance={25}
        castShadow
        color="#ffffdd"
      />
      {/* Spotlight target positioned in front of rover */}
      <object3D ref={targetRef} position={[0, 0, 5]} />
    </group>
  )
}

// Main Rover Component
export default function Rover() {
  const roverRef = useRef()
  const [cameraOffset, setCameraOffset] = useState({ distance: 6, height: 4, angle: 0 })

  const { position, setPosition, rotation, setRotation, speed, setSpeed,
          turnSpeed, setTurnSpeed, keys, setKey, setSensorReadings } = useRoverStore()

  const [speedMultiplier, setSpeedMultiplier] = useState(1.0)

  const baseMaxSpeed = 0.08
  const maxSpeed = baseMaxSpeed * speedMultiplier
  const acceleration = 0.003 * speedMultiplier
  const maxTurnSpeed = 0.03
  const turnAcceleration = 0.0015
  const friction = 0.92
  const turnFriction = 0.88

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e) => {
      const key = e.key.toLowerCase()
      setKey(key, true)
    }

    const handleKeyUp = (e) => {
      const key = e.key.toLowerCase()
      setKey(key, false)
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [])


  useFrame((state, delta) => {
    if (!roverRef.current) return

    let currentSpeed = speed
    let currentTurnSpeed = turnSpeed

    // Handle rover controls
    if (keys.w || keys.arrowup) {
      currentSpeed += acceleration
    }
    if (keys.s || keys.arrowdown) {
      currentSpeed -= acceleration
    }
    if (keys.a || keys.arrowleft) {
      currentTurnSpeed += turnAcceleration
    }
    if (keys.d || keys.arrowright) {
      currentTurnSpeed -= turnAcceleration
    }
    if (keys[' ']) {
      currentSpeed *= 0.9
      currentTurnSpeed *= 0.9
    }

    // Handle camera controls (IJKL)
    const newCameraOffset = { ...cameraOffset }
    if (keys.i) {
      newCameraOffset.height = Math.min(newCameraOffset.height + 0.1, 10)
    }
    if (keys.k) {
      newCameraOffset.height = Math.max(newCameraOffset.height - 0.1, 1)
    }
    if (keys.j) {
      newCameraOffset.angle -= 0.02
    }
    if (keys.l) {
      newCameraOffset.angle += 0.02
    }
    if (newCameraOffset.height !== cameraOffset.height || newCameraOffset.angle !== cameraOffset.angle) {
      setCameraOffset(newCameraOffset)
    }

    // Speed modifier controls (Shift = 2x speed, Ctrl = 0.5x speed)
    if (keys.shift) {
      setSpeedMultiplier(2.0)
    } else if (keys.control) {
      setSpeedMultiplier(0.5)
    } else {
      setSpeedMultiplier(1.0)
    }

    // Clamp speeds
    currentSpeed = Math.max(-maxSpeed / 2, Math.min(maxSpeed, currentSpeed))
    currentTurnSpeed = Math.max(-maxTurnSpeed, Math.min(maxTurnSpeed, currentTurnSpeed))

    // Apply friction (smoother deceleration)
    currentSpeed *= friction
    currentTurnSpeed *= turnFriction

    setSpeed(currentSpeed)
    setTurnSpeed(currentTurnSpeed)

    // Update rotation
    const newRotation = rotation + currentTurnSpeed
    setRotation(newRotation)
    roverRef.current.rotation.y = newRotation

    // Update position
    const moveVector = new THREE.Vector3(0, 0, currentSpeed)
    moveVector.applyAxisAngle(new THREE.Vector3(0, 1, 0), newRotation)

    let newPosition = {
      x: position.x + moveVector.x,
      y: position.y,
      z: position.z + moveVector.z
    }

    // Collision detection with rocks and walls
    const collisionRadius = 0.35 // Rover's collision radius
    const collisionRaycaster = new THREE.Raycaster()
    const directions = [
      new THREE.Vector3(1, 0, 0),   // right
      new THREE.Vector3(-1, 0, 0),  // left
      new THREE.Vector3(0, 0, 1),   // forward
      new THREE.Vector3(0, 0, -1),  // back
    ]

    let hasCollision = false
    directions.forEach(dir => {
      collisionRaycaster.set(
        new THREE.Vector3(position.x, position.y + 0.2, position.z),
        dir
      )
      const obstacles = state.scene.children.filter(obj =>
        obj.type === 'Mesh' && obj.geometry &&
        (obj.geometry.type === 'DodecahedronGeometry' || obj.geometry.type === 'BoxGeometry')
      )
      const hits = collisionRaycaster.intersectObjects(obstacles, false)
      if (hits.length > 0 && hits[0].distance < collisionRadius) {
        hasCollision = true
      }
    })

    // Prevent movement if collision detected
    if (hasCollision) {
      newPosition.x = position.x
      newPosition.z = position.z
      currentSpeed *= 0.5 // Dampen speed on collision
      setSpeed(currentSpeed)
    }

    // Keep rover within cave boundaries (larger area for exploration)
    const boundaryLimit = 55
    newPosition.x = Math.max(-boundaryLimit, Math.min(boundaryLimit, newPosition.x))
    newPosition.z = Math.max(-boundaryLimit, Math.min(boundaryLimit, newPosition.z))

    // Simple terrain following (raycasting) - only check the floor
    const raycaster = new THREE.Raycaster()
    raycaster.set(
      new THREE.Vector3(newPosition.x, 20, newPosition.z),
      new THREE.Vector3(0, -1, 0)
    )

    // Find the floor mesh by name
    const floor = state.scene.getObjectByName('floor')

    if (floor) {
      const intersects = raycaster.intersectObject(floor, false)
      if (intersects.length > 0) {
        // Wheel radius is 0.08, wheels positioned at y=0.08 in the rover model
        // So we need the rover group to be at ground + 0.08 for wheels to touch
        const targetHeight = intersects[0].point.y + 0.08
        // Smooth interpolation to prevent jitter
        newPosition.y = THREE.MathUtils.lerp(newPosition.y, targetHeight, 0.15)
      }
    } else {
      // Fallback if floor not found - keep at safe height
      newPosition.y = 0.08
    }

    setPosition(newPosition)
    roverRef.current.position.set(newPosition.x, newPosition.y, newPosition.z)

    // Update camera to follow rover with user-controlled offset
    const idealOffset = new THREE.Vector3(0, cameraOffset.height, -cameraOffset.distance)
    // Apply camera angle adjustment
    idealOffset.applyAxisAngle(new THREE.Vector3(0, 1, 0), cameraOffset.angle)
    // Apply rover rotation
    idealOffset.applyAxisAngle(new THREE.Vector3(0, 1, 0), newRotation)
    idealOffset.add(new THREE.Vector3(newPosition.x, newPosition.y, newPosition.z))

    state.camera.position.lerp(idealOffset, 0.1)
    const lookAtPoint = new THREE.Vector3(newPosition.x, newPosition.y + 0.5, newPosition.z)
    state.camera.lookAt(lookAtPoint)

    // Update gas sensors (check proximity to gas zones)
    updateGasSensors(newPosition)
  })

  const updateGasSensors = (pos) => {
    // Get gas zones from cave chambers
    const gasZones = caveLayout.chambers
      .filter(chamber => chamber.hasGas)
      .map(chamber => ({
        position: { x: chamber.center[0], z: chamber.center[1] },
        radius: chamber.radius * 0.7,
        type: chamber.hasGas,
        maxPPM: chamber.hasGas === 'co' ? 350 :
                chamber.hasGas === 'methane' ? 550 : 200
      }))

    const readings = { co: 0, methane: 0, smoke: 0 }

    gasZones.forEach(zone => {
      const distance = Math.sqrt(
        Math.pow(pos.x - zone.position.x, 2) +
        Math.pow(pos.z - zone.position.z, 2)
      )

      if (distance < zone.radius) {
        const intensity = 1 - (distance / zone.radius)
        const ppm = Math.floor(zone.maxPPM * intensity)

        if (zone.type === 'co') {
          readings.co = Math.max(readings.co, ppm)
        } else if (zone.type === 'methane') {
          readings.methane = Math.max(readings.methane, ppm)
        } else if (zone.type === 'smoke') {
          readings.smoke = Math.max(readings.smoke, ppm)
        }
      }
    })

    setSensorReadings(readings)
  }

  return (
    <group ref={roverRef} position={[position.x, position.y, position.z]}>
      <ProceduralRover />
    </group>
  )
}
