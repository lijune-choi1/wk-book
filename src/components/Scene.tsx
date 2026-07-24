import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import gsap from 'gsap'
import { LEAF_COUNT, PAGE_HEIGHT, PAGE_WIDTH, isHistorySpread, visiblePages } from '../bookConfig'
import { useBook } from '../BookContext'
import { BackCover, Leaf, Spine } from './Leaf'

type ControlsWithTarget = {
  target: THREE.Vector3
  update: () => void
}

function InteractiveBook() {
  const group = useRef<THREE.Group>(null)
  const { flipNext, isAnimating, isOpen } = useBook()

  const leaves = useMemo(
    () =>
      Array.from({ length: LEAF_COUNT }, (_, i) => (
        <Leaf key={i} index={i} totalLeaves={LEAF_COUNT} />
      )),
    [],
  )

  // Closed = angled 3D volume. Open = flat, spine-centered for reading.
  useFrame((_, dt) => {
    if (!group.current) return

    const targetPos = isOpen
      ? new THREE.Vector3(0, 0.08, 0)
      : new THREE.Vector3(-PAGE_WIDTH * 0.45, 0.15, 0)
    const targetRot = isOpen
      ? new THREE.Euler(-0.04, 0, 0)
      : new THREE.Euler(-0.1, 0.42, 0)

    group.current.position.x = THREE.MathUtils.damp(
      group.current.position.x,
      targetPos.x,
      3.2,
      dt,
    )
    group.current.position.y = THREE.MathUtils.damp(
      group.current.position.y,
      targetPos.y,
      3.2,
      dt,
    )
    group.current.rotation.x = THREE.MathUtils.damp(
      group.current.rotation.x,
      targetRot.x,
      3.2,
      dt,
    )
    group.current.rotation.y = THREE.MathUtils.damp(
      group.current.rotation.y,
      targetRot.y,
      3.2,
      dt,
    )
  })

  return (
    <group
      ref={group}
      position={[-PAGE_WIDTH * 0.45, 0.15, 0]}
      rotation={[-0.1, 0.42, 0]}
      onClick={(e) => {
        e.stopPropagation()
        if (!isAnimating) flipNext()
      }}
    >
      <BackCover />
      <Spine totalLeaves={LEAF_COUNT} />
      {leaves}
    </group>
  )
}

function CameraDirector() {
  const { camera } = useThree()
  const controls = useThree((s) => s.controls) as ControlsWithTarget | null
  const { isOpen, currentLeaf, totalLeaves } = useBook()
  const atEnd = currentLeaf >= totalLeaves

  useEffect(() => {
    let position: [number, number, number]
    let target: [number, number, number]

    if (!isOpen) {
      // 3/4 view of the closed volume
      position = [3.2, 2.1, 4.6]
      target = [-0.2, 0.15, 0.05]
    } else if (atEnd) {
      // Centered on the finished spread / back cover
      position = [0.2, 0.95, 7.4]
      target = [0, 0.05, 0]
    } else {
      // Head-on, spine at screen center
      const dist = Math.max(PAGE_WIDTH * 2.35, PAGE_HEIGHT * 3.1, 6.8)
      position = [0, 0.55, dist]
      target = [0, 0.05, 0]
    }

    const tweenCamera = gsap.to(camera.position, {
      x: position[0],
      y: position[1],
      z: position[2],
      duration: 0.95,
      ease: 'power2.inOut',
      onUpdate: () => {
        if (controls) controls.update()
        else camera.lookAt(target[0], target[1], target[2])
      },
    })

    const tweenTarget = controls
      ? gsap.to(controls.target, {
          x: target[0],
          y: target[1],
          z: target[2],
          duration: 0.95,
          ease: 'power2.inOut',
          onUpdate: () => controls.update(),
        })
      : null

    return () => {
      tweenCamera.kill()
      tweenTarget?.kill()
    }
  }, [atEnd, camera, controls, isOpen])

  return null
}

function Atmosphere() {
  const { scene } = useThree()
  const { currentLeaf, isOpen } = useBook()
  const pages = useMemo(
    () => visiblePages(currentLeaf, isOpen),
    [currentLeaf, isOpen],
  )
  const history = isHistorySpread(pages)

  useEffect(() => {
    scene.background = history ? null : new THREE.Color('#070707')
  }, [history, scene])

  return (
    <>
      {!history && <color attach="background" args={['#070707']} />}
      <fog
        attach="fog"
        args={[
          history ? '#050510' : '#070707',
          history ? 16 : 12,
          history ? 36 : 28,
        ]}
      />
      <ambientLight intensity={history ? 0.35 : 0.55} />
      <directionalLight
        castShadow
        position={[3.5, 6.5, 4.5]}
        intensity={history ? 0.85 : 1.25}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={24}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
      />
      <directionalLight
        position={[-4.5, 3, 2]}
        intensity={history ? 0.65 : 0.45}
        color="#9ec9ff"
      />
      <directionalLight
        position={[0.5, 2, -4]}
        intensity={0.35}
        color="#fff0d8"
      />
      <spotLight
        position={[0, 7, 3]}
        angle={0.55}
        penumbra={0.75}
        intensity={history ? 0.25 : 0.4}
        color="#fff6e8"
      />
      <Environment preset="city" environmentIntensity={history ? 0.12 : 0.22} />
      <ContactShadows
        position={[0, -1.35, 0]}
        opacity={history ? 0.2 : 0.5}
        scale={16}
        blur={2.6}
        far={7}
      />
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -1.36, 0]}
        receiveShadow
      >
        <circleGeometry args={[9, 64]} />
        <meshStandardMaterial
          color={history ? '#04040a' : '#0b0b0b'}
          roughness={1}
          metalness={0}
          transparent={history}
          opacity={history ? 0.25 : 1}
        />
      </mesh>
    </>
  )
}

export function Scene() {
  return (
    <>
      <Atmosphere />
      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.06}
        minDistance={3.2}
        maxDistance={16}
        maxPolarAngle={Math.PI * 0.495}
        target={[-0.2, 0.15, 0.05]}
      />
      <CameraDirector />
      <InteractiveBook />
    </>
  )
}
