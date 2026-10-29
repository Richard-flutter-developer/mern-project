import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import * as THREE from 'three';
import {
  RotateCcw,
  Camera,
  Maximize2,
  Minimize2,
  Eye,
  Sparkles,
  Sun,
  Lamp,
  Home,
  Bed,
  Building2,
  Flame,
  Layers,
  RefreshCw,
} from 'lucide-react';

/**
 * Procedural Texture Generator for Three.js bump/roughness maps
 */
function createProceduralTexture(type, size = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  if (type === 'stucco') {
    // Venetian Stucco Marble: soft mottled cloudy patterns
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 1800; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = 4 + Math.random() * 28;
      const shade = Math.random() > 0.5 ? 255 : 0;
      const alpha = 0.02 + Math.random() * 0.06;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${shade},${shade},${shade},${alpha})`;
      ctx.fill();
    }
  } else if (type === 'dune') {
    // Safari Dune Sand: subtle 45-deg angled fine striations
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);
    ctx.lineWidth = 1.5;
    for (let i = -size; i < size * 2; i += 3) {
      const alpha = 0.04 + Math.random() * 0.09;
      ctx.strokeStyle = Math.random() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + size, size);
      ctx.stroke();
    }
  } else if (type === 'metallic_glaze') {
    // Crosshatch metallic trowel
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);
    ctx.lineWidth = 1.2;
    for (let i = -size; i < size * 2; i += 6) {
      ctx.strokeStyle = `rgba(255,255,255,${0.03 + Math.random() * 0.07})`;
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + size, size);
      ctx.stroke();

      ctx.strokeStyle = `rgba(0,0,0,${0.03 + Math.random() * 0.06})`;
      ctx.beginPath();
      ctx.moveTo(i + size, 0);
      ctx.lineTo(i, size);
      ctx.stroke();
    }
  } else if (type === 'concrete') {
    // Brushed raw concrete: horizontal textured grain + micro-pits
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 2) {
      const alpha = 0.03 + Math.random() * 0.08;
      ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
      ctx.fillRect(0, y, size, 1 + Math.random() * 2);
    }
  } else {
    // Smooth flat
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  return texture;
}

/**
 * Procedural Luxury Wood Parquet Texture for floor
 */
function createWoodFloorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#C8B59E';
  ctx.fillRect(0, 0, 1024, 1024);

  // Planks
  const plankWidth = 128;
  const plankHeight = 340;

  for (let x = 0; x < 1024; x += plankWidth) {
    for (let y = 0; y < 1024; y += plankHeight) {
      const shadeVariance = (Math.random() - 0.5) * 20;
      const baseR = Math.min(255, Math.max(0, 205 + shadeVariance));
      const baseG = Math.min(255, Math.max(0, 185 + shadeVariance));
      const baseB = Math.min(255, Math.max(0, 160 + shadeVariance));
      ctx.fillStyle = `rgb(${Math.round(baseR)}, ${Math.round(baseG)}, ${Math.round(baseB)})`;
      ctx.fillRect(x + 1, y + 1, plankWidth - 2, plankHeight - 2);

      // Wood grain lines
      ctx.strokeStyle = 'rgba(0,0,0,0.05)';
      ctx.lineWidth = 1;
      for (let g = 0; g < 12; g++) {
        const lineX = x + Math.random() * plankWidth;
        ctx.beginPath();
        ctx.moveTo(lineX, y);
        ctx.lineTo(lineX + (Math.random() - 0.5) * 8, y + plankHeight);
        ctx.stroke();
      }
    }
  }

  // Dark seam borders
  ctx.strokeStyle = 'rgba(50,30,15,0.35)';
  ctx.lineWidth = 2;
  for (let x = 0; x < 1024; x += plankWidth) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 1024);
    ctx.stroke();
  }
  for (let y = 0; y < 1024; y += plankHeight) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 4);
  return texture;
}

/**
 * ThreeRoomVisualizer
 * High-performance, photorealistic 3D WebGL Room Studio.
 * Renders authentic lighting, specular sheen levels, designer texture bump maps, and interactive orbit controls.
 */
export const ThreeRoomVisualizer = ({
  roomColors,
  activeScene = 'living',
  lightingMode = 'daylight',
  selectedFinish = 'eggshell',
  selectedTexture = 'smooth',
  selectedZone = 'accentWall',
  onSelectZone,
  onFallbackTo2D,
  className = '',
}) => {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const cameraRef = useRef(null);
  const animFrameRef = useRef(null);
  const sceneGroupRef = useRef(null);
  const meshesRef = useRef({});
  const lightsRef = useRef({});
  const texturesRef = useRef({});

  // Interaction & Camera control state
  const [cameraPreset, setCameraPreset] = useState('center');
  const [isAutoRotate, setIsAutoRotate] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hoveredZone, setHoveredZone] = useState(null);
  const [hasWebGLError, setHasWebGLError] = useState(false);

  // Safe fallback colors
  const safeRoomColors = useMemo(() => ({
    accentWall: roomColors?.accentWall || { name: 'Royal Regalia', code: '7246', hex: '#1B365D', brand: 'Asian Paints' },
    mainWall: roomColors?.mainWall || { name: 'Morning Glory', code: 'L152', hex: '#F7F6EE', brand: 'Asian Paints' },
    ceiling: roomColors?.ceiling || { name: 'Casablanca Cream', code: '0942', hex: '#FAF9F6', brand: 'Asian Paints' },
    trim: roomColors?.trim || { name: 'Teak Gold Varnish', code: 'WD-01', hex: '#8C5A2B', brand: 'Asian Paints' },
  }), [roomColors]);

  const isAutoRotateRef = useRef(isAutoRotate);
  useEffect(() => {
    isAutoRotateRef.current = isAutoRotate;
  }, [isAutoRotate]);

  // Mouse drag state for smooth 3D orbit
  const isDraggingRef = useRef(false);
  const mousePrevRef = useRef({ x: 0, y: 0 });
  const orbitRef = useRef({
    azimuth: 0,
    polar: 0.12,
    targetAzimuth: 0,
    targetPolar: 0.12,
    distance: 5.8,
    targetDistance: 5.8,
  });

  // Material properties based on paint finish
  const materialParams = useMemo(() => {
    switch (selectedFinish) {
      case 'matte':
        return { roughness: 0.95, metalness: 0.0, clearcoat: 0.0 };
      case 'eggshell':
        return { roughness: 0.68, metalness: 0.02, clearcoat: 0.15 };
      case 'satin':
        return { roughness: 0.44, metalness: 0.04, clearcoat: 0.4 };
      case 'semi_gloss':
        return { roughness: 0.25, metalness: 0.08, clearcoat: 0.65 };
      case 'high_gloss':
        return { roughness: 0.08, metalness: 0.12, clearcoat: 0.95 };
      case 'metallic':
        return { roughness: 0.28, metalness: 0.85, clearcoat: 0.6 };
      default:
        return { roughness: 0.65, metalness: 0.02, clearcoat: 0.2 };
    }
  }, [selectedFinish]);

  // Lighting configurations
  const lightingSpecs = useMemo(() => {
    switch (lightingMode) {
      case 'daylight':
        return {
          ambientColor: 0xffffff,
          ambientIntensity: 0.65,
          sunColor: 0xfffaf0,
          sunIntensity: 1.4,
          sunPos: [-5, 4.5, 2],
          coveColor: 0xffffff,
          coveIntensity: 0.2,
          lampColor: 0xfff5ea,
          lampIntensity: 0.4,
          skyColor: 0xd4ecff,
          groundColor: 0xc4b7a6,
        };
      case 'warm':
        return {
          ambientColor: 0xfff0dd,
          ambientIntensity: 0.45,
          sunColor: 0xffd9a6,
          sunIntensity: 0.9,
          sunPos: [-4, 3.8, 1.5],
          coveColor: 0xffa726,
          coveIntensity: 0.9,
          lampColor: 0xffb74d,
          lampIntensity: 1.4,
          skyColor: 0xffe0b2,
          groundColor: 0xbcaaa4,
        };
      case 'golden':
        return {
          ambientColor: 0xffe8d6,
          ambientIntensity: 0.35,
          sunColor: 0xff7043,
          sunIntensity: 1.8,
          sunPos: [-6, 2.0, 1.0],
          coveColor: 0xff8a65,
          coveIntensity: 0.7,
          lampColor: 0xffa726,
          lampIntensity: 1.2,
          skyColor: 0xffab91,
          groundColor: 0x8d6e63,
        };
      case 'night':
        return {
          ambientColor: 0x1a233a,
          ambientIntensity: 0.2,
          sunColor: 0x3d5a80,
          sunIntensity: 0.15,
          sunPos: [-5, 3, 2],
          coveColor: 0xffb300,
          coveIntensity: 1.3,
          lampColor: 0xffca28,
          lampIntensity: 1.8,
          skyColor: 0x0f172a,
          groundColor: 0x1e293b,
        };
      default:
        return {
          ambientColor: 0xffffff,
          ambientIntensity: 0.6,
          sunColor: 0xffffff,
          sunIntensity: 1.2,
          sunPos: [-5, 4, 2],
          coveColor: 0xffffff,
          coveIntensity: 0.3,
          lampColor: 0xffffff,
          lampIntensity: 0.5,
          skyColor: 0xe2e8f0,
          groundColor: 0xcbd5e1,
        };
    }
  }, [lightingMode]);

  // Set Camera Preset targets
  useEffect(() => {
    switch (cameraPreset) {
      case 'center':
        orbitRef.current.targetAzimuth = 0;
        orbitRef.current.targetPolar = 0.12;
        orbitRef.current.targetDistance = 5.8;
        break;
      case 'angleLeft':
        orbitRef.current.targetAzimuth = -0.42;
        orbitRef.current.targetPolar = 0.16;
        orbitRef.current.targetDistance = 6.0;
        break;
      case 'angleRight':
        orbitRef.current.targetAzimuth = 0.42;
        orbitRef.current.targetPolar = 0.16;
        orbitRef.current.targetDistance = 6.0;
        break;
      case 'closeup':
        orbitRef.current.targetAzimuth = 0;
        orbitRef.current.targetPolar = 0.08;
        orbitRef.current.targetDistance = 4.2;
        break;
      default:
        break;
    }
  }, [cameraPreset]);

  // Build 3D Architectural Scene based on activeScene
  const buildArchitecturalScene = useCallback(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    if (sceneGroupRef.current) {
      scene.remove(sceneGroupRef.current);
    }

    const sceneGroup = new THREE.Group();
    scene.add(sceneGroup);
    sceneGroupRef.current = sceneGroup;
    meshesRef.current = {};

    const floorTexture = texturesRef.current.floor || createWoodFloorTexture();
    const bumpMap = texturesRef.current[selectedTexture] || null;

    // Common Materials
    const accentMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(safeRoomColors.accentWall.hex),
      roughness: materialParams.roughness,
      metalness: materialParams.metalness,
      bumpScale: selectedTexture !== 'smooth' ? 0.08 : 0.0,
      bumpMap: bumpMap,
    });

    const mainMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(safeRoomColors.mainWall.hex),
      roughness: Math.min(0.85, materialParams.roughness + 0.05),
      metalness: 0.02,
    });

    const ceilingMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(safeRoomColors.ceiling.hex),
      roughness: 0.85,
      metalness: 0.0,
    });

    const trimMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(safeRoomColors.trim.hex),
      roughness: 0.35,
      metalness: 0.08,
    });

    if (activeScene === 'exterior') {
      // SCENE: Villa Exterior Elevation
      // Ground / Lawn
      const groundGeo = new THREE.PlaneGeometry(16, 12);
      const groundMat = new THREE.MeshStandardMaterial({ color: 0x3d5a3d, roughness: 0.9 });
      const ground = new THREE.Mesh(groundGeo, groundMat);
      ground.rotation.x = -Math.PI / 2;
      ground.receiveShadow = true;
      sceneGroup.add(ground);

      // Paved Driveway / Porch
      const porchGeo = new THREE.PlaneGeometry(8, 5);
      const porchMat = new THREE.MeshStandardMaterial({ color: 0x7c7b78, roughness: 0.7 });
      const porch = new THREE.Mesh(porchGeo, porchMat);
      porch.position.set(0, 0.02, 1.2);
      porch.rotation.x = -Math.PI / 2;
      porch.receiveShadow = true;
      sceneGroup.add(porch);

      // Main Villa Two-Story Facade Wall
      const facadeGeo = new THREE.PlaneGeometry(8.0, 4.8);
      const mainFacade = new THREE.Mesh(facadeGeo, mainMat);
      mainFacade.position.set(0, 2.4, -2.5);
      mainFacade.receiveShadow = true;
      mainFacade.userData = { zone: 'mainWall', name: 'Main Weather-Shield Wall' };
      sceneGroup.add(mainFacade);
      meshesRef.current.mainWall = mainFacade;

      // Projecting Accent Cladding Column
      const accentGeo = new THREE.BoxGeometry(2.4, 4.8, 0.4);
      const accentColumn = new THREE.Mesh(accentGeo, accentMat);
      accentColumn.position.set(-1.8, 2.4, -2.3);
      accentColumn.castShadow = true;
      accentColumn.receiveShadow = true;
      accentColumn.userData = { zone: 'accentWall', name: 'Accent Feature Cladding' };
      sceneGroup.add(accentColumn);
      meshesRef.current.accentWall = accentColumn;

      // Roof Parapet / Fascia (Ceiling Zone)
      const parapetGeo = new THREE.BoxGeometry(8.6, 0.4, 0.6);
      const parapet = new THREE.Mesh(parapetGeo, ceilingMat);
      parapet.position.set(0, 4.8, -2.3);
      parapet.castShadow = true;
      parapet.userData = { zone: 'ceiling', name: 'Roof Parapet Fascia' };
      sceneGroup.add(parapet);
      meshesRef.current.ceiling = parapet;

      // Modern Glass Balcony at 1st Floor
      const balconyFloor = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.15, 1.2), trimMat);
      balconyFloor.position.set(1.5, 2.4, -1.9);
      balconyFloor.castShadow = true;
      balconyFloor.userData = { zone: 'trim', name: 'Balcony Trim & Deck' };
      sceneGroup.add(balconyFloor);
      meshesRef.current.trim = balconyFloor;

      const glassRailing = new THREE.Mesh(
        new THREE.BoxGeometry(3.6, 0.9, 0.05),
        new THREE.MeshPhysicalMaterial({ color: 0x90caf9, transmission: 0.8, opacity: 0.5, transparent: true, roughness: 0.1 })
      );
      glassRailing.position.set(1.5, 2.9, -1.3);
      sceneGroup.add(glassRailing);

      // Teak Front Entrance Door & Frames
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.2, 0.1), trimMat);
      door.position.set(-1.8, 1.1, -2.05);
      door.userData = { zone: 'trim', name: 'Teak Main Entrance Door' };
      sceneGroup.add(door);

      // Window frames on upper floor
      const winFrame = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.4, 0.1), trimMat);
      winFrame.position.set(1.5, 3.4, -2.4);
      winFrame.userData = { zone: 'trim', name: 'Window Frame Trim' };
      sceneGroup.add(winFrame);

    } else if (activeScene === 'bedroom') {
      // SCENE: Master Bedroom
      // Back Accent Wall
      const accentGeo = new THREE.PlaneGeometry(6.4, 3.4);
      const accentWall = new THREE.Mesh(accentGeo, accentMat);
      accentWall.position.set(0, 1.7, -2.8);
      accentWall.receiveShadow = true;
      accentWall.userData = { zone: 'accentWall', name: 'Bed Headboard Accent Wall' };
      sceneGroup.add(accentWall);
      meshesRef.current.accentWall = accentWall;

      // Left & Right Main Walls
      const sideWallGeo = new THREE.PlaneGeometry(5.6, 3.4);
      const leftWall = new THREE.Mesh(sideWallGeo, mainMat);
      leftWall.position.set(-3.2, 1.7, 0);
      leftWall.rotation.y = Math.PI / 2;
      leftWall.receiveShadow = true;
      leftWall.userData = { zone: 'mainWall', name: 'Left Bedroom Wall' };
      sceneGroup.add(leftWall);
      meshesRef.current.leftWall = leftWall;

      const rightWall = new THREE.Mesh(sideWallGeo, mainMat);
      rightWall.position.set(3.2, 1.7, 0);
      rightWall.rotation.y = -Math.PI / 2;
      rightWall.receiveShadow = true;
      rightWall.userData = { zone: 'mainWall', name: 'Right Bedroom Wall' };
      sceneGroup.add(rightWall);
      meshesRef.current.rightWall = rightWall;

      // Ceiling
      const ceilingGeo = new THREE.PlaneGeometry(6.4, 5.6);
      const ceiling = new THREE.Mesh(ceilingGeo, ceilingMat);
      ceiling.position.set(0, 3.4, 0);
      ceiling.rotation.x = Math.PI / 2;
      ceiling.receiveShadow = true;
      ceiling.userData = { zone: 'ceiling', name: 'Bedroom Ceiling' };
      sceneGroup.add(ceiling);
      meshesRef.current.ceiling = ceiling;

      // Floor
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(6.4, 5.6),
        new THREE.MeshStandardMaterial({ map: floorTexture, roughness: 0.25 })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      sceneGroup.add(floor);

      // Baseboards & Moldings (Trim)
      const baseboard = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.14, 0.06), trimMat);
      baseboard.position.set(0, 0.07, -2.76);
      baseboard.userData = { zone: 'trim', name: 'Skirting Baseboard' };
      sceneGroup.add(baseboard);
      meshesRef.current.trim = baseboard;

      // King Bed Architecture
      const bedGroup = new THREE.Group();
      bedGroup.position.set(0, 0, -1.2);

      // Padded Upholstered Headboard
      const headboard = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, 1.4, 0.15),
        new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.85 })
      );
      headboard.position.set(0, 0.9, -1.45);
      headboard.castShadow = true;
      bedGroup.add(headboard);

      // Bed Base Frame
      const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.4, 2.3), trimMat);
      bedFrame.position.set(0, 0.2, -0.3);
      bedFrame.castShadow = true;
      bedFrame.userData = { zone: 'trim', name: 'Teak Bed Frame' };
      bedGroup.add(bedFrame);

      // Luxury Mattress & Duvet
      const duvet = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 0.45, 2.2),
        new THREE.MeshStandardMaterial({ color: 0xf3f4f6, roughness: 0.9 })
      );
      duvet.position.set(0, 0.45, -0.3);
      duvet.castShadow = true;
      bedGroup.add(duvet);

      // Pillows
      const pillowMat = new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.95 });
      const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.2, 0.45), pillowMat);
      p1.position.set(-0.6, 0.72, -1.1);
      bedGroup.add(p1);

      const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.2, 0.45), pillowMat);
      p2.position.set(0.6, 0.72, -1.1);
      bedGroup.add(p2);

      // Floating Teak Nightstands
      const nsLeft = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.35, 0.45), trimMat);
      nsLeft.position.set(-1.6, 0.35, -1.35);
      nsLeft.castShadow = true;
      nsLeft.userData = { zone: 'trim', name: 'Teak Bedside Nightstand' };
      bedGroup.add(nsLeft);

      const nsRight = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.35, 0.45), trimMat);
      nsRight.position.set(1.6, 0.35, -1.35);
      nsRight.castShadow = true;
      nsRight.userData = { zone: 'trim', name: 'Teak Bedside Nightstand' };
      bedGroup.add(nsRight);

      // Bedside Lamps
      const lampShadeMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, emissive: 0xffd54f, emissiveIntensity: 0.3 });
      const lamp1 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.25, 16), lampShadeMat);
      lamp1.position.set(-1.6, 0.7, -1.35);
      bedGroup.add(lamp1);

      const lamp2 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.25, 16), lampShadeMat);
      lamp2.position.set(1.6, 0.7, -1.35);
      bedGroup.add(lamp2);

      sceneGroup.add(bedGroup);

    } else if (activeScene === 'pooja') {
      // SCENE: Sacred Pooja Mandapam
      // Sacred Sanctum Accent Wall
      const accentGeo = new THREE.PlaneGeometry(6.4, 3.4);
      const accentWall = new THREE.Mesh(accentGeo, accentMat);
      accentWall.position.set(0, 1.7, -2.8);
      accentWall.receiveShadow = true;
      accentWall.userData = { zone: 'accentWall', name: 'Sanctum Accent Wall' };
      sceneGroup.add(accentWall);
      meshesRef.current.accentWall = accentWall;

      // Surrounding Main Walls
      const sideWallGeo = new THREE.PlaneGeometry(5.6, 3.4);
      const leftWall = new THREE.Mesh(sideWallGeo, mainMat);
      leftWall.position.set(-3.2, 1.7, 0);
      leftWall.rotation.y = Math.PI / 2;
      leftWall.receiveShadow = true;
      leftWall.userData = { zone: 'mainWall', name: 'Sanctum Perimeter Wall' };
      sceneGroup.add(leftWall);
      meshesRef.current.leftWall = leftWall;

      const rightWall = new THREE.Mesh(sideWallGeo, mainMat);
      rightWall.position.set(3.2, 1.7, 0);
      rightWall.rotation.y = -Math.PI / 2;
      rightWall.receiveShadow = true;
      rightWall.userData = { zone: 'mainWall', name: 'Sanctum Perimeter Wall' };
      sceneGroup.add(rightWall);
      meshesRef.current.rightWall = rightWall;

      // Ceiling
      const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 5.6), ceilingMat);
      ceiling.position.set(0, 3.4, 0);
      ceiling.rotation.x = Math.PI / 2;
      ceiling.receiveShadow = true;
      ceiling.userData = { zone: 'ceiling', name: 'Mandapam Ceiling' };
      sceneGroup.add(ceiling);
      meshesRef.current.ceiling = ceiling;

      // Polished Italian Marble Floor
      const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf5f3ee, roughness: 0.12, metalness: 0.05 });
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 5.6), marbleMat);
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      sceneGroup.add(floor);

      // Traditional Carved Teak Mandapam Structure
      const mandapamGroup = new THREE.Group();
      mandapamGroup.position.set(0, 0, -2.1);

      // Raised Marble / Teak Altar Platform
      const altar = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.45, 1.4), trimMat);
      altar.position.set(0, 0.22, 0);
      altar.castShadow = true;
      altar.userData = { zone: 'trim', name: 'Teak Pooja Altar' };
      mandapamGroup.add(altar);
      meshesRef.current.trim = altar;

      // Carved Wooden Pillars (Left & Right)
      const pillarGeo = new THREE.CylinderGeometry(0.08, 0.09, 2.2, 16);
      const pL = new THREE.Mesh(pillarGeo, trimMat);
      pL.position.set(-1.2, 1.4, 0.5);
      pL.castShadow = true;
      pL.userData = { zone: 'trim', name: 'Carved Mandapam Pillar' };
      mandapamGroup.add(pL);

      const pR = new THREE.Mesh(pillarGeo, trimMat);
      pR.position.set(1.2, 1.4, 0.5);
      pR.castShadow = true;
      pR.userData = { zone: 'trim', name: 'Carved Mandapam Pillar' };
      mandapamGroup.add(pR);

      // Carved Arch / Gopuram Canopy at top
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.3, 0.8), trimMat);
      canopy.position.set(0, 2.5, 0.3);
      canopy.castShadow = true;
      canopy.userData = { zone: 'trim', name: 'Mandapam Carved Arch' };
      mandapamGroup.add(canopy);

      // Brass Hanging Diyas & Bells
      const brassMat = new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.9, roughness: 0.2 });
      const diyaL = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.15, 16), brassMat);
      diyaL.position.set(-0.7, 1.8, 0.3);
      diyaL.rotation.x = Math.PI;
      mandapamGroup.add(diyaL);

      const diyaR = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.15, 16), brassMat);
      diyaR.position.set(0.7, 1.8, 0.3);
      diyaR.rotation.x = Math.PI;
      mandapamGroup.add(diyaR);

      // Warm Golden Diya Flame Lights
      const flameLight = new THREE.PointLight(0xffa000, 1.4, 4.0, 1.5);
      flameLight.position.set(0, 1.2, 0);
      mandapamGroup.add(flameLight);

      sceneGroup.add(mandapamGroup);

    } else {
      // DEFAULT SCENE: Modern Living Hall
      // Back Accent Wall
      const accentGeo = new THREE.PlaneGeometry(6.4, 3.4, 32, 32);
      const accentWall = new THREE.Mesh(accentGeo, accentMat);
      accentWall.position.set(0, 1.7, -2.8);
      accentWall.receiveShadow = true;
      accentWall.userData = { zone: 'accentWall', name: 'Accent Feature Wall' };
      sceneGroup.add(accentWall);
      meshesRef.current.accentWall = accentWall;

      // Left Main Wall
      const leftGeo = new THREE.PlaneGeometry(5.6, 3.4, 32, 32);
      const leftWall = new THREE.Mesh(leftGeo, mainMat);
      leftWall.position.set(-3.2, 1.7, 0);
      leftWall.rotation.y = Math.PI / 2;
      leftWall.receiveShadow = true;
      leftWall.userData = { zone: 'mainWall', name: 'Left Perimeter Wall' };
      sceneGroup.add(leftWall);
      meshesRef.current.leftWall = leftWall;

      // Right Main Wall
      const rightWall = new THREE.Mesh(leftGeo, mainMat);
      rightWall.position.set(3.2, 1.7, 0);
      rightWall.rotation.y = -Math.PI / 2;
      rightWall.receiveShadow = true;
      rightWall.userData = { zone: 'mainWall', name: 'Right Perimeter Wall' };
      sceneGroup.add(rightWall);
      meshesRef.current.rightWall = rightWall;

      // Ceiling
      const ceilingGeo = new THREE.PlaneGeometry(6.4, 5.6, 32, 32);
      const ceiling = new THREE.Mesh(ceilingGeo, ceilingMat);
      ceiling.position.set(0, 3.4, 0);
      ceiling.rotation.x = Math.PI / 2;
      ceiling.receiveShadow = true;
      ceiling.userData = { zone: 'ceiling', name: 'Living Room Ceiling' };
      sceneGroup.add(ceiling);
      meshesRef.current.ceiling = ceiling;

      // Wood Parquet Floor
      const floorGeo = new THREE.PlaneGeometry(6.4, 5.6);
      const floorMat = new THREE.MeshStandardMaterial({
        map: floorTexture,
        roughness: 0.22,
        metalness: 0.08,
      });
      const floor = new THREE.Mesh(floorGeo, floorMat);
      floor.position.set(0, 0, 0);
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      sceneGroup.add(floor);

      // Baseboard Skirting Trim
      const baseboardGeo = new THREE.BoxGeometry(6.4, 0.14, 0.06);
      const baseboard = new THREE.Mesh(baseboardGeo, trimMat);
      baseboard.position.set(0, 0.07, -2.76);
      baseboard.castShadow = true;
      baseboard.userData = { zone: 'trim', name: 'Woodwork Baseboard' };
      sceneGroup.add(baseboard);
      meshesRef.current.trim = baseboard;

      // Crown Molding
      const crownMolding = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.12, 0.06), trimMat);
      crownMolding.position.set(0, 3.34, -2.76);
      crownMolding.castShadow = true;
      crownMolding.userData = { zone: 'trim', name: 'Crown Ceiling Molding' };
      sceneGroup.add(crownMolding);

      // Modern Window Frame on Left Wall
      const windowFrameGroup = new THREE.Group();
      windowFrameGroup.position.set(-3.17, 1.8, -0.6);
      windowFrameGroup.rotation.y = Math.PI / 2;

      const frameOuter = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.8, 0.08), trimMat);
      frameOuter.castShadow = true;
      frameOuter.userData = { zone: 'trim', name: 'Teak Window Frame' };
      windowFrameGroup.add(frameOuter);

      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xe2f1fc,
        transmission: 0.85,
        opacity: 0.4,
        transparent: true,
        roughness: 0.05,
      });
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.6), glassMat);
      glass.position.z = 0.02;
      windowFrameGroup.add(glass);

      // Window landscape view
      const gardenCanvas = document.createElement('canvas');
      gardenCanvas.width = 512;
      gardenCanvas.height = 512;
      const gCtx = gardenCanvas.getContext('2d');
      if (gCtx) {
        const grad = gCtx.createLinearGradient(0, 0, 0, 512);
        grad.addColorStop(0, '#87CEEB');
        grad.addColorStop(0.6, '#B0E0E6');
        grad.addColorStop(0.61, '#2E8B57');
        grad.addColorStop(1, '#1E4D2B');
        gCtx.fillStyle = grad;
        gCtx.fillRect(0, 0, 512, 512);
        const gardenTex = new THREE.CanvasTexture(gardenCanvas);
        const gardenBackdrop = new THREE.Mesh(
          new THREE.PlaneGeometry(3.6, 2.6),
          new THREE.MeshBasicMaterial({ map: gardenTex })
        );
        gardenBackdrop.position.set(0, 0, -0.4);
        windowFrameGroup.add(gardenBackdrop);
      }
      sceneGroup.add(windowFrameGroup);

      // Modern Designer Sofa
      const sofaGroup = new THREE.Group();
      sofaGroup.position.set(0, 0, -0.7);

      const sofaFabricMat = new THREE.MeshStandardMaterial({ color: 0x3b4252, roughness: 0.88 });
      const sofaSeat = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.45, 1.1), sofaFabricMat);
      sofaSeat.position.set(0, 0.28, 0);
      sofaSeat.castShadow = true;
      sofaSeat.receiveShadow = true;
      sofaGroup.add(sofaSeat);

      const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.7, 0.35), sofaFabricMat);
      sofaBack.position.set(0, 0.7, -0.4);
      sofaBack.castShadow = true;
      sofaGroup.add(sofaBack);

      const armL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.55, 1.1), sofaFabricMat);
      armL.position.set(-1.4, 0.5, 0);
      armL.castShadow = true;
      sofaGroup.add(armL);

      const armR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.55, 1.1), sofaFabricMat);
      armR.position.set(1.4, 0.5, 0);
      armR.castShadow = true;
      sofaGroup.add(armR);

      // Throw Cushions
      const cushionMat = new THREE.MeshStandardMaterial({ color: 0xd8dee9, roughness: 0.9 });
      const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.12), cushionMat);
      c1.position.set(-0.8, 0.62, -0.2);
      c1.rotation.z = 0.1;
      sofaGroup.add(c1);

      const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.12), cushionMat);
      c2.position.set(0.8, 0.62, -0.2);
      c2.rotation.z = -0.1;
      sofaGroup.add(c2);

      sceneGroup.add(sofaGroup);

      // Modern Coffee Table
      const tableGroup = new THREE.Group();
      tableGroup.position.set(0, 0, 0.45);
      const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.06, 32), trimMat);
      tableTop.position.set(0, 0.38, 0);
      tableTop.castShadow = true;
      tableTop.userData = { zone: 'trim', name: 'Teak Coffee Table' };
      tableGroup.add(tableTop);

      const tableLeg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.25, 0.4, 0.38, 16),
        new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.8, roughness: 0.2 })
      );
      tableLeg.position.set(0, 0.19, 0);
      tableLeg.castShadow = true;
      tableGroup.add(tableLeg);

      sceneGroup.add(tableGroup);

      // Center Rug
      const rug = new THREE.Mesh(
        new THREE.PlaneGeometry(3.6, 2.4),
        new THREE.MeshStandardMaterial({ color: 0xedebe6, roughness: 0.95 })
      );
      rug.position.set(0, 0.005, 0.2);
      rug.rotation.x = -Math.PI / 2;
      rug.receiveShadow = true;
      sceneGroup.add(rug);

      // Floor Lamp
      const lampGroup = new THREE.Group();
      lampGroup.position.set(2.4, 0, -1.2);

      const lampPole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.02, 2.4, 16),
        new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.9, roughness: 0.2 })
      );
      lampPole.position.set(0, 1.2, 0);
      lampPole.castShadow = true;
      lampGroup.add(lampPole);

      const lampBase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.28, 0.04, 32),
        new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.9, roughness: 0.2 })
      );
      lampBase.position.set(0, 0.02, 0);
      lampBase.castShadow = true;
      lampGroup.add(lampBase);

      const shadeMat = new THREE.MeshStandardMaterial({
        color: 0xfff8ee,
        emissive: 0xffb74d,
        emissiveIntensity: 0.35,
        roughness: 0.3,
      });
      const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 0.35, 32), shadeMat);
      lampShade.position.set(0, 2.3, 0);
      lampGroup.add(lampShade);

      const floorLampLight = new THREE.PointLight(0xffb74d, 1.1, 5.0, 1.8);
      floorLampLight.position.set(0, 2.25, 0);
      floorLampLight.castShadow = true;
      lampGroup.add(floorLampLight);
      lightsRef.current.floorLamp = floorLampLight;

      sceneGroup.add(lampGroup);

      // Ceiling Cove Glow Strip
      const coveStrip = new THREE.Mesh(
        new THREE.BoxGeometry(5.2, 0.04, 0.1),
        new THREE.MeshBasicMaterial({ color: 0xffe082 })
      );
      coveStrip.position.set(0, 3.36, -2.7);
      sceneGroup.add(coveStrip);
    }
  }, [activeScene, safeRoomColors, materialParams, selectedTexture]);

  // Initialize Three.js WebGL Scene (Zero Context Leak, Resilient Fallback)
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer = null;
    let domElement = null;
    let resizeObserver = null;

    try {
      const getDimensions = () => {
        const w = container.clientWidth > 50 ? container.clientWidth : 960;
        const h = container.clientHeight > 50 ? container.clientHeight : 480;
        return { w, h };
      };

      const { w: initialW, h: initialH } = getDimensions();

      // 1. Scene
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x0f172a);
      sceneRef.current = scene;

      // 2. Camera: Wide-angle 46° FOV with eye-level elevation (1.75m)
      const camera = new THREE.PerspectiveCamera(46, initialW / initialH, 0.1, 100);
      camera.position.set(0, 1.75, 5.8);
      cameraRef.current = camera;

      // 3. Renderer with resilient creation (standard first, low-spec fallback second)
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: 'default',
          failIfMajorPerformanceCaveat: false,
          preserveDrawingBuffer: false,
        });
      } catch (errHigh) {
        console.warn('[3D Studio] Standard WebGL context creation failed, retrying with conservative flags:', errHigh);
        renderer = new THREE.WebGLRenderer({
          antialias: false,
          alpha: true,
          powerPreference: 'default',
          failIfMajorPerformanceCaveat: false,
          precision: 'mediump',
        });
      }

      if (!renderer || !renderer.domElement) {
        throw new Error('WebGLRenderer could not allocate context on this system');
      }

      renderer.setSize(initialW, initialH);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;

      // Handle context lost & restore cleanly
      const onContextLost = (e) => {
        e.preventDefault();
        console.warn('[3D Studio] WebGL Context lost. Waiting for GPU restoration.');
      };
      const onContextRestored = () => {
        console.info('[3D Studio] WebGL Context restored.');
      };
      renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);
      renderer.domElement.addEventListener('webglcontextrestored', onContextRestored, false);

      container.innerHTML = '';
      container.appendChild(renderer.domElement);
      rendererRef.current = renderer;
      domElement = renderer.domElement;

      // 4. Pre-cache Procedural Textures
      texturesRef.current.floor = createWoodFloorTexture();
      texturesRef.current.stucco = createProceduralTexture('stucco');
      texturesRef.current.dune = createProceduralTexture('dune');
      texturesRef.current.metallic_glaze = createProceduralTexture('metallic_glaze');
      texturesRef.current.concrete = createProceduralTexture('concrete');
      texturesRef.current.smooth = createProceduralTexture('smooth');

      // 5. Setup Master Room Lights
      const sunLight = new THREE.DirectionalLight(0xffffff, 1.4);
      sunLight.position.set(-5, 4.5, 2);
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.width = 1024;
      sunLight.shadow.mapSize.height = 1024;
      sunLight.shadow.camera.near = 0.5;
      sunLight.shadow.camera.far = 15;
      sunLight.shadow.camera.left = -4;
      sunLight.shadow.camera.right = 4;
      sunLight.shadow.camera.top = 4;
      sunLight.shadow.camera.bottom = -4;
      sunLight.shadow.bias = -0.001;
      scene.add(sunLight);
      lightsRef.current.sun = sunLight;

      const hemiLight = new THREE.HemisphereLight(0xd4ecff, 0xc4b7a6, 0.65);
      hemiLight.position.set(0, 4, 0);
      scene.add(hemiLight);
      lightsRef.current.hemi = hemiLight;

      const coveLight = new THREE.PointLight(0xffffff, 0.3, 8.0, 1.6);
      coveLight.position.set(0, 3.2, -1.0);
      scene.add(coveLight);
      lightsRef.current.cove = coveLight;

      // 6. Build the initial 3D Scene
      buildArchitecturalScene();

      // 7. Raycasting for interactive click-to-apply
      const raycaster = new THREE.Raycaster();
      const mouse = new THREE.Vector2();

      const getIntersectedZone = (event) => {
        if (!rendererRef.current || !cameraRef.current || !sceneGroupRef.current) return null;
        const rect = rendererRef.current.domElement.getBoundingClientRect();
        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(mouse, cameraRef.current);
        const intersects = raycaster.intersectObjects(sceneGroupRef.current.children, true);
        for (const hit of intersects) {
          let obj = hit.object;
          while (obj && !obj.userData?.zone && obj.parent !== sceneGroupRef.current) {
            obj = obj.parent;
          }
          if (obj?.userData?.zone) {
            return obj.userData;
          }
        }
        return null;
      };

      const handlePointerDown = (e) => {
        isDraggingRef.current = true;
        mousePrevRef.current = { x: e.clientX, y: e.clientY };
      };

      const handlePointerMove = (e) => {
        if (isDraggingRef.current) {
          const dx = e.clientX - mousePrevRef.current.x;
          const dy = e.clientY - mousePrevRef.current.y;
          mousePrevRef.current = { x: e.clientX, y: e.clientY };

          orbitRef.current.targetAzimuth -= dx * 0.008;
          orbitRef.current.targetPolar += dy * 0.008;

          // Clamping to maintain architectural framing
          orbitRef.current.targetAzimuth = Math.max(-0.65, Math.min(0.65, orbitRef.current.targetAzimuth));
          orbitRef.current.targetPolar = Math.max(-0.08, Math.min(0.32, orbitRef.current.targetPolar));
        } else {
          const zoneInfo = getIntersectedZone(e);
          setHoveredZone(zoneInfo ? zoneInfo.name : null);
          if (domElement) {
            domElement.style.cursor = zoneInfo ? 'pointer' : 'grab';
          }
        }
      };

      const handlePointerUp = (e) => {
        const movedDist = Math.hypot(
          e.clientX - mousePrevRef.current.x,
          e.clientY - mousePrevRef.current.y
        );
        if (movedDist < 5) {
          const zoneInfo = getIntersectedZone(e);
          if (zoneInfo?.zone && onSelectZone) {
            onSelectZone(zoneInfo.zone);
          }
        }
        isDraggingRef.current = false;
      };

      const handleWheel = (e) => {
        e.preventDefault();
        orbitRef.current.targetDistance += e.deltaY * 0.004;
        orbitRef.current.targetDistance = Math.max(3.6, Math.min(7.2, orbitRef.current.targetDistance));
      };

      domElement.addEventListener('pointerdown', handlePointerDown);
      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', handlePointerUp);
      domElement.addEventListener('wheel', handleWheel, { passive: false });

      // Robust Resize Observer
      const handleResize = () => {
        if (!container || !rendererRef.current || !cameraRef.current) return;
        const { w, h } = getDimensions();
        cameraRef.current.aspect = w / h;
        cameraRef.current.updateProjectionMatrix();
        rendererRef.current.setSize(w, h);
      };

      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(container);
      window.addEventListener('resize', handleResize);

      // Animation Render Loop with damping
      let angle = 0;
      const animate = () => {
        animFrameRef.current = requestAnimationFrame(animate);

        if (isAutoRotateRef.current) {
          angle += 0.004;
          orbitRef.current.targetAzimuth = Math.sin(angle) * 0.45;
        }

        const o = orbitRef.current;
        o.azimuth += (o.targetAzimuth - o.azimuth) * 0.08;
        o.polar += (o.targetPolar - o.polar) * 0.08;
        o.distance += (o.targetDistance - o.distance) * 0.08;

        // Target centered at middle-lower eye level
        const targetX = 0;
        const targetY = 1.15;
        const targetZ = -0.6;

        const camX = targetX + Math.sin(o.azimuth) * Math.cos(o.polar) * o.distance;
        const camY = targetY + Math.sin(o.polar) * o.distance;
        const camZ = targetZ + Math.cos(o.azimuth) * Math.cos(o.polar) * o.distance;

        camera.position.set(camX, camY, camZ);
        camera.lookAt(targetX, targetY, targetZ);

        renderer.render(scene, camera);
      };
      animate();

      setHasWebGLError(false);
    } catch (err) {
      console.warn('[3D Studio] WebGL Scene Initialization Error:', err);
      setHasWebGLError(true);
      return;
    }

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (resizeObserver) resizeObserver.disconnect();
      if (domElement) {
        try {
          domElement.removeEventListener('pointerdown', handlePointerDown);
          domElement.removeEventListener('wheel', handleWheel);
        } catch {}
      }
      try {
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('pointerup', handlePointerUp);
        window.removeEventListener('resize', handleResize);
      } catch {}

      if (rendererRef.current) {
        try {
          rendererRef.current.dispose();
          rendererRef.current.forceContextLoss();
          const dom = rendererRef.current.domElement;
          if (dom && dom.parentNode) {
            dom.parentNode.removeChild(dom);
          }
        } catch (e) {
          console.warn('[3D Studio] Renderer cleanup notice:', e);
        }
        rendererRef.current = null;
      }
    };
  }, []);

  // Rebuild scene when activeScene changes
  useEffect(() => {
    buildArchitecturalScene();
  }, [buildArchitecturalScene]);

  // Update Paint Colors, Finishes & Textures in Real-Time
  useEffect(() => {
    const meshes = meshesRef.current;
    if (!meshes.accentWall) return;

    // 1. Accent Wall Color & Texture
    if (meshes.accentWall.material) {
      meshes.accentWall.material.color.set(safeRoomColors.accentWall.hex);
      meshes.accentWall.material.roughness = materialParams.roughness;
      meshes.accentWall.material.metalness = materialParams.metalness;
      if (materialParams.clearcoat !== undefined) {
        meshes.accentWall.material.clearcoat = materialParams.clearcoat;
      }
      const texture = texturesRef.current[selectedTexture];
      meshes.accentWall.material.bumpMap = selectedTexture !== 'smooth' ? texture : null;
      meshes.accentWall.material.bumpScale = selectedTexture !== 'smooth' ? 0.08 : 0.0;
      meshes.accentWall.material.needsUpdate = true;
    }

    // 2. Main Walls
    const mainHex = safeRoomColors.mainWall.hex;
    const mainRough = Math.min(0.85, materialParams.roughness + 0.08);

    if (meshes.leftWall?.material) {
      meshes.leftWall.material.color.set(mainHex);
      meshes.leftWall.material.roughness = mainRough;
      meshes.leftWall.material.needsUpdate = true;
    }
    if (meshes.rightWall?.material) {
      meshes.rightWall.material.color.set(mainHex);
      meshes.rightWall.material.roughness = mainRough;
      meshes.rightWall.material.needsUpdate = true;
    }
    if (meshes.mainWall?.material) {
      meshes.mainWall.material.color.set(mainHex);
      meshes.mainWall.material.roughness = mainRough;
      meshes.mainWall.material.needsUpdate = true;
    }

    // 3. Ceiling
    if (meshes.ceiling?.material) {
      meshes.ceiling.material.color.set(safeRoomColors.ceiling.hex);
      meshes.ceiling.material.needsUpdate = true;
    }

    // 4. Woodwork Trim & Baseboards
    if (meshes.trim?.material) {
      meshes.trim.material.color.set(safeRoomColors.trim.hex);
      meshes.trim.material.needsUpdate = true;
    }
  }, [safeRoomColors, materialParams, selectedTexture]);

  // Update Lighting in Real-Time
  useEffect(() => {
    const lights = lightsRef.current;
    if (!lights.sun) return;

    lights.sun.color.set(lightingSpecs.sunColor);
    lights.sun.intensity = lightingSpecs.sunIntensity;
    lights.sun.position.set(...lightingSpecs.sunPos);

    lights.hemi.color.set(lightingSpecs.skyColor);
    lights.hemi.groundColor.set(lightingSpecs.groundColor);
    lights.hemi.intensity = lightingSpecs.ambientIntensity;

    if (lights.cove) {
      lights.cove.color.set(lightingSpecs.coveColor);
      lights.cove.intensity = lightingSpecs.coveIntensity;
    }

    if (lights.floorLamp) {
      lights.floorLamp.color.set(lightingSpecs.lampColor);
      lights.floorLamp.intensity = lightingSpecs.lampIntensity;
    }
  }, [lightingSpecs]);

  // Graceful fallback: If WebGL context is completely restricted in browser settings,
  // render an interactive 2D Architectural Perspective Studio directly so the user NEVER experiences a broken view!
  if (hasWebGLError) {
    return (
      <div className="relative w-full h-[320px] sm:h-[440px] rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 shadow-xl flex flex-col justify-between p-3 sm:p-4">
        {/* Subtle notice banner */}
        <div className="flex items-center justify-between bg-slate-800/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 text-xs text-white z-10">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span className="text-slate-300 font-medium">
              Architectural Perspective Mode (2D Accelerated)
            </span>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="flex items-center gap-1 text-[11px] font-bold text-amber-300 hover:text-amber-200 transition-colors"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Reload 3D</span>
          </button>
        </div>

        {/* 2D Perspective Interactive Canvas */}
        <div className="absolute inset-0 flex items-center justify-center p-2">
          <svg
            viewBox="0 0 900 500"
            className="w-full h-full max-h-[400px] select-none"
            preserveAspectRatio="xMidYMid meet"
          >
            {/* Ceiling */}
            <polygon
              points="0,0 900,0 720,100 180,100"
              fill={safeRoomColors.ceiling.hex}
              className="cursor-pointer transition-colors hover:opacity-90"
              onClick={() => onSelectZone && onSelectZone('ceiling')}
            />
            {/* Left Wall */}
            <polygon
              points="0,0 180,100 180,410 0,500"
              fill={safeRoomColors.mainWall.hex}
              className="cursor-pointer transition-colors hover:opacity-90"
              onClick={() => onSelectZone && onSelectZone('mainWall')}
            />
            {/* Right Wall */}
            <polygon
              points="900,0 720,100 720,410 900,500"
              fill={safeRoomColors.mainWall.hex}
              className="cursor-pointer transition-colors hover:opacity-90"
              onClick={() => onSelectZone && onSelectZone('mainWall')}
            />
            {/* Focal Accent Wall */}
            <polygon
              points="180,100 720,100 720,410 180,410"
              fill={safeRoomColors.accentWall.hex}
              className="cursor-pointer transition-colors hover:opacity-95"
              onClick={() => onSelectZone && onSelectZone('accentWall')}
            />
            {/* Baseboard Trim */}
            <polygon
              points="180,396 720,396 720,410 180,410"
              fill={safeRoomColors.trim.hex}
              className="cursor-pointer transition-colors"
              onClick={() => onSelectZone && onSelectZone('trim')}
            />
            {/* Floor */}
            <polygon
              points="0,500 180,410 720,410 900,500"
              fill="#c8b59e"
              opacity="0.9"
            />
          </svg>
        </div>

        {/* Bottom Floating Live Palette Summary */}
        <div className="relative z-10 self-start bg-slate-900/90 backdrop-blur-md px-3.5 py-2 rounded-xl border border-white/10 text-white text-xs shadow-xl">
          <div className="flex items-center gap-3 text-[11px]">
            <span className="text-amber-300 font-bold">Active Palette:</span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: safeRoomColors.accentWall.hex }} />
              Accent: {safeRoomColors.accentWall.name}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: safeRoomColors.mainWall.hex }} />
              Walls: {safeRoomColors.mainWall.name}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 shadow-2xl select-none transition-all ${
        isFullscreen ? 'fixed inset-2 sm:inset-4 z-50 rounded-2xl sm:rounded-3xl' : 'h-[320px] sm:h-[440px] lg:h-[500px]'
      } ${className}`}
    >
      {/* Three.js Canvas Mount */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Top 3D Camera Controls Bar */}
      <div className="absolute top-2.5 sm:top-3 left-2.5 sm:left-3 right-2.5 sm:right-3 flex items-center justify-between gap-2 pointer-events-none">
        {/* Camera Angle Switcher */}
        <div className="flex items-center gap-1 sm:gap-1.5 bg-slate-900/85 backdrop-blur-md p-1 rounded-2xl border border-white/10 pointer-events-auto shadow-lg overflow-x-auto scrollbar-none touch-pan-x max-w-[calc(100vw-80px)] sm:max-w-none">
          {[
            { id: 'center', label: 'Front Perspective', shortLabel: 'Front' },
            { id: 'angleLeft', label: 'Left 3/4', shortLabel: 'Left' },
            { id: 'angleRight', label: 'Right 3/4', shortLabel: 'Right' },
            { id: 'closeup', label: 'Accent Close-up', shortLabel: 'Accent' },
          ].map((preset) => (
            <button
              key={preset.id}
              onClick={() => {
                setCameraPreset(preset.id);
                setIsAutoRotate(false);
              }}
              className={`flex shrink-0 items-center gap-1 px-2 sm:px-2.5 py-1 rounded-xl text-[10px] sm:text-[11px] font-bold transition-all ${
                cameraPreset === preset.id && !isAutoRotate
                  ? 'bg-brand-600 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <span className="hidden sm:inline">{preset.label}</span>
              <span className="sm:hidden">{preset.shortLabel}</span>
            </button>
          ))}

          {/* Auto Rotate Button */}
          <button
            onClick={() => setIsAutoRotate(!isAutoRotate)}
            className={`flex shrink-0 items-center gap-1 px-2 sm:px-2.5 py-1 rounded-xl text-[10px] sm:text-[11px] font-bold transition-all ${
              isAutoRotate ? 'bg-amber-500 text-white shadow-xs' : 'text-slate-300 hover:text-white hover:bg-white/10'
            }`}
            title="360° Cinematic Tour"
          >
            <RotateCcw className={`w-3 h-3 ${isAutoRotate ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">360° Tour</span>
            <span className="sm:hidden">360°</span>
          </button>
        </div>

        {/* Fullscreen & 3D Engine Badge */}
        <div className="flex items-center gap-2 pointer-events-auto shrink-0">
          <span className="hidden md:inline text-[10px] bg-slate-900/80 backdrop-blur-md text-emerald-400 px-2.5 py-1 rounded-xl border border-white/10 font-mono">
            ● 3D WebGL Active
          </span>
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="bg-slate-900/80 backdrop-blur-md hover:bg-slate-800 text-white p-1.5 sm:p-2 rounded-xl border border-white/10 transition-colors shadow-lg"
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen 3D Studio'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Center 3D Interactive Hover Tooltip */}
      {hoveredZone && (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 bg-brand-600/90 backdrop-blur-md text-white text-[11px] font-bold px-3.5 py-1 rounded-full shadow-lg border border-white/20 pointer-events-none animate-in fade-in">
          Click to apply swatches to: {hoveredZone}
        </div>
      )}

      {/* Bottom Floating Live Palette Summary */}
      <div className="absolute bottom-2.5 sm:bottom-3 left-2.5 sm:left-3 right-2.5 sm:right-auto bg-slate-900/90 backdrop-blur-md px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-2xl border border-white/10 text-white text-xs shadow-2xl max-w-[calc(100%-20px)] sm:max-w-sm pointer-events-auto">
        <div className="flex items-center justify-between gap-3 mb-1.5 pb-1 border-b border-white/10">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] text-amber-300 font-bold uppercase tracking-wider">
              3D Live Architectural Palette
            </span>
          </div>
          <span className="text-[9px] text-slate-300 bg-white/10 px-2 py-0.5 rounded-md font-mono">
            Click Surface to Select
          </span>
        </div>

        <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
          <div
            onClick={() => onSelectZone && onSelectZone('accentWall')}
            className={`cursor-pointer hover:text-amber-300 transition-colors flex items-center gap-1.5 truncate p-0.5 rounded ${
              selectedZone === 'accentWall' ? 'text-amber-300 font-bold' : ''
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full border border-white/20 shrink-0" style={{ backgroundColor: safeRoomColors.accentWall.hex }} />
            <span className="truncate">Accent: <strong>{safeRoomColors.accentWall.name}</strong></span>
          </div>
          <div
            onClick={() => onSelectZone && onSelectZone('mainWall')}
            className={`cursor-pointer hover:text-amber-300 transition-colors flex items-center gap-1.5 truncate p-0.5 rounded ${
              selectedZone === 'mainWall' ? 'text-amber-300 font-bold' : ''
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full border border-white/20 shrink-0" style={{ backgroundColor: safeRoomColors.mainWall.hex }} />
            <span className="truncate">Walls: <strong>{safeRoomColors.mainWall.name}</strong></span>
          </div>
          <div
            onClick={() => onSelectZone && onSelectZone('ceiling')}
            className={`cursor-pointer hover:text-amber-300 transition-colors flex items-center gap-1.5 truncate p-0.5 rounded ${
              selectedZone === 'ceiling' ? 'text-amber-300 font-bold' : ''
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full border border-white/20 shrink-0" style={{ backgroundColor: safeRoomColors.ceiling.hex }} />
            <span className="truncate">Ceiling: <strong>{safeRoomColors.ceiling.name}</strong></span>
          </div>
          <div
            onClick={() => onSelectZone && onSelectZone('trim')}
            className={`cursor-pointer hover:text-amber-300 transition-colors flex items-center gap-1.5 truncate p-0.5 rounded ${
              selectedZone === 'trim' ? 'text-amber-300 font-bold' : ''
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full border border-white/20 shrink-0" style={{ backgroundColor: safeRoomColors.trim.hex }} />
            <span className="truncate">Trim: <strong>{safeRoomColors.trim.name}</strong></span>
          </div>
        </div>
      </div>

      {/* Bottom Right 3D Orbit Help Hint */}
      <div className="absolute bottom-3 right-3 hidden sm:flex items-center gap-1.5 bg-black/60 backdrop-blur-xs text-[10px] text-slate-300 px-2.5 py-1 rounded-xl border border-white/5 pointer-events-none">
        <span>🖱️ Drag to orbit 3D • Scroll to zoom • Click wall to select zone</span>
      </div>
    </div>
  );
};

export default ThreeRoomVisualizer;
