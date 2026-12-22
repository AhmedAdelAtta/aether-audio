import { useEffect, useMemo } from 'react'
import { RoundedBox } from '@react-three/drei'

import type { ExtrudeGeometryOptions, Texture } from 'three'

import { finishes } from '@/data/products'
import type { FinishId, MaterialId } from '@/types/product'

import { createArcShape, createCushionShape, createEarcupShape } from '../utils/geometry'

import { createMaterialTexture } from '../utils/textures'

import AnimatedSurface from './AnimatedSurface'
import ExplodablePart from './ExplodablePart'

interface HeadphoneModelProps {
  finish: FinishId
  material: MaterialId
  exploded?: boolean
  reducedMotion?: boolean
}

interface EarcupProps {
  side: -1 | 1
  color: string
  material: MaterialId
  exploded: boolean
  reducedMotion: boolean
  carbonTexture: Texture
  leatherTexture: Texture
}

function extrusion(depth: number, bevel: number): ExtrudeGeometryOptions {
  return {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 5,
    steps: 1,
    curveSegments: 32,
  }
}

const bandOptions = extrusion(0.38, 0.025)
const paddingOptions = extrusion(0.32, 0.04)
const housingOptions = extrusion(0.24, 0.055)
const trimOptions = extrusion(0.025, 0.012)
const faceplateOptions = extrusion(0.065, 0.025)
const cushionOptions = extrusion(0.17, 0.065)
const speakerOptions = extrusion(0.025, 0.015)

interface HeadbandProps {
  color: string
  leatherTexture: Texture
  reducedMotion: boolean
}

function Headband({ color, leatherTexture, reducedMotion }: HeadbandProps) {
  const shell = useMemo(
    () =>
      createArcShape({
        outerRadiusX: 1.23,
        outerRadiusY: 1.42,
        innerRadiusX: 1.12,
        innerRadiusY: 1.3,
      }),
    [],
  )

  const padding = useMemo(
    () =>
      createArcShape({
        outerRadiusX: 1.12,
        outerRadiusY: 1.31,
        innerRadiusX: 1.0,
        innerRadiusY: 1.16,
        startAngle: 0.2,
        endAngle: Math.PI - 0.2,
      }),
    [],
  )

  return (
    <group position={[0, 0.43, 0]}>
      <mesh position={[0, 0, -0.19]} castShadow>
        <extrudeGeometry args={[shell, bandOptions]} />

        <AnimatedSurface
          color={color}
          metalness={0.72}
          roughness={0.36}
          reducedMotion={reducedMotion}
        />
      </mesh>

      <mesh position={[0, 0, -0.16]} castShadow>
        <extrudeGeometry args={[padding, paddingOptions]} />

        <meshStandardMaterial
          color="#202124"
          roughness={0.85}
          bumpMap={leatherTexture}
          bumpScale={0.012}
        />
      </mesh>

      {([-1, 1] as const).map((side) => (
        <group key={side} position={[side * 1.15, -0.14, 0]} rotation={[0, 0, side * -0.12]}>
          <RoundedBox args={[0.14, 0.52, 0.28]} radius={0.035} smoothness={5}>
            <meshStandardMaterial color="#85868a" metalness={0.85} roughness={0.35} />
          </RoundedBox>

          <RoundedBox
            args={[0.17, 0.16, 0.34]}
            position={[0, 0.17, 0]}
            radius={0.035}
            smoothness={4}
          >
            <AnimatedSurface
              color={color}
              metalness={0.7}
              roughness={0.35}
              reducedMotion={reducedMotion}
            />
          </RoundedBox>
        </group>
      ))}
    </group>
  )
}

function Earcup({
  side,
  color,
  material,
  exploded,
  reducedMotion,
  carbonTexture,
  leatherTexture,
}: EarcupProps) {
  const shapes = useMemo(
    () => ({
      housing: createEarcupShape(0.91, 1.25),
      trim: createEarcupShape(0.96, 1.3),
      faceplate: createEarcupShape(0.91, 1.25),
      speaker: createEarcupShape(0.72, 1.01),
      cushion: createCushionShape(),
    }),
    [],
  )

  const isCarbon = material === 'carbon-fibre'

  return (
    <group position={[side * 1.08, -0.47, 0]} rotation={[0, side * 1.4, 0]}>
      {/* Machined housing */}

      <mesh position={[0, 0, -0.12]}>
        <extrudeGeometry args={[shapes.housing, housingOptions]} />

        <AnimatedSurface
          color={color}
          metalness={0.7}
          roughness={0.36}
          reducedMotion={reducedMotion}
        />
      </mesh>

      {/* Metallic perimeter trim */}

      <ExplodablePart
        position={[0, 0, 0.13]}
        offset={[0, 0, 0.24]}
        exploded={exploded}
        reducedMotion={reducedMotion}
      >
        <mesh>
          <extrudeGeometry args={[shapes.trim, trimOptions]} />

          <meshStandardMaterial color="#b0aba2" metalness={0.9} roughness={0.3} />
        </mesh>
      </ExplodablePart>

      {/* Interchangeable exterior faceplate */}

      <ExplodablePart
        position={[0, 0, 0.155]}
        offset={[0, 0, 0.62]}
        exploded={exploded}
        reducedMotion={reducedMotion}
      >
        <mesh>
          <extrudeGeometry args={[shapes.faceplate, faceplateOptions]} />

          <AnimatedSurface
            color={isCarbon ? '#d0d0d0' : color}
            metalness={isCarbon ? 0.2 : 0.75}
            roughness={isCarbon ? 0.48 : 0.31}
            map={isCarbon ? carbonTexture : null}
            reducedMotion={reducedMotion}
          />
        </mesh>

        {side === 1 && (
          <RoundedBox
            args={[0.075, 0.145, 0.035]}
            position={[0.27, -0.39, 0.083]}
            radius={0.015}
            smoothness={5}
          >
            <meshStandardMaterial color="#444649" metalness={0.6} roughness={0.35} />
          </RoundedBox>
        )}
      </ExplodablePart>

      {/* Internal driver illustration */}

      <mesh position={[0, 0, -0.19]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.31, 0.31, 0.055, 48]} />

        <meshStandardMaterial color="#777b80" metalness={0.65} roughness={0.48} />
      </mesh>

      <mesh position={[0, 0, -0.225]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.22, 0.22, 0.04, 48]} />

        <meshStandardMaterial color="#232527" metalness={0.2} roughness={0.65} />
      </mesh>

      {/* Speaker cover */}

      <ExplodablePart
        position={[0, 0, -0.255]}
        offset={[0, 0, -0.26]}
        exploded={exploded}
        reducedMotion={reducedMotion}
      >
        <mesh>
          <extrudeGeometry args={[shapes.speaker, speakerOptions]} />

          <meshStandardMaterial
            color="#141517"
            roughness={0.95}
            bumpMap={leatherTexture}
            bumpScale={0.008}
          />
        </mesh>
      </ExplodablePart>

      {/* Leather-covered memory foam cushion */}

      <ExplodablePart
        position={[0, 0, -0.4]}
        offset={[0, 0, -0.65]}
        exploded={exploded}
        reducedMotion={reducedMotion}
      >
        <mesh>
          <extrudeGeometry args={[shapes.cushion, cushionOptions]} />

          <meshStandardMaterial
            color="#242527"
            roughness={0.8}
            bumpMap={leatherTexture}
            bumpScale={0.018}
          />
        </mesh>
      </ExplodablePart>
    </group>
  )
}

export default function HeadphoneModel({
  finish,
  material,
  exploded = false,
  reducedMotion = false,
}: HeadphoneModelProps) {
  const color = finishes[finish].hex

  const textures = useMemo(
    () => ({
      carbon: createMaterialTexture('carbon'),
      leather: createMaterialTexture('leather'),
    }),
    [],
  )

  useEffect(() => {
    return () => {
      textures.carbon.dispose()
      textures.leather.dispose()
    }
  }, [textures])

  return (
    <group>
      <Headband color={color} leatherTexture={textures.leather} reducedMotion={reducedMotion} />

      {([-1, 1] as const).map((side) => (
        <Earcup
          key={side}
          side={side}
          color={color}
          material={material}
          exploded={exploded}
          reducedMotion={reducedMotion}
          carbonTexture={textures.carbon}
          leatherTexture={textures.leather}
        />
      ))}
    </group>
  )
}
