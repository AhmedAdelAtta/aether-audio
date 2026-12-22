import { useLayoutEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import {
  Color,
  DataTexture,
  Mesh,
  MeshStandardMaterial,
  RepeatWrapping,
  RGBAFormat,
  SRGBColorSpace,
  LinearFilter,
  LinearMipmapLinearFilter,
  Vector3,
} from 'three'
import type { Group, Object3D } from 'three'

import modelUrl from '@/assets/models/aether-one.glb?url'
import { finishes } from '@/data/products'
import type { FinishId, MaterialId } from '@/types/product'

interface PremiumHeadphoneModelProps {
  finish: FinishId
  material: MaterialId
  exploded?: boolean
  scale?: number
}

interface AnimatedPart {
  part: Object3D
  start: Vector3
  offset: Vector3
}

interface ModelInstance {
  object: Object3D
  materials: MeshStandardMaterial[]
  parts: AnimatedPart[]
  carbonTexture: DataTexture
  finishTarget: Color
  faceTarget: Color
}

const MODEL_VERTICAL_OFFSET = 0.45
const COLOR_TRANSITION_SPEED = 5.5
const EXPLOSION_TRANSITION_SPEED = 7

const offsets: Record<string, [number, number, number]> = {
  Left_Face: [-0.44, 0, 0],
  Right_Face: [0.44, 0, 0],
  Left_Trim: [-0.22, 0, 0],
  Right_Trim: [0.22, 0, 0],
  Left_Driver: [0.2, 0, 0],
  Right_Driver: [-0.2, 0, 0],
  Left_Cushion: [0.43, 0, 0],
  Right_Cushion: [-0.43, 0, 0],
}

function createCarbonTexture() {
  const size = 64
  const pixels = new Uint8Array(size * size * 4)

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const cellX = Math.floor(x / 8)
      const cellY = Math.floor(y / 8)

      const vertical = (cellX + cellY) % 4 < 2
      const fibre = vertical ? x % 8 : y % 8
      const highlight = Math.sin((fibre / 7) * Math.PI)

      const shade = Math.round((vertical ? 30 : 21) + 22 * highlight)

      const i = (y * size + x) * 4

      pixels[i] = shade
      pixels[i + 1] = shade
      pixels[i + 2] = shade + 2
      pixels[i + 3] = 255
    }
  }

  const texture = new DataTexture(pixels, size, size, RGBAFormat)

  texture.wrapS = RepeatWrapping
  texture.wrapT = RepeatWrapping
  texture.repeat.set(8, 8)
  texture.colorSpace = SRGBColorSpace
  texture.magFilter = LinearFilter
  texture.minFilter = LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.anisotropy = 4
  texture.needsUpdate = true

  return texture
}

function createModelInstance(scene: Object3D): ModelInstance {
  const object = scene.clone(true)

  const sharedMaterials = new Map<MeshStandardMaterial, MeshStandardMaterial>()

  function cloneMaterial(source: MeshStandardMaterial) {
    const existing = sharedMaterials.get(source)

    if (existing) {
      return existing
    }

    const copy = source.clone()

    sharedMaterials.set(source, copy)

    return copy
  }

  object.traverse((child) => {
    if (!(child instanceof Mesh)) return

    if (Array.isArray(child.material)) {
      child.material = child.material.map((item) =>
        item instanceof MeshStandardMaterial ? cloneMaterial(item) : item,
      )
    } else if (child.material instanceof MeshStandardMaterial) {
      child.material = cloneMaterial(child.material)
    }

    child.castShadow = true
    child.receiveShadow = true
  })

  const parts: AnimatedPart[] = []

  for (const [name, offset] of Object.entries(offsets)) {
    const part = object.getObjectByName(name)

    if (!part) continue

    parts.push({
      part,
      start: part.position.clone(),
      offset: new Vector3(...offset),
    })
  }

  return {
    object,
    materials: [...sharedMaterials.values()],
    parts,
    carbonTexture: createCarbonTexture(),
    finishTarget: new Color(),
    faceTarget: new Color(),
  }
}

function refreshMaterial(material: MeshStandardMaterial) {
  material.needsUpdate = true
}

export default function PremiumHeadphoneModel({
  finish,
  material,
  exploded = false,
  scale = 1,
}: PremiumHeadphoneModelProps) {
  const { scene } = useGLTF(modelUrl)

  const groupRef = useRef<Group>(null)

  const modelRef = useRef<ModelInstance | null>(null)

  const appearanceInitializedRef = useRef(false)

  useLayoutEffect(() => {
    const group = groupRef.current

    if (!group) return

    const instance = createModelInstance(scene)

    modelRef.current = instance
    appearanceInitializedRef.current = false

    group.add(instance.object)

    return () => {
      group.remove(instance.object)

      instance.materials.forEach((surface) => {
        surface.dispose()
      })

      instance.carbonTexture.dispose()

      modelRef.current = null
      appearanceInitializedRef.current = false
    }
  }, [scene])

  useLayoutEffect(() => {
    const instance = modelRef.current

    if (!instance) return

    const color = finishes[finish].hex
    const isCarbon = material === 'carbon-fibre'

    instance.finishTarget.set(color)

    instance.faceTarget.set(isCarbon ? '#ffffff' : color)

    const isInitial = !appearanceInitializedRef.current

    for (const surface of instance.materials) {
      if (surface.name === 'AETHER_Finish') {
        surface.setValues({
          metalness: 0.82,
          roughness: 0.29,
        })

        if (isInitial) {
          surface.color.copy(instance.finishTarget)
        }
      }

      if (surface.name === 'AETHER_Face') {
        surface.setValues({
          map: isCarbon ? instance.carbonTexture : null,
          metalness: isCarbon ? 0.35 : 0.78,
          roughness: isCarbon ? 0.48 : 0.3,
        })

        if (isInitial) {
          surface.color.copy(instance.faceTarget)
        }

        refreshMaterial(surface)
      }
    }

    appearanceInitializedRef.current = true
  }, [scene, finish, material])

  useFrame((_, delta) => {
    const instance = modelRef.current

    if (!instance) return

    const colorAlpha = 1 - Math.exp(-COLOR_TRANSITION_SPEED * delta)

    const explosionAlpha = 1 - Math.exp(-EXPLOSION_TRANSITION_SPEED * delta)

    // Smooth finish transitions
    for (const surface of instance.materials) {
      if (surface.name === 'AETHER_Finish') {
        surface.color.lerp(instance.finishTarget, colorAlpha)
      }

      if (surface.name === 'AETHER_Face') {
        surface.color.lerp(instance.faceTarget, colorAlpha)
      }
    }

    // Smooth exploded-view transitions
    for (const { part, start, offset } of instance.parts) {
      const targetX = start.x + (exploded ? offset.x : 0)

      const targetY = start.y + (exploded ? offset.y : 0)

      const targetZ = start.z + (exploded ? offset.z : 0)

      part.position.set(
        part.position.x + (targetX - part.position.x) * explosionAlpha,

        part.position.y + (targetY - part.position.y) * explosionAlpha,

        part.position.z + (targetZ - part.position.z) * explosionAlpha,
      )
    }
  })

  return (
    <group ref={groupRef} position={[0, MODEL_VERTICAL_OFFSET, 0]} scale={scale} dispose={null} />
  )
}
