
import * as THREE from "three";

export default function Keyboard({ position = [0, 0, 0] }) {
  const group = new THREE.Group();

  // Premium white keyboard chassis
  const bodyMat = new THREE.MeshStandardMaterial({
    color: "#E8EDF2",
    metalness: 0.55,
    roughness: 0.24,
  });

  const silverMat = new THREE.MeshStandardMaterial({
    color: "#BFCBD5",
    metalness: 0.85,
    roughness: 0.2,
  });

  const whiteKeyMat = new THREE.MeshStandardMaterial({
    color: "#F8FAFC",
    metalness: 0.12,
    roughness: 0.24,
  });

  const cyanKeyMat = new THREE.MeshStandardMaterial({
    color: "#00DDF5",
    metalness: 0.4,
    roughness: 0.22,
    emissive: "#00BFD9",
    emissiveIntensity: 0.25,
  });

  const darkKeyMat = new THREE.MeshStandardMaterial({
    color: "#263542",
    metalness: 0.35,
    roughness: 0.28,
  });

  const glowMat = new THREE.MeshStandardMaterial({
    color: "#00E5FF",
    emissive: "#00DFFF",
    emissiveIntensity: 2,
    metalness: 0.2,
    roughness: 0.25,
  });

  // Main chassis: exact requested size
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.022, 0.14),
    bodyMat
  );

  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Metallic bottom trim
  const bottomTrim = new THREE.Mesh(
    new THREE.BoxGeometry(0.375, 0.003, 0.135),
    silverMat
  );

  bottomTrim.position.y = -0.012;
  bottomTrim.castShadow = true;
  group.add(bottomTrim);

  // Cyan underglow strip
  const underglow = new THREE.Mesh(
    new THREE.BoxGeometry(0.37, 0.002, 0.13),
    glowMat
  );

  underglow.position.y = -0.0135;
  group.add(underglow);

  // Keycap geometry
  const keyGeometry = new THREE.BoxGeometry(
    0.020,
    0.008,
    0.018
  );

  const addKey = (x, z, material = whiteKeyMat, w = 0.020) => {
    const key = new THREE.Mesh(
      w === 0.020
        ? keyGeometry
        : new THREE.BoxGeometry(w, 0.008, 0.018),
      material
    );

    key.position.set(x, 0.015, z);
    key.castShadow = true;
    key.receiveShadow = true;

    group.add(key);
  };

  // Standard key rows
  const rows = [
    { count: 14, z: -0.047 },
    { count: 14, z: -0.023 },
    { count: 14, z: 0.001 },
    { count: 14, z: 0.025 },
  ];

  rows.forEach((row, rowIndex) => {
    const spacing = 0.024;
    const startX = -((row.count - 1) * spacing) / 2;

    for (let i = 0; i < row.count; i++) {
      let material = whiteKeyMat;

      // Cyan accent keys
      if (
        (rowIndex === 0 && i === 0) ||
        (rowIndex === 1 && i === 13)
      ) {
        material = cyanKeyMat;
      }

      // Dark modifier keys
      if (
        (rowIndex === 2 && (i === 0 || i === 13)) ||
        (rowIndex === 3 && (i === 0 || i === 13))
      ) {
        material = darkKeyMat;
      }

      addKey(startX + i * spacing, row.z, material);
    }
  });

  // Premium bottom row with cyan spacebar
  const bottomZ = 0.049;
  const spacing = 0.024;

  [-0.156, -0.132, -0.108].forEach((x) => {
    addKey(x, bottomZ, darkKeyMat);
  });

  // Cyan spacebar
  addKey(0, bottomZ, cyanKeyMat, 0.115);

  [0.108, 0.132, 0.156].forEach((x) => {
    addKey(x, bottomZ, darkKeyMat);
  });

  // Premium volume knob
  const knob = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 0.008, 32),
    silverMat
  );

  knob.position.set(0.16, 0.015, -0.049);
  knob.castShadow = true;
  group.add(knob);

  // Cyan knob ring
  const knobRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.013, 0.0015, 8, 32),
    glowMat
  );

  knobRing.rotation.x = Math.PI / 2;
  knobRing.position.set(0.16, 0.011, -0.049);
  group.add(knobRing);

  // Small cyan indicator
  const indicator = new THREE.Mesh(
    new THREE.BoxGeometry(0.004, 0.002, 0.004),
    glowMat
  );

  indicator.position.set(0.14, 0.012, -0.049);
  group.add(indicator);

  // Set position
  group.position.set(...position);

  return group;
}
