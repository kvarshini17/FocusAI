import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, MeshDistortMaterial, Sphere, MeshWobbleMaterial, Points, PointMaterial } from '@react-three/drei';
import * as THREE from 'three';

function ParticleField({ count = 1000, speed = 1 }) {
  const points = useMemo(() => {
    const p = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      p[i * 3] = (Math.random() - 0.5) * 20;
      p[i * 3 + 1] = (Math.random() - 0.5) * 20;
      p[i * 3 + 2] = (Math.random() - 0.5) * 20;
    }
    return p;
  }, [count]);

  const ref = useRef<THREE.Points>(null!);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    ref.current.rotation.y = time * 0.05 * speed;
    ref.current.rotation.x = Math.sin(time * 0.1) * 0.1 * speed;
  });

  return (
    <Points ref={ref} positions={points} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        color="#38a9f8"
        size={0.05}
        sizeAttenuation={true}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </Points>
  );
}

function NeuralNetwork() {
  const group = useRef<THREE.Group>(null!);
  const count = 30;
  
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      temp.push({
        position: new THREE.Vector3(
          (Math.random() - 0.5) * 10,
          (Math.random() - 0.5) * 10,
          (Math.random() - 0.5) * 10
        ),
        velocity: new THREE.Vector3(
          (Math.random() - 0.5) * 0.01,
          (Math.random() - 0.5) * 0.01,
          (Math.random() - 0.5) * 0.01
        )
      });
    }
    return temp;
  }, []);

  const linesGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * count * 6);
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geometry;
  }, []);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const positions = linesGeometry.attributes.position.array as Float32Array;
    let index = 0;

    particles.forEach((p, i) => {
      p.position.add(p.velocity);
      if (Math.abs(p.position.x) > 5) p.velocity.x *= -1;
      if (Math.abs(p.position.y) > 5) p.velocity.y *= -1;
      if (Math.abs(p.position.z) > 5) p.velocity.z *= -1;

      for (let j = i + 1; j < count; j++) {
        const p2 = particles[j];
        const dist = p.position.distanceTo(p2.position);
        if (dist < 3) {
          positions[index++] = p.position.x;
          positions[index++] = p.position.y;
          positions[index++] = p.position.z;
          positions[index++] = p2.position.x;
          positions[index++] = p2.position.y;
          positions[index++] = p2.position.z;
        }
      }
    });

    linesGeometry.attributes.position.needsUpdate = true;
    linesGeometry.setDrawRange(0, index / 3);
    
    if (group.current) {
      group.current.rotation.y = time * 0.1;
    }
  });

  return (
    <group ref={group}>
      <lineSegments geometry={linesGeometry}>
        <lineBasicMaterial color="#0e8ce4" transparent opacity={0.2} />
      </lineSegments>
      {particles.map((p, i) => (
        <mesh key={i} position={p.position}>
          <sphereGeometry args={[0.03, 8, 8]} />
          <meshBasicMaterial color="#7cc7fb" transparent opacity={0.5} />
        </mesh>
      ))}
    </group>
  );
}

function Rig() {
  const { camera, mouse } = useThree();
  const vec = new THREE.Vector3();
  return useFrame(() => {
    camera.position.lerp(vec.set(mouse.x * 2, mouse.y * 2, camera.position.z), 0.05);
    camera.lookAt(0, 0, 0);
  });
}

function AnimatedSphere({ isProcessing }: { isProcessing: boolean }) {
  const mesh = useRef<THREE.Mesh>(null!);
  
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const speed = isProcessing ? 4 : 1;
    mesh.current.rotation.x = Math.sin(time / 4) * speed;
    mesh.current.rotation.y = Math.sin(time / 2) * speed;
  });

  return (
    <Float speed={isProcessing ? 5 : 2} rotationIntensity={isProcessing ? 2 : 1} floatIntensity={isProcessing ? 4 : 2}>
      <Sphere args={[1, 100, 100]} scale={2.4} ref={mesh}>
        <MeshDistortMaterial
          color={isProcessing ? "#38a9f8" : "#0e8ce4"}
          attach="material"
          distort={isProcessing ? 0.8 : 0.4}
          speed={isProcessing ? 5 : 2}
          roughness={0.2}
          metalness={0.8}
        />
      </Sphere>
    </Float>
  );
}

function FloatingShapes() {
  return (
    <>
      <Float position={[4, 2, -2]} speed={3}>
        <mesh>
          <octahedronGeometry args={[0.5]} />
          <MeshWobbleMaterial color="#38a9f8" factor={0.6} speed={2} />
        </mesh>
      </Float>
      <Float position={[-5, -3, -1]} speed={2}>
        <mesh>
          <tetrahedronGeometry args={[0.8]} />
          <MeshWobbleMaterial color="#7cc7fb" factor={0.4} speed={1.5} />
        </mesh>
      </Float>
    </>
  );
}

export function Scene({ isProcessing = false }: { isProcessing?: boolean }) {
  return (
    <div className="absolute inset-0 z-0 pointer-events-none opacity-60">
      <Canvas camera={{ position: [0, 0, 8], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <spotLight position={[-10, 10, 10]} angle={0.15} penumbra={1} />
        <AnimatedSphere isProcessing={isProcessing} />
        <FloatingShapes />
        <ParticleField speed={isProcessing ? 5 : 1} />
        <NeuralNetwork />
        <Rig />
      </Canvas>
    </div>
  );
}
