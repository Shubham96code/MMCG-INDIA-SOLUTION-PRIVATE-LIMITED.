import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * Full-bleed interactive PeachWeb-inspired 3D Hero Stage.
 * Features:
 * - Sculpted iridescent Emerald/Forest TorusKnot centerpiece
 * - Rotating wireframe icosahedron cage in Mint (#9DE8C8)
 * - 4 floating translucent glass refraction spheres (Mint / Soft Lavender rim sheen)
 * - 3 orbiting geometric stakeholder nodes (Students, Colleges, Corporates)
 * - Ambient drifting particle field (~220 lightweight points)
 * - Pointer-reactive damped parallax & scroll-driven camera depth glide
 * - IntersectionObserver auto-pause offscreen, prefers-reduced-motion fallback, full GPU cleanup
 */
export function HeroScene3D({ className = '' }) {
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

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x101321, 0.048);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
    camera.position.set(0, 0.15, 7.6);

    // Atmospheric lighting
    const ambient = new THREE.AmbientLight(0xd8f5ec, 0.55);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0x9de8c8, 1.6);
    keyLight.position.set(4, 5, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xa99bff, 1.35);
    rimLight.position.set(-5, -2, 3);
    scene.add(rimLight);

    const cursorEmerald = new THREE.PointLight(0x19a987, 3.4, 16);
    cursorEmerald.position.set(1.5, 1, 3.5);
    scene.add(cursorEmerald);

    const cursorLavender = new THREE.PointLight(0xa99bff, 2.2, 14);
    cursorLavender.position.set(-2.5, -1.2, 2.8);
    scene.add(cursorLavender);

    // Track disposable resources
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

    const masterGroup = new THREE.Group();
    // Slight rightward bias on desktop so bold left hero headline stays airy
    masterGroup.position.x = width >= 1024 ? 1.55 : 0;
    masterGroup.position.y = width >= 1024 ? 0.15 : 0.65;
    scene.add(masterGroup);

    // 1. Sculpted Iridescent Emerald-Forest TorusKnot Core
    const knotGeo = trackGeo(new THREE.TorusKnotGeometry(1.18, 0.36, 160, 28, 2, 3));
    const knotMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x19a987,
        emissive: 0x0b4034,
        emissiveIntensity: 0.72,
        metalness: 0.38,
        roughness: 0.16,
        clearcoat: 1.0,
        clearcoatRoughness: 0.12,
        iridescence: 0.65,
        iridescenceIOR: 1.35,
      })
    );
    const knotMesh = new THREE.Mesh(knotGeo, knotMat);
    masterGroup.add(knotMesh);

    // 2. Wireframe Icosahedron Cage (Mint)
    const cageGeo = trackGeo(new THREE.IcosahedronGeometry(2.35, 1));
    const cageMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x9de8c8,
        wireframe: true,
        transparent: true,
        opacity: 0.22,
      })
    );
    const cageMesh = new THREE.Mesh(cageGeo, cageMat);
    masterGroup.add(cageMesh);

    // Subtle orbital rings
    const ringGeo1 = trackGeo(new THREE.TorusGeometry(2.95, 0.012, 8, 120));
    const ringMat1 = trackMat(
      new THREE.MeshBasicMaterial({ color: 0x9de8c8, transparent: true, opacity: 0.26 })
    );
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.x = Math.PI * 0.42;
    ring1.rotation.y = 0.28;
    masterGroup.add(ring1);

    const ringGeo2 = trackGeo(new THREE.TorusGeometry(3.45, 0.01, 8, 120));
    const ringMat2 = trackMat(
      new THREE.MeshBasicMaterial({ color: 0xa99bff, transparent: true, opacity: 0.22 })
    );
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.x = Math.PI * 0.62;
    ring2.rotation.z = -0.35;
    masterGroup.add(ring2);

    // 3. 4 Floating Translucent Glass Refraction Orbs (PeachWeb signature)
    const orbConfigs = [
      { radius: 0.56, pos: [-2.6, 1.35, 1.1], color: 0x9de8c8, emissive: 0x142d28, speed: 0.7, phase: 0.0 },
      { radius: 0.42, pos: [2.45, -1.25, 1.4], color: 0xa99bff, emissive: 0x261f4e, speed: 0.9, phase: 1.5 },
      { radius: 0.34, pos: [-1.85, -1.55, 0.4], color: 0x19a987, emissive: 0x0b3a2e, speed: 0.8, phase: 2.8 },
      { radius: 0.48, pos: [2.15, 1.75, -0.8], color: 0xc8beff, emissive: 0x1e193d, speed: 0.6, phase: 4.1 },
    ];
    const orbMeshes = orbConfigs.map((cfg) => {
      const g = trackGeo(new THREE.SphereGeometry(cfg.radius, 36, 36));
      const m = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: cfg.color,
          emissive: cfg.emissive,
          emissiveIntensity: 0.45,
          transparent: true,
          opacity: 0.42,
          roughness: 0.06,
          metalness: 0.1,
          clearcoat: 1.0,
          clearcoatRoughness: 0.05,
        })
      );
      const mesh = new THREE.Mesh(g, m);
      mesh.position.set(...cfg.pos);
      masterGroup.add(mesh);
      return { mesh, cfg };
    });

    // 4. 3 Orbiting Career-Growth Stakeholder Nodes (Students, Colleges, Corporates)
    const nodeGeo = trackGeo(new THREE.OctahedronGeometry(0.18, 0));
    const nodeColors = [0x9de8c8, 0x19a987, 0xa99bff];
    const stakeholderNodes = nodeColors.map((col, i) => {
      const m = trackMat(
        new THREE.MeshStandardMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 0.75,
          roughness: 0.25,
          metalness: 0.6,
        })
      );
      const mesh = new THREE.Mesh(nodeGeo, m);
      masterGroup.add(mesh);
      return { mesh, angle: (i * Math.PI * 2) / 3, radius: i === 2 ? 3.45 : 2.95, tilt: i * 0.42 };
    });

    // 5. Lightweight Ambient Talent Particle Field (~220 points)
    const particleCount = 220;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const cMint = new THREE.Color(0x9de8c8);
    const cLav = new THREE.Color(0xa99bff);
    const cEm = new THREE.Color(0x19a987);

    for (let i = 0; i < particleCount; i += 1) {
      const spread = 14;
      positions[i * 3] = (Math.random() - 0.5) * spread;
      positions[i * 3 + 1] = (Math.random() - 0.5) * (spread * 0.65);
      positions[i * 3 + 2] = (Math.random() - 0.5) * 9 - 1.5;

      const pick = i % 3 === 0 ? cMint : i % 3 === 1 ? cLav : cEm;
      colors[i * 3] = pick.r;
      colors[i * 3 + 1] = pick.g;
      colors[i * 3 + 2] = pick.b;
    }

    const particleGeo = trackGeo(new THREE.BufferGeometry());
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const particleMat = trackMat(
      new THREE.PointsMaterial({
        size: 0.045,
        vertexColors: true,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Interactive state
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let scrollProgress = 0;
    let isVisible = true;
    let rafId = null;

    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.tx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.ty = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    };

    const onScroll = () => {
      const max = Math.max(1, container.clientHeight || 800);
      scrollProgress = Math.min(1, Math.max(0, window.scrollY / max));
    };

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      masterGroup.position.x = w >= 1024 ? 1.55 : 0;
      masterGroup.position.y = w >= 1024 ? 0.15 : 0.65;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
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

    // Single frame helper (used for reduced motion as well)
    const renderFrame = (elapsed) => {
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;

      knotMesh.rotation.x = elapsed * 0.22 + pointer.y * 0.28;
      knotMesh.rotation.y = elapsed * 0.34 + pointer.x * 0.35;

      cageMesh.rotation.x = -elapsed * 0.08;
      cageMesh.rotation.y = elapsed * 0.11;

      ring1.rotation.z = elapsed * 0.14;
      ring2.rotation.y = -elapsed * 0.1;

      orbMeshes.forEach(({ mesh, cfg }) => {
        mesh.position.y = cfg.pos[1] + Math.sin(elapsed * cfg.speed + cfg.phase) * 0.28;
        mesh.position.x = cfg.pos[0] + Math.cos(elapsed * cfg.speed * 0.7 + cfg.phase) * 0.14;
      });

      stakeholderNodes.forEach((n, idx) => {
        const a = n.angle + elapsed * (idx === 2 ? -0.32 : 0.42);
        n.mesh.position.x = Math.cos(a) * n.radius;
        n.mesh.position.y = Math.sin(a) * n.radius * Math.sin(0.55 + n.tilt * 0.35);
        n.mesh.position.z = Math.sin(a) * n.radius * Math.cos(0.55 + n.tilt * 0.35);
        n.mesh.rotation.x = elapsed * 1.1;
        n.mesh.rotation.y = elapsed * 0.9;
      });

      particles.rotation.y = elapsed * 0.025 + pointer.x * 0.08;
      particles.rotation.x = pointer.y * 0.05;

      // Subtle cursor-following neon lights
      cursorEmerald.position.x = 1.6 + pointer.x * 2.8;
      cursorEmerald.position.y = 0.8 + pointer.y * 2.0;
      cursorLavender.position.x = -2.2 - pointer.x * 2.0;
      cursorLavender.position.y = -0.8 - pointer.y * 1.5;

      // Smooth scroll-driven camera "dive in" glide
      camera.position.x += (pointer.x * 0.42 - camera.position.x) * 0.05;
      camera.position.y += (0.15 + pointer.y * 0.25 - camera.position.y) * 0.05;
      camera.position.z = 7.6 - scrollProgress * 2.1;
      camera.lookAt(masterGroup.position.x * 0.35, 0, 0);

      renderer.render(scene, camera);
    };

    if (prefersReduced) {
      renderFrame(0.6);
    } else {
      const startTime = performance.now();
      const tick = (now) => {
        rafId = window.requestAnimationFrame(tick);
        if (!isVisible) return;
        const elapsed = (now - startTime) * 0.001;
        renderFrame(elapsed);
      };
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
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
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {/* Atmospheric depth glow layer always visible behind/alongside WebGL */}
      <div className="pointer-events-none absolute -top-24 right-[10%] h-[520px] w-[520px] rounded-full bg-[#19A987]/18 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-[-80px] left-[8%] h-[420px] w-[420px] rounded-full bg-[#A99BFF]/14 blur-[120px]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_72%_42%,rgba(20,45,40,0.45),transparent_58%)]" />
      {fallback && (
        <div className="pointer-events-none absolute right-[12%] top-1/2 hidden h-[360px] w-[360px] -translate-y-1/2 rounded-full border border-[#9DE8C8]/25 bg-gradient-to-br from-[#19A987]/25 via-[#142D28]/40 to-[#A99BFF]/20 blur-[1px] lg:block" />
      )}
    </div>
  );
}

export default HeroScene3D;
