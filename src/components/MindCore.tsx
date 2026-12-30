import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Stars } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import * as THREE from 'three'

/* Iridescent glass material */

const glassVertex = `
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vPosition;

  void main() {
    vPosition = position;

    vec4 viewPosition = modelViewMatrix *
                        vec4(position, 1.0);

    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-viewPosition.xyz);

    gl_Position = projectionMatrix * viewPosition;
  }
`

const glassFragment = `
  uniform float uTime;
  uniform float uTint;
  uniform float uOpacity;

  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vPosition;

  vec3 spectrum(float t) {
    return 0.5 + 0.5 * cos(
      6.28318 * (
        t + vec3(0.0, 0.33, 0.67)
      )
    );
  }

  void main() {
    float facing = abs(dot(
      normalize(vNormal),
      normalize(vView)
    ));

    float fresnel = pow(1.0 - facing, 2.0);

    float flow =
      sin(
        vPosition.x * 4.0 +
        sin(vPosition.y * 3.0) * 1.8 +
        vPosition.z * 2.5 +
        uTime * 0.4
      );

    vec3 violet = vec3(0.30, 0.015, 1.0);
    vec3 cyan = vec3(0.005, 0.65, 1.0);
    vec3 pink = vec3(1.0, 0.008, 0.45);
    vec3 gold = vec3(1.0, 0.42, 0.015);

    vec3 color = mix(
      violet,
      cyan,
      flow * 0.5 + 0.5
    );

    color = mix(
      color,
      pink,
      sin(vPosition.y * 5.0 + uTime * 0.5)
      * 0.5 + 0.5
    );

    color = mix(
      color,
      spectrum(flow * 0.3 + uTime * 0.05 + uTint),
      fresnel * 0.65
    );

    float highlights = pow(
      abs(sin(flow * 5.0 + uTime * 0.25)),
      12.0
    );

    color += gold * highlights * 0.4;

    color *= 0.9 + fresnel * 1.5;

    float opacity =
      (0.06 + fresnel * 0.65 + highlights * 0.1)
      * uOpacity;

    gl_FragColor = vec4(color, opacity);
  }

`

function GlassShell({
  radius,
  tint,
  opacity,
  tilt
}: {
  radius: number
  tint: number
  opacity: number
  tilt: number
}) {
  const mesh = useRef<THREE.Mesh>(null)
  const shader = useRef<THREE.ShaderMaterial>(null)

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uTint: { value: tint },
    uOpacity: { value: opacity }
  }), [tint, opacity])

  useFrame(({ clock }) => {
    const time = clock.elapsedTime

    if (shader.current) {
      shader.current.uniforms.uTime.value = time
    }

    if (mesh.current) {
      mesh.current.rotation.y = time * 0.045 + tilt
      mesh.current.rotation.z = tilt + time * 0.025
    }
  })

  return (
    <mesh
      ref={mesh}
      scale={[1, 0.92, 0.95]}
      rotation={[tilt, 0, tilt]}
    >
      <sphereGeometry args={[radius, 96, 64]} />

      <shaderMaterial
        ref={shader}
        vertexShader={glassVertex}
        fragmentShader={glassFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </mesh>
  )
}

/* Flowing celestial silk */

const ribbonVertex = `
  uniform float uTime;
  uniform float uPhase;

  varying vec2 vUv;
  varying float vWave;

  void main() {
    vUv = uv;

    float u = uv.x;
    float v = uv.y - 0.5;

    float angle =
      3.14159 +
      u * 5.6 +
      uPhase +
      sin(uTime * 0.15 + u * 4.0) * 0.2;

    float radius = mix(4.4, 1.1, u);

    float width =
      (0.25 + sin(u * 3.14159) * 1.1);

    float wave = sin(
      u * 9.0 +
      uTime * 0.4 +
      uPhase
    );

    vec3 direction = vec3(
      cos(angle),
      sin(angle) * 0.75,
      0.0
    );

    vec3 ribbonPosition = vec3(
      cos(angle) * radius,
      sin(angle) * radius * 0.72,
      sin(angle * 1.3) * 0.8
    );

    ribbonPosition += direction * v * width;

    ribbonPosition.z +=
      sin(v * 3.0 + u * 5.0 + uTime * 0.3)
      * 0.4;

    ribbonPosition.y += wave * 0.12;

    vWave = wave;

    gl_Position =
      projectionMatrix *
      modelViewMatrix *
      vec4(ribbonPosition, 1.0);
  }
`

const ribbonFragment = `
  uniform vec3 uColor;
  uniform float uTime;

  varying vec2 vUv;
  varying float vWave;

  void main() {
    float edge = pow(
      abs(vUv.y - 0.5) * 2.0,
      4.0
    );

    float fade =
      smoothstep(0.0, 0.14, vUv.x) *
      (1.0 - smoothstep(0.85, 1.0, vUv.x));

    float flow =
      sin(
        vUv.x * 14.0 +
        sin(vUv.y * 6.0 + uTime * 0.5)
        - uTime * 0.65
      ) * 0.5 + 0.5;

    vec3 spectrum = 0.5 + 0.5 * cos(
      6.28318 * (
        vUv.x * 0.65 +
        vUv.y * 0.25 +
        uTime * 0.025 +
        vec3(0.0, 0.33, 0.67)
      )
    );

    vec3 color = mix(
      uColor,
      spectrum,
      flow * 0.55
    );

    color *= 0.7 + edge * 1.3;

    float lightStreak = pow(flow, 12.0);

    color += uColor * lightStreak * 0.75;

    float opacity =
      (0.08 + edge * 0.45 + lightStreak * 0.1)
      * fade;

    gl_FragColor = vec4(color, opacity);
  }
`

function SilkRibbon({
  phase,
  color,
  tilt
}: {
  phase: number
  color: string
  tilt: number
}) {
  const shader = useRef<THREE.ShaderMaterial>(null)

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uPhase: { value: phase },
    uColor: { value: new THREE.Color(color) }
  }), [phase, color])

  useFrame(({ clock }) => {
    if (shader.current) {
      shader.current.uniforms.uTime.value =
        clock.elapsedTime
    }
  })

  return (
    <mesh
      rotation={[tilt, tilt * 0.5, 0]}
      frustumCulled={false}
    >
      <planeGeometry args={[1, 1, 180, 32]} />

      <shaderMaterial
        ref={shader}
        vertexShader={ribbonVertex}
        fragmentShader={ribbonFragment}
        uniforms={uniforms}
        transparent
        side={THREE.DoubleSide}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </mesh>
  )
}

/* Starlight inside the glass */

function CosmicDust() {
  const points = useRef<THREE.Points>(null)

  const positions = useMemo(() => {
    const count = 850
    const array = new Float32Array(count * 3)

    let seed = 2026

    const random = () => {
      seed = (seed * 16807) % 2147483647
      return seed / 2147483647
    }

    for (let i = 0; i < count; i++) {
      const radius = Math.cbrt(random()) * 2.2
      const theta = random() * Math.PI * 2
      const phi = Math.acos(2 * random() - 1)

      array[i * 3] =
        radius * Math.sin(phi) * Math.cos(theta)

      array[i * 3 + 1] =
        radius * Math.sin(phi) * Math.sin(theta)

      array[i * 3 + 2] =
        radius * Math.cos(phi)
    }

    return array
  }, [])

  useFrame(({ clock }) => {
    if (points.current) {
      points.current.rotation.y = clock.elapsedTime * 0.025
    }
  })

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>

      <pointsMaterial
        color="#DDEEFF"
        size={0.018}
        sizeAttenuation
        transparent
        opacity={0.65}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  )
}

/* Central 3D sculpture */

function CelestialCore({
  entered
}: {
  entered: boolean
}) {
  const group = useRef<THREE.Group>(null)

  useFrame(({ clock, pointer, viewport, size }, delta) => {
    if (!group.current) return

    const time = clock.elapsedTime
    const mobile = size.width < size.height

    const targetX = mobile
      ? 0
      : viewport.width * 0.19

    const targetY =
      (mobile ? viewport.height * 0.17 : 0) +
      Math.sin(time * 0.65) * 0.08

    group.current.position.x = THREE.MathUtils.damp(
      group.current.position.x,
      targetX + pointer.x * 0.15,
      3,
      delta
    )

    group.current.position.y = THREE.MathUtils.damp(
      group.current.position.y,
      targetY + pointer.y * 0.08,
      3,
      delta
    )

    group.current.rotation.y = THREE.MathUtils.damp(
      group.current.rotation.y,
      pointer.x * 0.16,
      2,
      delta
    )

    const baseScale = mobile
      ? Math.min(1, viewport.width / 5.5)
      : 1.12

    const scale = THREE.MathUtils.damp(
      group.current.scale.x,
      baseScale * (entered ? 1.12 : 1),
      2,
      delta
    )

    group.current.scale.setScalar(scale)
  })

  return (
    <group ref={group}>

      <GlassShell
        radius={1.55}
        tint={0}
        opacity={0.9}
        tilt={0.2}
      />

      <GlassShell
        radius={1.7}
        tint={2}
        opacity={0.7}
        tilt={1.1}
      />

      <GlassShell
        radius={1.85}
        tint={4}
        opacity={0.35}
        tilt={2.3}
      />

      <SilkRibbon
  phase={0}
  color="#7733FF"
  tilt={0.1}
/>

<SilkRibbon
  phase={1.7}
  color="#FFAD35"
  tilt={0.7}
/>

<SilkRibbon
  phase={3.6}
  color="#00C8FF"
  tilt={-0.5}
/>

<SilkRibbon
  phase={4.8}
  color="#F018D0"
  tilt={1.1}
/>

<SilkRibbon
  phase={2.5}
  color="#2846DD"
  tilt={0.4}
/>

      <CosmicDust />

      {[
        [-0.65, 0.8, 0.9],
        [0.9, 0.15, 0.7],
        [-0.3, -0.6, 1.1]
      ].map((position, index) => (
        <mesh
          key={index}
          position={position as [number, number, number]}
        >
          <sphereGeometry args={[0.035, 16, 16]} />

          <meshBasicMaterial
            color="#FFFFFF"
            toneMapped={false}
          />
        </mesh>
      ))}

    </group>
  )
}

export default function MindCore({
  entered
}: {
  entered: boolean
}) {
  return (
    <Canvas
      camera={{ position: [0, 0, 8], fov: 45 }}
      dpr={[1, 1.5]}
      gl={{
        antialias: true,
        powerPreference: 'high-performance'
      }}
    >
      <color attach="background" args={['#03040A']} />

      <Stars
        radius={70}
        depth={30}
        count={1200}
        factor={2}
        saturation={0}
        fade
        speed={0.15}
      />

      <CelestialCore entered={entered} />

      <EffectComposer multisampling={0}>
        <Bloom
  intensity={1.65}
  luminanceThreshold={0.25}
  luminanceSmoothing={0.75}
  mipmapBlur
/>
      </EffectComposer>
    </Canvas>
  )
}