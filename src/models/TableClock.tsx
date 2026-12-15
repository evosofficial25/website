
import * as THREE from "three";

export default function DigitalTableClock({
  position = [0, 0, 0],
  rotation = 0,
}) {
  const clockGroup = new THREE.Group();

  const W = 0.14;
  const H = 0.075;
  const D = 0.055;

  const frontZ = -D / 2;
  const rearZ = D / 2;

  // --------------------------------------------------
  // MATERIALS
  // --------------------------------------------------

  const whiteMat = new THREE.MeshStandardMaterial({
    color: "#FFFFFF",
    roughness: 0.2,
    metalness: 0.15,
  });

  const frostMat = new THREE.MeshStandardMaterial({
    color: "#DDF3FA",
    roughness: 0.24,
    metalness: 0.45,
  });

  const silverMat = new THREE.MeshStandardMaterial({
    color: "#B9D2DF",
    roughness: 0.25,
    metalness: 0.75,
  });

  const darkScreenMat = new THREE.MeshStandardMaterial({
    color: "#03151D",
    roughness: 0.2,
    metalness: 0.3,
  });

  const cyanMat = new THREE.MeshStandardMaterial({
    color: "#00EFFF",
    emissive: "#00DFFF",
    emissiveIntensity: 2.5,
    roughness: 0.15,
    metalness: 0.1,
  });

  const softCyanMat = new THREE.MeshStandardMaterial({
    color: "#8AF8FF",
    emissive: "#00CFFF",
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });

  // Very subtle glass, so the digits remain clear.
  const glassMat = new THREE.MeshBasicMaterial({
    color: "#C8FAFF",
    transparent: true,
    opacity: 0.035,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  // --------------------------------------------------
  // BOX HELPER
  // --------------------------------------------------

  function addBox({
    name,
    size,
    position,
    material,
    rotation = [0, 0, 0],
  }) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(...size),
      material
    );

    mesh.name = name;
    mesh.position.set(...position);
    mesh.rotation.set(...rotation);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    clockGroup.add(mesh);
    return mesh;
  }

  // --------------------------------------------------
  // MAIN BODY
  // --------------------------------------------------

  addBox({
    name: "Clock Main Body",
    size: [W, H, D],
    position: [0, 0, 0],
    material: whiteMat,
  });

  // Front bezel
  addBox({
    name: "Display Bezel",
    size: [W - 0.008, H - 0.008, 0.002],
    position: [0, 0, frontZ - 0.001],
    material: frostMat,
  });

  // --------------------------------------------------
  // SCREEN BACKING
  // --------------------------------------------------

  const screenW = W - 0.018;
  const screenH = H - 0.018;

  addBox({
    name: "Dark LED Screen Backing",
    size: [screenW, screenH, 0.002],
    position: [0, 0, frontZ - 0.0035],
    material: darkScreenMat,
  });

  // --------------------------------------------------
  // LIVE DIGITAL DISPLAY
  // --------------------------------------------------

  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 256;

  const ctx = canvas.getContext("2d");

  const displayTexture = new THREE.CanvasTexture(canvas);
  displayTexture.colorSpace = THREE.SRGBColorSpace;
  displayTexture.minFilter = THREE.LinearFilter;
  displayTexture.magFilter = THREE.LinearFilter;
  displayTexture.generateMipmaps = false;

  const displayMaterial = new THREE.MeshBasicMaterial({
    map: displayTexture,
    toneMapped: false,
    side: THREE.DoubleSide,
  });

  const displayPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(screenW - 0.003, screenH - 0.003),
    displayMaterial
  );

  displayPlane.name = "Bright Digital Time Display";

  // Clock front faces -Z.
  displayPlane.rotation.y = Math.PI;
  displayPlane.position.set(0, 0, frontZ - 0.0052);

  // Draw above the dark backing.
  displayPlane.renderOrder = 5;

  clockGroup.add(displayPlane);

  // --------------------------------------------------
  // SCREEN GLASS
  // --------------------------------------------------

  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(screenW, screenH),
    glassMat
  );

  glass.name = "Display Protective Glass";
  glass.rotation.y = Math.PI;
  glass.position.set(0, 0, frontZ - 0.0068);
  glass.renderOrder = 6;

  clockGroup.add(glass);

  // --------------------------------------------------
  // DISPLAY DRAWING
  // --------------------------------------------------

  let lastKey = "";

  function drawClock(now = new Date()) {
    if (!ctx) return;

    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const seconds = String(now.getSeconds()).padStart(2, "0");

    const colon = now.getMilliseconds() < 500 ? ":" : " ";

    const dateLabel = now
      .toLocaleDateString(undefined, {
        weekday: "short",
        month: "short",
        day: "numeric",
      })
      .toUpperCase();

    const key = `${hours}:${minutes}:${seconds}:${colon}:${dateLabel}`;

    if (key === lastKey) return;
    lastKey = key;

    // Background
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#03151D";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Inner cyan border
    ctx.strokeStyle = "rgba(0, 239, 255, 0.45)";
    ctx.lineWidth = 3;
    ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

    // Header
    ctx.font = "bold 25px monospace";
    ctx.textBaseline = "top";
    ctx.textAlign = "left";

    ctx.fillStyle = "#8AF8FF";
    ctx.fillText(dateLabel, 28, 22);

    ctx.textAlign = "right";
    ctx.fillStyle = "#00EFFF";
    ctx.fillText(`SEC ${seconds}`, canvas.width - 28, 22);

    // Main time
    ctx.save();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // Bright cyan glow
    ctx.shadowColor = "#00EFFF";
    ctx.shadowBlur = 28;

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 138px monospace";

    ctx.fillText(
      `${hours}${colon}${minutes}`,
      canvas.width / 2,
      148
    );

    ctx.restore();

    // Small bottom status line
    ctx.fillStyle = "#00DFFF";
    ctx.fillRect(
      canvas.width / 2 - 70,
      222,
      140,
      3
    );

    displayTexture.needsUpdate = true;
  }

  drawClock();

  const timerId = setInterval(() => {
    drawClock(new Date());
  }, 100);

  clockGroup.update = (now = new Date()) => drawClock(now);
  clockGroup.userData.update = clockGroup.update;

  clockGroup.dispose = () => {
    clearInterval(timerId);

    displayTexture.dispose();
    displayMaterial.dispose();

    glassMat.dispose();
  };

  clockGroup.userData.dispose = clockGroup.dispose;

  // --------------------------------------------------
  // TOP SNOOZE BUTTON
  // --------------------------------------------------

  addBox({
    name: "Snooze Button",
    size: [0.028, 0.003, 0.012],
    position: [0, H / 2 + 0.001, 0],
    material: softCyanMat,
  });

  // Small metallic top accent
  addBox({
    name: "Top Metallic Accent",
    size: [W - 0.025, 0.0015, 0.003],
    position: [0, H / 2 - 0.002, 0],
    material: silverMat,
  });

  // --------------------------------------------------
  // REAR PANEL
  // --------------------------------------------------

  addBox({
    name: "Rear Plate",
    size: [W - 0.012, H - 0.012, 0.002],
    position: [0, 0, rearZ + 0.001],
    material: frostMat,
  });

  // USB-C port
  addBox({
    name: "USB-C Port",
    size: [0.012, 0.004, 0.003],
    position: [0, -H / 4, rearZ + 0.0025],
    material: darkScreenMat,
  });

  // USB-C cyan inner detail
  addBox({
    name: "USB-C Inner Accent",
    size: [0.006, 0.001, 0.001],
    position: [0, -H / 4, rearZ + 0.004],
    material: cyanMat,
  });

  // --------------------------------------------------
  // FEET
  // --------------------------------------------------

  const footX = [-W / 2 + 0.022, W / 2 - 0.022];
  const footZ = [frontZ + 0.014, rearZ - 0.014];

  let footIndex = 1;

  footX.forEach((x) => {
    footZ.forEach((z) => {
      addBox({
        name: `Clock Foot ${footIndex}`,
        size: [0.02, 0.006, 0.016],
        position: [x, -H / 2 - 0.003, z],
        material: silverMat,
      });

      addBox({
        name: `Clock Foot Grip ${footIndex}`,
        size: [0.018, 0.002, 0.014],
        position: [x, -H / 2 - 0.0065, z],
        material: softCyanMat,
      });

      footIndex++;
    });
  });

  // --------------------------------------------------
  // FINAL TRANSFORM
  // --------------------------------------------------

  clockGroup.position.set(...position);
  clockGroup.rotation.y = rotation;

  return clockGroup;
}
