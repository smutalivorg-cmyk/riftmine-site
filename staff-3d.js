
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas = document.querySelector('#staff-scene');

if (canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(29, 1, 0.1, 100);

  camera.position.set(0, 2.1, 9.4);
  camera.lookAt(0, 1.85, 0);

  scene.add(new THREE.HemisphereLight(0xdce7ff, 0x17121c, 2));

  const key = new THREE.DirectionalLight(0xffe6ce, 3.1);
  key.position.set(-4, 7, 6);
  scene.add(key);

  const rim = new THREE.DirectionalLight(0x9b75ff, 2.8);
  rim.position.set(4, 4, -5);
  scene.add(rim);

  const warm = new THREE.PointLight(0xff8a35, 18, 12);
  warm.position.set(-2, 1.5, 3);
  scene.add(warm);

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(3.1, 64),
    new THREE.MeshBasicMaterial({
      color: 0x9a6cff,
      transparent: true,
      opacity: 0.055
    })
  );

  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.015;
  scene.add(floor);

  const mat = (color, roughness = 0.82, metalness = 0) =>
    new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness
    });

  const boxGeo = new THREE.BoxGeometry(1, 1, 1);

  function block(parent, name, size, pos, material, rot = [0, 0, 0]) {
    const mesh = new THREE.Mesh(boxGeo, material);

    mesh.name = name;
    mesh.scale.set(...size);
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);

    parent.add(mesh);
    return mesh;
  }

  function pixelFace(parent, x, y, z, w, h, color) {
    block(
      parent,
      'pixel',
      [w, h, 0.018],
      [x, y, z],
      mat(color, 0.95)
    );
  }

  function makeCharacter(kind) {
    const isOwner = kind === 'owner';

    const root = new THREE.Group();
    const lean = new THREE.Group();

    root.add(lean);

    const skin = mat(isOwner ? 0xf1d8d6 : 0xe9e9e9);
    const hair = mat(isOwner ? 0x342724 : 0xe5e7e8);
    const hairDark = mat(isOwner ? 0x211b1b : 0x17191e);
    const jacket = mat(isOwner ? 0x858585 : 0xf0f0f0);
    const shirt = mat(isOwner ? 0xe7e5e2 : 0x15161a);
    const pants = mat(isOwner ? 0x101114 : 0x42454a);
    const accent = mat(isOwner ? 0x302728 : 0x9d1828);
    const boots = mat(isOwner ? 0x08090b : 0x17181c);

    // Ноги
    const legL = new THREE.Group();
    legL.position.set(-0.14, 0.91, 0);
    lean.add(legL);

    block(legL, 'left leg', [0.27, 0.91, 0.34], [0, -0.43, 0], pants);
    block(legL, 'left boot', [0.29, 0.19, 0.4], [0, -0.91, 0.045], boots);

    const legR = new THREE.Group();
    legR.position.set(0.14, 0.91, 0);
    lean.add(legR);

    block(legR, 'right leg', [0.27, 0.91, 0.34], [0, -0.43, 0], pants);
    block(legR, 'right boot', [0.29, 0.19, 0.4], [0, -0.91, 0.045], boots);

    // Корпус
    block(lean, 'torso', [0.78, 0.88, 0.39], [0, 1.83, 0], jacket);

    block(
      lean,
      'shirt front',
      [0.34, 0.73, 0.405],
      [0, 1.82, 0.012],
      shirt
    );

    if (isOwner) {
      block(lean, 'tie', [0.105, 0.42, 0.025], [0, 1.74, 0.224], accent);

      block(
        lean,
        'collar left',
        [0.19, 0.18, 0.04],
        [-0.11, 2.18, 0.225],
        mat(0xf4f1ed),
        [0, 0, -0.25]
      );

      block(
        lean,
        'collar right',
        [0.19, 0.18, 0.04],
        [0.11, 2.18, 0.225],
        mat(0xf4f1ed),
        [0, 0, 0.25]
      );
    } else {
      block(
        lean,
        'black chest detail',
        [0.24, 0.36, 0.025],
        [0, 1.78, 0.22],
        hairDark
      );

      block(
        lean,
        'white collar',
        [0.3, 0.14, 0.035],
        [0, 2.18, 0.22],
        mat(0xffffff)
      );
    }

    // Руки
    const armL = new THREE.Group();
    armL.position.set(-0.51, 2.12, 0);
    lean.add(armL);

    block(
      armL,
      'left sleeve',
      [0.28, 0.79, 0.34],
      [0, -0.36, 0],
      jacket,
      [0, 0, isOwner ? -0.035 : -0.04]
    );

    block(
      armL,
      'left hand',
      [0.23, 0.22, 0.29],
      [0, -0.83, 0.015],
      skin
    );

    const armR = new THREE.Group();
    armR.position.set(0.51, 2.12, 0);
    lean.add(armR);

    block(
      armR,
      'right sleeve',
      [0.28, 0.79, 0.34],
      [0, -0.36, 0],
      jacket,
      [0, 0, isOwner ? 0.035 : 0.04]
    );

    block(
      armR,
      'right hand',
      [0.23, 0.22, 0.29],
      [0, -0.83, 0.015],
      skin
    );

    // Голова
    const head = new THREE.Group();
    head.position.set(0, 2.68, 0);
    lean.add(head);

    block(head, 'face', [0.62, 0.66, 0.55], [0, 0, 0], skin);

    block(head, 'hair cap', [0.68, 0.27, 0.61], [0, 0.39, -0.015], hair);

    block(head, 'hair fringe', [0.65, 0.18, 0.08], [0, 0.22, 0.305], hairDark);

    block(head, 'hair left', [0.13, 0.77, 0.57], [-0.31, -0.02, -0.015], hair);

    block(head, 'hair right', [0.13, 0.77, 0.57], [0.31, -0.02, -0.015], hair);

    if (isOwner) {
      block(head, 'long hair left', [0.16, 0.85, 0.25], [-0.31, -0.66, -0.06], hair);

      block(head, 'long hair right', [0.16, 0.85, 0.25], [0.31, -0.66, -0.06], hair);

      block(head, 'bang left', [0.19, 0.32, 0.07], [-0.19, 0.18, 0.31], hair);

      block(head, 'bang right', [0.19, 0.32, 0.07], [0.12, 0.18, 0.31], hairDark);
    } else {
      block(head, 'black crown left', [0.2, 0.12, 0.08], [-0.22, 0.47, 0.29], hairDark);

      block(head, 'black crown center', [0.22, 0.13, 0.08], [0.02, 0.48, 0.29], hairDark);

      block(head, 'black crown right', [0.16, 0.12, 0.08], [0.25, 0.42, 0.29], hairDark);

      block(head, 'side lock left', [0.12, 0.48, 0.13], [-0.34, -0.13, 0.25], hair);

      block(head, 'side lock right', [0.12, 0.48, 0.13], [0.34, -0.13, 0.25], hair);
    }

    // Глаза и лицо
    const eyeColor = isOwner ? 0x292126 : 0x9d1828;

    pixelFace(head, -0.145, -0.035, 0.291, 0.105, 0.095, eyeColor);
    pixelFace(head, 0.145, -0.035, 0.291, 0.105, 0.095, eyeColor);

    pixelFace(
      head,
      0,
      -0.19,
      0.294,
      0.13,
      0.035,
      isOwner ? 0xd88e99 : 0xb7a3a5
    );

    block(head, 'ear left', [0.09, 0.17, 0.12], [-0.35, -0.03, 0], skin);
    block(head, 'ear right', [0.09, 0.17, 0.12], [0.35, -0.03, 0], skin);

    // Наклон плечами друг к другу
    lean.rotation.z = isOwner ? 0.075 : -0.075;

    root.userData.parts = {
      lean,
      legL,
      legR,
      armL,
      armR,
      head
    };

    return root;
  }

  // Две модели
  const pair = new THREE.Group();
  scene.add(pair);

  const owner = makeCharacter('owner');
  const admin = makeCharacter('admin');

  owner.position.set(-0.59, 0, 0);
  admin.position.set(0.59, 0, 0);

  owner.rotation.y = 0.055;
  admin.rotation.y = -0.055;

  pair.add(owner, admin);
  pair.position.y = 0.12;

  // Частицы
  const dustGeo = new THREE.BufferGeometry();
  const dustCount = 46;
  const positions = [];

  for (let i = 0; i < dustCount; i++) {
    positions.push(
      (Math.random() - 0.5) * 4.4,
      Math.random() * 3.8 + 0.15,
      (Math.random() - 0.5) * 1.5 - 0.7
    );
  }

  dustGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3)
  );

  const dust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({
      color: 0xffa45b,
      size: 0.025,
      transparent: true,
      opacity: 0.5
    })
  );

  scene.add(dust);

  // Реакция на движение мыши
  let pointerX = 0;
  let pointerY = 0;
  let targetX = 0;
  let targetY = 0;

  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();

    targetX = ((e.clientX - r.left) / r.width - 0.5) * 0.24;
    targetY = ((e.clientY - r.top) / r.height - 0.5) * 0.12;
  });

  canvas.addEventListener('pointerleave', () => {
    targetX = 0;
    targetY = 0;
  });

  // Размер сцены
  const clock = new THREE.Clock();

  function resize() {
    const r = canvas.getBoundingClientRect();

    if (!r.width || !r.height) return;

    renderer.setSize(r.width, r.height, false);

    camera.aspect = r.width / r.height;
    camera.updateProjectionMatrix();
  }

  new ResizeObserver(resize).observe(canvas);
  resize();

  // Анимация
  function animate() {
    requestAnimationFrame(animate);

    const t = clock.getElapsedTime();

    pointerX += (targetX - pointerX) * 0.035;
    pointerY += (targetY - pointerY) * 0.035;

    pair.rotation.y = Math.sin(t * 0.28) * 0.035 + pointerX;
    pair.rotation.x = pointerY;

    owner.position.y = Math.sin(t * 1.25) * 0.025;
    admin.position.y = Math.sin(t * 1.25 + 1.1) * 0.025;

    owner.userData.parts.head.rotation.y = Math.sin(t * 0.7) * 0.035;

    admin.userData.parts.head.rotation.y = -Math.sin(t * 0.7 + 0.5) * 0.035;

    owner.userData.parts.armL.rotation.z = Math.sin(t * 0.9) * 0.018;

    admin.userData.parts.armR.rotation.z = -Math.sin(t * 0.9 + 1) * 0.018;

    dust.rotation.y = t * 0.025;

    renderer.render(scene, camera);
  }

  animate();
}
