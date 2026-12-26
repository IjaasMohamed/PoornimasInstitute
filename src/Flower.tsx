import { Canvas, useFrame } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { useMemo, useRef } from "react";
import {
  BufferGeometry,
  Float32BufferAttribute,
  Color,
  DoubleSide,
  Group,
  MathUtils,
} from "three";
import { touchDevice } from "./settings";
type Props = {
  active: boolean;
  gift: boolean;
  onReady: () => void;
  onLost: () => void;
};
function petal() {
  const geo = new BufferGeometry(),
    v: number[] = [],
    ids: number[] = [],
    colors: number[] = [];
  for (let i = 0; i <= 22; i++)
    for (let j = 0; j <= 8; j++) {
      const t = i / 22,
        x = j / 4 - 1,
        w = Math.sin(Math.PI * t) ** 0.82;
      v.push(
        0.45 * x * w,
        0.3 * t * t + 0.145 * x * x * w - 0.085 * w,
        2.12 * t,
      );
      const edge = Math.abs(x) ** 5;
      const col = new Color("#9760fc")
        .lerp(new Color("#2530ac"), Math.sin(t * 3.14))
        .lerp(new Color("#45efff"), Math.min(1, edge * 0.58 + t ** 6))
        .multiplyScalar(1 + edge * 0.9);
      colors.push(col.r, col.g, col.b);
      const k = i * 9 + j;
      if (i < 22 && j < 8) ids.push(k, k + 9, k + 1, k + 1, k + 9, k + 10);
    }
  geo.setIndex(ids);
  geo.setAttribute("position", new Float32BufferAttribute(v, 3));
  geo.setAttribute("color", new Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}
function Petals({ gift, onReady }: Props) {
  const root = useRef<Group>(null);
  const geo = useMemo(petal, []),
    time = useRef(0),
    progress = useRef(0);
  useFrame((state, delta) => {
    if (!root.current) return;
    if (!time.current) onReady();
    time.current += Math.min(delta, 0.05);
    const rect = state.gl.domElement.getBoundingClientRect();
    const target = gift
      ? Math.min(time.current * 0.6, 1)
      : MathUtils.clamp((innerHeight - rect.top) / (rect.height * 0.94), 0, 1);
    progress.current = MathUtils.damp(progress.current, target, 4, delta);
    root.current.rotation.y = time.current * 0.12 + state.pointer.x * 0.18;
    root.current.children.slice(0, 27).forEach((g, i) => {
      g.children[0].rotation.x =
        -1.37 + progress.current * (1.35 - Math.floor(i / 9) * 0.315);
    });
  });
  return (
    <group ref={root} position={[0, -0.42, 0]}>
      {Array.from({ length: 27 }, (_, i) => (
        <group
          key={i}
          rotation-y={(i * Math.PI * 2) / 9 + Math.floor(i / 9) * 0.36}
        >
          <mesh geometry={geo} scale={1 - Math.floor(i / 9) * 0.15}>
            <meshStandardMaterial
              vertexColors
              roughness={0.32}
              metalness={0.12}
              side={DoubleSide}
            />
          </mesh>
        </group>
      ))}
      {Array.from({ length: 26 }, (_, i) => (
        <mesh
          position={[
            0.36 * Math.cos(i * 2.4),
            0.49 + 0.16 * Math.sin(i),
            0.36 * Math.sin(i * 2.4),
          ]}
          key={i}
        >
          <sphereGeometry args={[0.055, 7, 6]} />
          <meshBasicMaterial color={[2, 1, 0.27]} toneMapped={false} />
        </mesh>
      ))}
      <mesh position={[0, 0.35, 0]}>
        <sphereGeometry args={[0.29]} />
        <meshBasicMaterial color={[1.65, 0.8, 0.2]} />
      </mesh>
    </group>
  );
}
export default function Flower(props: Props) {
  return (
    <Canvas
      camera={{ position: [0, 3.85, 5.45], fov: 42 }}
      dpr={touchDevice() ? 1 : [1, 1.35]}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", props.onLost, {
          once: true,
        });
      }}
      gl={{ alpha: true, antialias: false, powerPreference: "low-power" }}
      frameloop={props.active ? "always" : "never"}
    >
      <ambientLight intensity={1.5} />
      <directionalLight position={[1, 4, 2]} intensity={2.35} />
      <pointLight position={[0, 0.62, 0]} color="#aeaaff" intensity={0.8} />
      <Petals {...props} />
      <Sparkles
        count={touchDevice() ? 22 : 60}
        size={2}
        scale={[4, 2, 3]}
        color="#96fbff"
        speed={0.18}
      />
      <EffectComposer multisampling={0}>
        <Bloom mipmapBlur intensity={0.66} luminanceThreshold={0.83} />
      </EffectComposer>
    </Canvas>
  );
}
