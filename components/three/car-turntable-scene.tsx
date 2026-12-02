"use client";

import { useEffect, useMemo, useRef, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";

/* ---------- Ajustes de la escena (todo lo «tocable» está aquí) ---------- */
const PAINT = "#30333a"; // grafito metalizado; el champán queda para aro, llantas y reflejos
const ACCENT = "#c9a96e";
const SWING = 0.62; // rad: vaivén a cada lado del perfil (nunca de frente: el perfil extruido solo luce de lado y en tres cuartos)
const SWING_SPEED = 0.32; // rad/s de la fase del vaivén
const DRAG_LIMIT = 0.75; // rad extra que permite el arrastre antes de volver
const DRAG_SPEED = 0.008; // rad por píxel arrastrado
const MAX_SPEED = 7; // rad/s, tope de la inercia
const START_ANGLE = -SWING; // tres cuartos delantero hacia la cámara
const CAMERA_POS: [number, number, number] = [0, 2.0, 8.4];
const CAMERA_TARGET: [number, number, number] = [0, 0.48, 0];

// Medidas de la maqueta (m): morro en +X
const LENGTH = 4.5;
const WIDTH = 1.94;
const WHEEL_R = 0.34;
const ARCH_R = 0.38;
const WHEEL_X = 1.36;
const FLOOR = 0.16; // altura libre
const PLATFORM_R = 2.9;

type Spin = { angle: number; velocity: number; dragging: boolean; lastX: number; lastT: number };

/** Carrocería: perfil lateral con pasos de rueda, extruido con bisel ancho (hombros redondeados). */
function buildBody() {
  const L = LENGTH / 2;
  const dy = WHEEL_R - FLOOR;
  const dx = Math.sqrt(ARCH_R * ARCH_R - dy * dy);
  const a = Math.atan2(dy, dx);
  const s = new THREE.Shape();
  s.moveTo(-L + 0.06, 0.34);
  s.lineTo(-L + 0.3, FLOOR);
  s.lineTo(-WHEEL_X - dx, FLOOR);
  s.absarc(-WHEEL_X, WHEEL_R, ARCH_R, Math.PI + a, -a, true);
  s.lineTo(WHEEL_X - dx, FLOOR);
  s.absarc(WHEEL_X, WHEEL_R, ARCH_R, Math.PI + a, -a, true);
  s.lineTo(L - 0.35, FLOOR);
  s.quadraticCurveTo(L, 0.17, L, 0.4); // faldón delantero
  s.quadraticCurveTo(L - 0.02, 0.6, L - 0.5, 0.72); // morro
  s.quadraticCurveTo(WHEEL_X, 0.86, 0.55, 0.86); // aleta y capó
  s.lineTo(-1.0, 0.9); // cintura
  s.quadraticCurveTo(-1.7, 0.93, -L + 0.12, 0.84); // zaga con cola de pato suave
  s.quadraticCurveTo(-L - 0.02, 0.8, -L, 0.6);
  s.closePath();
  const bevel = 0.2;
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: WIDTH - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: 0.05,
    bevelOffset: -0.05,
    bevelSegments: 8,
    curveSegments: 28,
  });
  geo.translate(0, 0, -(WIDTH - bevel * 2) / 2);
  return geo;
}

/** Habitáculo: cúpula de cristal oscuro, más estrecha que la carrocería. */
function buildCabin() {
  const s = new THREE.Shape();
  s.moveTo(0.62, 0.84);
  s.quadraticCurveTo(0.15, 1.2, -0.35, 1.22); // parabrisas y arranque del techo
  s.quadraticCurveTo(-0.9, 1.22, -1.75, 0.9); // caída fastback
  s.lineTo(-1.75, 0.84);
  s.closePath();
  const bevel = 0.14;
  const depth = WIDTH * 0.76 - bevel * 2;
  const geo = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: 0.06,
    bevelOffset: -0.06,
    bevelSegments: 6,
    curveSegments: 24,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

function ShowCar() {
  const body = useMemo(() => buildBody(), []);
  const cabin = useMemo(() => buildCabin(), []);
  useEffect(
    () => () => {
      body.dispose();
      cabin.dispose();
    },
    [body, cabin],
  );

  const L = LENGTH / 2;
  const tyreW = 0.25;
  const wheelZ = WIDTH / 2 - tyreW / 2 - 0.025;
  const wheels: Array<[number, number]> = [
    [WHEEL_X, wheelZ],
    [WHEEL_X, -wheelZ],
    [-WHEEL_X, wheelZ],
    [-WHEEL_X, -wheelZ],
  ];

  return (
    <group>
      <mesh geometry={body}>
        <meshPhysicalMaterial
          color={PAINT}
          metalness={0.55}
          roughness={0.36}
          clearcoat={1}
          clearcoatRoughness={0.06}
          envMapIntensity={2.2}
        />
      </mesh>
      <mesh geometry={cabin}>
        <meshPhysicalMaterial color="#07080a" metalness={0.9} roughness={0.06} clearcoat={1} clearcoatRoughness={0.03} envMapIntensity={1.3} />
      </mesh>

      {/* Firmas de luz: tira delantera cálida y trasera en champán apagado (un solo acento) */}
      <mesh position={[L - 0.05, 0.5, 0]}>
        <boxGeometry args={[0.04, 0.022, WIDTH * 0.62]} />
        <meshBasicMaterial color="#fff1d6" toneMapped={false} />
      </mesh>
      <mesh position={[-L + 0.01, 0.69, 0]}>
        <boxGeometry args={[0.04, 0.026, WIDTH * 0.66]} />
        <meshBasicMaterial color="#8a6f3f" toneMapped={false} />
      </mesh>

      {/* Relleno negro de los pasos de rueda (el perfil extruido los deja pasantes) */}
      {[WHEEL_X, -WHEEL_X].map((x) => (
        <mesh key={x} position={[x, WHEEL_R, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[ARCH_R - 0.005, ARCH_R - 0.005, WIDTH - 0.6, 24, 1, true]} />
          <meshBasicMaterial color="#050506" side={THREE.BackSide} />
        </mesh>
      ))}

      {wheels.map(([x, z]) => {
        const out = z > 0 ? 1 : -1;
        return (
          <group key={`${x}:${z}`} position={[x, WHEEL_R, z]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh>
              <cylinderGeometry args={[WHEEL_R, WHEEL_R, tyreW, 40]} />
              <meshStandardMaterial color="#0a0a0b" roughness={0.85} />
            </mesh>
            {/* Llanta: disco oscuro satinado con labio champán */}
            <mesh position={[0, out * (tyreW / 2 + 0.004), 0]}>
              <cylinderGeometry args={[WHEEL_R * 0.7, WHEEL_R * 0.7, 0.012, 32]} />
              <meshStandardMaterial color="#2a2b2f" metalness={0.9} roughness={0.3} />
            </mesh>
            <mesh position={[0, out * (tyreW / 2 + 0.011), 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[WHEEL_R * 0.7, 0.008, 8, 48]} />
              <meshStandardMaterial color={ACCENT} metalness={1} roughness={0.3} />
            </mesh>
            <mesh position={[0, out * (tyreW / 2 + 0.012), 0]}>
              <cylinderGeometry args={[WHEEL_R * 0.2, WHEEL_R * 0.2, 0.02, 20]} />
              <meshStandardMaterial color="#111113" metalness={0.8} roughness={0.4} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

/** Plataforma giratoria: disco oscuro satinado con un aro fino en champán. */
function Platform() {
  return (
    <group>
      <mesh position={[0, -0.07, 0]}>
        <cylinderGeometry args={[PLATFORM_R, PLATFORM_R - 0.06, 0.14, 96]} />
        <meshStandardMaterial color="#0c0c0e" metalness={0.7} roughness={0.42} envMapIntensity={0.9} />
      </mesh>
      <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[PLATFORM_R - 0.2, PLATFORM_R - 0.165, 128]} />
        <meshBasicMaterial color={ACCENT} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Turntable({ spinRef, onReady }: { spinRef: RefObject<Spin>; onReady: () => void }) {
  const group = useRef<THREE.Group>(null);
  const announced = useRef(false);
  const phase = useRef(0);

  useFrame((_, delta) => {
    const s = spinRef.current;
    const dt = Math.min(delta, 0.05); // tras una pausa el delta llega enorme
    phase.current += SWING_SPEED * dt;
    if (!s.dragging) {
      // Al soltar: la inercia se apaga y el desvío del arrastre vuelve a cero
      s.velocity = THREE.MathUtils.damp(s.velocity, 0, 3, dt);
      s.angle = THREE.MathUtils.damp(s.angle + s.velocity * dt, 0, 1.4, dt);
    }
    s.angle = THREE.MathUtils.clamp(s.angle, -DRAG_LIMIT, DRAG_LIMIT);
    if (group.current) group.current.rotation.y = -SWING * Math.cos(phase.current) + s.angle;
    if (!announced.current) {
      announced.current = true;
      onReady();
    }
  });

  return (
    <group ref={group} rotation={[0, START_ANGLE, 0]}>
      <ShowCar />
      <Platform />
      {/* Sombra de contacto horneada una sola vez: gira con el coche, coste cero por fotograma */}
      <ContactShadows position={[0, 0.006, 0]} scale={6.4} far={1.3} blur={2.2} opacity={0.75} resolution={256} frames={1} color="#000000" />
    </group>
  );
}

type SceneProps = {
  label: string;
  /** Móvil: dpr 1. */
  lowPower: boolean;
  /** Renderiza solo mientras es `true` (en pantalla y pestaña visible). */
  active: boolean;
  /** Primer fotograma pintado. */
  onReady: () => void;
};

export function CarTurntableScene({ label, lowPower, active, onReady }: SceneProps) {
  const spinRef = useRef<Spin>({ angle: 0, velocity: 0, dragging: false, lastX: 0, lastT: 0 });

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const s = spinRef.current;
    s.dragging = true;
    s.velocity = 0;
    s.lastX = e.clientX;
    s.lastT = e.timeStamp;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const s = spinRef.current;
    if (!s.dragging) return;
    const dAngle = (e.clientX - s.lastX) * DRAG_SPEED;
    const dt = Math.max(e.timeStamp - s.lastT, 1) / 1000;
    s.angle += dAngle;
    s.velocity = THREE.MathUtils.clamp(THREE.MathUtils.lerp(s.velocity, dAngle / dt, 0.5), -MAX_SPEED, MAX_SPEED);
    s.lastX = e.clientX;
    s.lastT = e.timeStamp;
  };
  const onPointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    const s = spinRef.current;
    if (!s.dragging) return;
    s.dragging = false;
    // Si soltó con el puntero parado, sin inercia: vuelve suave al giro automático
    if (e.timeStamp - s.lastT > 90) s.velocity = 0;
  };

  return (
    <div
      role="img"
      aria-label={label}
      className="absolute inset-0 cursor-grab touch-pan-y select-none active:cursor-grabbing"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
    >
      <Canvas
        aria-hidden
        frameloop={active ? "always" : "never"}
        dpr={lowPower ? 1 : [1, 1.5]}
        camera={{ position: CAMERA_POS, fov: 28, near: 1, far: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ camera }) => camera.lookAt(...CAMERA_TARGET)}
        style={{ touchAction: "pan-y" }}
      >
        <ambientLight intensity={0.9} />
        {/* Key cálida arriba-delante y contra fría por detrás */}
        <directionalLight position={[4, 6, 5]} intensity={3.2} color="#ffe2bd" />
        <directionalLight position={[-5, 3.5, -6]} intensity={2.6} color="#a9c4ff" />

        {/* Entorno de estudio generado en local (sin HDRI ni red), horneado una vez */}
        <Environment resolution={256} frames={1}>
          <color attach="background" args={["#060607"]} />
          {/* Softbox cenital: el reflejo largo sobre capó y techo */}
          <Lightformer form="rect" intensity={5} color="#fff3e2" position={[0, 6, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[9, 2.4, 1]} />
          {/* Key cálida lateral-delantera */}
          <Lightformer form="rect" intensity={3.5} color="#ffd9a8" position={[6, 2.5, 5]} rotation={[0, -Math.PI * 0.7, 0]} scale={[5, 3, 1]} />
          {/* Contra fría */}
          <Lightformer form="rect" intensity={4} color="#9fbcff" position={[-6, 2, -5]} rotation={[0, Math.PI * 0.3, 0]} scale={[6, 2, 1]} />
          {/* Tiras champán a media altura: líneas de luz en los flancos */}
          <Lightformer form="rect" intensity={6} color={ACCENT} position={[-7, 0.9, 3]} rotation={[0, Math.PI / 2, 0]} scale={[8, 0.18, 1]} />
          <Lightformer form="rect" intensity={6} color={ACCENT} position={[7, 0.9, -3]} rotation={[0, -Math.PI / 2, 0]} scale={[8, 0.18, 1]} />
        </Environment>

        <Turntable spinRef={spinRef} onReady={onReady} />
      </Canvas>
    </div>
  );
}
