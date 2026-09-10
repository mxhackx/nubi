"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import * as THREE from "three";

const skin = new THREE.MeshStandardMaterial({ color: "#c88768", roughness: 0.78 });
const hair = new THREE.MeshStandardMaterial({ color: "#33241f", roughness: 0.88 });
const shirt = new THREE.MeshStandardMaterial({ color: "#f8f6f1", roughness: 0.62 });
const jacket = new THREE.MeshStandardMaterial({ color: "#252b35", roughness: 0.66 });
const trousers = new THREE.MeshStandardMaterial({ color: "#171b22", roughness: 0.72 });
const shoes = new THREE.MeshStandardMaterial({ color: "#111216", roughness: 0.42 });
const trayMetal = new THREE.MeshStandardMaterial({ color: "#b8a27c", metalness: 0.35, roughness: 0.35 });
const ceramic = new THREE.MeshStandardMaterial({ color: "#f4f1e9", roughness: 0.25 });
const eye = new THREE.MeshStandardMaterial({ color: "#171717", roughness: 0.3 });
const mouth = new THREE.MeshStandardMaterial({ color: "#733c3b", roughness: 0.5 });

function Head() {
  return (
    <group>
      <mesh position={[0, 3.02, 0]}>
        <sphereGeometry args={[0.57, 32, 24]} />
        <primitive object={skin} attach="material" />
      </mesh>
      <mesh position={[0, 3.34, -0.08]} scale={[1, 0.7, 0.94]}>
        <sphereGeometry args={[0.58, 32, 20]} />
        <primitive object={hair} attach="material" />
      </mesh>
      <mesh position={[-0.2, 3.02, 0.52]} scale={[1, 1.2, 0.55]}>
        <sphereGeometry args={[0.065, 16, 12]} />
        <primitive object={eye} attach="material" />
      </mesh>
      <mesh position={[0.2, 3.02, 0.52]} scale={[1, 1.2, 0.55]}>
        <sphereGeometry args={[0.065, 16, 12]} />
        <primitive object={eye} attach="material" />
      </mesh>
      <mesh position={[0, 2.9, 0.57]}>
        <coneGeometry args={[0.06, 0.12, 8]} />
        <primitive object={skin} attach="material" />
      </mesh>
      <mesh position={[0, 2.78, 0.54]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.105, 0.018, 8, 20, Math.PI]} />
        <primitive object={mouth} attach="material" />
      </mesh>
    </group>
  );
}

function Arm({ side }: { side: -1 | 1 }) {
  return (
    <group
      position={[side * 0.66, 1.75, 0]}
      rotation={[0, 0, side * 0.35]}
    >
      <mesh>
        <capsuleGeometry args={[0.15, 0.72, 8, 18]} />
        <primitive object={jacket} attach="material" />
      </mesh>
      <mesh position={[side * 0.12, -0.62, 0.12]} rotation={[0, 0, -side * 0.18]}>
        <capsuleGeometry args={[0.12, 0.52, 8, 18]} />
        <primitive object={shirt} attach="material" />
      </mesh>
      <mesh position={[side * 0.2, -0.95, 0.22]}>
        <sphereGeometry args={[0.15, 20, 16]} />
        <primitive object={skin} attach="material" />
      </mesh>
    </group>
  );
}

function WaiterModel() {
  const waiter = useRef<THREE.Group>(null);
  const tray = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const time = clock.getElapsedTime();
    if (waiter.current) {
      waiter.current.position.y = Math.sin(time * 1.3) * 0.025;
      waiter.current.rotation.z = Math.sin(time * 0.45) * 0.012;
    }
    if (tray.current) tray.current.rotation.z = Math.sin(time * 1.3) * 0.012;
  });

  return (
    <group ref={waiter} position={[0, -0.95, 0]} scale={0.9}>
      <Head />

      <mesh position={[0, 2.28, 0]}>
        <cylinderGeometry args={[0.15, 0.16, 0.28, 20]} />
        <primitive object={skin} attach="material" />
      </mesh>
      <mesh position={[0, 1.55, 0]}>
        <capsuleGeometry args={[0.62, 1.2, 10, 24]} />
        <primitive object={shirt} attach="material" />
      </mesh>
      <mesh position={[0, 1.55, 0.48]}>
        <boxGeometry args={[0.55, 1.18, 0.12]} />
        <primitive object={jacket} attach="material" />
      </mesh>
      <mesh position={[0, 1.93, 0.56]}>
        <boxGeometry args={[0.06, 0.28, 0.04]} />
        <primitive object={mouth} attach="material" />
      </mesh>

      <Arm side={-1} />
      <Arm side={1} />

      <group ref={tray} position={[0, 0.82, 0.24]}>
        <mesh>
          <cylinderGeometry args={[0.86, 0.86, 0.08, 48]} />
          <primitive object={trayMetal} attach="material" />
        </mesh>
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.76, 0.76, 0.045, 48]} />
          <primitive object={ceramic} attach="material" />
        </mesh>
        <mesh position={[-0.25, 0.1, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 0.06, 32]} />
          <primitive object={ceramic} attach="material" />
        </mesh>
        <mesh position={[0.25, 0.1, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.07, 32]} />
          <primitive object={ceramic} attach="material" />
        </mesh>
      </group>

      {[-0.25, 0.25].map((side) => (
        <group key={side}>
          <mesh position={[side, -0.22, 0]}>
            <capsuleGeometry args={[0.18, 1.3, 8, 18]} />
            <primitive object={trousers} attach="material" />
          </mesh>
          <mesh position={[side, -1.02, 0.18]} scale={[1.2, 0.65, 1.5]}>
            <sphereGeometry args={[0.23, 24, 16]} />
            <primitive object={shoes} attach="material" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function Waiter() {
  return (
    <Canvas
      camera={{ position: [0, 1.55, 9], fov: 38 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={1.8} />
      <directionalLight position={[3, 5, 6]} intensity={2.4} />
      <directionalLight position={[-3, 2, 4]} intensity={0.8} />
      <Environment preset="studio" />
      <WaiterModel />
    </Canvas>
  );
}
