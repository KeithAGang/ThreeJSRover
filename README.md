# Mining Rover Simulation

A realistic Three.js + React simulation of a mining rover that can be built in real life with Arduino/ESP32.

## Features

- **6-wheel rover** with realistic physics
- **Gas detection** system (CO, Methane, Smoke) using MQ-series sensors
- **Mine environment** with rough terrain, rocks, and obstacles
- **Real-time telemetry** display
- **GLTF model support** with procedural fallback
- Built with React + react-three-fiber

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run the development server:**
   ```bash
   npm run dev
   ```

3. **Open your browser** to `http://localhost:3000`

## Controls

- **W / Arrow Up** - Move forward
- **S / Arrow Down** - Move backward
- **A / Arrow Left** - Turn left
- **D / Arrow Right** - Turn right
- **Space** - Brake

## 3D Models

The simulation will work out-of-the-box with procedural geometry. To use custom 3D models:

### Where to Find Models

**Free Sources:**

1. **Sketchfab** (https://sketchfab.com)
   - Search: "mars rover", "mining robot", "exploration rover"
   - Filter by "Downloadable" and "Free"
   - Download as GLB/GLTF format

2. **Thingiverse** (https://thingiverse.com)
   - Great for 3D printable rover designs
   - Many include STL files (need conversion to GLB)

3. **Free3D** (https://free3d.com)
   - Search: "robot", "rover", "vehicle"
   - Filter by free models

4. **TurboSquid Free** (https://turbosquid.com/Search/3D-Models/free)
   - Professional quality free models

5. **NASA 3D Resources** (https://nasa3d.arc.nasa.gov)
   - Real rover models (Curiosity, Perseverance, etc.)
   - Free to use!

### Recommended Models

Here are some good free models to get you started:

1. **"Mars Rover Curiosity"** by NASA on Sketchfab
   - URL: https://sketchfab.com/3d-models/curiosity-rover-81089ac5be814089a8dfd56e5f7b7315
   - License: CC Attribution

2. **"Simple Rover"** search on Thingiverse
   - Many simple, buildable designs

### How to Use Models

1. **Download** a model in GLB or GLTF format

2. **Place the model** in `public/models/rover.glb`

3. **The simulation will automatically detect and use it!**

If the file is named differently, update the path in `src/components/Rover.jsx`:

```javascript
// Line ~150
fetch('/models/rover.glb')  // Change this to your model name
```

### Converting Other Formats

If you have a model in another format (FBX, OBJ, STL, etc.):

**Online Converters:**
- https://products.aspose.app/3d/conversion
- https://imagetostl.com/convert/file/obj/to/glb

**Desktop Tools:**
- **Blender** (Free) - Import → Export as GLB
- **MeshLab** (Free) - Convert between formats

## Hardware Build Guide

This simulation is designed to be realistic for an Arduino/ESP32 build.

### Components Needed

**Electronics:**
- ESP32 DevKit or Arduino Mega ($8-15)
- 6x N20 or TT DC motors ($10-20)
- 2x L298N motor drivers or 1x TB6612FNG ($3-8)
- MQ-7 CO sensor ($2-5)
- MQ-4 Methane sensor ($2-5)
- MQ-2 Smoke sensor ($2-5)
- MPU6050 IMU (optional, for terrain sensing) ($3-5)
- 2x LED headlights ($1-3)
- 7.4V 2S LiPo battery ($15-25)
- Buck converter for 5V ($2-5)

**Mechanical:**
- Wheels (6x, matching motor shaft) ($5-15)
- Chassis material (acrylic, wood, or 3D printed) ($5-20)
- Screws, standoffs, wiring ($5-10)

**Total Estimated Cost:** $60-140

### Build Tips

1. **Start simple** - Build a 4-wheel version first
2. **Test sensors individually** before integrating
3. **Use the simulation** to understand movement patterns
4. **Scale the design** - The simulation uses ~40cm length, adjust as needed

### Arduino/ESP32 Code Structure

```cpp
// Pseudocode structure
void setup() {
  // Initialize motors
  // Initialize MQ sensors
  // Initialize serial/WiFi
}

void loop() {
  // Read gas sensors
  int co_ppm = analogRead(MQ7_PIN);
  int methane_ppm = analogRead(MQ4_PIN);

  // Read controls (Bluetooth/WiFi)
  // Update motor speeds
  // Send telemetry

  delay(50);
}
```

### Sensor Wiring

**MQ Series Sensors:**
- VCC → 5V
- GND → GND
- AO → ESP32 ADC pin (GPIO 34, 35, etc.)
- DO → Optional digital threshold

**Motor Driver (L298N):**
- IN1, IN2, IN3, IN4 → ESP32 GPIO pins
- ENA, ENB → ESP32 PWM pins
- Motor power → 7.4V battery
- Logic power → 5V from buck converter

## Project Structure

```
├── src/
│   ├── components/
│   │   ├── Rover.jsx           # Main rover component with GLTF loader
│   │   ├── MineEnvironment.jsx # Mine terrain and obstacles
│   │   ├── GasZones.jsx        # Gas detection zones
│   │   └── UI/
│   │       ├── Telemetry.jsx   # Speed and position display
│   │       └── GasSensors.jsx  # Gas sensor readings
│   ├── store/
│   │   └── useRoverStore.js    # Zustand state management
│   ├── App.jsx                 # Main application
│   ├── App.css                 # Styling
│   └── main.jsx                # Entry point
├── public/
│   └── models/                 # Place 3D models here
│       └── rover.glb           # Your rover model (optional)
├── index.html
├── package.json
└── vite.config.js
```

## Gas Detection System

The simulation includes 4 gas zones with different gas types:

- **Zone 1:** CO at (-10, -10), radius 5m, max 200 PPM
- **Zone 2:** Methane at (12, 8), radius 4m, max 500 PPM
- **Zone 3:** Smoke at (-5, 15), radius 6m, max 150 PPM
- **Zone 4:** CO at (8, -15), radius 3m, max 300 PPM

**Warning Thresholds:**
- CO: >50 PPM warning, >100 PPM danger
- Methane: >100 PPM warning, >250 PPM danger (explosive!)
- Smoke: >30 PPM warning, >75 PPM danger

## Customization

### Adjust Rover Speed

Edit `src/components/Rover.jsx`:

```javascript
const maxSpeed = 0.05        // Increase for faster movement
const acceleration = 0.002   // Increase for quicker acceleration
```

### Add More Gas Zones

Edit `src/components/GasZones.jsx`:

```javascript
const gasZonesData = [
  // Add new zones here
  { position: [x, 0.05, z], radius: 5, type: 'co', maxPPM: 200, color: 0xff0000 }
]
```

### Change Terrain

Edit `src/components/MineEnvironment.jsx` to modify terrain roughness, add more obstacles, etc.

## Technologies Used

- **React 18** - UI framework
- **Three.js** - 3D graphics library
- **@react-three/fiber** - React renderer for Three.js
- **@react-three/drei** - Useful helpers for R3F
- **Zustand** - State management
- **Vite** - Build tool

## Vanilla JavaScript Version

A vanilla Three.js version (no React) is available in:
- `index-vanilla.html`
- `rover.js`
- `styles.css`

To use it, open `index-vanilla.html` directly in your browser.

## License

MIT License - Feel free to use for your projects!

## Resources

- [Three.js Documentation](https://threejs.org/docs/)
- [React Three Fiber](https://docs.pmnd.rs/react-three-fiber)
- [MQ Sensor Datasheets](https://www.pololu.com/category/141/gas-sensors)
- [ESP32 Documentation](https://docs.espressif.com/projects/esp-idf/en/latest/esp32/)

## Contributing

Feel free to submit issues and pull requests!

---

**Happy Exploring!** 🤖⛏️
