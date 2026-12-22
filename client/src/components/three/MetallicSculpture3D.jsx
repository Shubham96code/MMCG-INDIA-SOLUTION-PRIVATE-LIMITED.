import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * ARBOR-inspired bespoke metallic Champagne Gold, Warm Ivory Travertine,
 * and Cast Crystal architectural 3D sculpture centerpiece for MMCG.
 *
 * - Uses THREE.RoomEnvironment + PMREMGenerator for bright museum-studio HDR reflections
 *   so Champagne Gold (#C6A96B) gleams luxuriously on white/ivory surfaces.
 * - Cantilevered stepped architectural platforms + curved ribbon channels radiating
 *   across 3 interlocking tiers (Students, Colleges, Corporates).
 * - Floating faceted crystal & gold prism suspended at upper-right.
 * - Subtle grounded stone/acrylic cylinders at lower-left corner echoing the studio plinth.
 * - Damped mouse-responsive parallax, IntersectionObserver offscreen pause, reduced-motion
 *   static render, clean GPU disposal, and graceful non-WebGL fallback.
 */
export function MetallicSculpture3D({ className = '' }) {
  const containerRef = useRef(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallback(true);
      return undefined;
    }

    const width = container.clientWidth || 920;
    const height = container.clientHeight || 460;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Bright museum-studio HDR environment for realistic Champagne Gold reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);
    camera.position.set(0, 1.35, 8.6);
    camera.lookAt(0, 0.1, 0);

    // Sunlit architectural studio lighting
    const hemi = new THREE.HemisphereLight(0xffffff, 0xeae5d8, 1.15);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfffaf0, 2.2);
    keyLight.position.set(5.5, 8.5, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 25;
    keyLight.shadow.radius = 5;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xeef5f2, 1.1);
    rimLight.position.set(-6, 3.5, -4);
    scene.add(rimLight);

    const goldBounce = new THREE.PointLight(0xe7cfa0, 1.4, 16);
    goldBounce.position.set(2.5, -1.5, 3.2);
    scene.add(goldBounce);

    const geometries = [];
    const materials = [];
    const trackGeo = (g) => {
      geometries.push(g);
      return g;
    };
    const trackMat = (m) => {
      materials.push(m);
      return m;
    };

    // Signature Materials
    const goldMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xd4b97c,
        metalness: 0.94,
        roughness: 0.18,
        clearcoat: 0.65,
        clearcoatRoughness: 0.14,
        envMapIntensity: 1.4,
      })
    );

    const ivoryStoneMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf4efe3,
        roughness: 0.68,
        metalness: 0.05,
        envMapIntensity: 0.85,
      })
    );

    const crystalMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xfcfbf8,
        transmission: 0.68,
        transparent: true,
        opacity: 0.72,
        roughness: 0.07,
        metalness: 0.05,
        ior: 1.48,
        thickness: 0.65,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        envMapIntensity: 1.6,
      })
    );

    const forestAccentMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x183b35,
        metalness: 0.45,
        roughness: 0.24,
        clearcoat: 0.8,
        envMapIntensity: 1.15,
      })
    );

    const sculpture = new THREE.Group();
    sculpture.position.set(0, 0.25, 0);
    sculpture.rotation.set(0.18, -0.38, 0);
    scene.add(sculpture);

    // Central interlocking architectural base pedestal (stepped stone + gold trim)
    const baseStone = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.55, 0.22, 1.55)), ivoryStoneMat);
    baseStone.position.set(0, -1.05, 0);
    baseStone.castShadow = true;
    baseStone.receiveShadow = true;
    sculpture.add(baseStone);

    const baseGoldTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.62, 0.04, 1.62)), goldMat);
    baseGoldTrim.position.set(0, -0.92, 0);
    sculpture.add(baseGoldTrim);

    // Central brushed Champagne Gold core spine with subtle Forest inlay
    const corePillar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 2.35, 0.46)), goldMat);
    corePillar.position.set(0, 0.25, 0);
    corePillar.castShadow = true;
    sculpture.add(corePillar);

    const forestInlay = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.5, 1.85, 0.14)), forestAccentMat);
    forestInlay.position.set(0, 0.22, 0);
    sculpture.add(forestInlay);

    // 4 Sculptural Cantilevered Ribs (Smooth L-curved architectural extrusions matching ARBOR)
    const ribShape = new THREE.Shape();
    ribShape.moveTo(0, -0.14);
    ribShape.lineTo(1.25, -0.14);
    ribShape.quadraticCurveTo(1.62, -0.14, 1.62, 0.24);
    ribShape.lineTo(1.62, 1.55);
    ribShape.lineTo(1.36, 1.55);
    ribShape.lineTo(1.36, 0.34);
    ribShape.quadraticCurveTo(1.36, 0.12, 1.12, 0.12);
    ribShape.lineTo(0, 0.12);
    ribShape.closePath();

    const ribGeo = trackGeo(
      new THREE.ExtrudeGeometry(ribShape, {
        depth: 0.42,
        bevelEnabled: true,
        bevelSegments: 4,
        steps: 1,
        bevelSize: 0.025,
        bevelThickness: 0.025,
      })
    );
    ribGeo.center();

    [0, 1, 2, 3].forEach((i) => {
      const mat = i % 2 === 0 ? crystalMat : goldMat;
      const rib = new THREE.Mesh(ribGeo, mat);
      const angle = (i * Math.PI) / 2 + Math.PI * 0.15;
      rib.rotation.y = angle;
      rib.rotation.z = Math.PI;
      const r = 0.85;
      rib.position.set(Math.cos(angle) * r, 0.2 + (i % 2) * 0.18, -Math.sin(angle) * r);
      rib.castShadow = true;
      sculpture.add(rib);
    });

    // 6 Cantilevered Floating Stepped Terraces (Travertine + Gold edge plates)
    const terraceConfigs = [
      { pos: [-1.85, 0.05, 0.72], size: [1.75, 0.2, 0.88], mat: ivoryStoneMat },
      { pos: [1.92, -0.35, 0.65], size: [1.85, 0.2, 0.92], mat: ivoryStoneMat },
      { pos: [-1.35, -0.62, -0.82], size: [1.45, 0.18, 0.78], mat: crystalMat },
      { pos: [1.28, 0.56, -0.78], size: [1.42, 0.18, 0.82], mat: crystalMat },
      { pos: [0.05, 0.92, 0.95], size: [1.25, 0.14, 0.68], mat: goldMat },
      { pos: [-0.45, 1.38, -0.15], size: [1.1, 0.16, 0.64], mat: ivoryStoneMat },
    ];

    terraceConfigs.forEach((cfg) => {
      const slab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(...cfg.size)), cfg.mat);
      slab.position.set(...cfg.pos);
      slab.castShadow = true;
      slab.receiveShadow = true;
      sculpture.add(slab);

      if (cfg.mat === ivoryStoneMat) {
        const edge = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(cfg.size[0] + 0.02, 0.032, cfg.size[2] + 0.02)),
          goldMat
        );
        edge.position.set(cfg.pos[0], cfg.pos[1] + cfg.size[1] / 2 + 0.014, cfg.pos[2]);
        sculpture.add(edge);
      }
    });

    // Subtle floating gold architectural crown halo
    const crownHalo = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.75, 0.016, 12, 96)),
      goldMat
    );
    crownHalo.rotation.x = Math.PI * 0.44;
    crownHalo.rotation.y = 0.22;
    crownHalo.position.set(0, 0.55, 0);
    sculpture.add(crownHalo);

    // Upper-Right Floating Faceted Crystal & Gold Prism (ARBOR Hero Signature!)
    const prismGroup = new THREE.Group();
    prismGroup.position.set(width >= 768 ? 3.55 : 2.1, 1.55, 0.55);
    scene.add(prismGroup);

    const crystalPrism = new THREE.Mesh(
      trackGeo(new THREE.OctahedronGeometry(0.68, 0)),
      crystalMat
    );
    crystalPrism.scale.set(0.9, 1.25, 0.9);
    prismGroup.add(crystalPrism);

    const prismGoldEdge = new THREE.Mesh(
      trackGeo(new THREE.OctahedronGeometry(0.7, 0)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xc6a96b,
          wireframe: true,
          transparent: true,
          opacity: 0.72,
        })
      )
    );
    prismGoldEdge.scale.set(0.9, 1.25, 0.9);
    prismGroup.add(prismGoldEdge);

    // Minimalist Studio Ground Shadow Plane
    const shadowPlane = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(18, 12)),
      trackMat(new THREE.ShadowMaterial({ opacity: 0.08 }))
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.6;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    // Lower-left sculptural stone & crystal cylinder plinth pair (subtle studio detail)
    if (width >= 900) {
      const cylStone = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.42, 0.42, 0.85, 36)),
        ivoryStoneMat
      );
      cylStone.position.set(-4.15, -1.18, 0.25);
      cylStone.castShadow = true;
      cylStone.receiveShadow = true;
      scene.add(cylStone);

      const cylFluted = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.28, 0.28, 1.15, 16)),
        crystalMat
      );
      cylFluted.position.set(-3.65, -1.03, -0.35);
      scene.add(cylFluted);

      const cylRing = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.425, 0.014, 8, 48)),
        goldMat
      );
      cylRing.rotation.x = Math.PI / 2;
      cylRing.position.set(-4.15, -0.76, 0.25);
      scene.add(cylRing);
    }

    // Damped pointer parallax
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let isVisible = true;
    let rafId = null;

    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.tx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.ty = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    };

    const onResize = () => {
      const w = container.clientWidth || 920;
      const h = container.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      prismGroup.position.x = w >= 768 ? 3.55 : 2.1;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              isVisible = entry.isIntersecting;
            },
            { threshold: 0.01 }
          )
        : null;
    observer?.observe(container);

    const draw = (t) => {
      pointer.x += (pointer.tx - pointer.x) * 0.055;
      pointer.y += (pointer.ty - pointer.y) * 0.055;

      // Gentle architectural levitation & mouse-responsive orbit
      sculpture.position.y = 0.25 + Math.sin(t * 0.65) * 0.07;
      sculpture.rotation.y = -0.38 + Math.sin(t * 0.28) * 0.14 + pointer.x * 0.36;
      sculpture.rotation.x = 0.18 + Math.cos(t * 0.24) * 0.04 - pointer.y * 0.18;

      crownHalo.rotation.z = t * 0.18;

      prismGroup.position.y = 1.55 + Math.sin(t * 0.9 + 1.2) * 0.14;
      prismGroup.rotation.y = t * 0.45 + pointer.x * 0.55;
      prismGroup.rotation.x = t * 0.25 - pointer.y * 0.4;

      camera.position.x += (pointer.x * 0.45 - camera.position.x) * 0.045;
      camera.position.y += (1.35 + pointer.y * 0.22 - camera.position.y) * 0.045;
      camera.lookAt(0, 0.1, 0);

      renderer.render(scene, camera);
    };

    if (prefersReduced) {
      draw(0.4);
    } else {
      const start = performance.now();
      const tick = (now) => {
        rafId = window.requestAnimationFrame(tick);
        if (!isVisible) return;
        draw((now - start) * 0.001);
      };
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`relative h-[320px] w-full sm:h-[400px] lg:h-[450px] ${className}`}
    >
      {fallback && (
        <div className="flex h-full w-full items-center justify-center">
          <div className="relative h-48 w-48 rotate-12 border border-[#C6A96B] bg-gradient-to-br from-white via-[#F7F5EF] to-[#E9DFC9] shadow-[0_24px_60px_rgba(37,41,37,0.12)] sm:h-60 sm:w-60">
            <div className="absolute inset-4 -rotate-6 border border-[#183B35]/25 bg-white/70" />
            <div className="absolute inset-10 rotate-45 border border-[#C6A96B]" />
          </div>
        </div>
      )}
    </div>
  );
}

export default MetallicSculpture3D;
