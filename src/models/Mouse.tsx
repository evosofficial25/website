
import * as THREE from "three";

export default function Mouse({ position = [0, 0, 0] }) {
  const group = new THREE.Group();

  const whiteMat = new THREE.MeshStandardMaterial({
    color: "#E8EDF2",
    metalness: 0.45,
    roughness: 0.25,
  });

  const silverMat = new THREE.MeshStandardMaterial({
    color: "#BFCBD5",
    metalness: 0.85,
    roughness: 0.2,
  });

  const cyanMat = new THREE.MeshStandardMaterial({
    color: "#00DDF5",
    metalness: 0.4,
    roughness: 0.22,
    emissive: "#00DFFF",
    emissiveIntensity: 1.2,
  });

  const darkMat = new THREE.MeshStandardMaterial({
    color: "#263542",
    metalness: 0.35,
    roughness: 0.3,
  });

  // Main ergonomic mouse body
  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(1, 32, 24),
    whiteMat
  );

  shell.scale.set(0.036, 0.021, 0.058);
  shell.position.y = 0.021;
  shell.castShadow = true;
  shell.receiveShadow = true;
  group.add(shell);

  // Bottom chassis
  const base = new THREE.Mesh(
    new THREE.SphereGeometry(1, 32, 20),
    darkMat
  );

  base.scale.set(0.034, 0.008, 0.055);
  base.position.y = 0.008;
  base.castShadow = true;
  group.add(base);

  // Mouse front separation line
  const frontLine = new THREE.Mesh(
    new THREE.BoxGeometry(0.0015, 0.002, 0.038),
    silverMat
  );

  frontLine.position.set(0, 0.034, -0.012);
  group.add(frontLine);

  // Scroll wheel
  const wheel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.006, 0.006, 0.012, 24),
    darkMat
  );

  wheel.rotation.z = Math.PI / 2;
  wheel.position.set(0, 0.035, -0.018);
  wheel.castShadow = true;
  group.add(wheel);

  // Cyan wheel glow
  const wheelGlow = new THREE.Mesh(
    new THREE.TorusGeometry(0.0065, 0.0015, 8, 24),
    cyanMat
  );

  wheelGlow.rotation.y = Math.PI / 2;
  wheelGlow.position.set(0, 0.035, -0.018);
  group.add(wheelGlow);

  // Cyan central accent strip
  const accent = new THREE.Mesh(
    new THREE.BoxGeometry(0.003, 0.0015, 0.032),
    cyanMat
  );

  accent.position.set(0, 0.039, 0.012);
  group.add(accent);

  // Side cyan accents
  [-1, 1].forEach((side) => {
    const sideAccent = new THREE.Mesh(
      new THREE.BoxGeometry(0.002, 0.003, 0.025),
      cyanMat
    );

    sideAccent.position.set(
      side * 0.031,
      0.019,
      0.012
    );

    group.add(sideAccent);
  });

  // Rear metallic logo detail
  const logo = new THREE.Mesh(
    new THREE.BoxGeometry(0.009, 0.0015, 0.004),
    silverMat
  );

  logo.position.set(0, 0.04, 0.038);
  group.add(logo);

  // Set position
  group.position.set(...position);

  return group;
}
