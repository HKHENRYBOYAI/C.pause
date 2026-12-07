// 兩台餐車高細節模型（來源：AI_3D_SPEC_AND_CODE.md），合併成單一模組
import * as THREE from 'three';

// ===== src/shared.js =====

/**
 * Create procedural canvas textures for realistic trailer surfaces
 */
export function createClapboardBumpTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#c8c8c8';
  ctx.fillRect(0, 0, 512, 512);

  // 8 horizontal clapboard plank grooves
  const strips = 8;
  const stripH = 512 / strips;
  for (let i = 0; i < strips; i++) {
    const y = i * stripH;
    const grad = ctx.createLinearGradient(0, y, 0, y + stripH);
    grad.addColorStop(0.0, '#505050');
    grad.addColorStop(0.06, '#b8b8b8');
    grad.addColorStop(0.92, '#dcdcdc');
    grad.addColorStop(1.0, '#404040');
    ctx.fillStyle = grad;
    ctx.fillRect(0, y, 512, stripH);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * Create Airstream riveted panel seam bump + roughness map
 */
export function createRivetSeamTextures() {
  const w = 1024;
  const h = 512;
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d');

  // Subtle metallic oil-canning base
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, w, h);

  // Soft vertical wave variation for realistic aluminum skin reflection
  for (let x = 0; x < w; x += 4) {
    const wave = Math.sin(x * 0.045) * 7 + Math.cos(x * 0.11) * 4;
    const v = Math.max(0, Math.min(255, Math.round(128 + wave)));
    bCtx.fillStyle = `rgb(${v},${v},${v})`;
    bCtx.fillRect(x, 0, 4, h);
  }

  const seamXs = [128, 256, 384, 512, 640, 768, 896];
  const seamYs = [128, 256, 384];

  // Recessed panel seam lines
  bCtx.strokeStyle = '#383838';
  bCtx.lineWidth = 2;
  for (const sx of seamXs) {
    bCtx.beginPath();
    bCtx.moveTo(sx, 0);
    bCtx.lineTo(sx, h);
    bCtx.stroke();
  }
  for (const sy of seamYs) {
    bCtx.beginPath();
    bCtx.moveTo(0, sy);
    bCtx.lineTo(w, sy);
    bCtx.stroke();
  }

  // Dome-head rivets flanking each seam
  const drawRivet = (rx, ry) => {
    const grad = bCtx.createRadialGradient(rx, ry, 0.2, rx, ry, 3.2);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.65, '#c8c8c8');
    grad.addColorStop(1, '#808080');
    bCtx.fillStyle = grad;
    bCtx.beginPath();
    bCtx.arc(rx, ry, 3.2, 0, Math.PI * 2);
    bCtx.fill();
  };

  for (const sx of seamXs) {
    for (let y = 10; y < h; y += 16) {
      drawRivet(sx - 6, y);
      drawRivet(sx + 6, y);
    }
  }
  for (const sy of seamYs) {
    for (let x = 10; x < w; x += 16) {
      drawRivet(x, sy - 6);
      drawRivet(x, sy + 6);
    }
  }

  const bumpTex = new THREE.CanvasTexture(bumpCanvas);
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.wrapT = THREE.RepeatWrapping;
  return bumpTex;
}

/**
 * Create brick patio ground texture matching the reference environments
 */
export function createBrickGroundTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Gravel / soil mortar bed
  ctx.fillStyle = '#6f675b';
  ctx.fillRect(0, 0, 512, 512);

  const rows = 8;
  const cols = 4;
  const bw = 512 / cols;
  const bh = 512 / rows;

  const palette = ['#9c634b', '#8d5944', '#a46e54', '#7e5c4c', '#886552'];
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (bw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * bw + offset + 5;
      const y = r * bh + 5;
      ctx.fillStyle = palette[Math.floor(rand() * palette.length)];
      ctx.fillRect(x, y, bw - 10, bh - 10);

      // Subtle brick surface variation
      ctx.fillStyle = `rgba(255,255,255,${(rand() * 0.08).toFixed(3)})`;
      ctx.fillRect(x + 2, y + 2, bw - 14, (bh - 14) * 0.45);
    }
  }

  // Fine gravel speckles in joints
  for (let i = 0; i < 1800; i++) {
    const gx = rand() * 512;
    const gy = rand() * 512;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(210,205,195,0.22)' : 'rgba(40,36,32,0.25)';
    ctx.fillRect(gx, gy, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Shared 6-lug white steel trailer wheel (matches both reference trailers)
 * Wheel axis is along Z by default (tire outer face toward +Z or -Z depending on side).
 */
export function createTrailerWheel({
  outerRadius = 0.28,
  width = 0.18,
  side = 1, // +1 for +Z side, -1 for -Z side
} = {}) {
  const group = new THREE.Group();

  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x1e2022,
    roughness: 0.85,
    metalness: 0.05,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xf1f3f5,
    roughness: 0.3,
    metalness: 0.2,
  });
  const hubMat = new THREE.MeshStandardMaterial({
    color: 0x22252a,
    roughness: 0.45,
    metalness: 0.6,
  });

  // Tire profile via LatheGeometry (axis Y, then rotated to Z)
  const rimRadius = outerRadius * 0.62;
  const hw = width * 0.5;
  const tirePts = [
    new THREE.Vector2(rimRadius, -hw * 0.82),
    new THREE.Vector2(outerRadius * 0.92, -hw),
    new THREE.Vector2(outerRadius, -hw * 0.72),
    new THREE.Vector2(outerRadius, hw * 0.72),
    new THREE.Vector2(outerRadius * 0.92, hw),
    new THREE.Vector2(rimRadius, hw * 0.82),
    new THREE.Vector2(rimRadius, -hw * 0.82),
  ];
  const tireGeo = new THREE.LatheGeometry(tirePts, 36);
  tireGeo.rotateX(Math.PI / 2);
  const tire = new THREE.Mesh(tireGeo, tireMat);
  tire.castShadow = true;
  tire.receiveShadow = true;
  group.add(tire);

  // White steel rim dish + barrel
  const barrelGeo = new THREE.CylinderGeometry(rimRadius * 1.02, rimRadius * 1.02, width * 0.76, 32, 1, true);
  barrelGeo.rotateX(Math.PI / 2);
  const barrel = new THREE.Mesh(barrelGeo, rimMat);
  group.add(barrel);

  const dishGeo = new THREE.CylinderGeometry(rimRadius * 0.98, rimRadius * 0.98, 0.025, 32);
  dishGeo.rotateX(Math.PI / 2);
  const dish = new THREE.Mesh(dishGeo, rimMat);
  dish.position.z = side * width * 0.16;
  dish.castShadow = true;
  group.add(dish);

  // Outer lip ring
  const lipGeo = new THREE.TorusGeometry(rimRadius * 0.98, 0.015, 12, 32);
  const lip = new THREE.Mesh(lipGeo, rimMat);
  lip.position.z = side * width * 0.36;
  group.add(lip);

  // Center black hub cap
  const hubGeo = new THREE.CylinderGeometry(rimRadius * 0.25, rimRadius * 0.27, 0.06, 20);
  hubGeo.rotateX(Math.PI / 2);
  const hub = new THREE.Mesh(hubGeo, hubMat);
  hub.position.z = side * (width * 0.2);
  group.add(hub);

  // 6 dark lug nuts + 6 classic spoked steel wheel cutouts (dark recesses)
  const lugGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.025, 6);
  lugGeo.rotateX(Math.PI / 2);
  const holeGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.03, 14);
  holeGeo.rotateX(Math.PI / 2);

  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const lug = new THREE.Mesh(lugGeo, hubMat);
    lug.position.set(
      Math.cos(angle) * rimRadius * 0.36,
      Math.sin(angle) * rimRadius * 0.36,
      side * (width * 0.18)
    );
    group.add(lug);

    const holeAngle = angle + Math.PI / 6;
    const hole = new THREE.Mesh(holeGeo, hubMat);
    hole.position.set(
      Math.cos(holeAngle) * rimRadius * 0.68,
      Math.sin(holeAngle) * rimRadius * 0.68,
      side * (width * 0.165)
    );
    group.add(hole);
  }

  return group;
}

/**
 * Build an A-frame tow tongue with coupler and vertical crank jockey wheel
 */
export function createTowHitch({
  length = 0.95,
  baseHalfWidth = 0.48,
  direction = -1, // -1 points toward -X, +1 points toward +X
  beamColor = 0x35393f,
  casterRadius = 0.085,
  groundOffset = -0.38, // y of ground relative to hitch plane
} = {}) {
  const group = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({
    color: beamColor,
    roughness: 0.55,
    metalness: 0.65,
  });
  const zincMat = new THREE.MeshStandardMaterial({
    color: 0xc2c8ce,
    roughness: 0.35,
    metalness: 0.8,
  });
  const rubberMat = new THREE.MeshStandardMaterial({
    color: 0x1a1c1e,
    roughness: 0.85,
    metalness: 0.05,
  });

  // Two angled A-frame beams converging to tip
  const tipX = direction * length;
  const tipHalfW = 0.055;
  for (const sz of [-1, 1]) {
    const start = new THREE.Vector3(0, 0, sz * baseHalfWidth);
    const end = new THREE.Vector3(tipX, 0, sz * tipHalfW);
    const delta = new THREE.Vector3().subVectors(end, start);
    const beamLen = delta.length();
    const beam = new THREE.Mesh(new THREE.BoxGeometry(beamLen, 0.075, 0.05), steelMat);
    beam.position.copy(start).addScaledVector(delta, 0.5);
    beam.rotation.y = -Math.atan2(delta.z, delta.x);
    beam.castShadow = true;
    group.add(beam);
  }

  // Crossbar halfway along hitch
  const cross = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, baseHalfWidth * 1.1), steelMat);
  cross.position.set(direction * length * 0.42, 0, 0);
  group.add(cross);

  // Coupler head at tip
  const coupler = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.085, 0.11), zincMat);
  coupler.position.set(tipX + direction * 0.08, 0.02, 0);
  coupler.castShadow = true;
  group.add(coupler);

  const latch = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.06), zincMat);
  latch.position.set(tipX + direction * 0.12, 0.08, 0);
  group.add(latch);

  // Jockey wheel jack assembly
  const jackX = tipX * 0.72;
  const topY = 0.36;
  const botY = groundOffset + casterRadius * 1.35;
  const postH = topY - botY;

  const outerTube = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, postH * 0.75, 16), zincMat);
  outerTube.position.set(jackX, botY + postH * 0.55, 0);
  outerTube.castShadow = true;
  group.add(outerTube);

  const innerTube = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, postH * 0.5, 16), zincMat);
  innerTube.position.set(jackX, botY + postH * 0.22, 0);
  group.add(innerTube);

  // Crank handle on top
  const crankArm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.018, 0.018), zincMat);
  crankArm.position.set(jackX + direction * 0.04, topY + 0.02, 0);
  group.add(crankArm);
  const crankGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.075, 12), rubberMat);
  crankGrip.position.set(jackX + direction * 0.09, topY + 0.055, 0);
  group.add(crankGrip);

  // Caster fork & wheel touching ground
  const fork = new THREE.Mesh(new THREE.BoxGeometry(0.06, casterRadius * 1.2, 0.07), zincMat);
  fork.position.set(jackX, groundOffset + casterRadius * 1.15, 0);
  group.add(fork);

  const wheel = new THREE.Mesh(new THREE.CylinderGeometry(casterRadius, casterRadius, 0.045, 24), rubberMat);
  wheel.rotation.x = Math.PI / 2;
  wheel.position.set(jackX, groundOffset + casterRadius, 0);
  wheel.castShadow = true;
  group.add(wheel);

  return group;
}



// ===== src/trailer1.js =====

/**
 * Build Trailer 1: Matte Charcoal Vintage Horsebox / Arched-Roof Food Trailer
 * Dimensions (meters): Body L = 4.00 (x: -2.00 to +2.00 at base), W = 1.96 (z: -0.98 to +0.98)
 * Front tow hitch extends toward -X; rear slanted wall at +X; main serving side faces +Z.
 */
export function createTrailer1() {
  const root = new THREE.Group();
  root.name = 'Trailer1_Horsebox';

  const floorY = 0.38;
  const sillY = 1.24;
  const headerY = 2.02;
  const halfW = 0.98;
  const wallT = 0.045;
  const splitX = -0.80; // Front 30% vs Rear 70%

  // Materials
  const clapBump = createClapboardBumpTexture();
  clapBump.repeat.set(2.5, 1.0);

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x4b5058,
    roughness: 0.62,
    metalness: 0.18,
  });

  const ribbedBodyMat = new THREE.MeshStandardMaterial({
    color: 0x4b5058,
    roughness: 0.64,
    metalness: 0.16,
    bumpMap: clapBump,
    bumpScale: 0.018,
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x3b3f46,
    roughness: 0.55,
    metalness: 0.25,
  });

  const blackFrameMat = new THREE.MeshStandardMaterial({
    color: 0x1a1c20,
    roughness: 0.45,
    metalness: 0.5,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbe7f0,
    roughness: 0.08,
    metalness: 0.05,
    transparent: true,
    opacity: 0.42,
  });

  const stainlessMat = new THREE.MeshStandardMaterial({
    color: 0xd4dae0,
    roughness: 0.25,
    metalness: 0.88,
  });

  const interiorWallMat = new THREE.MeshStandardMaterial({
    color: 0x8e9296,
    roughness: 0.7,
    metalness: 0.15,
  });

  const lampGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfaf7ef,
    emissive: 0xffd596,
    emissiveIntensity: 0.65,
    roughness: 0.3,
  });

  // ---------------------------------------------------------------------------
  // 1. Chassis Floor & Underbody Frame
  // ---------------------------------------------------------------------------
  const chassis = new THREE.Mesh(
    new THREE.BoxGeometry(3.96, 0.09, halfW * 2 - 0.04),
    blackFrameMat
  );
  chassis.position.set(0, floorY - 0.03, 0);
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  root.add(chassis);

  // ---------------------------------------------------------------------------
  // 2. Main +Z Side Wall (with real cutouts for Window 1 & Window 2)
  // ---------------------------------------------------------------------------
  const rearBaseX = 2.00;
  const rearTopX = 1.76;
  const roofCurveStartY = 2.12;
  const frontRoofY = 2.52;
  const rearMidRoofY = 2.46;
  const rearEndRoofY = 2.34;

  // Build side wall lower + upper shape (from y = floorY up to roofCurveStartY)
  const buildSideWall = (withWindows) => {
    const wallGroup = new THREE.Group();

    // Lower ribbed wall (floorY to sillY) - clean rectangle/trapezoid
    const lowerSlopeX =
      rearBaseX - ((sillY - floorY) / (rearEndRoofY - floorY)) * (rearBaseX - rearTopX);
    const lowerShape = new THREE.Shape();
    lowerShape.moveTo(-2.0, floorY);
    lowerShape.lineTo(rearBaseX, floorY);
    lowerShape.lineTo(lowerSlopeX, sillY);
    lowerShape.lineTo(-2.0, sillY);
    lowerShape.closePath();

    const lowerGeo = new THREE.ExtrudeGeometry(lowerShape, {
      depth: wallT,
      bevelEnabled: false,
    });
    const lowerMesh = new THREE.Mesh(lowerGeo, ribbedBodyMat);
    lowerMesh.castShadow = true;
    lowerMesh.receiveShadow = true;
    wallGroup.add(lowerMesh);

    // Physical subtle horizontal bevel strips on lower wall for crisp 3D shadow lines
    const strips = 7;
    for (let i = 1; i < strips; i++) {
      const sy = floorY + (i / strips) * (sillY - floorY);
      const sxEnd =
        rearBaseX - ((sy - floorY) / (rearEndRoofY - floorY)) * (rearBaseX - rearTopX);
      const len = sxEnd - -2.0;
      const groove = new THREE.Mesh(new THREE.BoxGeometry(len, 0.01, 0.01), trimMat);
      groove.position.set(-2.0 + len * 0.5, sy, wallT + 0.002);
      wallGroup.add(groove);
    }

    // Upper side wall (sillY up to roofCurveStartY) with Window 1 & Window 2 cutouts
    const topRearAtCurveX =
      rearBaseX -
      ((roofCurveStartY - floorY) / (rearEndRoofY - floorY)) * (rearBaseX - rearTopX);

    const upperShape = new THREE.Shape();
    upperShape.moveTo(-2.0, sillY);
    upperShape.lineTo(lowerSlopeX, sillY);
    upperShape.lineTo(topRearAtCurveX, roofCurveStartY);
    // Front corner starts curving back at y = 1.92
    upperShape.lineTo(-1.82, roofCurveStartY);
    upperShape.quadraticCurveTo(-2.0, roofCurveStartY, -2.0, 1.90);
    upperShape.closePath();

    if (withWindows) {
      // Window 1 (near-square, front module)
      const w1 = new THREE.Path();
      w1.moveTo(-1.66, sillY);
      w1.lineTo(-0.92, sillY);
      w1.lineTo(-0.92, headerY);
      w1.lineTo(-1.66, headerY);
      w1.closePath();
      upperShape.holes.push(w1);

      // Window 2 (wide rectangle, rear module)
      const w2 = new THREE.Path();
      w2.moveTo(-0.56, sillY);
      w2.lineTo(1.08, sillY);
      w2.lineTo(1.08, headerY);
      w2.lineTo(-0.56, headerY);
      w2.closePath();
      upperShape.holes.push(w2);
    }

    const upperGeo = new THREE.ExtrudeGeometry(upperShape, {
      depth: wallT,
      bevelEnabled: false,
    });
    const upperMesh = new THREE.Mesh(upperGeo, bodyMat);
    upperMesh.castShadow = true;
    upperMesh.receiveShadow = true;
    wallGroup.add(upperMesh);

    return wallGroup;
  };

  // Front-facing (+Z) side wall with 2 windows
  const sidePlusZ = buildSideWall(true);
  sidePlusZ.position.z = halfW - wallT;
  root.add(sidePlusZ);

  // Opposite (-Z) side wall (solid with small rear-half hatch seam outline)
  const sideMinusZ = buildSideWall(false);
  sideMinusZ.position.z = -halfW;
  root.add(sideMinusZ);

  // ---------------------------------------------------------------------------
  // 3. Front Wall (-X) with Front Window + Upper Curved Visor Brow
  // ---------------------------------------------------------------------------
  const frontLowerShape = new THREE.Shape();
  frontLowerShape.moveTo(-halfW, floorY);
  frontLowerShape.lineTo(halfW, floorY);
  frontLowerShape.lineTo(halfW, sillY);
  frontLowerShape.lineTo(-halfW, sillY);
  frontLowerShape.closePath();
  const frontLowerGeo = new THREE.ExtrudeGeometry(frontLowerShape, {
    depth: wallT,
    bevelEnabled: false,
  });
  frontLowerGeo.rotateY(Math.PI / 2);
  const frontLowerMesh = new THREE.Mesh(frontLowerGeo, ribbedBodyMat);
  frontLowerMesh.position.set(-2.0, 0, 0);
  frontLowerMesh.castShadow = true;
  frontLowerMesh.receiveShadow = true;
  root.add(frontLowerMesh);

  // Front upper wall (sillY to y = 1.92) with front window cutout
  const frontUpperShape = new THREE.Shape();
  frontUpperShape.moveTo(-halfW, sillY);
  frontUpperShape.lineTo(halfW, sillY);
  frontUpperShape.lineTo(halfW, 1.92);
  frontUpperShape.lineTo(-halfW, 1.92);
  frontUpperShape.closePath();

  const fwHole = new THREE.Path();
  fwHole.moveTo(-0.48, sillY);
  fwHole.lineTo(0.48, sillY);
  fwHole.lineTo(0.48, 1.84);
  fwHole.lineTo(-0.48, 1.84);
  fwHole.closePath();
  frontUpperShape.holes.push(fwHole);

  const frontUpperGeo = new THREE.ExtrudeGeometry(frontUpperShape, {
    depth: wallT,
    bevelEnabled: false,
  });
  frontUpperGeo.rotateY(Math.PI / 2);
  const frontUpperMesh = new THREE.Mesh(frontUpperGeo, bodyMat);
  frontUpperMesh.position.set(-2.0, 0, 0);
  frontUpperMesh.castShadow = true;
  root.add(frontUpperMesh);

  // ---------------------------------------------------------------------------
  // 4. Stepped Two-Module Arched Roof & Curved Front Nose Dome
  // ---------------------------------------------------------------------------
  // Helper to build an arched cross-section roof profile extruded along X
  const buildRoofSegment = (xStart, xEnd, topYStart, topYEnd, curveBaseY = roofCurveStartY) => {
    const segsX = 10;
    const segsZ = 20;
    const positions = [];
    const indices = [];

    for (let ix = 0; ix <= segsX; ix++) {
      const tx = ix / segsX;
      const x = THREE.MathUtils.lerp(xStart, xEnd, tx);
      const topY = THREE.MathUtils.lerp(topYStart, topYEnd, tx);
      const archH = topY - curveBaseY;

      for (let iz = 0; iz <= segsZ; iz++) {
        const tz = iz / segsZ; // 0..1 across -halfW..+halfW
        const theta = tz * Math.PI; // 0..PI
        const z = -Math.cos(theta) * halfW;
        // Rounded shoulder arch (flattened elliptical crown)
        const y = curveBaseY + Math.pow(Math.sin(theta), 0.55) * archH;
        positions.push(x, y, z);
      }
    }

    const row = segsZ + 1;
    for (let ix = 0; ix < segsX; ix++) {
      for (let iz = 0; iz < segsZ; iz++) {
        const a = ix * row + iz;
        const b = a + 1;
        const c = (ix + 1) * row + iz;
        const d = c + 1;
        indices.push(a, b, d, a, d, c);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const mat = bodyMat.clone();
    mat.side = THREE.DoubleSide;
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };

  // Front curved brow (from vertical front wall y=1.90, x=-2.0 up to x=-1.68, y=2.52)
  const buildFrontBrow = () => {
    const segsU = 12; // front-to-top curve
    const segsZ = 20;
    const positions = [];
    const indices = [];

    for (let iu = 0; iu <= segsU; iu++) {
      const u = iu / segsU; // 0 at front edge (x=-2.0, y=1.90), 1 at crown (x=-1.66, y=2.52)
      const phi = u * (Math.PI / 2);
      const x = -1.66 - Math.cos(phi) * 0.34;
      const yCenter = 1.90 + Math.sin(phi) * (frontRoofY - 1.90);
      // Side edge blends from 1.90 up to roofCurveStartY
      const ySide = 1.90 + Math.sin(phi) * (roofCurveStartY - 1.90);

      for (let iz = 0; iz <= segsZ; iz++) {
        const tz = iz / segsZ;
        const theta = tz * Math.PI;
        const z = -Math.cos(theta) * halfW;
        const crownBlend = Math.pow(Math.sin(theta), 0.55);
        const y = THREE.MathUtils.lerp(ySide, yCenter, crownBlend);
        positions.push(x, y, z);
      }
    }

    const row = segsZ + 1;
    for (let iu = 0; iu < segsU; iu++) {
      for (let iz = 0; iz < segsZ; iz++) {
        const a = iu * row + iz;
        const b = a + 1;
        const c = (iu + 1) * row + iz;
        const d = c + 1;
        indices.push(a, c, d, a, d, b);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const mat = bodyMat.clone();
    mat.side = THREE.DoubleSide;
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };

  root.add(buildFrontBrow());
  // Front roof flat-ish crown section (-1.66 to splitX)
  root.add(buildRoofSegment(-1.66, splitX, frontRoofY, frontRoofY));
  // Rear roof slightly lower gently sloping section (splitX to rearTopX)
  root.add(buildRoofSegment(splitX, rearTopX, rearMidRoofY, rearEndRoofY));

  // Front forehead protruding horizontal rain visor (above front window)
  const visorGeo = new THREE.BoxGeometry(0.16, 0.035, halfW * 1.94);
  const visor = new THREE.Mesh(visorGeo, bodyMat);
  visor.position.set(-2.03, 1.98, 0);
  visor.rotation.z = 0.18;
  visor.castShadow = true;
  root.add(visor);

  // Raised vertical/arched dividing seam rib at splitX = -0.80
  const ribPts = [];
  for (let i = 0; i <= 24; i++) {
    const theta = (i / 24) * Math.PI;
    const z = -Math.cos(theta) * (halfW + 0.015);
    const y = roofCurveStartY + Math.pow(Math.sin(theta), 0.55) * (frontRoofY - roofCurveStartY + 0.015);
    ribPts.push(new THREE.Vector3(splitX, y, z));
  }
  const ribCurve = new THREE.CatmullRomCurve3(ribPts);
  const ribMesh = new THREE.Mesh(
    new THREE.TubeGeometry(ribCurve, 28, 0.022, 8, false),
    trimMat
  );
  ribMesh.castShadow = true;
  root.add(ribMesh);

  // Vertical rib continuations down both side pillars at splitX
  for (const sz of [-1, 1]) {
    const vRib = new THREE.Mesh(
      new THREE.BoxGeometry(0.032, roofCurveStartY - floorY, 0.02),
      trimMat
    );
    vRib.position.set(splitX, (roofCurveStartY + floorY) * 0.5, sz * (halfW + 0.005));
    root.add(vRib);
  }

  // ---------------------------------------------------------------------------
  // 5. Slanted Rear Wall (+X) & Open Rear Upper Hatch
  // ---------------------------------------------------------------------------
  const rearWallLen = Math.hypot(rearBaseX - rearTopX, rearEndRoofY - floorY);
  const rearSlopeAngle = Math.atan2(rearBaseX - rearTopX, rearEndRoofY - floorY); // tilt inward at top
  const rearWall = new THREE.Mesh(
    new THREE.BoxGeometry(wallT, rearWallLen, halfW * 2),
    bodyMat
  );
  rearWall.position.set((rearBaseX + rearTopX) * 0.5 - 0.015, (rearEndRoofY + floorY) * 0.5, 0);
  rearWall.rotation.z = rearSlopeAngle;
  rearWall.castShadow = true;
  rearWall.receiveShadow = true;
  root.add(rearWall);

  // Rear upper hatch awning propped open backward
  const rearHatchPivot = new THREE.Group();
  rearHatchPivot.position.set(rearTopX, rearEndRoofY - 0.04, 0);
  const rearHatch = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.035, halfW * 1.45),
    bodyMat
  );
  rearHatch.position.set(0.28, 0, 0);
  rearHatch.rotation.z = 0.28;
  rearHatch.castShadow = true;
  rearHatchPivot.add(rearHatch);
  root.add(rearHatchPivot);

  // ---------------------------------------------------------------------------
  // 6. Interior Kitchen Details (visible through the open side & front windows)
  // ---------------------------------------------------------------------------
  const interiorGroup = new THREE.Group();
  // Interior back wall (-Z side) & floor
  const intFloor = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.03, 1.84), interiorWallMat);
  intFloor.position.set(-0.05, floorY + 0.015, 0);
  interiorGroup.add(intFloor);

  // Stainless work counter running along +Z and front -X
  const sideCounter = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.04, 0.52), stainlessMat);
  sideCounter.position.set(-0.1, sillY - 0.02, halfW - 0.30);
  interiorGroup.add(sideCounter);

  const counterCabinet = new THREE.Mesh(new THREE.BoxGeometry(3.48, 0.80, 0.48), interiorWallMat);
  counterCabinet.position.set(-0.1, floorY + 0.42, halfW - 0.30);
  interiorGroup.add(counterCabinet);

  // Stainless bowl visible inside front window
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.10, 0.09, 20),
    stainlessMat
  );
  bowl.position.set(-1.72, sillY + 0.05, 0.05);
  interiorGroup.add(bowl);

  // White electric kettle/pitcher visible inside Window 1
  const whiteCeramicMat = new THREE.MeshStandardMaterial({ color: 0xf4f5f6, roughness: 0.25 });
  const kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.22, 16), whiteCeramicMat);
  kettle.position.set(-1.08, sillY + 0.11, halfW - 0.26);
  interiorGroup.add(kettle);

  // Coffee/drink prep cups & dispenser inside Window 2
  const cup1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.18, 16), stainlessMat);
  cup1.position.set(-0.18, sillY + 0.09, halfW - 0.26);
  interiorGroup.add(cup1);
  const machine = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.32, 0.26), blackFrameMat);
  machine.position.set(0.35, sillY + 0.16, halfW - 0.34);
  interiorGroup.add(machine);

  // Interior warm ceiling light
  const intLight = new THREE.PointLight(0xffe6bd, 1.4, 3.8);
  intLight.position.set(-0.2, 2.2, 0.1);
  interiorGroup.add(intLight);
  root.add(interiorGroup);

  // ---------------------------------------------------------------------------
  // 7. Windows, Frames, Hinged Flaps & Exterior Counter
  // ---------------------------------------------------------------------------
  const hatchPivots = [];

  // Helper to build perimeter frame around rectangular cutout
  const addRectFrame = (cx, cy, cz, w, h, rotY = 0) => {
    const frameGrp = new THREE.Group();
    const t = 0.03;
    const d = 0.06;
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(w + t * 2, t, d), blackFrameMat);
    topBar.position.set(0, h * 0.5 + t * 0.5, 0);
    const botBar = new THREE.Mesh(new THREE.BoxGeometry(w + t * 2, t, d), blackFrameMat);
    botBar.position.set(0, -h * 0.5 - t * 0.5, 0);
    const leftBar = new THREE.Mesh(new THREE.BoxGeometry(t, h, d), blackFrameMat);
    leftBar.position.set(-w * 0.5 - t * 0.5, 0, 0);
    const rightBar = new THREE.Mesh(new THREE.BoxGeometry(t, h, d), blackFrameMat);
    rightBar.position.set(w * 0.5 + t * 0.5, 0, 0);
    frameGrp.add(topBar, botBar, leftBar, rightBar);
    frameGrp.position.set(cx, cy, cz);
    frameGrp.rotation.y = rotY;
    root.add(frameGrp);
  };

  // --- Front Window (-X) ---
  addRectFrame(-1.98, 1.54, 0, 0.96, 0.60, Math.PI / 2);
  const frontFlapPivot = new THREE.Group();
  frontFlapPivot.position.set(-2.00, 1.84, 0);
  const frontFlap = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.58, 0.98), bodyMat);
  frontFlap.position.set(0, -0.29, 0);
  frontFlap.castShadow = true;
  frontFlapPivot.add(frontFlap);
  frontFlapPivot.rotation.z = -1.25; // swung outward toward -X
  frontFlapPivot.userData = { axis: 'z', openAngle: -1.25, closedAngle: 0 };
  root.add(frontFlapPivot);
  hatchPivots.push(frontFlapPivot);

  // --- Side Window 1 (Near-square framed glass flap, NO exterior shelf) ---
  const w1W = 0.74;
  const w1H = headerY - sillY;
  const w1CX = (-1.66 + -0.92) * 0.5;
  const w1CY = (sillY + headerY) * 0.5;
  addRectFrame(w1CX, w1CY, halfW - 0.02, w1W, w1H, 0);

  const w1Pivot = new THREE.Group();
  w1Pivot.position.set(w1CX, headerY, halfW);
  const w1SashFrame = new THREE.Group();
  // Perimeter black sash + glass pane
  const sT = 0.028;
  const sTop = new THREE.Mesh(new THREE.BoxGeometry(w1W, sT, 0.03), blackFrameMat);
  sTop.position.set(0, -sT * 0.5, 0);
  const sBot = new THREE.Mesh(new THREE.BoxGeometry(w1W, sT, 0.03), blackFrameMat);
  sBot.position.set(0, -w1H + sT * 0.5, 0);
  const sL = new THREE.Mesh(new THREE.BoxGeometry(sT, w1H, 0.03), blackFrameMat);
  sL.position.set(-w1W * 0.5 + sT * 0.5, -w1H * 0.5, 0);
  const sR = new THREE.Mesh(new THREE.BoxGeometry(sT, w1H, 0.03), blackFrameMat);
  sR.position.set(w1W * 0.5 - sT * 0.5, -w1H * 0.5, 0);
  const sGlass = new THREE.Mesh(new THREE.PlaneGeometry(w1W - sT * 2, w1H - sT * 2), glassMat);
  sGlass.position.set(0, -w1H * 0.5, 0);
  w1SashFrame.add(sTop, sBot, sL, sR, sGlass);
  w1Pivot.add(w1SashFrame);
  w1Pivot.rotation.x = -0.58; // tilted out ~33 deg
  w1Pivot.userData = { axis: 'x', openAngle: -0.58, closedAngle: 0 };
  root.add(w1Pivot);
  hatchPivots.push(w1Pivot);

  // --- Side Window 2 (Wide solid dark-grey awning hatch + narrow external counter ledge) ---
  const w2W = 1.64;
  const w2H = headerY - sillY;
  const w2CX = (-0.56 + 1.08) * 0.5;
  const w2CY = (sillY + headerY) * 0.5;
  addRectFrame(w2CX, w2CY, halfW - 0.02, w2W, w2H, 0);

  const w2Pivot = new THREE.Group();
  w2Pivot.position.set(w2CX, headerY, halfW);
  const w2Hatch = new THREE.Mesh(new THREE.BoxGeometry(w2W + 0.04, w2H + 0.03, 0.035), bodyMat);
  w2Hatch.position.set(0, -w2H * 0.5, 0.015);
  w2Hatch.castShadow = true;
  w2Pivot.add(w2Hatch);

  // Gas struts hint on underside of Window 2 hatch
  for (const sx of [-w2W * 0.44, w2W * 0.44]) {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.42, 8), blackFrameMat);
    strut.position.set(sx, -w2H * 0.35, -0.02);
    w2Pivot.add(strut);
  }
  w2Pivot.rotation.x = -1.22; // tilted up ~70 deg as canopy
  w2Pivot.userData = { axis: 'x', openAngle: -1.22, closedAngle: 0 };
  root.add(w2Pivot);
  hatchPivots.push(w2Pivot);

  // Narrow dark-grey external sill counter beneath Window 2
  const w2Ledge = new THREE.Mesh(new THREE.BoxGeometry(w2W + 0.06, 0.03, 0.16), trimMat);
  w2Ledge.position.set(w2CX, sillY - 0.015, halfW + 0.075);
  w2Ledge.castShadow = true;
  root.add(w2Ledge);

  // ---------------------------------------------------------------------------
  // 8. Two Vertical Oval Frosted Wall Lamps (+Z side)
  // ---------------------------------------------------------------------------
  const wallLights = [];
  const createBulkheadLamp = (x, y, z) => {
    const lampGrp = new THREE.Group();
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.065, 0.03, 20),
      trimMat
    );
    base.rotation.x = Math.PI / 2;
    base.scale.set(1, 1, 1.55); // stretch vertically into oval after rotation
    base.scale.set(0.82, 1, 1.45);
    lampGrp.add(base);

    const bulb = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.09, 8, 16), lampGlowMat);
    bulb.position.z = 0.02;
    lampGrp.add(bulb);

    // Protective wire cage ring
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.006, 8, 20), stainlessMat);
    ring.scale.set(0.82, 1.42, 1);
    ring.position.z = 0.015;
    lampGrp.add(ring);

    const pt = new THREE.PointLight(0xffd79b, 0.8, 2.2);
    pt.position.z = 0.12;
    lampGrp.add(pt);
    wallLights.push(pt);

    lampGrp.position.set(x, y, z);
    return lampGrp;
  };

  root.add(createBulkheadLamp(-1.82, 1.88, halfW + 0.008)); // Left of Window 1
  root.add(createBulkheadLamp(-0.71, 1.88, halfW + 0.008)); // Between Window 1 & Window 2

  // ---------------------------------------------------------------------------
  // 9. Front A-Frame Tow Hitch + Custom Matching Dark-Grey AC Shroud Box
  // ---------------------------------------------------------------------------
  const hitch = createTowHitch({
    length: 0.96,
    baseHalfWidth: 0.46,
    direction: -1,
    beamColor: 0x3b3f46,
    casterRadius: 0.085,
    groundOffset: -floorY,
  });
  hitch.position.set(-2.0, floorY, 0);
  root.add(hitch);

  // AC Shroud Box sitting on A-frame against front wall
  const acW = 1.06; // along Z
  const acH = 0.70;
  const acD = 0.40; // along X
  const acGroup = new THREE.Group();
  acGroup.position.set(-2.0 - acD * 0.5, floorY + acH * 0.5 + 0.04, 0);

  const acBox = new THREE.Mesh(new THREE.BoxGeometry(acD, acH, acW), bodyMat);
  acBox.castShadow = true;
  acBox.receiveShadow = true;
  acGroup.add(acBox);

  // Front circular fan mesh cutout (-X face)
  const fanHousing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.03, 32),
    blackFrameMat
  );
  fanHousing.rotation.z = Math.PI / 2;
  fanHousing.position.set(-acD * 0.5 - 0.002, 0, 0);
  acGroup.add(fanHousing);

  // Concentric fan grille rings
  for (const r of [0.09, 0.17, 0.25]) {
    const gRing = new THREE.Mesh(new THREE.TorusGeometry(r, 0.006, 8, 28), trimMat);
    gRing.rotation.y = Math.PI / 2;
    gRing.position.set(-acD * 0.5 - 0.016, 0, 0);
    acGroup.add(gRing);
  }

  // Side recessed horizontal louver slats (+Z face & -Z face)
  for (const sz of [-1, 1]) {
    const louverBack = new THREE.Mesh(
      new THREE.BoxGeometry(acD * 0.72, acH * 0.74, 0.015),
      blackFrameMat
    );
    louverBack.position.set(0, 0, sz * (acW * 0.5 - 0.004));
    acGroup.add(louverBack);

    for (let i = 0; i < 8; i++) {
      const ly = -acH * 0.30 + i * (acH * 0.60 / 7);
      const slat = new THREE.Mesh(
        new THREE.BoxGeometry(acD * 0.68, 0.014, 0.025),
        bodyMat
      );
      slat.position.set(0, ly, sz * (acW * 0.5 + 0.004));
      slat.rotation.x = sz * 0.35;
      acGroup.add(slat);
    }
  }
  root.add(acGroup);

  // ---------------------------------------------------------------------------
  // 10. Tandem Axle Wheels (Rear Third), Continuous Flared Fender & Stabilizer Leg
  // ---------------------------------------------------------------------------
  const wheelR = 0.28;
  const wheelW = 0.18;
  const axleXs = [0.76, 1.40];
  const wheelZ = halfW - 0.04;

  for (const ax of axleXs) {
    for (const sz of [-1, 1]) {
      const w = createTrailerWheel({ outerRadius: wheelR, width: wheelW, side: sz });
      w.position.set(ax, wheelR, sz * wheelZ);
      root.add(w);
    }
  }

  // Single continuous stadium-arch flared dark-grey fender spanning BOTH wheels
  const buildContinuousFender = (sz) => {
    const fenderShape = new THREE.Shape();
    const fxStart = 0.36;
    const fxEnd = 1.80;
    const fBot = 0.28;
    const fTop = 0.74;
    const fRad = 0.24;

    // Outer stadium arch
    fenderShape.moveTo(fxStart, fBot);
    fenderShape.lineTo(fxStart + 0.04, fTop - fRad);
    fenderShape.quadraticCurveTo(fxStart + 0.08, fTop, fxStart + 0.26, fTop);
    fenderShape.lineTo(fxEnd - 0.26, fTop);
    fenderShape.quadraticCurveTo(fxEnd - 0.08, fTop, fxEnd - 0.04, fTop - fRad);
    fenderShape.lineTo(fxEnd, fBot);

    // Inner cutout tracing underside above wheels
    fenderShape.lineTo(fxEnd - 0.08, fBot);
    fenderShape.lineTo(fxEnd - 0.12, fTop - 0.08);
    fenderShape.lineTo(fxStart + 0.12, fTop - 0.08);
    fenderShape.lineTo(fxStart + 0.08, fBot);
    fenderShape.closePath();

    const fGeo = new THREE.ExtrudeGeometry(fenderShape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 3,
    });
    const fMesh = new THREE.Mesh(fGeo, bodyMat);
    fMesh.position.z = sz > 0 ? halfW - 0.01 : -halfW - 0.15;
    fMesh.castShadow = true;
    fMesh.receiveShadow = true;
    return fMesh;
  };

  root.add(buildContinuousFender(1));
  root.add(buildContinuousFender(-1));

  // Diagonal stabilizer jack ahead of front wheel (+Z side)
  const stabStart = new THREE.Vector3(0.06, floorY - 0.02, halfW - 0.25);
  const stabEnd = new THREE.Vector3(0.42, 0.015, halfW - 0.12);
  const stabDelta = new THREE.Vector3().subVectors(stabEnd, stabStart);
  const stabLeg = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.014, stabDelta.length(), 10),
    stainlessMat
  );
  stabLeg.position.copy(stabStart).addScaledVector(stabDelta, 0.5);
  stabLeg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), stabDelta.clone().normalize());
  stabLeg.castShadow = true;
  root.add(stabLeg);

  const stabFoot = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.018, 0.08), blackFrameMat);
  stabFoot.position.copy(stabEnd);
  root.add(stabFoot);

  // Public helpers for animation & UI controls
  root.userData.setHatchesOpen = (t) => {
    for (const p of hatchPivots) {
      p.rotation[p.userData.axis] = THREE.MathUtils.lerp(
        p.userData.closedAngle,
        p.userData.openAngle,
        t
      );
    }
  };
  root.userData.setLightsOn = (on) => {
    lampGlowMat.emissiveIntensity = on ? 0.85 : 0.05;
    for (const l of wallLights) l.intensity = on ? 0.9 : 0;
    intLight.intensity = on ? 1.5 : 0.25;
  };

  return root;
}



// ===== src/trailer2.js =====

/**
 * Build Trailer 2: Classic Airstream-Style Two-Tone Silver & Orange Food Trailer
 * Dimensions (meters): Body L = 5.00 (x: -2.50 rear to +2.50 front), W = 2.16
 * Ground clearance = 0.30, Roof crown y = 2.55 (body height = 2.25)
 * Silver / Orange 50-50 split at y = 1.425. Serving side faces +Z.
 */
export function createTrailer2() {
  const root = new THREE.Group();
  root.name = 'Trailer2_Airstream';

  const botY = 0.30;
  const topY = 2.55;
  const splitY = 1.425; // Exact 50% height split
  const barrelHalfL = 1.65; // Straight barrel: x in [-1.65, +1.65]
  const endReachMax = 0.85; // Rounded end caps extend +/-0.85 to +/-2.50
  const halfW = 1.08;

  // Cross-section half-width profile z(y) for y in [botY, topY]
  const zWidth = (y) => {
    const t = THREE.MathUtils.clamp((y - botY) / (topY - botY), 0, 1);
    if (t < 0.14) {
      // Bottom rounded corner (0.30 -> 0.615)
      const u = t / 0.14;
      return halfW * (0.86 + 0.14 * Math.sin((u * Math.PI) / 2));
    }
    if (t < 0.64) {
      // Gently convex waist wall (0.615 -> 1.74)
      const u = (t - 0.14) / 0.50;
      return halfW * (1.0 + 0.022 * Math.sin(u * Math.PI));
    }
    // Generous Airstream rounded roof dome (1.74 -> 2.55)
    const u = (t - 0.64) / 0.36; // 0..1
    return halfW * Math.pow(Math.max(0, 1 - Math.pow(u, 2.15)), 0.48);
  };

  // End-cap longitudinal reach dx(y) for nose & tail silhouette
  const endReach = (y) => {
    const t = THREE.MathUtils.clamp((y - botY) / (topY - botY), 0, 1);
    if (t < 0.14) {
      const u = t / 0.14;
      return endReachMax * (0.76 + 0.24 * Math.sin((u * Math.PI) / 2));
    }
    if (t < 0.64) {
      const u = (t - 0.14) / 0.50;
      return endReachMax * (1.0 + 0.015 * Math.sin(u * Math.PI));
    }
    const u = (t - 0.64) / 0.36;
    return endReachMax * Math.pow(Math.max(0, 1 - Math.pow(u, 2.15)), 0.48);
  };

  // Materials
  const rivetBump = createRivetSeamTextures();
  rivetBump.repeat.set(2.2, 1.0);

  const silverMat = new THREE.MeshStandardMaterial({
    color: 0xdce2e8,
    metalness: 0.94,
    roughness: 0.10,
    bumpMap: rivetBump,
    bumpScale: 0.008,
    side: THREE.DoubleSide,
  });

  const orangeMat = new THREE.MeshStandardMaterial({
    color: 0xe35612,
    metalness: 0.08,
    roughness: 0.28,
    bumpMap: rivetBump,
    bumpScale: 0.007,
    side: THREE.DoubleSide,
  });

  const chromeTrimMat = new THREE.MeshStandardMaterial({
    color: 0xe8edf2,
    metalness: 0.96,
    roughness: 0.14,
  });

  const blackMat = new THREE.MeshStandardMaterial({
    color: 0x1a1c20,
    roughness: 0.5,
    metalness: 0.4,
  });

  const whiteShelfMat = new THREE.MeshStandardMaterial({
    color: 0xf4f5f6,
    roughness: 0.3,
    metalness: 0.05,
  });

  const acBodyMat = new THREE.MeshStandardMaterial({
    color: 0xe3e5e6,
    roughness: 0.42,
    metalness: 0.18,
  });

  // ---------------------------------------------------------------------------
  // 1. Curved End-Cap Domes (Rear -X and Front +X), split cleanly at splitY
  // ---------------------------------------------------------------------------
  const buildEndCap = (dirX, yMin, yMax, mat) => {
    const segsY = 22;
    const segsA = 28;
    const positions = [];
    const uvs = [];
    const indices = [];

    for (let iy = 0; iy <= segsY; iy++) {
      const ty = iy / segsY;
      const y = THREE.MathUtils.lerp(yMin, yMax, ty);
      const zw = zWidth(y);
      const er = endReach(y);

      for (let ia = 0; ia <= segsA; ia++) {
        const ta = ia / segsA;
        const angle = ta * Math.PI; // 0 (+Z side) -> PI/2 (center tip) -> PI (-Z side)
        const x = dirX * (barrelHalfL + er * Math.sin(angle));
        const z = Math.cos(angle) * zw;
        positions.push(x, y, z);
        uvs.push(ta * 0.7, (y - botY) / (topY - botY));
      }
    }

    const row = segsA + 1;
    for (let iy = 0; iy < segsY; iy++) {
      for (let ia = 0; ia < segsA; ia++) {
        const a = iy * row + ia;
        const b = a + 1;
        const c = (iy + 1) * row + ia;
        const d = c + 1;
        if (dirX > 0) {
          indices.push(a, c, d, a, d, b);
        } else {
          indices.push(a, d, c, a, b, d);
        }
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };

  // Rear end-cap (-X) & Front end-cap (+X)
  root.add(buildEndCap(-1, splitY, topY, silverMat));
  root.add(buildEndCap(-1, botY, splitY, orangeMat));
  root.add(buildEndCap(1, splitY, topY, silverMat));
  root.add(buildEndCap(1, botY, splitY, orangeMat));

  // ---------------------------------------------------------------------------
  // 2. Central Barrel Upper Silver Shell (with exact Serving Window cutout on +Z
  //    and Far-side Rear Window cutout on -Z)
  // ---------------------------------------------------------------------------
  const winXMin = -0.98;
  const winXMax = 0.98;
  const winYMin = 1.455;
  const winYMax = 2.02;

  const backWinXMin = -0.46;
  const backWinXMax = 0.34;
  const backWinYMin = 1.58;
  const backWinYMax = 1.92;

  // Build barrel surface across full perimeter angle (or split into +Z / -Z panels)
  // Using an exact grid with gridlines aligned to window edges ensures zero jaggedness.
  const buildUpperBarrel = () => {
    const grp = new THREE.Group();

    // Unique sorted X breakpoints covering [-1.65, +1.65]
    const xBreaks = [
      -barrelHalfL, -1.32, winXMin, backWinXMin, 0, backWinXMax, winXMax, 1.32, barrelHalfL,
    ].sort((a, b) => a - b);
    // Deduplicate and subdivide into smooth steps
    const xs = [];
    for (let i = 0; i < xBreaks.length - 1; i++) {
      const a = xBreaks[i];
      const b = xBreaks[i + 1];
      if (b - a < 0.001) continue;
      const n = Math.max(2, Math.ceil((b - a) / 0.16));
      for (let k = 0; k < n; k++) {
        xs.push(THREE.MathUtils.lerp(a, b, k / n));
      }
    }
    xs.push(barrelHalfL);

    // Side wall upper section (splitY -> 2.08) for +Z and -Z separately so windows are crisp
    const buildSilverSide = (sz, holeXMin, holeXMax, holeYMin, holeYMax) => {
      const yBreaks = [splitY, holeYMin, holeYMax, 2.12];
      const ys = [];
      for (let i = 0; i < yBreaks.length - 1; i++) {
        const a = yBreaks[i];
        const b = yBreaks[i + 1];
        const n = Math.max(2, Math.ceil((b - a) / 0.08));
        for (let k = 0; k < n; k++) {
          ys.push(THREE.MathUtils.lerp(a, b, k / n));
        }
      }
      ys.push(2.12);

      const positions = [];
      const uvs = [];
      const indices = [];
      const row = xs.length;

      for (let iy = 0; iy < ys.length; iy++) {
        const y = ys[iy];
        const z = sz * zWidth(y);
        for (let ix = 0; ix < xs.length; ix++) {
          const x = xs[ix];
          positions.push(x, y, z);
          uvs.push((x + barrelHalfL) / (barrelHalfL * 2), (y - botY) / (topY - botY));
        }
      }

      for (let iy = 0; iy < ys.length - 1; iy++) {
        const cy = (ys[iy] + ys[iy + 1]) * 0.5;
        for (let ix = 0; ix < xs.length - 1; ix++) {
          const cx = (xs[ix] + xs[ix + 1]) * 0.5;
          if (cx > holeXMin && cx < holeXMax && cy > holeYMin && cy < holeYMax) {
            continue; // Window cutout!
          }
          const a = iy * row + ix;
          const b = a + 1;
          const c = (iy + 1) * row + ix;
          const d = c + 1;
          if (sz > 0) {
            indices.push(a, b, d, a, d, c);
          } else {
            indices.push(a, d, b, a, c, d);
          }
        }
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, silverMat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      return mesh;
    };

    grp.add(buildSilverSide(1, winXMin, winXMax, winYMin, winYMax));
    grp.add(buildSilverSide(-1, backWinXMin, backWinXMax, backWinYMin, backWinYMax));

    // Curved roof crown spanning from +Z (y=2.12) over top (y=2.55) to -Z (y=2.12)
    const segsX = 20;
    const segsU = 28;
    const positions = [];
    const uvs = [];
    const indices = [];

    for (let ix = 0; ix <= segsX; ix++) {
      const tx = ix / segsX;
      const x = THREE.MathUtils.lerp(-barrelHalfL, barrelHalfL, tx);
      for (let iu = 0; iu <= segsU; iu++) {
        const tu = iu / segsU; // 0 (+Z edge) -> 0.5 (top) -> 1 (-Z edge)
        const angle = tu * Math.PI;
        const y = 2.12 + Math.sin(angle) * (topY - 2.12);
        const z = Math.cos(angle) * zWidth(2.12);
        positions.push(x, y, z);
        uvs.push(tx, 0.72 + Math.sin(angle) * 0.28);
      }
    }

    const row = segsU + 1;
    for (let ix = 0; ix < segsX; ix++) {
      for (let iu = 0; iu < segsU; iu++) {
        const a = ix * row + iu;
        const b = a + 1;
        const c = (ix + 1) * row + iu;
        const d = c + 1;
        indices.push(a, b, d, a, d, c);
      }
    }

    const crownGeo = new THREE.BufferGeometry();
    crownGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    crownGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    crownGeo.setIndex(indices);
    crownGeo.computeVertexNormals();
    const crownMesh = new THREE.Mesh(crownGeo, silverMat);
    crownMesh.castShadow = true;
    crownMesh.receiveShadow = true;
    grp.add(crownMesh);

    return grp;
  };

  root.add(buildUpperBarrel());

  // ---------------------------------------------------------------------------
  // 3. Central Barrel Lower Orange Skirt (with M-shaped Twin-Arch Wheel Cutout!)
  // ---------------------------------------------------------------------------
  const wheelR = 0.28;
  const archR = 0.345;
  const axleXs = [-0.345, 0.345];

  const buildOrangeBarrelSide = (sz) => {
    const shape = new THREE.Shape();
    shape.moveTo(-barrelHalfL, botY);
    // Left twin-arch wheel cutout (from -0.69 to 0)
    shape.lineTo(axleXs[0] - archR, botY);
    shape.absarc(axleXs[0], botY, archR, Math.PI, 0, true);
    // Right twin-arch wheel cutout (from 0 to +0.69)
    shape.absarc(axleXs[1], botY, archR, Math.PI, 0, true);
    shape.lineTo(barrelHalfL, botY);
    shape.lineTo(barrelHalfL, splitY);
    shape.lineTo(-barrelHalfL, splitY);
    shape.closePath();

    // High-subdivision ShapeGeometry so it curves cleanly onto zWidth(y)
    const geo = new THREE.ShapeGeometry(shape, 28);
    const pos = geo.attributes.position;
    const uvAttr = new Float32Array(pos.count * 2);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      pos.setZ(i, sz * zWidth(y));
      uvAttr[i * 2] = (x + barrelHalfL) / (barrelHalfL * 2);
      uvAttr[i * 2 + 1] = (y - botY) / (topY - botY);
    }
    geo.setAttribute('uv', new THREE.BufferAttribute(uvAttr, 2));
    geo.computeVertexNormals();

    const mesh = new THREE.Mesh(geo, orangeMat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };

  root.add(buildOrangeBarrelSide(1));
  root.add(buildOrangeBarrelSide(-1));

  // Rolled lip trim around the M-arch wheel cutouts (subtle 2cm edge flange, NO protruding fender)
  for (const sz of [-1, 1]) {
    for (const ax of axleXs) {
      const lipPts = [];
      for (let i = 0; i <= 20; i++) {
        const ang = (i / 20) * Math.PI;
        const lx = ax - Math.cos(ang) * archR;
        const ly = botY + Math.sin(ang) * archR;
        lipPts.push(new THREE.Vector3(lx, ly, sz * (zWidth(ly) + 0.005)));
      }
      const lipCurve = new THREE.CatmullRomCurve3(lipPts);
      const lipMesh = new THREE.Mesh(
        new THREE.TubeGeometry(lipCurve, 22, 0.011, 8, false),
        orangeMat
      );
      root.add(lipMesh);
    }
  }

  // Underbody floor pan & recessed dark wheel wells
  const floorPan = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.04, 1.82),
    blackMat
  );
  floorPan.position.set(0, botY + 0.02, 0);
  root.add(floorPan);

  const wheelWell = new THREE.Mesh(
    new THREE.BoxGeometry(1.48, 0.44, 1.56),
    blackMat
  );
  wheelWell.position.set(0, botY + 0.22, 0);
  root.add(wheelWell);

  // ---------------------------------------------------------------------------
  // 4. Beltline Trim Molding at y = splitY & Side Marker / Rear Tail Lights
  // ---------------------------------------------------------------------------
  const beltPts = [];
  const beltSteps = 64;
  for (let i = 0; i <= beltSteps; i++) {
    const t = i / beltSteps;
    const ang = t * Math.PI;
    // Trace full perimeter at y = splitY
    if (i < beltSteps / 2) {
      // Right nose semicircle
      const a = (i / (beltSteps / 2)) * Math.PI;
      beltPts.push(
        new THREE.Vector3(
          barrelHalfL + endReach(splitY) * Math.sin(a),
          splitY,
          zWidth(splitY) * Math.cos(a)
        )
      );
    } else {
      // Left tail semicircle
      const a = ((i - beltSteps / 2) / (beltSteps / 2)) * Math.PI;
      beltPts.push(
        new THREE.Vector3(
          -barrelHalfL - endReach(splitY) * Math.sin(a),
          splitY,
          -zWidth(splitY) * Math.cos(a)
        )
      );
    }
  }
  const beltCurve = new THREE.CatmullRomCurve3(beltPts, true);
  const beltMesh = new THREE.Mesh(
    new THREE.TubeGeometry(beltCurve, 96, 0.014, 8, true),
    chromeTrimMat
  );
  root.add(beltMesh);

  // Small horizontal rectangular red/amber side marker lights along beltline
  const redMarkerMat = new THREE.MeshStandardMaterial({
    color: 0xd9261c,
    emissive: 0xaa1100,
    emissiveIntensity: 0.35,
    roughness: 0.25,
  });
  const amberMarkerMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xb45309,
    emissiveIntensity: 0.35,
    roughness: 0.25,
  });

  for (const sz of [-1, 1]) {
    // Rear red marker
    const rearMk = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.032, 0.02), redMarkerMat);
    rearMk.position.set(-1.78, splitY + 0.03, sz * (zWidth(splitY) * 0.99));
    rearMk.rotation.y = sz * 0.22;
    root.add(rearMk);

    // Front amber marker
    const frontMk = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.032, 0.02), amberMarkerMat);
    frontMk.position.set(1.78, splitY + 0.03, sz * (zWidth(splitY) * 0.99));
    frontMk.rotation.y = -sz * 0.22;
    root.add(frontMk);
  }

  // Three vertically stacked round protruding tail-light pods on far-left rear curve (-X)
  for (const ly of [0.74, 0.95, 1.16]) {
    const podX = -(barrelHalfL + endReach(ly));
    const podBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.055, 0.07, 18),
      chromeTrimMat
    );
    podBase.rotation.z = Math.PI / 2;
    podBase.position.set(podX - 0.02, ly, 0.22);
    root.add(podBase);

    const podLens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.038, 0.02, 18),
      ly === 0.95 ? whiteShelfMat : redMarkerMat
    );
    podLens.rotation.z = Math.PI / 2;
    podLens.position.set(podX - 0.055, ly, 0.22);
    root.add(podLens);
  }

  // ---------------------------------------------------------------------------
  // 5. Serving Window Frame, Awning Hatch, White Counter Shelf + 4 Brackets
  // ---------------------------------------------------------------------------
  const winZ = zWidth((winYMin + winYMax) * 0.5);
  const winW = winXMax - winXMin;
  const winH = winYMax - winYMin;

  // Black inner frame around serving window
  const fT = 0.028;
  const topF = new THREE.Mesh(new THREE.BoxGeometry(winW + fT * 2, fT, 0.06), blackMat);
  topF.position.set(0, winYMax + fT * 0.5, zWidth(winYMax) - 0.01);
  const botF = new THREE.Mesh(new THREE.BoxGeometry(winW + fT * 2, fT, 0.06), blackMat);
  botF.position.set(0, winYMin - fT * 0.5, zWidth(winYMin) - 0.01);
  const leftF = new THREE.Mesh(new THREE.BoxGeometry(fT, winH, 0.06), blackMat);
  leftF.position.set(winXMin - fT * 0.5, (winYMin + winYMax) * 0.5, winZ - 0.01);
  const rightF = new THREE.Mesh(new THREE.BoxGeometry(fT, winH, 0.06), blackMat);
  rightF.position.set(winXMax + fT * 0.5, (winYMin + winYMax) * 0.5, winZ - 0.01);
  root.add(topF, botF, leftF, rightF);

  // Far-side rear window frame (-Z)
  const bwZ = -zWidth((backWinYMin + backWinYMax) * 0.5);
  const bwW = backWinXMax - backWinXMin;
  const bwH = backWinYMax - backWinYMin;
  const bwGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(bwW, bwH),
    new THREE.MeshPhysicalMaterial({ color: 0xbcd4e6, roughness: 0.1, transparent: true, opacity: 0.45 })
  );
  bwGlass.position.set((backWinXMin + backWinXMax) * 0.5, (backWinYMin + backWinYMax) * 0.5, bwZ);
  root.add(bwGlass);

  // Top-hinged Silver Aluminum Awning Hatch
  const awningPivot = new THREE.Group();
  awningPivot.position.set(0, winYMax, zWidth(winYMax) + 0.01);

  const hatchPlate = new THREE.Mesh(
    new THREE.BoxGeometry(winW + 0.04, winH + 0.02, 0.025),
    silverMat
  );
  hatchPlate.position.set(0, -winH * 0.5, 0.012);
  hatchPlate.castShadow = true;
  awningPivot.add(hatchPlate);

  // Underside horizontal stiffening ribs visible when tilted open
  for (const ry of [-0.14, -0.28, -0.42]) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(winW - 0.04, 0.014, 0.016), chromeTrimMat);
    rib.position.set(0, ry, -0.005);
    awningPivot.add(rib);
  }
  awningPivot.rotation.x = -0.82; // angled outward-downward ~47 deg
  root.add(awningPivot);

  // White Long External Serving Counter Shelf + 4 Evenly Spaced White Brackets
  const shelfW = winW + 0.12;
  const shelfD = 0.28;
  const shelfY = splitY - 0.01;
  const shelfZ = zWidth(shelfY);

  const shelf = new THREE.Mesh(
    new THREE.BoxGeometry(shelfW, 0.028, shelfD),
    whiteShelfMat
  );
  shelf.position.set(0, shelfY, shelfZ + shelfD * 0.5);
  shelf.castShadow = true;
  shelf.receiveShadow = true;
  root.add(shelf);

  // 4 triangular gusset brackets underneath the shelf
  const bracketShape = new THREE.Shape();
  bracketShape.moveTo(0, 0);
  bracketShape.lineTo(shelfD * 0.85, 0);
  bracketShape.lineTo(0, -0.17);
  bracketShape.closePath();
  const bracketGeo = new THREE.ExtrudeGeometry(bracketShape, { depth: 0.022, bevelEnabled: false });
  bracketGeo.rotateY(-Math.PI / 2);

  for (const bx of [-0.90, -0.30, 0.30, 0.90]) {
    const br = new THREE.Mesh(bracketGeo, whiteShelfMat);
    br.position.set(bx + 0.011, shelfY - 0.014, shelfZ);
    br.castShadow = true;
    root.add(br);
  }

  // Interior work counter & subtle props visible inside window
  const intWall = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 1.0, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.8 })
  );
  intWall.position.set(0, 0.92, 0);
  const intCounter = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.04, 0.65),
    new THREE.MeshStandardMaterial({ color: 0x3b3e42, roughness: 0.6 })
  );
  intCounter.position.set(0, winYMin - 0.02, zWidth(winYMin) - 0.36);
  const intLight = new THREE.PointLight(0xfff1d6, 1.1, 3.2);
  intLight.position.set(0, 2.2, 0.2);

  // Small green cactus decor on left of window sill
  const cactusMat = new THREE.MeshStandardMaterial({ color: 0x3d7a47, roughness: 0.6 });
  const cactus = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.11, 6, 12), cactusMat);
  cactus.position.set(-0.76, winYMin + 0.09, zWidth(winYMin) - 0.12);
  const cactusArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.045, 6, 10), cactusMat);
  cactusArm.position.set(-0.71, winYMin + 0.10, zWidth(winYMin) - 0.12);
  cactusArm.rotation.z = -0.7;

  root.add(intCounter, intLight, cactus, cactusArm);

  // ---------------------------------------------------------------------------
  // 6. Tubular Stainless Roof Rack (centered above window)
  // ---------------------------------------------------------------------------
  const rackGroup = new THREE.Group();
  const rackW = 2.04;
  const rackD = 1.08;
  const rackBaseY = 2.41; // resting securely on silver roof curvature at z=+-0.54
  const rackH = 0.25;
  const tubeR = 0.011;

  // 4 longitudinal horizontal rails (2 lower, 2 upper)
  for (const sz of [-1, 1]) {
    for (const ry of [rackBaseY + 0.12, rackBaseY + rackH]) {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(tubeR, tubeR, rackW, 10), chromeTrimMat);
      rail.rotation.z = Math.PI / 2;
      rail.position.set(0, ry, sz * rackD * 0.5);
      rail.castShadow = true;
      rackGroup.add(rail);
    }
    // 4 vertical posts per side
    for (const px of [-rackW * 0.5, -rackW * 0.17, rackW * 0.17, rackW * 0.5]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(tubeR, tubeR, rackH + 0.04, 10), chromeTrimMat);
      post.position.set(px, rackBaseY + rackH * 0.5 - 0.01, sz * rackD * 0.5);
      post.castShadow = true;
      rackGroup.add(post);
    }
  }
  // End cross-rails
  for (const sx of [-1, 1]) {
    for (const ry of [rackBaseY + 0.12, rackBaseY + rackH]) {
      const cRail = new THREE.Mesh(new THREE.CylinderGeometry(tubeR, tubeR, rackD, 10), chromeTrimMat);
      cRail.rotation.x = Math.PI / 2;
      cRail.position.set(sx * rackW * 0.5, ry, 0);
      rackGroup.add(cRail);
    }
  }
  root.add(rackGroup);

  // ---------------------------------------------------------------------------
  // 7. Tandem Axle White 6-Lug Wheels
  // ---------------------------------------------------------------------------
  for (const ax of axleXs) {
    for (const sz of [-1, 1]) {
      const w = createTrailerWheel({ outerRadius: wheelR, width: 0.18, side: sz });
      w.position.set(ax, wheelR, sz * 0.88);
      root.add(w);
    }
  }

  // ---------------------------------------------------------------------------
  // 8. Front Tow Hitch (+X) & Uncovered White/Grey Split AC Condenser Unit
  // ---------------------------------------------------------------------------
  const hitch = createTowHitch({
    length: 0.92,
    baseHalfWidth: 0.42,
    direction: 1,
    beamColor: 0x8e959c,
    casterRadius: 0.075,
    groundOffset: -botY,
  });
  hitch.position.set(2.38, botY, 0);
  root.add(hitch);

  // Uncovered residential/commercial split AC condenser mounted directly on hitch
  const acBoxW = 0.36; // X
  const acBoxH = 0.54; // Y
  const acBoxD = 0.72; // Z
  const acGroup = new THREE.Group();
  acGroup.position.set(2.64, botY + acBoxH * 0.5 + 0.05, 0);

  const acUnit = new THREE.Mesh(new THREE.BoxGeometry(acBoxW, acBoxH, acBoxD), acBodyMat);
  acUnit.castShadow = true;
  acUnit.receiveShadow = true;
  acGroup.add(acUnit);

  // Fan grille facing +X (outward)
  const acFan = new THREE.Mesh(
    new THREE.CylinderGeometry(0.20, 0.20, 0.02, 24),
    blackMat
  );
  acFan.rotation.z = Math.PI / 2;
  acFan.position.set(acBoxW * 0.5 + 0.005, 0.02, 0.12);
  acGroup.add(acFan);

  // Horizontal white protective grille bars on +Z side (matching Image 2)
  for (let i = 0; i < 6; i++) {
    const gy = -0.18 + i * 0.072;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(acBoxW * 0.82, 0.016, 0.02), whiteShelfMat);
    bar.position.set(0, gy, acBoxD * 0.5 + 0.006);
    acGroup.add(bar);
  }
  root.add(acGroup);

  // ---------------------------------------------------------------------------
  // 9. Separate External Scene Props (Trash Bin, Stool, Bistro Table, Menu Stand)
  // ---------------------------------------------------------------------------
  const propsGroup = new THREE.Group();
  propsGroup.name = 'Trailer2_ExternalProps';

  // Grey plastic trash bin on left (-X rear)
  const binMat = new THREE.MeshStandardMaterial({ color: 0xb8bab5, roughness: 0.65 });
  const bin = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.72, 0.42), binMat);
  bin.position.set(-2.72, 0.36, 0.85);
  bin.castShadow = true;
  const binLid = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.08, 0.44), whiteShelfMat);
  binLid.position.set(-2.72, 0.75, 0.85);
  const greenLid = new THREE.Mesh(
    new THREE.BoxGeometry(0.20, 0.04, 0.30),
    new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.5 })
  );
  greenLid.position.set(-2.66, 0.80, 0.85);
  propsGroup.add(bin, binLid, greenLid);

  // Black metal bar stool
  const stoolGroup = new THREE.Group();
  const stoolSeat = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.03, 0.34), blackMat);
  stoolSeat.position.y = 0.74;
  stoolSeat.castShadow = true;
  stoolGroup.add(stoolSeat);
  for (const sx of [-0.14, 0.14]) {
    for (const sz of [-0.14, 0.14]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.74, 0.03), blackMat);
      leg.position.set(sx * 1.15, 0.37, sz * 1.15);
      leg.rotation.z = -sx * 0.25;
      leg.rotation.x = sz * 0.25;
      leg.castShadow = true;
      stoolGroup.add(leg);
    }
  }
  stoolGroup.position.set(-2.12, 0, 1.45);
  propsGroup.add(stoolGroup);

  // Tall round white-top wooden-leg bistro table
  const tableGroup = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xc2a278, roughness: 0.65 });
  const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.30, 0.025, 28), whiteShelfMat);
  tableTop.position.y = 1.04;
  tableTop.castShadow = true;
  tableGroup.add(tableTop);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const tLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.013, 1.05, 10), woodMat);
    tLeg.position.set(Math.cos(a) * 0.16, 0.52, Math.sin(a) * 0.16);
    tLeg.rotation.z = -Math.cos(a) * 0.14;
    tLeg.rotation.x = Math.sin(a) * 0.14;
    tLeg.castShadow = true;
    tableGroup.add(tLeg);
  }
  const footRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.011, 8, 24), whiteShelfMat);
  footRing.rotation.x = Math.PI / 2;
  footRing.position.y = 0.34;
  tableGroup.add(footRing);
  tableGroup.position.set(-1.52, 0, 1.55);
  propsGroup.add(tableGroup);

  // Black easel & white printed menu board on front-right (+X)
  const menuGroup = new THREE.Group();
  const easelStand = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.25, 8), blackMat);
  easelStand.position.set(0, 0.62, 0);
  easelStand.rotation.x = -0.15;
  const easelFoot = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.025, 0.44), blackMat);
  easelFoot.position.set(0, 0.012, 0.04);
  const menuBoard = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.64, 0.02), whiteShelfMat);
  menuBoard.position.set(0, 0.84, 0.06);
  menuBoard.rotation.x = -0.15;
  menuBoard.castShadow = true;
  menuGroup.add(easelStand, easelFoot, menuBoard);
  menuGroup.position.set(1.92, 0, 1.48);
  menuGroup.rotation.y = -0.12;
  propsGroup.add(menuGroup);

  root.add(propsGroup);

  // Public helpers for animation & UI controls
  root.userData.setHatchesOpen = (t) => {
    awningPivot.rotation.x = THREE.MathUtils.lerp(0, -0.82, t);
  };
  root.userData.setLightsOn = (on) => {
    intLight.intensity = on ? 1.2 : 0.2;
    redMarkerMat.emissiveIntensity = on ? 0.55 : 0.05;
    amberMarkerMat.emissiveIntensity = on ? 0.55 : 0.05;
  };
  root.userData.setPropsVisible = (vis) => {
    propsGroup.visible = vis;
  };

  return root;
}

