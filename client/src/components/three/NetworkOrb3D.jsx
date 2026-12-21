import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * Second Signature 3D Scene (PeachWeb bioluminescent centerpiece inspiration).
 * Renders an organic undulating wave-sphere + luminous Mint/Lavender constellation shell.
 */
export function NetworkOrb3D({ className = '' }) {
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
    const height = container.clientHeight || 420;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 40);
    camera.position.set(0, 0, 5.4);

    const ambient = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambient);
    const pointMint = new THREE.PointLight(0x9de8c8, 3.0, 14);
    pointMint.position.set(3, 2, 4);
    scene.add(pointMint);
    const pointLav = new THREE.PointLight(0xa99bff, 2.5, 14);
    pointLav.position.set(-3, -2, 3);
    scene.add(pointLav);

    const geometries = [];
    const materials = [];

    const group = new THREE.Group();
    scene.add(group);

    // Undulating organic bioluminescent inner shell
    const coreGeo = new THREE.IcosahedronGeometry(1.42, 4);
    geometries.push(coreGeo);
    const basePositions = Float32Array.from(coreGeo.attributes.position.array);

    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x142d28,
      emissive: 0x19a987,
      emissiveIntensity: 0.42,
      wireframe: true,
      transparent: true,
      opacity: 0.46,
    });
    materials.push(coreMat);
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    group.add(coreMesh);

    // Luminous point-cloud constellation shell
    const shellGeo = new THREE.IcosahedronGeometry(1.56, 3);
    geometries.push(shellGeo);
    const shellMat = new THREE.PointsMaterial({
      color: 0x9de8c8,
      size: 0.048,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    materials.push(shellMat);
    const shellPoints = new THREE.Points(shellGeo, shellMat);
    group.add(shellPoints);

    // Flowing orbital filaments
    const filamentColors = [0x9de8c8, 0xa99bff, 0x19a987];
    const filaments = filamentColors.map((color, idx) => {
      const fGeo = new THREE.TorusGeometry(2.05 + idx * 0.22, 0.011, 8, 100);
      geometries.push(fGeo);
      const fMat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.42 - idx * 0.08,
      });
      materials.push(fMat);
      const mesh = new THREE.Mesh(fGeo, fMat);
      mesh.rotation.x = 0.7 + idx * 0.55;
      mesh.rotation.y = idx * 0.8;
      group.add(mesh);
      return mesh;
    });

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
      const h = container.clientHeight || 420;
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
      const posAttr = coreGeo.attributes.position;
      for (let i = 0; i < posAttr.count; i += 1) {
        const bx = basePositions[i * 3];
        const by = basePositions[i * 3 + 1];
        const bz = basePositions[i * 3 + 2];
        const wave = 1 + Math.sin(bx * 2.1 + t * 1.4) * Math.cos(by * 2.3 + t * 1.1) * 0.085;
        posAttr.setXYZ(i, bx * wave, by * wave, bz * wave);
      }
      posAttr.needsUpdate = true;

      group.rotation.y = t * 0.25 + pointer.x * 0.45;
      group.rotation.x = Math.sin(t * 0.18) * 0.18 + pointer.y * 0.35;

      shellPoints.rotation.y = -t * 0.14;
      filaments.forEach((f, idx) => {
        f.rotation.z = t * (idx % 2 === 0 ? 0.3 : -0.24);
      });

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
      className={`relative flex h-[340px] w-full items-center justify-center sm:h-[420px] ${className}`}
    >
      <div className="pointer-events-none absolute h-[280px] w-[280px] rounded-full bg-[#19A987]/22 blur-[90px]" />
      <div className="pointer-events-none absolute h-[210px] w-[210px] rounded-full bg-[#A99BFF]/18 blur-[80px]" />
      {fallback && (
        <div className="h-56 w-56 rounded-full border border-[#9DE8C8]/35 bg-gradient-to-br from-[#142D28] via-[#19A987]/30 to-[#A99BFF]/30 shadow-[0_0_60px_rgba(25,169,135,0.28)]" />
      )}
    </div>
  );
}

export default NetworkOrb3D;
