import * as THREE from "three";

export default function PCCabinet({
  position = [0, 0, 0],
  rotation = 0,
}) {
  const pcGroup = new THREE.Group();

  // Dimensions based on panoramic dual-chamber mid-tower chassis
  const W = 0.28;  // Wider panoramic dual-chamber width
  const H = 0.46;  // Height
  const D = 0.45;  // Depth

  const frontZ = -D / 2;
  const rearZ = D / 2;
  const glassX = W / 2;
  const wallT = 0.012;

  // --------------------------------------------------
  // PREMIUM MATERIALS & SHADERS
  // --------------------------------------------------

  const arcticWhiteMat = new THREE.MeshStandardMaterial({
    color: "#FFFFFF",
    roughness: 0.2,
    metalness: 0.1,
  });

  const brushedWhiteAlloyMat = new THREE.MeshStandardMaterial({
    color: "#F2F8FA",
    roughness: 0.15,
    metalness: 0.65,
  });

  const interiorChassisMat = new THREE.MeshStandardMaterial({
    color: "#EBF5FA",
    roughness: 0.25,
    metalness: 0.2,
  });

  const darkInternalMat = new THREE.MeshStandardMaterial({
    color: "#182025",
    roughness: 0.4,
    metalness: 0.5,
  });

  const heatsinkFinMat = new THREE.MeshStandardMaterial({
    color: "#3A454B",
    roughness: 0.35,
    metalness: 0.8,
  });

  const neonCyanMat = new THREE.MeshStandardMaterial({
    color: "#00E5FF",
    emissive: "#00B2FF",
    emissiveIntensity: 2.2,
    roughness: 0.1,
    metalness: 0.1,
  });

  const cyanGlowSoftMat = new THREE.MeshStandardMaterial({
    color: "#64F5FF",
    emissive: "#00D2FF",
    emissiveIntensity: 1.5,
    roughness: 0.15,
    metalness: 0.1,
  });

  const lcdScreenMat = new THREE.MeshStandardMaterial({
    color: "#144A5A",
    emissive: "#00C8E6",
    emissiveIntensity: 1.2,
    roughness: 0.1,
  });

  const clearTemperedGlassMat = new THREE.MeshPhysicalMaterial({
    color: "#D6FAFF",
    transparent: true,
    opacity: 0.15,
    roughness: 0.05,
    metalness: 0.1,
    transmission: 0.95,
    ior: 1.52,
    thickness: 0.01,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  // --------------------------------------------------
  // UTILITY BUILDERS
  // --------------------------------------------------

  function addBox({
    name,
    size,
    position,
    rotation = [0, 0, 0],
    material,
    castShadow = true,
    receiveShadow = true,
  }) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(size[0], size[1], size[2]),
      material
    );
    mesh.name = name;
    mesh.position.set(...position);
    mesh.rotation.set(...rotation);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    pcGroup.add(mesh);
    return mesh;
  }

  function addCylinder({
    name,
    radiusTop,
    radiusBottom,
    height,
    position,
    rotation = [0, 0, 0],
    material,
    segments = 32,
  }) {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments),
      material
    );
    mesh.name = name;
    mesh.position.set(...position);
    mesh.rotation.set(...rotation);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    pcGroup.add(mesh);
    return mesh;
  }

  // --------------------------------------------------
  // CHASSIS FRAMEWORK (PANORAMIC DUAL-CHAMBER)
  // --------------------------------------------------

  // Bottom base panel
  addBox({
    name: "Chassis Bottom Base",
    size: [W, wallT * 1.5, D],
    position: [0, -H / 2 + wallT * 0.75, 0],
    material: arcticWhiteMat,
  });

  // Top roof panel with mesh ventilation borders
  addBox({
    name: "Chassis Top Roof",
    size: [W, wallT * 1.5, D],
    position: [0, H / 2 - wallT * 0.75, 0],
    material: arcticWhiteMat,
  });

  // Top mesh inset detail
  addBox({
    name: "Top Ventilation Mesh",
    size: [W - 0.04, 0.002, D - 0.04],
    position: [0, H / 2, 0],
    material: interiorChassisMat,
  });

  // Rear I/O solid back panel
  addBox({
    name: "Rear Panel Wall",
    size: [W, H - wallT * 3, wallT],
    position: [0, 0, rearZ - wallT / 2],
    material: arcticWhiteMat,
  });

  // Internal motherboard partition tray (offset to allow dual chamber)
  const trayX = -0.04;
  addBox({
    name: "Interior Motherboard Partition",
    size: [0.008, H - wallT * 3, D - wallT * 2],
    position: [trayX, 0, 0],
    material: interiorChassisMat,
  });

  // Rear vertical chassis corner columns
  addBox({
    name: "Rear Right Pillar",
    size: [0.018, H, 0.018],
    position: [W / 2 - 0.009, 0, rearZ - 0.009],
    material: arcticWhiteMat,
  });

  addBox({
    name: "Rear Left Pillar",
    size: [0.018, H, 0.018],
    position: [-W / 2 + 0.009, 0, rearZ - 0.009],
    material: arcticWhiteMat,
  });

  // Front glass corner framing
  addBox({
    name: "Front Left Corner Post",
    size: [0.018, H, 0.018],
    position: [-W / 2 + 0.009, 0, frontZ + 0.009],
    material: arcticWhiteMat,
  });

  // Bottom bezel accent bar
  addBox({
    name: "Front Bottom Bezel",
    size: [W, 0.02, 0.018],
    position: [0, -H / 2 + 0.025, frontZ + 0.009],
    material: arcticWhiteMat,
  });

  // --------------------------------------------------
  // TEMPERED GLASS PANELS (SEAMLESS PANORAMIC)
  // --------------------------------------------------

  // Main Side Tempered Glass (+X)
  const sideGlass = addBox({
    name: "Side Glass Panel",
    size: [0.004, H - 0.035, D - 0.02],
    position: [glassX - 0.002, 0.002, 0],
    material: clearTemperedGlassMat,
    castShadow: false,
  });
  sideGlass.renderOrder = 10;

  // Front Tempered Glass (-Z)
  const frontGlass = addBox({
    name: "Front Glass Panel",
    size: [W - 0.015, H - 0.035, 0.004],
    position: [0.005, 0.002, frontZ + 0.002],
    material: clearTemperedGlassMat,
    castShadow: false,
  });
  frontGlass.renderOrder = 10;

  // Glass edge framing white strips
  addBox({
    name: "Front Glass Top Trim",
    size: [W - 0.015, 0.012, 0.006],
    position: [0.005, H / 2 - 0.022, frontZ + 0.003],
    material: arcticWhiteMat,
  });

  // --------------------------------------------------
  // EXTERIOR REAR WI-FI ANTENNAS
  // --------------------------------------------------

  const antX = -W / 2 + 0.025;
  const antY = 0.08;
  const antZ = rearZ + 0.018;

  // Dual high-gain white Wi-Fi antennas angled backward & outward
  [-0.018, 0.018].forEach((offsetZ, idx) => {
    const angleX = -0.3 + (idx * 0.05);
    const angleZ = -0.35 + (idx * 0.1);

    // Antenna Base bracket
    addBox({
      name: `Wi-Fi Antenna Bracket ${idx + 1}`,
      size: [0.014, 0.014, 0.014],
      position: [antX, antY, antZ + offsetZ - 0.01],
      material: arcticWhiteMat,
    });

    // Tapered blade antenna body
    addBox({
      name: `Wi-Fi Antenna Blade ${idx + 1}`,
      size: [0.01, 0.16, 0.024],
      position: [antX - 0.02, antY + 0.07, antZ + offsetZ + 0.01],
      rotation: [angleX, 0, angleZ],
      material: arcticWhiteMat,
    });
  });

  // --------------------------------------------------
  // TOP 360MM AIO LIQUID COOLER & FANS
  // --------------------------------------------------

  const radY = H / 2 - wallT * 1.5 - 0.016;
  const radZ = -0.01;

  // Radiator core
  addBox({
    name: "AIO 360mm Radiator Core",
    size: [0.13, 0.025, 0.35],
    position: [trayX + 0.068, radY, radZ],
    material: brushedWhiteAlloyMat,
  });

  // Radiator cyan accent trim
  addBox({
    name: "AIO Radiator Cyan Trim",
    size: [0.132, 0.004, 0.352],
    position: [trayX + 0.068, radY - 0.0145, radZ],
    material: neonCyanMat,
  });

  // Three top AIO fans
  const fanSpacing = [-0.11, 0, 0.11];
  fanSpacing.forEach((fOffset, idx) => {
    const fY = radY - 0.025;
    const fZ = radZ + fOffset;
    const fX = trayX + 0.068;

    // Fan white casing
    addBox({
      name: `AIO Fan ${idx + 1} Frame`,
      size: [0.115, 0.022, 0.115],
      position: [fX, fY, fZ],
      material: arcticWhiteMat,
    });

    // Glowing cyan fan ring
    addCylinder({
      name: `AIO Fan ${idx + 1} RGB Ring`,
      radiusTop: 0.046,
      radiusBottom: 0.046,
      height: 0.005,
      position: [fX, fY - 0.011, fZ],
      material: cyanGlowSoftMat,
    });

    // Fan center hub
    addCylinder({
      name: `AIO Fan ${idx + 1} Hub`,
      radiusTop: 0.016,
      radiusBottom: 0.016,
      height: 0.008,
      position: [fX, fY - 0.011, fZ],
      material: arcticWhiteMat,
    });
  });

  // --------------------------------------------------
  // INTERNAL FANS: SIDE INTAKE & REAR EXHAUST
  // --------------------------------------------------

  // 3x Side vertical intake fans on rear tray wall (visible through glass)
  const sideFanSpacing = [0.12, 0.01, -0.1];
  sideFanSpacing.forEach((fYOffset, idx) => {
    const fanX = trayX + 0.015;
    const fanY = fYOffset;
    const fanZ = -0.11;

    // Outer white frame
    addBox({
      name: `Side Fan ${idx + 1} Housing`,
      size: [0.02, 0.11, 0.11],
      position: [fanX, fanY, fanZ],
      material: arcticWhiteMat,
    });

    // Cyan illuminated ring
    addCylinder({
      name: `Side Fan ${idx + 1} Cyan Ring`,
      radiusTop: 0.045,
      radiusBottom: 0.045,
      height: 0.005,
      position: [fanX + 0.01, fanY, fanZ],
      rotation: [0, 0, Math.PI / 2],
      material: cyanGlowSoftMat,
    });
  });

  // Rear exhaust fan
  const rxFanY = 0.11;
  const rxFanZ = rearZ - wallT - 0.025;
  const rxFanX = trayX + 0.05;

  addCylinder({
    name: "Rear Exhaust Fan Frame",
    radiusTop: 0.05,
    radiusBottom: 0.05,
    height: 0.018,
    position: [rxFanX, rxFanY, rxFanZ],
    rotation: [Math.PI / 2, 0, 0],
    material: arcticWhiteMat,
  });

  addCylinder({
    name: "Rear Exhaust Fan Cyan Ring",
    radiusTop: 0.045,
    radiusBottom: 0.045,
    height: 0.004,
    position: [rxFanX, rxFanY, rxFanZ - 0.009],
    rotation: [Math.PI / 2, 0, 0],
    material: cyanGlowSoftMat,
  });

  // --------------------------------------------------
  // CPU WATER BLOCK / PUMP WITH LCD SCREEN
  // --------------------------------------------------

  const pumpX = trayX + 0.038;
  const pumpY = 0.115;
  const pumpZ = 0.035;

  // White Square pump block housing with LCD screen frame
  addBox({
    name: "CPU Pump Housing",
    size: [0.035, 0.062, 0.062],
    position: [pumpX, pumpY, pumpZ],
    material: arcticWhiteMat,
  });

  // Beveled cyber-styled trim
  addBox({
    name: "CPU Pump Cyan Accent",
    size: [0.036, 0.048, 0.048],
    position: [pumpX + 0.001, pumpY, pumpZ],
    material: neonCyanMat,
  });

  // Glowing LCD Screen face
  addBox({
    name: "CPU Pump LCD Display",
    size: [0.003, 0.036, 0.036],
    position: [pumpX + 0.018, pumpY, pumpZ],
    material: lcdScreenMat,
  });

  // --------------------------------------------------
  // AIO COOLING TUBES WITH CYAN CLIPS
  // --------------------------------------------------

  const tubeMat = new THREE.MeshStandardMaterial({
    color: "#FFFFFF",
    roughness: 0.28,
    metalness: 0.12,
  });

  const tube1Curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(pumpX + 0.005, pumpY - 0.015, pumpZ - 0.015),
    new THREE.Vector3(pumpX + 0.04, pumpY - 0.012, pumpZ - 0.06),
    new THREE.Vector3(pumpX + 0.07, pumpY + 0.04, pumpZ - 0.09),
    new THREE.Vector3(trayX + 0.07, radY - 0.02, radZ - 0.06),
  ]);

  const tube2Curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(pumpX + 0.005, pumpY - 0.024, pumpZ - 0.015),
    new THREE.Vector3(pumpX + 0.045, pumpY - 0.021, pumpZ - 0.065),
    new THREE.Vector3(pumpX + 0.075, pumpY + 0.035, pumpZ - 0.095),
    new THREE.Vector3(trayX + 0.07, radY - 0.02, radZ - 0.05),
  ]);

  [tube1Curve, tube2Curve].forEach((curve, idx) => {
    const tubeGeo = new THREE.TubeGeometry(curve, 32, 0.005, 12, false);
    const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
    tubeMesh.name = `Cooler Tube ${idx + 1}`;
    tubeMesh.castShadow = true;
    pcGroup.add(tubeMesh);
  });

  // Cyan retention cable comb for tubes
  const combPos = tube1Curve.getPoint(0.52);
  addBox({
    name: "Tube Cyan Comb",
    size: [0.014, 0.008, 0.022],
    position: [combPos.x, combPos.y, combPos.z],
    material: neonCyanMat,
  });

  // --------------------------------------------------
  // MOTHERBOARD & RAM STICKS (4x)
  // --------------------------------------------------

  const mbY = 0.06;
  const mbZ = 0.04;

  // Motherboard PCB backing
  addBox({
    name: "Motherboard PCB",
    size: [0.005, 0.26, 0.26],
    position: [trayX + 0.004, mbY, mbZ],
    material: darkInternalMat,
  });

  // White massive VRM heatsink cover
  addBox({
    name: "Motherboard VRM Armor",
    size: [0.015, 0.08, 0.06],
    position: [trayX + 0.012, mbY + 0.07, mbZ - 0.08],
    material: arcticWhiteMat,
  });

  // Cyan accent line on VRM armor
  addBox({
    name: "Motherboard VRM Cyan Line",
    size: [0.016, 0.004, 0.055],
    position: [trayX + 0.0125, mbY + 0.05, mbZ - 0.08],
    material: neonCyanMat,
  });

  // 4x White DDR5 RGB RAM modules
  const ramSpacing = [-0.015, -0.007, 0.001, 0.009];
  ramSpacing.forEach((zOff, idx) => {
    const ramZ = mbZ + 0.03 + zOff;
    const ramX = trayX + 0.016;
    const ramY = mbY + 0.05;

    addBox({
      name: `RAM ${idx + 1} Heatsink`,
      size: [0.015, 0.052, 0.005],
      position: [ramX, ramY, ramZ],
      material: arcticWhiteMat,
    });

    addBox({
      name: `RAM ${idx + 1} Cyan LED Bar`,
      size: [0.016, 0.006, 0.005],
      position: [ramX + 0.001, ramY + 0.024, ramZ],
      material: cyanGlowSoftMat,
    });
  });

  // --------------------------------------------------
  // PREMIUM TRIPLE-FAN GRAPHICS CARD (GPU)
  // --------------------------------------------------

  const gpuY = -0.045;
  const gpuZ = 0.04;
  const gpuX = trayX + 0.075;
  const gpuLen = 0.28;

  // Main white shroud body
  addBox({
    name: "GPU Shroud Outer",
    size: [0.055, 0.052, gpuLen],
    position: [gpuX, gpuY, gpuZ],
    material: arcticWhiteMat,
  });

  // Heatsink cooling fin stack inside lower shroud
  addBox({
    name: "GPU Heatsink Fins",
    size: [0.048, 0.032, gpuLen - 0.02],
    position: [gpuX - 0.002, gpuY - 0.008, gpuZ],
    material: heatsinkFinMat,
  });

  // GPU Top backplate (white with cyan accent detailing)
  addBox({
    name: "GPU Backplate",
    size: [0.056, 0.006, gpuLen],
    position: [gpuX, gpuY + 0.026, gpuZ],
    material: brushedWhiteAlloyMat,
  });

  addBox({
    name: "GPU Backplate Accent Line",
    size: [0.057, 0.007, 0.016],
    position: [gpuX, gpuY + 0.0262, gpuZ + 0.04],
    material: neonCyanMat,
  });

  // Outer front horizontal cyan LED light strip facing glass
  addBox({
    name: "GPU Cyan Light Strip",
    size: [0.004, 0.008, gpuLen - 0.04],
    position: [gpuX + 0.028, gpuY - 0.012, gpuZ],
    material: cyanGlowSoftMat,
  });

  // GPU Power cables: white & cyan custom braided extensions
  const pcieCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(gpuX + 0.025, gpuY + 0.015, gpuZ - 0.03),
    new THREE.Vector3(gpuX + 0.045, gpuY - 0.015, gpuZ - 0.04),
    new THREE.Vector3(gpuX + 0.02, gpuY - 0.08, gpuZ - 0.042),
  ]);
  const pcieCable = new THREE.Mesh(
    new THREE.TubeGeometry(pcieCurve, 16, 0.006, 8, false),
    tubeMat
  );
  pcieCable.name = "GPU Braided Cable Bundle";
  pcGroup.add(pcieCable);

  const pcieComb = pcieCurve.getPoint(0.5);
  addBox({
    name: "GPU Cable Cyan Comb",
    size: [0.01, 0.006, 0.016],
    position: [pcieComb.x, pcieComb.y, pcieComb.z],
    material: neonCyanMat,
  });

  // --------------------------------------------------
  // LOWER PSU SHROUD / BASE CHAMBER
  // --------------------------------------------------

  const psuH = 0.082;
  const psuY = -H / 2 + wallT * 1.5 + psuH / 2;

  addBox({
    name: "PSU Shroud Enclosure",
    size: [W - wallT * 2, psuH, D - wallT * 2],
    position: [0, psuY, 0],
    material: arcticWhiteMat,
  });

  // Cyan glowing horizontal strip on PSU shroud edge
  addBox({
    name: "PSU Shroud Cyan Accent Trim",
    size: [0.003, 0.005, D - 0.08],
    position: [glassX - wallT - 0.003, psuY + 0.012, 0],
    material: cyanGlowSoftMat,
  });

  // --------------------------------------------------
  // TOP PANEL I/O & POWER BUTTONS
  // --------------------------------------------------

  const ioX = W / 2 - 0.045;
  const ioY = H / 2 + 0.001;
  const ioZ = frontZ + 0.035;

  addCylinder({
    name: "Power Button",
    radiusTop: 0.007,
    radiusBottom: 0.007,
    height: 0.004,
    position: [ioX, ioY, ioZ],
    material: arcticWhiteMat,
  });

  addCylinder({
    name: "Power Button Halo Ring",
    radiusTop: 0.0085,
    radiusBottom: 0.0085,
    height: 0.005,
    position: [ioX, ioY + 0.0005, ioZ],
    material: neonCyanMat,
  });

  addBox({
    name: "I/O USB Ports",
    size: [0.012, 0.004, 0.024],
    position: [ioX - 0.025, ioY, ioZ],
    material: darkInternalMat,
  });

  // --------------------------------------------------
  // CASE FEET
  // --------------------------------------------------

  const feetPositions = [
    [-W / 2 + 0.025, -H / 2 - 0.008, frontZ + 0.04],
    [W / 2 - 0.025, -H / 2 - 0.008, frontZ + 0.04],
    [-W / 2 + 0.025, -H / 2 - 0.008, rearZ - 0.04],
    [W / 2 - 0.025, -H / 2 - 0.008, rearZ - 0.04],
  ];

  feetPositions.forEach((pos, idx) => {
    // White foot block
    addBox({
      name: `Chassis Foot ${idx + 1}`,
      size: [0.035, 0.016, 0.05],
      position: pos,
      material: arcticWhiteMat,
    });

    // Sub-foot rubber grip / cyan trim
    addBox({
      name: `Chassis Foot Trim ${idx + 1}`,
      size: [0.036, 0.003, 0.051],
      position: [pos[0], pos[1] - 0.008, pos[2]],
      material: cyanGlowSoftMat,
    });
  });

  // --------------------------------------------------
  // FINAL PLACEMENT & ROTATION
  // --------------------------------------------------

  pcGroup.position.set(...position);
  pcGroup.rotation.y = rotation;

  return pcGroup;
}