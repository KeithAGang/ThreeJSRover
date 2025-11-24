# 3D Model Download Guide

Here are direct links to free 3D rover models you can use with this simulation.

## Recommended Models (Ready to Use)

### 1. NASA Curiosity Rover
- **Source:** Sketchfab
- **Link:** https://sketchfab.com/3d-models/curiosity-rover-81089ac5be814089a8dfd56e5f7b7315
- **License:** CC Attribution
- **Format:** GLB/GLTF
- **Quality:** ⭐⭐⭐⭐⭐
- **How to Download:**
  1. Click "Download 3D Model"
  2. Select "glTF" or "glTF Binary (.glb)"
  3. Save as `rover.glb` in `public/models/`

### 2. Mars Perseverance Rover
- **Source:** NASA 3D Resources
- **Link:** https://nasa3d.arc.nasa.gov/detail/perseverance-rover
- **License:** Public Domain
- **Format:** Multiple (includes GLB)
- **Quality:** ⭐⭐⭐⭐⭐

### 3. Simple Mars Rover
- **Source:** Sketchfab
- **Link:** https://sketchfab.com/3d-models/mars-rover-e8dbd8e0d5f34c9c93a2bbb47c3f4703
- **License:** CC Attribution
- **Format:** GLB
- **Quality:** ⭐⭐⭐⭐

### 4. Low Poly Rover (Great for Performance)
- **Source:** Sketchfab
- **Link:** https://sketchfab.com/3d-models/low-poly-mars-rover-d5a8be1a11b2420fb38acb7c0f1c5e6f
- **License:** CC Attribution
- **Format:** GLB
- **Quality:** ⭐⭐⭐⭐
- **Note:** Lighter weight, better performance

### 5. Mining Robot
- **Source:** Free3D
- **Link:** https://free3d.com/3d-model/mining-robot-v1--664749.html
- **License:** Free for personal use
- **Format:** FBX (needs conversion)
- **Quality:** ⭐⭐⭐

## Quick Download & Setup

### Option A: Using Sketchfab (Easiest)

1. Go to any Sketchfab link above
2. Click **"Download 3D Model"** button
3. Sign up (free account required)
4. Select **"glTF Binary (.glb)"** format
5. Download and rename to `rover.glb`
6. Place in `public/models/rover.glb`
7. Refresh your browser - model loads automatically!

### Option B: Using NASA Models

1. Visit NASA 3D Resources
2. Find "Curiosity" or "Perseverance"
3. Click **"Download"**
4. Choose **"glTF"** format
5. Extract and find the `.glb` file
6. Rename to `rover.glb`
7. Place in `public/models/`

## Model Scaling

If your model appears too large or small, edit `src/components/Rover.jsx`:

```javascript
// Around line 95
return <primitive object={scene} scale={0.5} />
//                                        ↑
//                            Adjust this value
```

**Scale Guide:**
- Too big? Use smaller values (0.1, 0.2, 0.3)
- Too small? Use larger values (1, 2, 5)
- Perfect size: Rover should be about 0.4-0.6 units long

## Converting Other Formats

### Online Converter (No Software Needed)

1. **Upload your model:**
   - Go to: https://products.aspose.app/3d/conversion
   - Upload: OBJ, FBX, STL, or other format
   - Select: Convert to GLB
   - Download: Save as `rover.glb`

### Using Blender (Free, More Control)

1. **Install Blender:** https://blender.org
2. **Import your model:**
   - File → Import → [Your Format]
3. **Adjust if needed:**
   - Scale, rotate, position
4. **Export:**
   - File → Export → glTF 2.0 (.glb)
   - Format: glTF Binary (.glb)
   - Save as `rover.glb`

## Creating Your Own Model

### 3D Print Models from Thingiverse

Many Thingiverse rovers come as STL files (for 3D printing). Convert them:

1. **Download STL** from Thingiverse
2. **Convert Online:**
   - https://imagetostl.com/convert/file/stl/to/glb
3. **Or use Blender:**
   - Import STL → Export GLB

**Good Thingiverse Searches:**
- "mars rover"
- "6 wheel rover"
- "rocker bogie"
- "arduino rover"

### Build in Blender

Create a simple rover in Blender:

1. Start with cubes for chassis
2. Add cylinders for wheels
3. Add spheres for sensors
4. Export as GLB

**Tutorial:** https://www.youtube.com/results?search_query=blender+simple+robot+tutorial

## Texture Issues?

If textures don't load correctly:

1. **Re-export from Blender:**
   - Export → glTF 2.0
   - Check "Include" → "Textures"

2. **Or download with textures:**
   - On Sketchfab, make sure to download "Including Textures"

## Model Not Loading?

**Troubleshooting:**

1. **Check file name:** Must be exactly `rover.glb`
2. **Check location:** Must be in `public/models/rover.glb`
3. **Check browser console:** Press F12, look for errors
4. **Try another model:** Some models may have issues
5. **Check file size:** Very large models (>50MB) may be slow

## Performance Tips

If the model is laggy:

1. **Use a low-poly model** (< 10k polygons)
2. **Reduce texture size** in Blender
3. **Simplify in Blender:**
   - Select model → Modifiers → Decimate
   - Ratio: 0.5 (reduces polygons by 50%)

## Advanced: Multiple Models

Want different rover parts as separate models?

Edit `src/components/Rover.jsx`:

```javascript
function ModelRover() {
  const chassis = useGLTF('/models/rover-chassis.glb')
  const wheels = useGLTF('/models/rover-wheels.glb')

  return (
    <>
      <primitive object={chassis.scene} />
      <primitive object={wheels.scene} />
    </>
  )
}
```

## Example Models to Start With

**Beginner-Friendly (Small, Fast):**
1. Low Poly Mars Rover (Sketchfab)
2. Simple Rover models on Thingiverse

**Realistic (Larger Files):**
1. NASA Curiosity Rover
2. NASA Perseverance Rover

**Custom/DIY:**
1. Build your own in Blender
2. Use your actual rover's CAD files (if you have them)

## License Reminders

- **CC Attribution:** Credit the creator
- **Public Domain (NASA):** Free to use, no attribution needed
- **Personal Use:** Check if commercial use is allowed

## Need Help?

- **Sketchfab Help:** https://help.sketchfab.com/hc/en-us/articles/202508396-Downloading-Models
- **Blender Tutorials:** https://www.blender.org/support/tutorials/
- **glTF Format Info:** https://www.khronos.org/gltf/

---

**Pro Tip:** Start with the procedural rover (no model needed), then add a 3D model later once you've tested the simulation!
