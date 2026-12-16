/**
 * Photorealistic 3D Silver & Gold Cryogenic Quantum Computer Chandelier
 * Enhanced Edition:
 * - Upper Cryogenic Suspension Flange & Feedthrough Manifold
 * - 6 Perforated Extruded Gold & Platinum Cryo-Plates + Counter-Rotating Meshed Gear Collars
 * - 120+ Coaxial Waveguides + 18 Structural Columns + Diagonal V-Struts + RF Resonator Cans
 * - Triple-Axis Precessing Astrology Gimbal Rings + Octahedral Planetary Jewels + Aspect Beams
 * - Volumetric Descending Light Pulse Wave + Luminous QPU Mixing Chamber Singularity
 * - Interactive Camera Presets ('full' | 'core' | 'mixing' | 'gimbal')
 */

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const CAMERA_PRESETS = {
  full: { y: 0.05, z: 17.8, targetY: 0.05, pitch: 0.14 },
  core: { y: 1.45, z: 10.6, targetY: 1.35, pitch: 0.12 },
  gimbal: { y: 0.55, z: 12.2, targetY: 0.55, pitch: 0.24 },
  mixing: { y: -2.55, z: 10.4, targetY: -2.45, pitch: 0.1 },
};

export class QuantumCoreEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.width = 580;
    this.height = 680;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.state = {
      harmonicFreq: 4.0,
      coherencePower: 0.65,
      speedMultiplier: 1.0,
      convergencePulse: 0,
      zodiacOffsetDeg: 0,
      bodies: [],
      aspects: [],
      highlightPlanetId: null,
      targetYawOffset: 0,
      targetPitch: CAMERA_PRESETS.full.pitch,
      targetCamY: CAMERA_PRESETS.full.y,
      targetCamZ: CAMERA_PRESETS.full.z,
      targetLookY: CAMERA_PRESETS.full.targetY,
    };

    this.yawOffset = 0;
    this.pitch = CAMERA_PRESETS.full.pitch;
    this.camY = CAMERA_PRESETS.full.y;
    this.camZ = CAMERA_PRESETS.full.z;
    this.lookY = CAMERA_PRESETS.full.targetY;
    this.currentZodiacOffset = 0;

    this.stageGroups = [];
    this.gearRings = [];
    this.stageKnobs = [];
    this.photonData = [];
    this.planetMarkers = {};
    this.aspectLinesGroup = null;
    this.waistGimbalGroup = null;
    this.waistInnerGroup = null;
    this.secondaryGimbalA = null;
    this.secondaryGimbalB = null;
    this.helixGroup = null;
    this.qpuCrystal = null;
    this.pulseRing = null;

    this.initRenderer();
    this.initScene();
    this.buildStudioEnvironment();
    this.buildMaterials();
    this.buildChandelier();
    this.buildAstrologyGimbal();
    this.resize();
  }

  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.02;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
  }

  initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x000000);

    this.camera = new THREE.PerspectiveCamera(32, this.width / this.height, 0.1, 100);
    this.camera.position.set(0, this.camY, this.camZ);
    this.camera.lookAt(0, this.lookY, 0);

    const renderTarget = new THREE.WebGLRenderTarget(this.width * this.dpr, this.height * this.dpr, {
      type: THREE.HalfFloatType,
      samples: 4,
    });
    this.composer = new EffectComposer(this.renderer, renderTarget);
    this.renderPass = new RenderPass(this.scene, this.camera);
    this.composer.addPass(this.renderPass);

    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(this.width, this.height),
      0.26,
      0.3,
      1.02
    );
    this.composer.addPass(this.bloomPass);

    this.outputPass = new OutputPass();
    this.composer.addPass(this.outputPass);

    this.root = new THREE.Group();
    this.root.position.y = 0.05;
    this.scene.add(this.root);

    // High-contrast studio lighting
    const keyWarm = new THREE.DirectionalLight(0xffdca2, 2.2);
    keyWarm.position.set(-7.5, 8.5, 9.0);
    this.scene.add(keyWarm);

    const rimSilver = new THREE.DirectionalLight(0xdceaff, 3.0);
    rimSilver.position.set(8.5, 4.0, -4.5);
    this.scene.add(rimSilver);

    const frontFill = new THREE.DirectionalLight(0xeef4ff, 0.72);
    frontFill.position.set(2.5, -3.5, 9.5);
    this.scene.add(frontFill);

    const underBounce = new THREE.DirectionalLight(0xc98a2c, 0.95);
    underBounce.position.set(0, -9.0, 5.0);
    this.scene.add(underBounce);

    // Internal cavity lights (decay=1 prevents close-range blowout)
    this.coreLightTop = new THREE.PointLight(0xffb444, 2.1, 6.0, 1.0);
    this.coreLightTop.position.set(0, 2.5, 0.85);
    this.root.add(this.coreLightTop);

    this.coreLightMid = new THREE.PointLight(0xffc35c, 2.3, 5.8, 1.0);
    this.coreLightMid.position.set(0, 0.25, 0.85);
    this.root.add(this.coreLightMid);

    this.coreLightBot = new THREE.PointLight(0xdcebff, 1.9, 5.8, 1.0);
    this.coreLightBot.position.set(0, -2.6, 1.35);
    this.root.add(this.coreLightBot);

    // Descending optical scan light inside the spine
    this.scanLight = new THREE.PointLight(0xffe194, 2.6, 4.5, 1.0);
    this.scanLight.position.set(0, 2.0, 0.55);
    this.root.add(this.scanLight);
  }

  buildStudioEnvironment() {
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    pmrem.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x010102);

    const addLightPanel = (color, intensity, pos, rot, size) => {
      const geo = new THREE.PlaneGeometry(size[0], size[1]);
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(intensity),
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(...pos);
      mesh.rotation.set(...rot);
      envScene.add(mesh);
    };

    addLightPanel('#ffe8b8', 3.6, [-9, 2, 7], [0, 0.85, 0], [0.95, 18]);
    addLightPanel('#ffca6e', 2.8, [8, 3, 6], [0, -0.9, 0], [0.85, 16]);
    addLightPanel('#eef6ff', 4.0, [10, 1, -6], [0, -2.2, 0], [1.0, 18]);
    addLightPanel('#d9e8ff', 2.9, [-10, -2, -7], [0, 2.1, 0], [0.8, 15]);
    addLightPanel('#ffe1a0', 2.5, [0, 13, 0], [Math.PI * 0.5, 0, 0], [6.5, 6.5]);
    addLightPanel('#5e3e10', 1.15, [0, -12, 2], [-Math.PI * 0.5, 0, 0], [7, 7]);

    const envRT = pmrem.fromScene(envScene, 0.018);
    this.scene.environment = envRT.texture;
    pmrem.dispose();
  }

  buildMaterials() {
    this.matGoldMirror = new THREE.MeshPhysicalMaterial({
      color: 0xdca43c,
      metalness: 1.0,
      roughness: 0.15,
      clearcoat: 0.28,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.4,
    });

    this.matGoldBrushed = new THREE.MeshPhysicalMaterial({
      color: 0xba8328,
      metalness: 1.0,
      roughness: 0.29,
      envMapIntensity: 1.18,
    });

    this.matSilverMirror = new THREE.MeshPhysicalMaterial({
      color: 0xe8effa,
      metalness: 1.0,
      roughness: 0.12,
      clearcoat: 0.32,
      clearcoatRoughness: 0.09,
      envMapIntensity: 1.5,
    });

    this.matSilverBrushed = new THREE.MeshPhysicalMaterial({
      color: 0xa6b2c8,
      metalness: 0.96,
      roughness: 0.27,
      envMapIntensity: 1.24,
    });

    this.matDarkTitanium = new THREE.MeshPhysicalMaterial({
      color: 0x1a1f28,
      metalness: 0.9,
      roughness: 0.36,
      envMapIntensity: 1.02,
    });

    this.matPhotonGold = new THREE.MeshBasicMaterial({
      color: new THREE.Color(0xffe09e).multiplyScalar(1.9),
    });

    this.matPhotonSilver = new THREE.MeshBasicMaterial({
      color: new THREE.Color(0xe6f0ff).multiplyScalar(1.8),
    });
  }

  createPerforatedPlateGeometry(outerR, holeRings, thickness) {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, outerR, 0, Math.PI * 2, false);

    const centerHole = new THREE.Path();
    centerHole.absarc(0, 0, 0.22, 0, Math.PI * 2, true);
    shape.holes.push(centerHole);

    for (const ring of holeRings) {
      for (let i = 0; i < ring.count; i++) {
        const a = (i / ring.count) * Math.PI * 2 + (ring.offset || 0);
        const hx = Math.cos(a) * ring.radius;
        const hy = Math.sin(a) * ring.radius;
        const p = new THREE.Path();
        p.absarc(hx, hy, ring.holeR, 0, Math.PI * 2, true);
        shape.holes.push(p);
      }
    }

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: thickness,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 2,
      curveSegments: 64,
    });
    geo.rotateX(Math.PI * 0.5);
    return geo;
  }

  createPhysicalStageKnob(tone = 'gold') {
    const group = new THREE.Group();
    const bodyMat = tone === 'gold' ? this.matGoldMirror : this.matSilverMirror;
    const accentMat = tone === 'gold' ? this.matSilverMirror : this.matGoldMirror;

    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.145, 0.155, 0.09, 24),
      this.matDarkTitanium
    );
    collar.rotation.x = Math.PI * 0.5;
    group.add(collar);

    const rotor = new THREE.Group();
    rotor.position.z = 0.06;

    const dialBody = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.08, 28), bodyMat);
    dialBody.rotation.x = Math.PI * 0.5;
    rotor.add(dialBody);

    const ridgeGeo = new THREE.BoxGeometry(0.016, 0.016, 0.082);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const ridge = new THREE.Mesh(ridgeGeo, this.matDarkTitanium);
      ridge.position.set(Math.cos(a) * 0.124, Math.sin(a) * 0.124, 0);
      ridge.rotation.z = a;
      rotor.add(ridge);
    }

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.092, 0.03, 24), accentMat);
    cap.rotation.x = Math.PI * 0.5;
    cap.position.z = 0.045;
    rotor.add(cap);

    const needle = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.09, 0.025), bodyMat);
    needle.position.set(0, 0.04, 0.056);
    rotor.add(needle);

    group.add(rotor);
    return { group, rotor };
  }

  /**
   * Builds a toothed 3D rotating metallic gear collar mounted beneath a cryo stage
   */
  createToothedGearCollar(radius, teethCount, toothMat) {
    const grp = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.035, 10, 64), toothMat);
    ring.rotation.x = Math.PI * 0.5;
    grp.add(ring);

    const toothGeo = new THREE.BoxGeometry(0.055, 0.06, 0.11);
    const teeth = new THREE.InstancedMesh(toothGeo, toothMat, teethCount);
    const d = new THREE.Object3D();
    for (let i = 0; i < teethCount; i++) {
      const a = (i / teethCount) * Math.PI * 2;
      d.position.set(Math.cos(a) * (radius + 0.06), 0, Math.sin(a) * (radius + 0.06));
      d.rotation.set(0, -a + Math.PI * 0.5, 0);
      d.updateMatrix();
      teeth.setMatrixAt(i, d.matrix);
    }
    grp.add(teeth);
    return grp;
  }

  buildChandelier() {
    const d = new THREE.Object3D();

    // 0. Upper Cryogenic Suspension Flange & Feedthrough Manifold (top anchor above Stage 1)
    const topManifold = new THREE.Group();
    topManifold.position.y = 4.58;
    const crownHub = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.38, 0.28, 48), this.matSilverBrushed);
    topManifold.add(crownHub);
    const crownRing = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.04, 14, 72), this.matGoldMirror);
    crownRing.rotation.x = Math.PI * 0.5;
    crownRing.position.y = -0.12;
    topManifold.add(crownRing);

    // 8 cryogenic feedthrough tubes rising from top manifold up to Stage 1
    const feedGeo = new THREE.CylinderGeometry(0.038, 0.038, 0.82, 16);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const pipe = new THREE.Mesh(feedGeo, i % 2 === 0 ? this.matGoldMirror : this.matSilverMirror);
      pipe.position.set(Math.cos(a) * 0.88, -0.25, Math.sin(a) * 0.88);
      topManifold.add(pipe);
    }
    this.root.add(topManifold);

    // 1. Six Tiered Perforated Gold & Silver Cryo-Plates + Gear Collars
    const stageSpecs = [
      { y: 3.95, r: 2.38, thickness: 0.13, tone: 'gold', rotSpeed: 0.09, knobs: 8, gear: true },
      { y: 2.68, r: 2.16, thickness: 0.10, tone: 'silver', rotSpeed: -0.14, knobs: 0, gear: false },
      { y: 1.25, r: 2.48, thickness: 0.13, tone: 'gold', rotSpeed: 0.12, knobs: 8, gear: true },
      { y: -0.22, r: 2.26, thickness: 0.11, tone: 'silver', rotSpeed: -0.16, knobs: 6, gear: false },
      { y: -1.62, r: 2.14, thickness: 0.12, tone: 'gold', rotSpeed: 0.18, knobs: 8, gear: true },
      { y: -2.75, r: 1.98, thickness: 0.14, tone: 'silver', rotSpeed: -0.13, knobs: 6, gear: false },
    ];

    const boltGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.06, 6);

    stageSpecs.forEach((spec, idx) => {
      const stageGrp = new THREE.Group();
      stageGrp.position.y = spec.y;

      const mat = spec.tone === 'gold' ? this.matGoldBrushed : this.matSilverBrushed;
      const trimMat = spec.tone === 'gold' ? this.matSilverMirror : this.matGoldMirror;

      const plateGeo = this.createPerforatedPlateGeometry(
        spec.r,
        [
          { radius: spec.r * 0.78, count: 18, holeR: 0.095, offset: idx * 0.1 },
          { radius: spec.r * 0.52, count: 12, holeR: 0.08, offset: 0.22 },
        ],
        spec.thickness
      );
      stageGrp.add(new THREE.Mesh(plateGeo, mat));

      const rimRing = new THREE.Mesh(new THREE.TorusGeometry(spec.r + 0.01, 0.035, 16, 84), trimMat);
      rimRing.rotation.x = Math.PI * 0.5;
      rimRing.position.y = -spec.thickness * 0.5;
      stageGrp.add(rimRing);

      // Machined toothed gear collar directly underneath key cryo stages
      if (spec.gear) {
        const gearCollar = this.createToothedGearCollar(spec.r * 0.86, 42, trimMat);
        gearCollar.position.y = -spec.thickness - 0.06;
        this.root.add(gearCollar);
        gearCollar.position.y += spec.y;
        this.gearRings.push({ group: gearCollar, speed: -spec.rotSpeed * 2.1 });
      }

      const boltCount = 24;
      const bolts = new THREE.InstancedMesh(boltGeo, trimMat, boltCount);
      for (let b = 0; b < boltCount; b++) {
        const a = (b / boltCount) * Math.PI * 2;
        d.position.set(Math.cos(a) * (spec.r - 0.11), 0.03, Math.sin(a) * (spec.r - 0.11));
        d.rotation.set(0, a, 0);
        d.scale.setScalar(1);
        d.updateMatrix();
        bolts.setMatrixAt(b, d.matrix);
      }
      stageGrp.add(bolts);

      if (spec.knobs > 0) {
        for (let k = 0; k < spec.knobs; k++) {
          const a = (k / spec.knobs) * Math.PI * 2;
          const knobTone = (k + idx) % 2 === 0 ? 'gold' : 'silver';
          const { group, rotor } = this.createPhysicalStageKnob(knobTone);
          group.position.set(
            Math.cos(a) * (spec.r + 0.06),
            -spec.thickness * 0.5,
            Math.sin(a) * (spec.r + 0.06)
          );
          group.lookAt(
            Math.cos(a) * (spec.r + 3),
            -spec.thickness * 0.5,
            Math.sin(a) * (spec.r + 3)
          );
          stageGrp.add(group);
          this.stageKnobs.push({ rotor, speed: (k % 2 === 0 ? 1 : -1) * (1.2 + (k % 3) * 0.45) });
        }
      }

      this.root.add(stageGrp);
      this.stageGroups.push({ group: stageGrp, speed: spec.rotSpeed });
    });

    // 2. Heavy Structural Columns & 140 Coaxial Waveguides
    const structGrp = new THREE.Group();
    this.root.add(structGrp);

    const colGeo = new THREE.CylinderGeometry(1, 1, 6.82, 20);
    const goldCols = new THREE.InstancedMesh(colGeo, this.matGoldMirror, 10);
    const silverCols = new THREE.InstancedMesh(colGeo, this.matSilverMirror, 8);

    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      d.position.set(Math.cos(a) * 1.94, 0.6, Math.sin(a) * 1.94);
      d.scale.set(0.065, 1, 0.065);
      d.rotation.set(0, 0, 0);
      d.updateMatrix();
      goldCols.setMatrixAt(i, d.matrix);
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      d.position.set(Math.cos(a) * 1.18, 0.6, Math.sin(a) * 1.18);
      d.scale.set(0.048, 1, 0.048);
      d.updateMatrix();
      silverCols.setMatrixAt(i, d.matrix);
    }
    structGrp.add(goldCols, silverCols);

    // 140 Vertical Coaxial Waveguides
    const coaxGeo = new THREE.CylinderGeometry(0.015, 0.015, 6.72, 10);
    const coaxGold = new THREE.InstancedMesh(coaxGeo, this.matGoldMirror, 84);
    const coaxSilver = new THREE.InstancedMesh(coaxGeo, this.matSilverMirror, 56);

    let gIdx = 0;
    let sIdx = 0;
    for (let i = 0; i < 140; i++) {
      const ringT = i % 3;
      const r = ringT === 0 ? 1.56 : ringT === 1 ? 0.86 : 1.32;
      const a = (i / 140) * Math.PI * 2 * 3 + ringT * 0.45;
      const px = Math.cos(a) * (r + ((i % 5) - 2) * 0.045);
      const pz = Math.sin(a) * (r + ((i % 5) - 2) * 0.045);

      d.position.set(px, 0.58, pz);
      d.scale.set(1, 1, 1);
      d.rotation.set(0, 0, 0);
      d.updateMatrix();

      if (i % 5 < 3 && gIdx < 84) {
        coaxGold.setMatrixAt(gIdx++, d.matrix);
      } else if (sIdx < 56) {
        coaxSilver.setMatrixAt(sIdx++, d.matrix);
      } else {
        coaxGold.setMatrixAt(gIdx++, d.matrix);
      }

      if (i % 2 === 0) {
        this.photonData.push({
          x: px,
          z: pz,
          yMin: -2.68,
          yMax: 3.88,
          phase: (i * 0.19) % 1,
          speed: 0.22 + (i % 5) * 0.06,
          dir: i % 4 === 0 ? -1 : 1,
          isGold: i % 3 !== 0,
        });
      }
    }
    structGrp.add(coaxGold, coaxSilver);

    // Micro RF Resonator Cans clustered between mid stages
    const canGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.34, 16);
    const canMesh = new THREE.InstancedMesh(canGeo, this.matGoldBrushed, 16);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + 0.18;
      const r = i % 2 === 0 ? 1.05 : 1.35;
      const y = i < 8 ? 0.45 : -0.95;
      d.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      d.rotation.set(0, 0, 0);
      d.scale.set(1, 1, 1);
      d.updateMatrix();
      canMesh.setMatrixAt(i, d.matrix);
    }
    structGrp.add(canMesh);

    // 3. Diagonal Articulated V-Struts
    const strutGeo = new THREE.CylinderGeometry(0.032, 0.032, 1.54, 14);
    for (let i = 0; i < 6; i++) {
      const a1 = (i / 6) * Math.PI * 2;
      const a2 = a1 + 0.34;
      const p1 = new THREE.Vector3(Math.cos(a1) * 1.82, 2.65, Math.sin(a1) * 1.82);
      const p2 = new THREE.Vector3(Math.cos(a2) * 1.44, 1.25, Math.sin(a2) * 1.44);
      const p3 = new THREE.Vector3(Math.cos(a1) * 1.82, -0.22, Math.sin(a1) * 1.82);

      [
        [p1, p2, this.matDarkTitanium],
        [p2, p3, this.matSilverBrushed],
      ].forEach(([start, end, mat]) => {
        const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
        const dir = new THREE.Vector3().subVectors(end, start);
        const strut = new THREE.Mesh(strutGeo, mat);
        strut.position.copy(mid);
        strut.scale.y = dir.length() / 1.54;
        strut.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
        structGrp.add(strut);
      });
    }

    // 4. Central Cryo Spine, Helical Coils, & Descending Optical Pulse Ring
    const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 9.6, 28), this.matGoldMirror);
    spine.position.y = -0.15;
    this.root.add(spine);

    this.helixGroup = new THREE.Group();
    this.root.add(this.helixGroup);

    const buildHelixTube = (radius, turns, yStart, yEnd, tubeR, phase, mat) => {
      const pts = [];
      const steps = 220;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const a = t * Math.PI * 2 * turns + phase;
        const y = yStart + (yEnd - yStart) * t;
        pts.push(new THREE.Vector3(Math.cos(a) * radius, y, Math.sin(a) * radius));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      return new THREE.Mesh(new THREE.TubeGeometry(curve, 240, tubeR, 10, false), mat);
    };

    this.helixGroup.add(buildHelixTube(0.42, 18, -2.6, 3.8, 0.026, 0, this.matGoldMirror));
    this.helixGroup.add(buildHelixTube(0.52, 14, -2.6, 3.8, 0.022, Math.PI, this.matSilverMirror));
    this.helixGroup.add(buildHelixTube(0.64, 11, -1.5, 3.8, 0.018, Math.PI * 0.5, this.matGoldBrushed));

    // Luminous traveling quantum phase scan ring along central spine
    this.pulseRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.78, 0.016, 12, 48),
      this.matPhotonGold
    );
    this.pulseRing.rotation.x = Math.PI * 0.5;
    this.root.add(this.pulseRing);

    // 5. Dense Suspended 3D Curly Coaxial Stress-Relief Wire Loops
    const loopTorusGeo = new THREE.TorusGeometry(0.24, 0.016, 12, 34);
    const loopSpecs = [
      { y: 3.38, r: 1.78, count: 24 },
      { y: 1.95, r: 1.62, count: 18 },
      { y: -0.92, r: 1.72, count: 24 },
    ];
    const totalLoops = loopSpecs.reduce((s, b) => s + b.count, 0);
    const goldLoops = new THREE.InstancedMesh(loopTorusGeo, this.matGoldMirror, Math.ceil(totalLoops * 0.65));
    const silverLoops = new THREE.InstancedMesh(loopTorusGeo, this.matSilverMirror, Math.ceil(totalLoops * 0.35));

    let lg = 0;
    let ls = 0;
    loopSpecs.forEach((band, bIdx) => {
      for (let i = 0; i < band.count; i++) {
        const a = (i / band.count) * Math.PI * 2 + bIdx * 0.2;
        const rr = band.r + (i % 2 === 0 ? 0.1 : -0.08);
        d.position.set(Math.cos(a) * rr, band.y + ((i % 3) - 1) * 0.07, Math.sin(a) * rr);
        d.rotation.set(0.25 + (i % 3) * 0.18, a + 0.4, (i % 2) * 0.35);
        d.scale.setScalar(0.85 + (i % 3) * 0.14);
        d.updateMatrix();

        if (i % 3 !== 0 && lg < goldLoops.count) goldLoops.setMatrixAt(lg++, d.matrix);
        else if (ls < silverLoops.count) silverLoops.setMatrixAt(ls++, d.matrix);
      }
    });
    goldLoops.count = lg;
    silverLoops.count = ls;
    structGrp.add(goldLoops, silverLoops);

    // 6. Lower Mixing Chamber: Ribbed Bellows, Stacked Shield Blocks, Curved Coax Loops, & QPU Singularity
    const lowerGroup = new THREE.Group();
    this.root.add(lowerGroup);

    // QPU Mixing-Chamber Crystal Singularity nested inside the lower manifold cavity
    this.qpuCrystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.28, 0),
      this.matPhotonGold
    );
    this.qpuCrystal.position.y = -3.35;
    lowerGroup.add(this.qpuCrystal);

    const ribTorus = new THREE.TorusGeometry(0.16, 0.028, 12, 28);
    [-0.65, 0.95].forEach((bAngle, idx) => {
      const bx = Math.cos(bAngle) * 1.16;
      const bz = Math.sin(bAngle) * 1.16;
      const bMat = idx === 0 ? this.matSilverMirror : this.matGoldMirror;

      const coreTube = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.32, 20), bMat);
      coreTube.position.set(bx, -3.45, bz);
      lowerGroup.add(coreTube);

      const ribs = new THREE.InstancedMesh(ribTorus, bMat, 22);
      for (let r = 0; r < 22; r++) {
        d.position.set(bx, -2.84 - r * 0.056, bz);
        d.rotation.set(Math.PI * 0.5, 0, 0);
        d.scale.set(1, 1, 1);
        d.updateMatrix();
        ribs.setMatrixAt(r, d.matrix);
      }
      lowerGroup.add(ribs);
    });

    const blockConfigs = [
      { angle: -1.1, r: 0.92, w: 0.66, d: 0.44, tone: 'gold' },
      { angle: 0.25, r: 0.78, w: 0.74, d: 0.46, tone: 'silver' },
      { angle: 1.55, r: 0.92, w: 0.66, d: 0.44, tone: 'gold' },
      { angle: Math.PI, r: 0.88, w: 0.64, d: 0.42, tone: 'silver' },
    ];

    blockConfigs.forEach((cfg, bIdx) => {
      const tower = new THREE.Group();
      const bx = Math.cos(cfg.angle) * cfg.r;
      const bz = Math.sin(cfg.angle) * cfg.r;
      tower.position.set(bx, -2.82, bz);
      tower.rotation.y = -cfg.angle + Math.PI * 0.5;

      const plateMat = cfg.tone === 'gold' ? this.matGoldBrushed : this.matSilverBrushed;
      const sliceGeo = new THREE.BoxGeometry(cfg.w, 0.11, cfg.d);
      for (let s = 0; s < 10; s++) {
        const slice = new THREE.Mesh(sliceGeo, plateMat);
        slice.position.y = -0.14 - s * 0.135;
        tower.add(slice);
      }

      for (let c = 0; c < 8; c++) {
        const side = bIdx % 2 === 0 ? 1 : -1;
        const yOff = -0.18 - c * 0.14;
        const curve = new THREE.CubicBezierCurve3(
          new THREE.Vector3(side * cfg.w * 0.48, yOff, 0.04 * ((c % 3) - 1)),
          new THREE.Vector3(side * (cfg.w * 0.5 + 0.55 + (c % 3) * 0.08), yOff - 0.12, 0.14),
          new THREE.Vector3(side * (cfg.w * 0.5 + 0.42), yOff + 0.24, 0.12),
          new THREE.Vector3(side * cfg.w * 0.2, 0.05, 0)
        );
        const tubeGeo = new THREE.TubeGeometry(curve, 22, 0.015, 8, false);
        tower.add(new THREE.Mesh(tubeGeo, c % 2 === 0 ? this.matGoldMirror : this.matSilverMirror));
      }

      lowerGroup.add(tower);
    });

    // Traveling Photon Packets
    const photonGeo = new THREE.SphereGeometry(0.032, 10, 10);
    this.photonsGoldMesh = new THREE.InstancedMesh(
      photonGeo,
      this.matPhotonGold,
      this.photonData.filter((p) => p.isGold).length
    );
    this.photonsSilverMesh = new THREE.InstancedMesh(
      photonGeo,
      this.matPhotonSilver,
      this.photonData.filter((p) => !p.isGold).length
    );
    structGrp.add(this.photonsGoldMesh, this.photonsSilverMesh);
  }

  /**
   * Builds Triple-Axis Armillary Astrology Gimbal Rings encircling the Chandelier
   */
  buildAstrologyGimbal() {
    this.waistGimbalGroup = new THREE.Group();
    this.waistGimbalGroup.position.y = 0.55;
    this.waistGimbalGroup.rotation.z = 0.14;
    this.waistGimbalGroup.rotation.x = 0.08;
    this.root.add(this.waistGimbalGroup);

    const outerGimbal = new THREE.Mesh(new THREE.TorusGeometry(2.96, 0.022, 14, 128), this.matGoldMirror);
    outerGimbal.rotation.x = Math.PI * 0.5;
    this.waistGimbalGroup.add(outerGimbal);

    const innerGimbal = new THREE.Mesh(new THREE.TorusGeometry(2.78, 0.014, 12, 128), this.matSilverMirror);
    innerGimbal.rotation.x = Math.PI * 0.5;
    this.waistGimbalGroup.add(innerGimbal);

    // Secondary Precessing Counter-Tilted Armillary Rings (adds deep orbital complexity!)
    this.secondaryGimbalA = new THREE.Mesh(
      new THREE.TorusGeometry(3.18, 0.012, 10, 128),
      this.matSilverBrushed
    );
    this.secondaryGimbalA.position.y = 0.45;
    this.secondaryGimbalA.rotation.set(0.45, 0.2, -0.32);
    this.root.add(this.secondaryGimbalA);

    this.secondaryGimbalB = new THREE.Mesh(
      new THREE.TorusGeometry(2.65, 0.011, 10, 128),
      this.matGoldBrushed
    );
    this.secondaryGimbalB.position.y = 0.45;
    this.secondaryGimbalB.rotation.set(-0.38, -0.3, 0.42);
    this.root.add(this.secondaryGimbalB);

    this.waistInnerGroup = new THREE.Group();
    this.waistGimbalGroup.add(this.waistInnerGroup);

    const notchGeo = new THREE.BoxGeometry(0.022, 0.045, 0.18);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const notch = new THREE.Mesh(notchGeo, i % 2 === 0 ? this.matGoldMirror : this.matSilverMirror);
      notch.position.set(Math.cos(a) * 2.87, 0, Math.sin(a) * 2.87);
      notch.rotation.y = -a + Math.PI * 0.5;
      this.waistInnerGroup.add(notch);
    }

    this.aspectLinesGroup = new THREE.Group();
    this.waistInnerGroup.add(this.aspectLinesGroup);
  }

  syncPlanetaryNodes() {
    if (!this.waistInnerGroup) return;

    for (const body of this.state.bodies) {
      let marker = this.planetMarkers[body.id];
      if (!marker) {
        const grp = new THREE.Group();
        const collar = new THREE.Mesh(
          new THREE.TorusGeometry(0.082, 0.016, 12, 24),
          body.id === 'sun' || body.id === 'venus' || body.id === 'mars'
            ? this.matGoldMirror
            : this.matSilverMirror
        );
        collar.rotation.x = Math.PI * 0.5;
        grp.add(collar);

        const core = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.055, 0),
          body.id === 'sun' ? this.matPhotonGold : this.matPhotonSilver
        );
        grp.add(core);
        this.waistInnerGroup.add(grp);
        marker = grp;
        this.planetMarkers[body.id] = marker;
      }

      const a = (body.longitude * Math.PI) / 180;
      marker.position.set(Math.cos(a) * 2.87, 0.04, Math.sin(a) * 2.87);
      const isHi = this.state.highlightPlanetId === body.id;
      marker.scale.setScalar(isHi ? 1.55 : 1.0);
    }

    while (this.aspectLinesGroup.children.length > 0) {
      const child = this.aspectLinesGroup.children.pop();
      child.geometry.dispose();
      child.material.dispose();
    }

    for (const asp of this.state.aspects.slice(0, 6)) {
      const a1 = (asp.from.longitude * Math.PI) / 180;
      const a2 = (asp.to.longitude * Math.PI) / 180;
      const p1 = new THREE.Vector3(Math.cos(a1) * 2.84, 0, Math.sin(a1) * 2.84);
      const p2 = new THREE.Vector3(Math.cos(a2) * 2.84, 0, Math.sin(a2) * 2.84);

      const isHi =
        this.state.highlightPlanetId &&
        (asp.from.id === this.state.highlightPlanetId || asp.to.id === this.state.highlightPlanetId);

      const curve = new THREE.QuadraticBezierCurve3(p1, new THREE.Vector3(0, 0, 0), p2);
      const pts = curve.getPoints(28);
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({
        color: asp.aspect.tone === 'gold' ? 0xf6cf78 : 0xd2e1fa,
        transparent: true,
        opacity: isHi ? 0.88 : 0.3 + asp.strength * 0.25,
      });
      this.aspectLinesGroup.add(new THREE.Line(geo, mat));
    }
  }

  setCameraPreset(presetName) {
    const p = CAMERA_PRESETS[presetName] || CAMERA_PRESETS.full;
    this.state.targetCamY = p.y;
    this.state.targetCamZ = p.z;
    this.state.targetLookY = p.targetY;
    this.state.targetPitch = p.pitch;
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(300, rect.width || 580);
    this.height = Math.max(380, rect.height || 680);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();

    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(this.width, this.height, false);
    this.composer.setSize(this.width, this.height);
    this.bloomPass.resolution.set(this.width, this.height);
  }

  triggerConvergence() {
    this.state.convergencePulse = 1.0;
  }

  updateState(partial) {
    Object.assign(this.state, partial);
    if (partial.bodies || partial.aspects || partial.highlightPlanetId !== undefined) {
      this.syncPlanetaryNodes();
    }
  }

  setCameraDrag(yawDelta, pitchDelta) {
    this.state.targetYawOffset += yawDelta;
    this.state.targetPitch = Math.max(-0.22, Math.min(0.45, this.state.targetPitch + pitchDelta));
  }

  resetCameraView() {
    this.setCameraPreset('full');
  }

  draw(dt, timeSec) {
    if (this.state.convergencePulse > 0) {
      this.state.convergencePulse = Math.max(0, this.state.convergencePulse - dt * 0.72);
    }

    const boost = this.state.convergencePulse;
    const power = this.state.coherencePower;
    const freq = this.state.harmonicFreq;
    const spd = this.state.speedMultiplier * (1 + boost * 1.8);

    // Smooth camera fly-to & drag orbit
    const camLerp = Math.min(1, dt * 4.5);
    this.yawOffset += (this.state.targetYawOffset - this.yawOffset) * Math.min(1, dt * 6);
    this.pitch += (this.state.targetPitch - this.pitch) * camLerp;
    this.camY += (this.state.targetCamY - this.camY) * camLerp;
    this.camZ += (this.state.targetCamZ - this.camZ) * camLerp;
    this.lookY += (this.state.targetLookY - this.lookY) * camLerp;
    this.currentZodiacOffset +=
      (this.state.zodiacOffsetDeg - this.currentZodiacOffset) * Math.min(1, dt * 6);

    this.camera.position.set(0, this.camY, this.camZ);
    this.camera.lookAt(0, this.lookY, 0);

    const masterYaw = timeSec * 0.14 * spd + this.yawOffset;
    this.root.rotation.y = masterYaw;
    this.root.rotation.x = this.pitch + Math.sin(timeSec * 0.5) * 0.02;

    for (const st of this.stageGroups) {
      st.group.rotation.y += dt * st.speed * spd;
    }
    for (const gr of this.gearRings) {
      gr.group.rotation.y += dt * gr.speed * spd;
    }
    for (const kn of this.stageKnobs) {
      kn.rotor.rotation.z += dt * kn.speed * spd;
    }

    if (this.helixGroup) {
      this.helixGroup.rotation.y -= dt * 0.45 * spd;
    }
    if (this.waistInnerGroup) {
      this.waistInnerGroup.rotation.y = (this.currentZodiacOffset * Math.PI) / 180 + timeSec * 0.05 * spd;
    }
    if (this.secondaryGimbalA) {
      this.secondaryGimbalA.rotation.z = -0.32 + Math.sin(timeSec * 0.25 * spd) * 0.14;
      this.secondaryGimbalA.rotation.y += dt * 0.12 * spd;
    }
    if (this.secondaryGimbalB) {
      this.secondaryGimbalB.rotation.z = 0.42 + Math.cos(timeSec * 0.22 * spd) * 0.14;
      this.secondaryGimbalB.rotation.y -= dt * 0.15 * spd;
    }

    // QPU Singularity Crystal rotation & descending optical scan pulse
    if (this.qpuCrystal) {
      this.qpuCrystal.rotation.y += dt * 1.4 * spd;
      this.qpuCrystal.rotation.x += dt * 0.8 * spd;
      this.qpuCrystal.scale.setScalar(0.95 + Math.sin(timeSec * 3.0) * 0.08 + boost * 0.35);
    }

    const scanProgress = ((timeSec * 0.26 * spd) % 1 + 1) % 1;
    const scanY = 3.9 - scanProgress * 6.7;
    if (this.pulseRing) {
      this.pulseRing.position.y = scanY;
      this.pulseRing.scale.setScalar(1 + Math.sin(scanProgress * Math.PI) * 0.25);
    }
    if (this.scanLight) {
      this.scanLight.position.y = scanY;
      this.scanLight.intensity = 2.4 + boost * 2.2;
    }

    const intensityPulse = 1 + Math.sin(timeSec * (1.2 + freq * 0.25)) * 0.1 + boost * 0.55 + power * 0.22;
    this.coreLightTop.intensity = 2.1 * intensityPulse;
    this.coreLightMid.intensity = 2.3 * intensityPulse;
    this.bloomPass.strength = 0.25 + power * 0.08 + boost * 0.24;

    const dummy = new THREE.Object3D();
    let pg = 0;
    let ps = 0;
    for (const p of this.photonData) {
      const prog =
        ((timeSec * p.speed * spd * (0.7 + freq * 0.09) * p.dir + p.phase) % 1 + 1) % 1;
      const py = p.yMin + (p.yMax - p.yMin) * prog;
      dummy.position.set(p.x, py, p.z);
      dummy.scale.setScalar(0.85 + power * 0.45 + boost * 0.7);
      dummy.updateMatrix();
      if (p.isGold && pg < this.photonsGoldMesh.count) {
        this.photonsGoldMesh.setMatrixAt(pg++, dummy.matrix);
      } else if (!p.isGold && ps < this.photonsSilverMesh.count) {
        this.photonsSilverMesh.setMatrixAt(ps++, dummy.matrix);
      }
    }
    this.photonsGoldMesh.instanceMatrix.needsUpdate = true;
    this.photonsSilverMesh.instanceMatrix.needsUpdate = true;

    this.composer.render();
  }
}
