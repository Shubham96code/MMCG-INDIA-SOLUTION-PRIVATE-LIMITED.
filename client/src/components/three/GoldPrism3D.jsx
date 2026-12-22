import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Secondary Experimental Luxury 3D Artwork:
 * Interlocking brushed Champagne Gold orbital rings around a floating faceted crystal
 * octahedron & Forest Green architectural wireframe frame.
 */
export function GoldPrism3D({ className = '' }) {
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

    const width = container.clientWidth || 460;
    const height = container.clientHeight || 400;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 40);
    camera.position.set(0, 0.4, 5.8);

    const key = new THREE.DirectionalLight(0xfffaf0, 2.0);
    key.position.set(4, 6, 5);
    scene.add(key);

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

    const goldMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xd4b97c,
        metalness: 0.94,
        roughness: 0.16,
        clearcoat: 0.7,
        envMapIntensity: 1.5,
      })
    );

    const crystalMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transmission: 0.7,
        transparent: true,
        opacity: 0.76,
        roughness: 0.06,
        ior: 1.5,
        clearcoat: 1.0,
        envMapIntensity: 1.6,
      })
    );

    const forestMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x183b35,
        wireframe: true,
        transparent: true,
        opacity: 0.24,
      })
    );

    const group = new THREE.Group();
    scene.add(group);

    // Core faceted crystal octahedron
    const core = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.95, 0)), crystalMat);
    group.add(core);

    const coreEdges = new THREE.Mesh(
      trackGeo(new THREE.OctahedronGeometry(0.97, 0)),
      trackMat(new THREE.MeshBasicMaterial({ color: 0xc6a96b, wireframe: true, transparent: true, opacity: 0.75 }))
    );
    group.add(coreEdges);

    // Interlocking Champagne Gold gimbal rings
    const ring1 = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.48, 0.045, 24, 120)), goldMat);
    ring1.rotation.x = 0.65;
    group.add(ring1);

    const ring2 = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.85, 0.028, 20, 120)), goldMat);
    ring2.rotation.y = 0.8;
    ring2.rotation.x = -0.35;
    group.add(ring2);

    // Forest Green outer wireframe architectural frame
    const frame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.85, 2.85, 2.85)), forestMat);
    frame.rotation.set(0.45, 0.52, 0.12);
    group.add(frame);

    const pointer = { x: 0, y: 0 };
    let isVisible = true;
    let rafId = null;

    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    };

    const onResize = () => {
      const w = container.clientWidth || 460;
      const h = container.clientHeight || 400;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    container.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(([entry]) => {
            isVisible = entry.isIntersecting;
          })
        : null;
    observer?.observe(container);

    const draw = (t) => {
      group.rotation.y = t * 0.22 + pointer.x * 0.45;
      group.rotation.x = Math.sin(t * 0.18) * 0.12 - pointer.y * 0.32;

      core.rotation.y = -t * 0.35;
      coreEdges.rotation.y = -t * 0.35;
      ring1.rotation.z = t * 0.32;
      ring2.rotation.z = -t * 0.22;
      frame.rotation.y = 0.52 - t * 0.08;

      renderer.render(scene, camera);
    };

    if (prefersReduced) {
      draw(0.5);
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
      container.removeEventListener('pointermove', onPointerMove);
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
      className={`mmcg-studio-canvas relative flex h-[340px] w-full items-center justify-center border border-[#E5E1D8] sm:h-[400px] ${className}`}
    >
      <span className="pointer-events-none absolute left-3 top-2.5 font-mono text-[0.7rem] text-[#C6A96B]">+</span>
      <span className="pointer-events-none absolute right-3 top-2.5 font-mono text-[0.7rem] text-[#C6A96B]">+</span>
      <span className="pointer-events-none absolute bottom-2.5 left-3 font-mono text-[0.7rem] text-[#C6A96B]">+</span>
      <span className="pointer-events-none absolute bottom-2.5 right-3 font-mono text-[0.7rem] text-[#C6A96B]">+</span>
      {fallback && (
        <div className="h-44 w-44 rotate-45 border border-[#C6A96B] bg-white/80 shadow-[0_18px_45px_rgba(37,41,37,0.08)]" />
      )}
    </div>
  );
}

export default GoldPrism3D;
