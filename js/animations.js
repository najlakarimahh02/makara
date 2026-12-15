/* =============================================================
   MAKARA — animations.js
   Hero Three.js scene with WebGL fallback. Respects
   prefers-reduced-motion. Functional even if Three.js fails
   to load.
   ============================================================= */

const MAKARA_ANIM = (function () {
  let renderer, scene, camera, animationId, started = false;

  function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function detectWebGPU() {
    return 'gpu' in navigator && typeof navigator.gpu !== 'undefined';
  }

  function startHero() {
    if (started) return;
    if (prefersReducedMotion()) return; // skip entirely
    const canvas = document.getElementById('hero-canvas');
    if (!canvas) return;
    if (typeof THREE === 'undefined') {
      // graceful fallback: keep the CSS gradient background
      canvas.style.background = 'linear-gradient(160deg, #E8E7D8 0%, #D3BBA3 100%)';
      return;
    }
    started = true;
    try {
      initThree(canvas);
    } catch (e) {
      console.warn('MAKARA hero: Three.js failed, using CSS fallback.', e);
      canvas.style.background = 'linear-gradient(160deg, #E8E7D8 0%, #D3BBA3 100%)';
    }
  }

  function initThree(canvas) {
    const w = canvas.clientWidth || 480;
    const h = canvas.clientHeight || 480;

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 100);
    camera.position.set(0, 0, 8);

    // Try WebGL renderer; if it fails, bail out gracefully
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch (e) {
      throw e;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    renderer.setClearColor(0x000000, 0);

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambient);
    const dir = new THREE.DirectionalLight(0xffffff, 0.7);
    dir.position.set(5, 5, 5);
    scene.add(dir);

    // Group of floating shapes
    const group = new THREE.Group();
    const colors = [0xD87355, 0x8B865C, 0x36856B, 0xD3BBA3, 0x0F1B36];

    // Big translucent sphere
    const sphereGeo = new THREE.SphereGeometry(1.6, 32, 32);
    const sphereMat = new THREE.MeshStandardMaterial({
      color: 0xD87355, roughness: 0.4, metalness: 0.05, transparent: true, opacity: 0.92,
    });
    const sphere = new THREE.Mesh(sphereGeo, sphereMat);
    sphere.position.set(-0.8, 0.2, 0);
    group.add(sphere);

    // Smaller orbiting shapes
    const shapes = [];
    const shapeGeos = [
      new THREE.IcosahedronGeometry(0.5, 0),
      new THREE.TorusGeometry(0.35, 0.13, 12, 24),
      new THREE.OctahedronGeometry(0.45, 0),
      new THREE.BoxGeometry(0.55, 0.55, 0.55),
      new THREE.TetrahedronGeometry(0.55, 0),
    ];
    for (let i = 0; i < 5; i++) {
      const geo = shapeGeos[i % shapeGeos.length];
      const mat = new THREE.MeshStandardMaterial({
        color: colors[i % colors.length], roughness: 0.5, metalness: 0.1,
        flatShading: true, transparent: true, opacity: 0.9,
      });
      const mesh = new THREE.Mesh(geo, mat);
      const angle = (i / 5) * Math.PI * 2;
      mesh.position.set(Math.cos(angle) * 2.6, Math.sin(angle) * 1.8, (Math.random() - 0.5) * 1.5);
      mesh.userData = { angle, speed: 0.4 + Math.random() * 0.4, radius: 2.4 + Math.random() * 0.6, rotSpeed: 0.4 + Math.random() * 0.6 };
      group.add(mesh);
      shapes.push(mesh);
    }

    // Particles
    const particleCount = 80;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 4;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0x0F1B36, size: 0.06, transparent: true, opacity: 0.4, sizeAttenuation: true,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    group.add(particles);

    scene.add(group);

    // Mouse parallax
    let mouseX = 0, mouseY = 0;
    const onMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      mouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    canvas.addEventListener('mousemove', onMouseMove);

    const clock = new THREE.Clock();
    function animate() {
      const t = clock.getElapsedTime();
      // Gentle camera parallax
      camera.position.x += (mouseX * 0.6 - camera.position.x) * 0.04;
      camera.position.y += (-mouseY * 0.4 - camera.position.y) * 0.04;
      camera.lookAt(0, 0, 0);

      sphere.position.y = 0.2 + Math.sin(t * 0.8) * 0.18;
      sphere.rotation.y = t * 0.18;

      shapes.forEach((s, i) => {
        const ud = s.userData;
        const ang = ud.angle + t * ud.speed * 0.3;
        s.position.x = Math.cos(ang) * ud.radius;
        s.position.y = Math.sin(ang * 1.3) * 1.6 + Math.sin(t * 0.6 + i) * 0.2;
        s.rotation.x = t * ud.rotSpeed * 0.4;
        s.rotation.y = t * ud.rotSpeed * 0.5;
      });

      particles.rotation.y = t * 0.03;
      particles.rotation.x = t * 0.02;

      group.rotation.y = Math.sin(t * 0.2) * 0.06;

      renderer.render(scene, camera);
      animationId = requestAnimationFrame(animate);
    }
    animate();

    // Resize handler
    const onResize = () => {
      const nw = canvas.clientWidth, nh = canvas.clientHeight;
      if (!nw || !nh) return;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh, false);
    };
    window.addEventListener('resize', onResize);

    // Pause when offscreen for performance
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            if (!animationId) animate();
          } else {
            if (animationId) { cancelAnimationFrame(animationId); animationId = null; }
          }
        });
      }, { threshold: 0.05 });
      io.observe(canvas);
    }
  }

  function stopHero() {
    if (animationId) cancelAnimationFrame(animationId);
    animationId = null;
    if (renderer) renderer.dispose();
    started = false;
  }

  return {
    startHero,
    stopHero,
    detectWebGPU,
    prefersReducedMotion,
    isStarted: () => started,
  };
})();

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('hero-canvas')) {
    MAKARA_ANIM.startHero();
  }
});
