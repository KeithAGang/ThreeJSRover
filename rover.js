import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Scene setup
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0a0a);
scene.fog = new THREE.FogExp2(0x0a0a0a, 0.02);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// Orbit controls for camera
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;

// Enhanced Lighting
const ambientLight = new THREE.AmbientLight(0x202020, 0.3);
scene.add(ambientLight);

// Directional light for subtle shadows
const dirLight = new THREE.DirectionalLight(0x4a4a4a, 0.4);
dirLight.position.set(10, 15, 5);
dirLight.castShadow = true;
dirLight.shadow.camera.left = -30;
dirLight.shadow.camera.right = 30;
dirLight.shadow.camera.top = 30;
dirLight.shadow.camera.bottom = -30;
dirLight.shadow.mapSize.width = 2048;
dirLight.shadow.mapSize.height = 2048;
scene.add(dirLight);

// Headlamp on rover (will be added to model)
const headLight = new THREE.SpotLight(0xffffdd, 2);
headLight.castShadow = true;
headLight.angle = Math.PI / 5;
headLight.penumbra = 0.4;
headLight.decay = 1.5;
headLight.distance = 25;
headLight.shadow.mapSize.width = 1024;
headLight.shadow.mapSize.height = 1024;

// Overhead mine lights (atmospheric)
for (let i = 0; i < 8; i++) {
    const light = new THREE.PointLight(0xff7700, 0.5, 35);
    light.position.set(
        Math.random() * 40 - 20,
        6 + Math.random() * 2,
        Math.random() * 40 - 20
    );
    light.castShadow = true;
    light.shadow.mapSize.width = 512;
    light.shadow.mapSize.height = 512;
    scene.add(light);

    // Add visible light bulb
    const bulbGeometry = new THREE.SphereGeometry(0.15, 8, 8);
    const bulbMaterial = new THREE.MeshBasicMaterial({
        color: 0xff7700,
        transparent: true,
        opacity: 0.8
    });
    const bulb = new THREE.Mesh(bulbGeometry, bulbMaterial);
    bulb.position.copy(light.position);
    scene.add(bulb);
}

// Create Rover with GLB Model
class MiningRover {
    constructor(onLoad) {
        this.group = new THREE.Group();
        this.model = null;
        this.wheels = [];
        this.speed = 0;
        this.turnSpeed = 0;
        this.maxSpeed = 0.08;
        this.acceleration = 0.003;
        this.turnAcceleration = 0.0015;
        this.maxTurnSpeed = 0.03;
        this.loaded = false;

        this.loadModel(onLoad);
        scene.add(this.group);
    }

    loadModel(onLoad) {
        const loader = new GLTFLoader();
        loader.load(
            './public/models/low_poly_rover.glb',
            (gltf) => {
                this.model = gltf.scene;

                // Scale and position the model
                this.model.scale.set(0.3, 0.3, 0.3);
                this.model.position.y = 0;

                // Enable shadows for all meshes
                this.model.traverse((child) => {
                    if (child.isMesh) {
                        child.castShadow = true;
                        child.receiveShadow = true;

                        // Enhance materials
                        if (child.material) {
                            child.material.metalness = 0.4;
                            child.material.roughness = 0.7;
                        }

                        // Find wheels by name (adjust based on your model)
                        if (child.name.toLowerCase().includes('wheel')) {
                            this.wheels.push(child);
                        }
                    }
                });

                this.group.add(this.model);
                this.addHeadlights();
                this.loaded = true;

                if (onLoad) onLoad();
            },
            (progress) => {
                console.log(`Loading model: ${(progress.loaded / progress.total * 100).toFixed(2)}%`);
            },
            (error) => {
                console.error('Error loading model:', error);
                // Fallback to simple geometry if model fails
                this.createFallbackRover();
                this.loaded = true;
                if (onLoad) onLoad();
            }
        );
    }

    createFallbackRover() {
        // Simplified fallback rover if GLB fails to load
        const chassisGeometry = new THREE.BoxGeometry(0.5, 0.2, 0.8);
        const chassisMaterial = new THREE.MeshStandardMaterial({
            color: 0x444444,
            metalness: 0.5,
            roughness: 0.7
        });
        const chassis = new THREE.Mesh(chassisGeometry, chassisMaterial);
        chassis.position.y = 0.2;
        chassis.castShadow = true;
        this.group.add(chassis);

        // Create simple wheels
        const wheelGeometry = new THREE.CylinderGeometry(0.1, 0.1, 0.08, 16);
        const wheelMaterial = new THREE.MeshStandardMaterial({ color: 0x222222 });

        const positions = [
            [-0.25, 0.1, 0.3], [0.25, 0.1, 0.3],
            [-0.25, 0.1, -0.3], [0.25, 0.1, -0.3]
        ];

        positions.forEach(pos => {
            const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
            wheel.rotation.z = Math.PI / 2;
            wheel.position.set(...pos);
            wheel.castShadow = true;
            this.wheels.push(wheel);
            this.group.add(wheel);
        });
    }

    addHeadlights() {
        // Add glowing headlight spheres
        const lightGeometry = new THREE.SphereGeometry(0.05, 16, 16);
        const lightMaterial = new THREE.MeshStandardMaterial({
            color: 0xffffdd,
            emissive: 0xffffdd,
            emissiveIntensity: 1.2
        });

        const leftLight = new THREE.Mesh(lightGeometry, lightMaterial);
        leftLight.position.set(-0.2, 0.3, 0.4);
        this.group.add(leftLight);

        const rightLight = new THREE.Mesh(lightGeometry, lightMaterial);
        rightLight.position.set(0.2, 0.3, 0.4);
        this.group.add(rightLight);

        // Attach main spotlight
        headLight.position.set(0, 0.3, 0.4);
        headLight.target.position.set(0, 0, 3);
        this.group.add(headLight);
        this.group.add(headLight.target);
    }

    update() {
        if (!this.loaded) return;

        // Animate wheels with improved rotation
        if (this.speed !== 0 && this.wheels.length > 0) {
            this.wheels.forEach(wheel => {
                // Rotate wheels based on speed
                wheel.rotation.x += this.speed * 3;
            });
        }

        // Update position with smooth movement
        const moveVector = new THREE.Vector3(0, 0, this.speed);
        moveVector.applyQuaternion(this.group.quaternion);
        this.group.position.add(moveVector);

        // Update rotation
        this.group.rotation.y += this.turnSpeed;

        // Apply friction for realistic physics
        this.speed *= 0.97;
        this.turnSpeed *= 0.93;

        // Terrain following
        this.followTerrain();

        // Update headlight target
        if (headLight.target) {
            const targetPos = new THREE.Vector3(0, 0, 5);
            targetPos.applyQuaternion(this.group.quaternion);
            targetPos.add(this.group.position);
            headLight.target.position.copy(targetPos);
        }
    }

    followTerrain() {
        // Simple terrain following - in real rover this would be IMU + suspension
        const raycaster = new THREE.Raycaster();
        raycaster.set(
            new THREE.Vector3(this.group.position.x, 10, this.group.position.z),
            new THREE.Vector3(0, -1, 0)
        );

        const intersects = raycaster.intersectObjects(scene.children, true);
        if (intersects.length > 0) {
            const targetY = intersects[0].point.y + 0.08;
            this.group.position.y += (targetY - this.group.position.y) * 0.1;
        }
    }

    accelerate(direction) {
        this.speed += this.acceleration * direction;
        this.speed = Math.max(-this.maxSpeed / 2, Math.min(this.maxSpeed, this.speed));
    }

    turn(direction) {
        this.turnSpeed += this.turnAcceleration * direction;
        this.turnSpeed = Math.max(-this.maxTurnSpeed, Math.min(this.maxTurnSpeed, this.turnSpeed));
    }

    brake() {
        this.speed *= 0.9;
        this.turnSpeed *= 0.9;
    }
}

// Create enhanced mine environment
function createMineEnvironment() {
    // Mine floor with realistic rough terrain
    const floorGeometry = new THREE.PlaneGeometry(60, 60, 80, 80);
    const vertices = floorGeometry.attributes.position.array;

    // Create more interesting terrain with multiple noise layers
    for (let i = 0; i < vertices.length; i += 3) {
        const x = vertices[i];
        const y = vertices[i + 1];

        // Layered noise for realistic terrain
        const noise1 = Math.sin(x * 0.3) * Math.cos(y * 0.3) * 0.4;
        const noise2 = Math.sin(x * 0.8) * Math.cos(y * 0.8) * 0.15;
        const noise3 = Math.random() * 0.1;

        vertices[i + 2] = noise1 + noise2 + noise3;
    }

    floorGeometry.attributes.position.needsUpdate = true;
    floorGeometry.computeVertexNormals();

    const floorMaterial = new THREE.MeshStandardMaterial({
        color: 0x2a1810,
        roughness: 0.95,
        metalness: 0.05,
        flatShading: false
    });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Add darker patches for visual variation
    createFloorPatches();

    // Add rocks and obstacles
    createRocks();

    // Mine walls
    createMineWalls();

    // Support beams
    createSupportBeams();

    // Add dust particles
    createDustParticles();
}

function createFloorPatches() {
    for (let i = 0; i < 12; i++) {
        const geometry = new THREE.CircleGeometry(Math.random() * 3 + 1, 32);
        const material = new THREE.MeshStandardMaterial({
            color: 0x1a0f08,
            roughness: 1,
            transparent: true,
            opacity: 0.6
        });
        const patch = new THREE.Mesh(geometry, material);
        patch.rotation.x = -Math.PI / 2;
        patch.position.set(
            Math.random() * 50 - 25,
            0.05,
            Math.random() * 50 - 25
        );
        patch.receiveShadow = true;
        scene.add(patch);
    }
}

function createRocks() {
    const rockMaterial = new THREE.MeshStandardMaterial({
        color: 0x4a4a4a,
        roughness: 0.95,
        metalness: 0.05
    });

    for (let i = 0; i < 30; i++) {
        const size = Math.random() * 0.5 + 0.2;
        const geometry = new THREE.DodecahedronGeometry(size, 0);
        const rock = new THREE.Mesh(geometry, rockMaterial);

        rock.position.set(
            Math.random() * 40 - 20,
            size / 2,
            Math.random() * 40 - 20
        );

        rock.rotation.set(
            Math.random() * Math.PI,
            Math.random() * Math.PI,
            Math.random() * Math.PI
        );

        rock.castShadow = true;
        rock.receiveShadow = true;
        scene.add(rock);
    }
}

function createMineWalls() {
    const wallMaterial = new THREE.MeshStandardMaterial({
        color: 0x2d1f14,
        roughness: 0.9,
        metalness: 0.1
    });

    // Left wall
    const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(50, 8), wallMaterial);
    leftWall.position.set(-25, 4, 0);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.receiveShadow = true;
    scene.add(leftWall);

    // Right wall
    const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(50, 8), wallMaterial);
    rightWall.position.set(25, 4, 0);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.receiveShadow = true;
    scene.add(rightWall);

    // Back walls
    const backWall1 = new THREE.Mesh(new THREE.PlaneGeometry(50, 8), wallMaterial);
    backWall1.position.set(0, 4, -25);
    backWall1.receiveShadow = true;
    scene.add(backWall1);

    const backWall2 = new THREE.Mesh(new THREE.PlaneGeometry(50, 8), wallMaterial);
    backWall2.position.set(0, 4, 25);
    backWall2.rotation.y = Math.PI;
    backWall2.receiveShadow = true;
    scene.add(backWall2);

    // Ceiling
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(50, 50), wallMaterial);
    ceiling.position.y = 8;
    ceiling.rotation.x = Math.PI / 2;
    ceiling.receiveShadow = true;
    scene.add(ceiling);
}

function createSupportBeams() {
    const beamMaterial = new THREE.MeshStandardMaterial({
        color: 0x8B4513,
        roughness: 0.8,
        metalness: 0.2
    });

    for (let i = -20; i < 20; i += 8) {
        // Vertical beams
        const beam1 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 8, 0.2), beamMaterial);
        beam1.position.set(-24, 4, i);
        beam1.castShadow = true;
        scene.add(beam1);

        const beam2 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 8, 0.2), beamMaterial);
        beam2.position.set(24, 4, i);
        beam2.castShadow = true;
        scene.add(beam2);

        // Horizontal support
        const support = new THREE.Mesh(new THREE.BoxGeometry(48, 0.2, 0.2), beamMaterial);
        support.position.set(0, 7.8, i);
        support.castShadow = true;
        scene.add(support);
    }
}

// Gas zones (invisible danger zones)
const gasZones = [
    { position: new THREE.Vector3(-10, 0, -10), radius: 5, type: 'co', maxPPM: 200 },
    { position: new THREE.Vector3(12, 0, 8), radius: 4, type: 'methane', maxPPM: 500 },
    { position: new THREE.Vector3(-5, 0, 15), radius: 6, type: 'smoke', maxPPM: 150 },
    { position: new THREE.Vector3(8, 0, -15), radius: 3, type: 'co', maxPPM: 300 }
];

// Add visual indicators for gas zones (semi-transparent)
gasZones.forEach(zone => {
    const geometry = new THREE.CylinderGeometry(zone.radius, zone.radius, 0.1, 32);
    const material = new THREE.MeshBasicMaterial({
        color: zone.type === 'co' ? 0xff0000 :
               zone.type === 'methane' ? 0xffff00 : 0x888888,
        transparent: true,
        opacity: 0.1
    });
    const indicator = new THREE.Mesh(geometry, material);
    indicator.position.copy(zone.position);
    indicator.position.y = 0.05;
    scene.add(indicator);
});

// Sensor readings
const sensorReadings = {
    co: 0,
    methane: 0,
    smoke: 0
};

function updateGasSensors(roverPosition) {
    // Reset readings
    sensorReadings.co = 0;
    sensorReadings.methane = 0;
    sensorReadings.smoke = 0;

    // Check each gas zone
    gasZones.forEach(zone => {
        const distance = roverPosition.distanceTo(zone.position);
        if (distance < zone.radius) {
            // Calculate PPM based on distance (closer = higher)
            const intensity = 1 - (distance / zone.radius);
            const ppm = Math.floor(zone.maxPPM * intensity);

            if (zone.type === 'co') {
                sensorReadings.co = Math.max(sensorReadings.co, ppm);
            } else if (zone.type === 'methane') {
                sensorReadings.methane = Math.max(sensorReadings.methane, ppm);
            } else if (zone.type === 'smoke') {
                sensorReadings.smoke = Math.max(sensorReadings.smoke, ppm);
            }
        }
    });

    updateSensorUI();
}

function updateSensorUI() {
    // CO sensor
    document.getElementById('co-level').textContent = sensorReadings.co;
    const coBar = document.getElementById('co-bar');
    const coValue = document.getElementById('co-level');
    const coPercent = Math.min((sensorReadings.co / 200) * 100, 100);
    coBar.style.width = coPercent + '%';

    if (sensorReadings.co > 100) {
        coValue.className = 'sensor-value danger';
        coBar.className = 'bar-fill danger';
    } else if (sensorReadings.co > 50) {
        coValue.className = 'sensor-value warning';
        coBar.className = 'bar-fill warning';
    } else {
        coValue.className = 'sensor-value safe';
        coBar.className = 'bar-fill';
    }

    // Methane sensor
    document.getElementById('methane-level').textContent = sensorReadings.methane;
    const methaneBar = document.getElementById('methane-bar');
    const methaneValue = document.getElementById('methane-level');
    const methanePercent = Math.min((sensorReadings.methane / 500) * 100, 100);
    methaneBar.style.width = methanePercent + '%';

    if (sensorReadings.methane > 250) {
        methaneValue.className = 'sensor-value danger';
        methaneBar.className = 'bar-fill danger';
    } else if (sensorReadings.methane > 100) {
        methaneValue.className = 'sensor-value warning';
        methaneBar.className = 'bar-fill warning';
    } else {
        methaneValue.className = 'sensor-value safe';
        methaneBar.className = 'bar-fill';
    }

    // Smoke sensor
    document.getElementById('smoke-level').textContent = sensorReadings.smoke;
    const smokeBar = document.getElementById('smoke-bar');
    const smokeValue = document.getElementById('smoke-level');
    const smokePercent = Math.min((sensorReadings.smoke / 150) * 100, 100);
    smokeBar.style.width = smokePercent + '%';

    if (sensorReadings.smoke > 75) {
        smokeValue.className = 'sensor-value danger';
        smokeBar.className = 'bar-fill danger';
    } else if (sensorReadings.smoke > 30) {
        smokeValue.className = 'sensor-value warning';
        smokeBar.className = 'bar-fill warning';
    } else {
        smokeValue.className = 'sensor-value safe';
        smokeBar.className = 'bar-fill';
    }

    // Update warnings
    const warningsDiv = document.getElementById('warnings');
    warningsDiv.innerHTML = '';

    if (sensorReadings.co > 100) {
        warningsDiv.innerHTML += '<div class="warning-message">⚠ DANGER: High CO levels!</div>';
    }
    if (sensorReadings.methane > 250) {
        warningsDiv.innerHTML += '<div class="warning-message">⚠ DANGER: Explosive methane levels!</div>';
    }
    if (sensorReadings.smoke > 75) {
        warningsDiv.innerHTML += '<div class="warning-message">⚠ WARNING: High smoke detected!</div>';
    }
}

// Keyboard controls
const keys = {};
window.addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;
});
window.addEventListener('keyup', (e) => {
    keys[e.key.toLowerCase()] = false;
});

// Initialize
const rover = new MiningRover();
rover.group.position.y = 0.2;

createMineEnvironment();

camera.position.set(5, 5, 5);
camera.lookAt(rover.group.position);

// Animation loop
function animate() {
    requestAnimationFrame(animate);

    // Rover controls
    if (keys['w'] || keys['arrowup']) {
        rover.accelerate(1);
    }
    if (keys['s'] || keys['arrowdown']) {
        rover.accelerate(-1);
    }
    if (keys['a'] || keys['arrowleft']) {
        rover.turn(1);
    }
    if (keys['d'] || keys['arrowright']) {
        rover.turn(-1);
    }
    if (keys[' ']) {
        rover.brake();
    }

    rover.update();

    // Update camera to follow rover
    const idealOffset = new THREE.Vector3(0, 3, -5);
    idealOffset.applyQuaternion(rover.group.quaternion);
    idealOffset.add(rover.group.position);

    camera.position.lerp(idealOffset, 0.05);
    camera.lookAt(rover.group.position);

    // Update gas sensors
    updateGasSensors(rover.group.position);

    // Update telemetry
    document.getElementById('speed').textContent = Math.abs(rover.speed * 20).toFixed(2);
    document.getElementById('position').textContent =
        `${rover.group.position.x.toFixed(1)}, ${rover.group.position.y.toFixed(1)}, ${rover.group.position.z.toFixed(1)}`;

    controls.update();
    renderer.render(scene, camera);
}

// Handle window resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
