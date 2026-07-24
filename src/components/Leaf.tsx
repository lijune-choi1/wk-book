import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'
import gsap from 'gsap'
import {
  BACK_COVER_PAGE,
  COVER_THICKNESS,
  PAGE_HEIGHT,
  PAGE_THICKNESS,
  PAGE_URLS,
  PAGE_WIDTH,
  STACK_GAP,
  leafBackPage,
  leafFrontPage,
} from '../bookConfig'
import { useBook } from '../BookContext'

function configureMap(map: THREE.Texture) {
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  map.generateMipmaps = true
  map.minFilter = THREE.LinearMipmapLinearFilter
  map.magFilter = THREE.LinearFilter
  map.needsUpdate = true
}

/**
 * Closed (right) stack: lower index closer to camera.
 * Open (left) stack: higher index closer to camera.
 * Gaps stay larger than sheet thickness — no interpenetration.
 */
function restZ(index: number, flipped: boolean, totalLeaves: number) {
  if (flipped) return index * STACK_GAP
  return (totalLeaves - 1 - index) * STACK_GAP
}

type LeafProps = {
  index: number
  totalLeaves: number
}

export function Leaf({ index, totalLeaves }: LeafProps) {
  const groupRef = useRef<THREE.Group>(null)
  const { registerLeaf, currentLeaf } = useBook()

  const frontIdx = leafFrontPage(index)
  const backIdx = leafBackPage(index)
  const frontUrl = PAGE_URLS[frontIdx]
  const backUrl = backIdx !== null ? PAGE_URLS[backIdx] : PAGE_URLS[0]
  const maps = useTexture([frontUrl, backUrl]) as [THREE.Texture, THREE.Texture]
  const frontMap = maps[0]
  const backMap = backIdx !== null ? maps[1] : null

  useEffect(() => {
    configureMap(frontMap)
    configureMap(maps[1])
  }, [frontMap, maps])

  const isCover = index === 0
  const thickness = isCover ? COVER_THICKNESS : PAGE_THICKNESS
  const flipped = index < currentLeaf

  useLayoutEffect(() => {
    const group = groupRef.current
    if (!group) return
    if (gsap.isTweening(group.rotation) || gsap.isTweening(group.position)) return
    const isFlipped = index < currentLeaf
    group.rotation.y = isFlipped ? -Math.PI : 0
    group.position.set(0, 0, restZ(index, isFlipped, totalLeaves))
  }, [currentLeaf, index, totalLeaves])

  useEffect(() => {
    const flip = (targetAngle: number, options?: { duration?: number }) =>
      new Promise<void>((resolve) => {
        const group = groupRef.current
        if (!group) {
          resolve()
          return
        }

        gsap.killTweensOf(group.rotation)
        gsap.killTweensOf(group.position)

        const duration = options?.duration ?? 1.0
        const goingLeft = targetAngle > Math.PI / 2
        const endZ = restZ(index, goingLeft, totalLeaves)
        const peakZ = totalLeaves * STACK_GAP + 0.45
        const lift = Math.min(0.5, duration * 0.5)

        const tl = gsap.timeline({
          onComplete: () => {
            group.position.z = endZ
            group.position.y = 0
            group.rotation.y = -targetAngle
            resolve()
          },
        })

        if (duration < 0.4) {
          // Fast close path
          tl.to(
            group.rotation,
            {
              y: -targetAngle,
              duration,
              ease: 'power2.inOut',
            },
            0,
          )
          tl.to(
            group.position,
            {
              z: endZ,
              y: 0,
              duration,
              ease: 'power2.inOut',
            },
            0,
          )
          return
        }

        tl.to(
          group.position,
          {
            z: peakZ,
            y: 0.1,
            duration: lift,
            ease: 'power2.out',
          },
          0,
        )

        tl.to(
          group.rotation,
          {
            y: -targetAngle,
            duration,
            ease: 'power3.inOut',
          },
          0,
        )

        tl.to(
          group.position,
          {
            z: endZ,
            y: 0,
            duration: lift,
            ease: 'power2.in',
          },
          duration * 0.52,
        )
      })

    registerLeaf(index, flip)
  }, [index, registerLeaf, totalLeaves])

  const blankBack = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#0a0a0a',
        roughness: 0.85,
        metalness: 0.02,
      }),
    [],
  )

  // Depth-friendly order: active side’s top sheet draws last
  const renderOrder = flipped ? 100 + index : 100 + (totalLeaves - index)

  return (
    <group ref={groupRef} renderOrder={renderOrder}>
      <mesh
        position={[PAGE_WIDTH / 2, 0, thickness / 2 + 0.0002]}
        castShadow
        renderOrder={renderOrder}
      >
        <planeGeometry args={[PAGE_WIDTH, PAGE_HEIGHT]} />
        <meshStandardMaterial
          map={frontMap}
          roughness={0.8}
          metalness={0.03}
          toneMapped={false}
          depthWrite
          polygonOffset
          polygonOffsetFactor={flipped ? -1 : 0}
          polygonOffsetUnits={flipped ? -1 : 0}
        />
      </mesh>

      <mesh
        position={[PAGE_WIDTH / 2, 0, -(thickness / 2 + 0.0002)]}
        rotation={[0, Math.PI, 0]}
        castShadow
        renderOrder={renderOrder}
      >
        <planeGeometry args={[PAGE_WIDTH, PAGE_HEIGHT]} />
        {backMap ? (
          <meshStandardMaterial
            map={backMap}
            roughness={0.8}
            metalness={0.03}
            toneMapped={false}
            depthWrite
          />
        ) : (
          <primitive object={blankBack} attach="material" />
        )}
      </mesh>

      {/* Edge only — inset so it never fights neighboring sheets */}
      <mesh position={[PAGE_WIDTH / 2, 0, 0]} renderOrder={renderOrder - 1}>
        <boxGeometry
          args={[PAGE_WIDTH * 0.985, PAGE_HEIGHT * 0.985, thickness * 0.5]}
        />
        <meshStandardMaterial
          color={isCover ? '#050505' : '#ebe6dc'}
          roughness={0.95}
          metalness={0}
        />
      </mesh>
    </group>
  )
}

export function BackCover() {
  const map = useTexture(PAGE_URLS[BACK_COVER_PAGE - 1]) as THREE.Texture

  useEffect(() => {
    configureMap(map)
  }, [map])

  return (
    <group position={[PAGE_WIDTH / 2, 0, -STACK_GAP]}>
      <mesh receiveShadow castShadow>
        <boxGeometry
          args={[PAGE_WIDTH + 0.016, PAGE_HEIGHT + 0.02, COVER_THICKNESS]}
        />
        <meshStandardMaterial color="#050505" roughness={0.7} metalness={0.08} />
      </mesh>

      {/* Inside face — right page when the book is finished */}
      <mesh position={[0, 0, COVER_THICKNESS / 2 + 0.0003]} receiveShadow>
        <planeGeometry args={[PAGE_WIDTH, PAGE_HEIGHT]} />
        <meshStandardMaterial
          map={map}
          roughness={0.78}
          metalness={0.04}
          toneMapped={false}
        />
      </mesh>

      {/* Exterior back cover — visible when orbiting around the volume */}
      <mesh
        position={[0, 0, -(COVER_THICKNESS / 2 + 0.0003)]}
        rotation={[0, Math.PI, 0]}
      >
        <planeGeometry args={[PAGE_WIDTH, PAGE_HEIGHT]} />
        <meshStandardMaterial
          map={map}
          roughness={0.78}
          metalness={0.04}
          toneMapped={false}
        />
      </mesh>
    </group>
  )
}

export function Spine({ totalLeaves }: { totalLeaves: number }) {
  const depth = totalLeaves * STACK_GAP + COVER_THICKNESS * 3
  return (
    <mesh position={[-0.01, 0, (totalLeaves * STACK_GAP) / 2]} castShadow>
      <boxGeometry args={[0.02, PAGE_HEIGHT + 0.02, depth]} />
      <meshStandardMaterial color="#030303" roughness={0.65} metalness={0.12} />
    </mesh>
  )
}
