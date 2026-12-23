"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { useMoodTunes } from "@/context/MoodTunesContext";
import { MOOD_MAP } from "@/lib/moods";

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function Hero3DScene() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { activeMood } = useMoodTunes();
  const accentColorRef = useRef<string>("#1db954");

  useEffect(() => {
    accentColorRef.current = activeMood
      ? MOOD_MAP[activeMood].accent
      : "#1db954";
  }, [activeMood]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x09090b, 0.055);

    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      50
    );
    camera.position.set(0.15, 2.35, 7.6);
    camera.lookAt(0.35, 1.0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xd4d4d8, 0.65);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.6);
    keyLight.position.set(-3, 7, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x1db954, 4.5, 14);
    rimLight.position.set(2.0, 2.2, 1.6);
    scene.add(rimLight);

    const backLight = new THREE.PointLight(0x6366f1, 2.2, 16);
    backLight.position.set(-3.5, 3.0, -2.5);
    scene.add(backLight);

    // Floor
    const floorGeo = new THREE.CircleGeometry(14, 64);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x0d0d12,
      roughness: 0.72,
      metalness: 0.25,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Subtle floor ring under music box
    const floorRingGeo = new THREE.RingGeometry(1.15, 1.22, 48);
    const floorRingMat = new THREE.MeshBasicMaterial({
      color: 0x1db954,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
    });
    const floorRing = new THREE.Mesh(floorRingGeo, floorRingMat);
    floorRing.rotation.x = -Math.PI / 2;
    floorRing.position.set(1.95, 0.01, 0);
    scene.add(floorRing);

    // Disc Stand (left-center)
    const standPos = new THREE.Vector3(-0.35, 0, 0.45);
    const standGroup = new THREE.Group();
    standGroup.position.copy(standPos);

    const standBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.38, 0.08, 24),
      new THREE.MeshStandardMaterial({ color: 0x27272f, metalness: 0.6, roughness: 0.3 })
    );
    standBase.position.y = 0.04;
    standBase.castShadow = true;
    standGroup.add(standBase);

    const standPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.06, 0.78, 16),
      new THREE.MeshStandardMaterial({ color: 0x3f3f46, metalness: 0.7, roughness: 0.25 })
    );
    standPole.position.y = 0.43;
    standPole.castShadow = true;
    standGroup.add(standPole);

    const standTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.3, 0.06, 24),
      new THREE.MeshStandardMaterial({ color: 0x27272f, metalness: 0.5, roughness: 0.35 })
    );
    standTop.position.y = 0.84;
    standTop.receiveShadow = true;
    standGroup.add(standTop);
    scene.add(standGroup);

    // Music Box / Turntable (right)
    const boxPos = new THREE.Vector3(1.95, 0, 0);
    const musicBox = new THREE.Group();
    musicBox.position.copy(boxPos);

    const cabinetMat = new THREE.MeshStandardMaterial({
      color: 0x18181f,
      roughness: 0.38,
      metalness: 0.45,
    });
    const cabinet = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 1.12, 1.18),
      cabinetMat
    );
    cabinet.position.y = 0.56;
    cabinet.castShadow = true;
    cabinet.receiveShadow = true;
    musicBox.add(cabinet);

    // Glowing speaker ring on front of music box
    const speakerMat = new THREE.MeshStandardMaterial({
      color: 0x1db954,
      emissive: 0x1db954,
      emissiveIntensity: 0.8,
      roughness: 0.3,
    });
    const speakerRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.3, 0.045, 16, 40),
      speakerMat
    );
    speakerRing.position.set(0, 0.56, 0.6);
    musicBox.add(speakerRing);

    const speakerCone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.14, 0.08, 24),
      new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.6 })
    );
    speakerCone.rotation.x = Math.PI / 2;
    speakerCone.position.set(0, 0.56, 0.57);
    musicBox.add(speakerCone);

    // Turntable platter
    const platter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.46, 0.05, 32),
      new THREE.MeshStandardMaterial({ color: 0x2e2e38, metalness: 0.8, roughness: 0.2 })
    );
    platter.position.set(-0.06, 1.145, 0.02);
    musicBox.add(platter);

    const spindle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 0.08, 12),
      new THREE.MeshStandardMaterial({ color: 0xe4e4e7, metalness: 0.9, roughness: 0.1 })
    );
    spindle.position.set(-0.06, 1.18, 0.02);
    musicBox.add(spindle);

    // Tonearm
    const tonearmPivot = new THREE.Group();
    tonearmPivot.position.set(0.55, 1.17, -0.35);
    const tonearmBar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.62, 10),
      new THREE.MeshStandardMaterial({ color: 0xd4d4d8, metalness: 0.85, roughness: 0.15 })
    );
    tonearmBar.rotation.x = Math.PI / 2;
    tonearmBar.position.z = 0.28;
    tonearmPivot.add(tonearmBar);
    musicBox.add(tonearmPivot);

    // Hinged lid
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 1.12, -0.58);
    const lidMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.06, 1.14),
      new THREE.MeshStandardMaterial({
        color: 0x272733,
        transparent: true,
        opacity: 0.52,
        roughness: 0.15,
        metalness: 0.3,
      })
    );
    lidMesh.position.set(0, 0.05, 0.57);
    lidPivot.add(lidMesh);
    musicBox.add(lidPivot);
    scene.add(musicBox);

    // Vinyl Music Disc
    const discGroup = new THREE.Group();
    const vinylMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.36, 0.025, 36),
      new THREE.MeshStandardMaterial({
        color: 0x09090b,
        roughness: 0.25,
        metalness: 0.65,
      })
    );
    vinylMesh.castShadow = true;
    discGroup.add(vinylMesh);

    const discLabelMat = new THREE.MeshStandardMaterial({
      color: 0x1db954,
      emissive: 0x1db954,
      emissiveIntensity: 0.45,
      roughness: 0.35,
    });
    const discLabel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.13, 0.03, 24),
      discLabelMat
    );
    discGroup.add(discLabel);
    scene.add(discGroup);

    // Stylized 3D Character (The Man)
    const character = new THREE.Group();
    const bodyPivot = new THREE.Group();
    character.add(bodyPivot);

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.65 });
    const jacketMat = new THREE.MeshStandardMaterial({ color: 0x272734, roughness: 0.55 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x14141b, roughness: 0.7 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0xe4e4e7, roughness: 0.4 });
    const headphoneMat = new THREE.MeshStandardMaterial({
      color: 0x1db954,
      emissive: 0x1db954,
      emissiveIntensity: 0.35,
      roughness: 0.3,
    });

    // Torso
    const torso = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.62, 0.26),
      jacketMat
    );
    torso.position.y = 1.18;
    torso.castShadow = true;
    bodyPivot.add(torso);

    // Head + Headphones
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.66, 0);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 20, 20), skinMat);
    head.castShadow = true;
    headGroup.add(head);

    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.198, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
      new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.8 })
    );
    hair.position.y = 0.02;
    headGroup.add(hair);

    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.21, 0.022, 10, 24, Math.PI),
      headphoneMat
    );
    band.rotation.y = Math.PI / 2;
    headGroup.add(band);

    const cupL = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.04, 16),
      headphoneMat
    );
    cupL.rotation.x = Math.PI / 2;
    cupL.position.set(0, 0, 0.2);
    headGroup.add(cupL);

    const cupR = cupL.clone();
    cupR.position.set(0, 0, -0.2);
    headGroup.add(cupR);
    bodyPivot.add(headGroup);

    // Legs
    const createLeg = (zOffset: number) => {
      const hip = new THREE.Group();
      hip.position.set(0, 0.88, zOffset);
      const legMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.78, 0.16),
        pantsMat
      );
      legMesh.position.y = -0.39;
      legMesh.castShadow = true;
      hip.add(legMesh);

      const shoe = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.1, 0.17),
        shoeMat
      );
      shoe.position.set(0.04, -0.82, 0);
      shoe.castShadow = true;
      hip.add(shoe);
      bodyPivot.add(hip);
      return hip;
    };

    const leftLeg = createLeg(-0.11);
    const rightLeg = createLeg(0.11);

    // Arms
    const createArm = (zOffset: number) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(0, 1.44, zOffset);
      const armMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.56, 0.14),
        jacketMat
      );
      armMesh.position.y = -0.25;
      armMesh.castShadow = true;
      shoulder.add(armMesh);

      const hand = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 12, 12),
        skinMat
      );
      hand.position.y = -0.56;
      shoulder.add(hand);

      const handAnchor = new THREE.Object3D();
      handAnchor.position.set(0.08, -0.58, 0);
      shoulder.add(handAnchor);

      bodyPivot.add(shoulder);
      return { shoulder, handAnchor };
    };

    const leftArm = createArm(-0.3);
    const rightArm = createArm(0.3);
    scene.add(character);

    // Floating musical particles
    const noteParticles: {
      mesh: THREE.Mesh;
      phase: number;
      speed: number;
      radius: number;
    }[] = [];
    const noteGeo = new THREE.SphereGeometry(0.055, 12, 12);
    const noteMat = new THREE.MeshStandardMaterial({
      color: 0x1db954,
      emissive: 0x1db954,
      emissiveIntensity: 1.2,
      transparent: true,
      opacity: 0,
    });

    for (let i = 0; i < 8; i++) {
      const mesh = new THREE.Mesh(noteGeo, noteMat);
      mesh.position.set(1.95, 1.25, 0);
      scene.add(mesh);
      noteParticles.push({
        mesh,
        phase: i * 0.85,
        speed: 0.7 + (i % 3) * 0.2,
        radius: 0.2 + (i % 4) * 0.12,
      });
    }

    const handWorldPos = new THREE.Vector3();
    const standWorldPos = new THREE.Vector3(standPos.x, 0.89, standPos.z);
    const platterWorldPos = new THREE.Vector3(
      boxPos.x - 0.06,
      1.19,
      boxPos.z + 0.02
    );

    const LOOP_DURATION = 9.5;
    const startTime = performance.now();
    let rafId = 0;
    let discSpinAngle = 0;
    let lastTime = startTime;

    const applyAnimationFrame = (t: number, dt: number) => {
      // Update accent color smoothly
      const targetColor = new THREE.Color(accentColorRef.current);
      rimLight.color.lerp(targetColor, 0.1);
      floorRingMat.color.lerp(targetColor, 0.1);
      speakerMat.color.lerp(targetColor, 0.1);
      speakerMat.emissive.lerp(targetColor, 0.1);
      discLabelMat.color.lerp(targetColor, 0.1);
      discLabelMat.emissive.lerp(targetColor, 0.1);
      headphoneMat.color.lerp(targetColor, 0.1);
      headphoneMat.emissive.lerp(targetColor, 0.1);
      noteMat.color.lerp(targetColor, 0.1);
      noteMat.emissive.lerp(targetColor, 0.1);

      // Reset default poses
      let charX = -4.6;
      const charZ = 0;
      let charYaw = 0;
      let bodyPitch = 0;
      let bodyBob = 0;
      let walkPhase = 0;
      let walkAmp = 0;
      let rightArmPitch = 0;
      let rightArmRoll = 0;
      const leftArmPitch = 0;
      let headNod = 0;
      let lidAngle = 0;
      let tonearmYaw = 0;
      let isPlaying = false;

      if (t < 2.8) {
        // Phase 1: Walking in from left
        const p = smoothstep(0, 2.8, t);
        charX = lerp(-4.6, -1.15, p);
        walkPhase = t * 7.5;
        walkAmp = 0.58 * (1 - smoothstep(2.4, 2.8, t));
        bodyBob = Math.abs(Math.sin(walkPhase)) * 0.045 * walkAmp;
      } else if (t < 4.3) {
        // Phase 2: Reach and pick up disc from stand
        charX = -1.15;
        const reach = smoothstep(2.8, 3.55, t);
        const lift = smoothstep(3.55, 4.3, t);
        charYaw = lerp(0, -0.35, reach) * (1 - lift * 0.6);
        bodyPitch = lerp(0, 0.36, reach) * (1 - lift);
        rightArmPitch = lerp(0, 1.05, reach) * (1 - lift) + lift * 0.55;
        rightArmRoll = lerp(0, -0.2, reach);
      } else if (t < 5.4) {
        // Phase 3a: Walk to music box holding disc
        const p = smoothstep(4.3, 5.4, t);
        charX = lerp(-1.15, 0.85, p);
        charYaw = lerp(-0.14, 0, p);
        walkPhase = t * 7.2;
        walkAmp = 0.45 * Math.sin(p * Math.PI);
        bodyBob = Math.abs(Math.sin(walkPhase)) * 0.035;
        rightArmPitch = 0.65;
        lidAngle = -0.88 * p;
      } else if (t < 6.25) {
        // Phase 3b: Put disc into music box
        charX = 0.85;
        const place = smoothstep(5.4, 6.25, t);
        bodyPitch = lerp(0, 0.25, Math.sin(place * Math.PI));
        rightArmPitch = lerp(0.65, 1.15, Math.sin(place * Math.PI * 0.85));
        lidAngle = -0.88;
      } else {
        // Phase 4: Close lid, spin disc, vibe to music
        const settle = smoothstep(6.25, 7.0, t);
        const exit = smoothstep(8.7, 9.5, t);
        charX = lerp(0.85, 0.35, settle) - exit * 4.95;
        charYaw = lerp(0, -Math.PI / 2.2, settle) * (1 - exit) + exit * -Math.PI;
        if (exit > 0.02) {
          walkPhase = t * 7.5;
          walkAmp = 0.55 * exit;
          bodyBob = Math.abs(Math.sin(walkPhase)) * 0.04;
        } else {
          headNod = Math.sin(t * 9.0) * 0.09;
        }
        rightArmPitch = lerp(0.65, 0, settle);
        lidAngle = lerp(-0.88, 0, smoothstep(6.25, 6.85, t));
        tonearmYaw = lerp(0, 0.48, smoothstep(6.7, 7.2, t)) * (1 - exit);
        isPlaying = t < 9.1;
      }

      character.position.set(charX, bodyBob, charZ);
      character.rotation.y = charYaw;
      bodyPivot.rotation.z = -bodyPitch;

      leftLeg.rotation.z = Math.sin(walkPhase) * walkAmp;
      rightLeg.rotation.z = -Math.sin(walkPhase) * walkAmp;
      leftArm.shoulder.rotation.z = -Math.sin(walkPhase) * walkAmp * 0.85 + leftArmPitch;
      rightArm.shoulder.rotation.z =
        Math.sin(walkPhase) * walkAmp * 0.85 + rightArmPitch;
      rightArm.shoulder.rotation.x = rightArmRoll;
      headGroup.rotation.z = headNod;

      lidPivot.rotation.x = lidAngle;
      tonearmPivot.rotation.y = tonearmYaw;

      character.updateMatrixWorld(true);
      rightArm.handAnchor.getWorldPosition(handWorldPos);

      // Disc placement
      if (t < 3.55) {
        discGroup.position.copy(standWorldPos);
        discGroup.rotation.set(0, 0, 0);
      } else if (t < 5.9) {
        discGroup.position.copy(handWorldPos);
        discGroup.rotation.set(0.2, 0, -0.35);
      } else if (t < 6.2) {
        const drop = smoothstep(5.9, 6.2, t);
        discGroup.position.lerpVectors(handWorldPos, platterWorldPos, drop);
        discGroup.rotation.set(lerp(0.2, 0, drop), 0, lerp(-0.35, 0, drop));
      } else {
        discGroup.position.copy(platterWorldPos);
        if (isPlaying) {
          discSpinAngle += dt * 4.5;
        }
        discGroup.rotation.set(0, discSpinAngle, 0);
      }

      // Music box glow & floating notes when playing
      const pulse = isPlaying ? 0.5 + 0.5 * Math.sin(t * 10) : 0;
      speakerMat.emissiveIntensity = isPlaying ? 0.85 + pulse * 0.8 : 0.35;
      rimLight.intensity = isPlaying ? 4.5 + pulse * 2.5 : 2.8;
      noteMat.opacity = isPlaying ? 0.78 : 0;

      for (const p of noteParticles) {
        if (!isPlaying) {
          p.mesh.visible = false;
          continue;
        }
        p.mesh.visible = true;
        const age = ((t - 6.2) * p.speed + p.phase) % 2.4;
        const norm = age / 2.4;
        p.mesh.position.set(
          boxPos.x + Math.cos(age * 2.6 + p.phase) * p.radius,
          1.25 + norm * 1.9,
          boxPos.z + Math.sin(age * 2.6 + p.phase) * p.radius
        );
        const s = Math.sin(norm * Math.PI);
        p.mesh.scale.setScalar(0.5 + s * 0.8);
      }
    };

    if (prefersReducedMotion) {
      applyAnimationFrame(7.5, 0);
      renderer.render(scene, camera);
    } else {
      const animate = (now: number) => {
        rafId = window.requestAnimationFrame(animate);
        if (document.hidden) {
          lastTime = now;
          return;
        }
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;
        const elapsed = ((now - startTime) / 1000) % LOOP_DURATION;
        applyAnimationFrame(elapsed, dt);
        renderer.render(scene, camera);
      };
      rafId = window.requestAnimationFrame(animate);
    }

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (rafId) window.cancelAnimationFrame(rafId);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-90"
    />
  );
}
