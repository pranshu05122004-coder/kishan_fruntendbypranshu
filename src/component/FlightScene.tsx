import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function FlightScene({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const scene = new THREE.Scene();

    const container = canvas.parentElement || canvas;
    const getSize = () => ({
      width: container.getBoundingClientRect().width || window.innerWidth,
      height: container.getBoundingClientRect().height || window.innerHeight,
    });
    const initialSize = getSize();

    const camera = new THREE.PerspectiveCamera(
      42,
      initialSize.width / initialSize.height,
      0.1,
      100
    );
    camera.position.set(0, 0, 13);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(initialSize.width, initialSize.height, false);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    scene.add(new THREE.AmbientLight(0xffffff, 2));

    const sunlight = new THREE.DirectionalLight(0xffffff, 3);
    sunlight.position.set(-3, 5, 8);
    scene.add(sunlight);

    const redLight = new THREE.PointLight(0xc62828, 35, 15);
    redLight.position.set(3, -2, 4);
    scene.add(redLight);

    // Wide, soft atmospheric cloud layers
    const cloudGroups: THREE.Group[] = [];
    const cloudMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.16,
      depthWrite: false
    });

    for (let i = 0; i < 4; i++) {
      const cloud = new THREE.Group();

      const layers = [
        [-0.8, 0, 0, 2.0, 0.32],
        [-0.1, 0.12, 0, 1.7, 0.42],
        [0.8, 0, 0, 2.0, 0.30],
        [0, -0.12, -0.05, 2.4, 0.20]
      ];

      layers.forEach(([x, y, z, sx, sy]) => {
        const puff = new THREE.Mesh(
          new THREE.SphereGeometry(0.48, 32, 20),
          cloudMaterial
        );
        puff.position.set(x, y, z);
        puff.scale.set(sx, sy, 0.16);
        cloud.add(puff);
      });

      cloud.position.set(-6 + i * 4, -1.7 + (i % 2) * 3.3, -3.5);
      scene.add(cloud);
      cloudGroups.push(cloud);
    }

    // Birds with independently flapping wings
    const birdGroups: THREE.Group[] = [];
    const birdMaterial = new THREE.LineBasicMaterial({
      color: 0x586574,
      transparent: true,
      opacity: 0.78
    });

    for (let i = 0; i < 4; i++) {
      const bird = new THREE.Group();
      const wings: THREE.Group[] = [];

      for (const side of [-1, 1]) {
        const wing = new THREE.Group();
        const curve = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(side * 0.13, 0.22, 0),
          new THREE.Vector3(side * 0.34, 0.08, 0)
        );

        wing.add(new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(curve.getPoints(14)),
          birdMaterial
        ));

        wing.position.x = side * 0.015;
        bird.add(wing);
        wings.push(wing);
      }

      bird.userData.wings = wings;
      bird.scale.setScalar(0.55 + i * 0.10);
      bird.position.set(-4 + i * 2.4, 1.3 + (i % 2) * 0.8, 1);
      scene.add(bird);
      birdGroups.push(bird);
    }

    const aircraft = new THREE.Group();
    scene.add(aircraft);

    const white = new THREE.MeshStandardMaterial({
      color: 0xf4f7fb,
      metalness: 0.48,
      roughness: 0.27,
    });

    const silver = new THREE.MeshStandardMaterial({
      color: 0x9baaba,
      metalness: 0.7,
      roughness: 0.3,
    });

    const red = new THREE.MeshStandardMaterial({
      color: 0xc62828,
      metalness: 0.35,
      roughness: 0.3,
    });

    const glass = new THREE.MeshStandardMaterial({
      color: 0x18344d,
      metalness: 0.55,
      roughness: 0.16,
    });

    // Main passenger aircraft body
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.19, 3.8, 32),
      white
    );
    body.rotation.z = -Math.PI / 2;
    aircraft.add(body);

    // Aircraft nose
    const nose = new THREE.Mesh(
      new THREE.ConeGeometry(0.19, 0.65, 32),
      white
    );
    nose.rotation.z = -Math.PI / 2;
    nose.position.x = 2.2;
    aircraft.add(nose);

    // Rear tail cone
    const rear = new THREE.Mesh(
      new THREE.ConeGeometry(0.19, 0.5, 32),
      silver
    );
    rear.rotation.z = Math.PI / 2;
    rear.position.x = -2.1;
    aircraft.add(rear);

    // Large swept wings
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0.65, 0);
    wingShape.lineTo(-0.65, 2.35);
    wingShape.lineTo(-1.15, 2.55);
    wingShape.lineTo(-0.25, 0);
    wingShape.lineTo(-1.15, -2.55);
    wingShape.lineTo(-0.65, -2.35);
    wingShape.closePath();

    const wings = new THREE.Mesh(
      new THREE.ExtrudeGeometry(wingShape, {
        depth: 0.09,
        bevelEnabled: true,
        bevelSegments: 2,
        bevelSize: 0.035,
        bevelThickness: 0.025,
      }),
      silver
    );
    wings.position.z = -0.08;
    aircraft.add(wings);

    // Red wing details
    const wingStripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.045, 0.025),
      red
    );
    wingStripe.position.set(-0.45, 1.15, 0.02);
    aircraft.add(wingStripe);

    const wingStripe2 = wingStripe.clone();
    wingStripe2.position.y = -1.15;
    aircraft.add(wingStripe2);

    // Vertical tail fin
    const tailShape = new THREE.Shape();
    tailShape.moveTo(-1.55, 0);
    tailShape.lineTo(-2.45, 0.95);
    tailShape.lineTo(-2.1, 0.05);
    tailShape.closePath();

    const tailFin = new THREE.Mesh(
      new THREE.ExtrudeGeometry(tailShape, {
        depth: 0.12,
        bevelEnabled: true,
        bevelSize: 0.025,
        bevelThickness: 0.025,
      }),
      red
    );
    tailFin.position.z = -0.03;
    aircraft.add(tailFin);

    // Two detailed jet engines
    [-0.82, 0.82].forEach((y) => {
      const engine = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.2, 0.95, 32),
        white
      );
      engine.rotation.z = -Math.PI / 2;
      engine.position.set(-0.05, y, -0.24);
      aircraft.add(engine);

      const intake = new THREE.Mesh(
        new THREE.TorusGeometry(0.17, 0.035, 12, 32),
        silver
      );
      intake.position.set(0.44, y, -0.24);
      intake.rotation.y = Math.PI / 2;
      aircraft.add(intake);

      const darkCenter = new THREE.Mesh(
        new THREE.CircleGeometry(0.135, 32),
        glass
      );
      darkCenter.position.set(0.445, y, -0.24);
      darkCenter.rotation.y = Math.PI / 2;
      aircraft.add(darkCenter);
    });

    // Passenger windows
    for (let i = 0; i < 15; i++) {
      const windowMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 12, 12),
        glass
      );
      windowMesh.scale.set(1, 0.75, 0.45);
      windowMesh.position.set(1.25 - i * 0.17, 0.15, 0.17);
      aircraft.add(windowMesh);
    }

    // Cockpit glass
    const cockpit = new THREE.Mesh(
      new THREE.SphereGeometry(0.17, 20, 16),
      glass
    );
    cockpit.scale.set(1.3, 0.65, 0.65);
    cockpit.position.set(1.83, 0.1, 0.12);
    aircraft.add(cockpit);

    // Red airline stripe
    const fuselageStripe = new THREE.Mesh(
      new THREE.BoxGeometry(3.25, 0.035, 0.025),
      red
    );
    fuselageStripe.position.set(0, -0.055, 0.185);
    aircraft.add(fuselageStripe);

    // Subtle circular flight path
    const orbitPoints: THREE.Vector3[] = [];
    for (let i = 0; i <= 100; i++) {
      const a = (i / 100) * Math.PI * 2;
      orbitPoints.push(
        new THREE.Vector3(
          2.8 * Math.cos(a),
          1.5 * Math.sin(a),
          0
        )
      );
    }

    const orbitGeometry = new THREE.BufferGeometry().setFromPoints(orbitPoints);
    const orbitMaterial = new THREE.LineBasicMaterial({
      color: 0xc62828,
      transparent: true,
      opacity: 0.16,
    });
    const orbit = new THREE.Line(orbitGeometry, orbitMaterial);
    orbitGeometry.setDrawRange(0, 0);
    scene.add(orbit);

    // Fine vapor trail behind the aircraft
    const trailPositions = new Float32Array(90 * 3);
    const trailGeometry = new THREE.BufferGeometry();
    trailGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(trailPositions, 3)
    );
    trailGeometry.setDrawRange(0, 0);

    const trailMaterial = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.48
    });
    const vaporTrail = new THREE.Line(trailGeometry, trailMaterial);
    scene.add(vaporTrail);
    const trailPoints: THREE.Vector3[] = [];

    const startTime = performance.now();
    let frame = 0;

    let audioContext: AudioContext | null = null;
    let engineOscillator: OscillatorNode | null = null;
    let engineGain: GainNode | null = null;

    try {
      audioContext = new AudioContext();
      engineOscillator = audioContext.createOscillator();
      engineGain = audioContext.createGain();

      engineOscillator.type = "sawtooth";
      engineOscillator.frequency.setValueAtTime(72, audioContext.currentTime);
      engineGain.gain.setValueAtTime(0.0001, audioContext.currentTime);
      engineGain.gain.linearRampToValueAtTime(0.018, audioContext.currentTime + 0.8);
      engineGain.gain.setTargetAtTime(0.0001, audioContext.currentTime + 2.6, 0.5);

      engineOscillator.connect(engineGain);
      engineGain.connect(audioContext.destination);
      engineOscillator.start();

      audioContext.resume().catch(() => {});
    } catch {
      // Animation continues if browser audio is unavailable.
    }

    const animate = (now: number) => {
      const elapsed = (now - startTime) / 1000;
      const orbitDuration = 2.2;
      const climbDuration = 0.8;
      const totalDuration = orbitDuration + climbDuration;

      // Slow drifting clouds
      cloudGroups.forEach((cloud, index) => {
        cloud.position.x += 0.0012 + index * 0.0001;
        if (cloud.position.x > 7) cloud.position.x = -7;
      });

      // Birds fly across the sky with real wing movement
      birdGroups.forEach((bird, index) => {
        bird.position.x += 0.009 + index * 0.0015;
        bird.position.y += Math.sin(now * 0.0018 + index) * 0.001;
        const wings = bird.userData.wings as THREE.Group[];

        wings.forEach((wing, wingIndex) => {
          const direction = wingIndex === 0 ? -1 : 1;
          wing.rotation.z = direction *
            (0.12 + Math.sin(now * 0.012 + index) * 0.42);
        });

        if (bird.position.x > 7) bird.position.x = -7;
      });

      if (elapsed < orbitDuration) {
        const progress = elapsed / orbitDuration;
        const angle = progress * Math.PI * 2;

        aircraft.position.set(
          2.8 * Math.cos(angle),
          1.25 * Math.sin(angle) - 0.45,
          0.5 * Math.sin(angle * 2)
        );

        // Smooth banking while turning
        aircraft.rotation.z = angle + Math.PI / 2;
        aircraft.rotation.x = 0.12 * Math.sin(angle);
        aircraft.rotation.y = 0.12 * Math.cos(angle);

        aircraft.scale.setScalar(
          (0.88 + aircraft.position.z * 0.06) * 0.30
        );

        // Draw the circular route as the aircraft moves
        orbitGeometry.setDrawRange(
          0,
          Math.max(2, Math.floor(progress * 100))
        );
      } else {
        const raw = Math.min(
          (elapsed - orbitDuration) / climbDuration,
          1
        );
        const climb = raw * raw * (3 - 2 * raw);

        // Continue upward from the exact end of the circular route
        aircraft.position.set(
          2.8 - climb * 0.65,
          -0.45 + climb * 5.1,
          0.5 - climb * 1.5
        );

        aircraft.rotation.set(
          -0.08,
          0,
          Math.PI / 2 + climb * 0.12
        );

        aircraft.scale.setScalar((1 - climb * 0.48) * 0.30);

        const fade = Math.max(0, 1 - Math.max(0, raw - 0.82) / 0.18);
        [white, silver, red, glass].forEach((material) => {
          material.transparent = true;
          material.opacity = fade;
        });

        trailMaterial.opacity = 0.48 * fade;
      }

      // Build a short, fading vapor trail behind the aircraft
      if (elapsed < totalDuration) {
        const trailPoint = aircraft.position.clone();
        trailPoint.x -= Math.cos(aircraft.rotation.z) * 0.9;
        trailPoint.y -= Math.sin(aircraft.rotation.z) * 0.9;
        trailPoints.push(trailPoint);

        if (trailPoints.length > 90) trailPoints.shift();

        const positions = trailGeometry.attributes.position as THREE.BufferAttribute;
        trailPoints.forEach((point, index) => {
          positions.setXYZ(index, point.x, point.y, point.z - 0.1);
        });
        positions.needsUpdate = true;
        trailGeometry.setDrawRange(0, trailPoints.length);
      }

      renderer.render(scene, camera);

      if (elapsed < totalDuration) {
        frame = requestAnimationFrame(animate);
      }
    };

    frame = requestAnimationFrame(animate);

    const handleResize = () => {
      const size = getSize();
      camera.aspect = size.width / size.height;
      camera.updateProjectionMatrix();
      renderer.setSize(size.width, size.height, false);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", handleResize);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Line) {
          object.geometry.dispose();
        }
      });
      renderer.dispose();
      trailGeometry.dispose();
      trailMaterial.dispose();
      orbitGeometry.dispose();
      orbitMaterial.dispose();

      if (engineOscillator) {
        try { engineOscillator.stop(); } catch {}
      }
      if (audioContext) {
        audioContext.close().catch(() => {});
      }
    };
  }, [active]);

  if (!active) return null;

  return <canvas ref={canvasRef} className="three-flight-canvas" />;
}
