import { useMemo } from 'react'
import { RoundedBox } from '@react-three/drei'
import type { ExtrudeGeometryOptions } from 'three'

import { finishes } from '@/data/products'
import type { FinishId, MaterialId } from '@/types/product'

import { createArcShape, createCushionShape } from '../utils/geometry'

interface HeadphoneModelProps {
  finish: FinishId
  material: MaterialId
}

interface EarcupProps {
  side: -1 | 1
  color: string
  material: MaterialId
}

const bandOptions: ExtrudeGeometryOptions = {
  depth: 0.34,
  bevelEnabled: true,
  bevelThickness: 0.025,
  bevelSize: 0.025,
  bevelSegments: 4,
  steps: 1,
  curveSegments: 32,
}

const paddingOptions: ExtrudeGeometryOptions = {
  depth: 0.3,
  bevelEnabled: true,
  bevelThickness: 0.035,
  bevelSize: 0.035,
  bevelSegments: 5,
  steps: 1,
  curveSegments: 32,
}

const cushionOptions: ExtrudeGeometryOptions = {
  depth: 0.17,
  bevelEnabled: true,
  bevelThickness: 0.055,
  bevelSize: 0.045,
  bevelSegments: 6,
  steps: 1,
  curveSegments: 32,
}

function Headband({ color }: { color: string }) {
  const shellShape = useMemo(
    () =>
      createArcShape({
        outerRadiusX: 1.23,
        outerRadiusY: 1.42,
        innerRadiusX: 1.13,
        innerRadiusY: 1.31,
      }),
    [],
  )

  const paddingShape = useMemo(
    () =>
      createArcShape({
        outerRadiusX: 1.13,
        outerRadiusY: 1.32,
        innerRadiusX: 1.04,
        innerRadiusY: 1.2,
        startAngle: 0.22,
        endAngle: Math.PI - 0.22,
      }),
    [],
  )

  return (
    <group position={[0, 0.43, 0]}>
      {/* Outer metal headband */}

      <mesh position={[0, 0, -0.17]} castShadow>
        <extrudeGeometry args={[shellShape, bandOptions]} />
        <meshStandardMaterial color={color} metalness={0.8} roughness={0.28} />
      </mesh>

      {/* Soft inner headband padding */}

      <mesh position={[0, 0, -0.15]} castShadow>
        <extrudeGeometry args={[paddingShape, paddingOptions]} />
        <meshStandardMaterial color="#18191b" metalness={0} roughness={0.88} />
      </mesh>

      {/* Adjustable metal yokes */}

      {([-1, 1] as const).map((side) => (
        <group key={side} position={[side * 1.16, -0.14, 0]} rotation={[0, 0, side * -0.12]}>
          <RoundedBox args={[0.13, 0.52, 0.28]} radius={0.035} smoothness={4} castShadow>
            <meshStandardMaterial color="#85868a" metalness={0.95} roughness={0.25} />
          </RoundedBox>

          <RoundedBox
            args={[0.17, 0.16, 0.34]}
            position={[0, 0.17, 0]}
            radius={0.035}
            smoothness={4}
          >
            <meshStandardMaterial color={color} metalness={0.8} roughness={0.3} />
          </RoundedBox>
        </group>
      ))}
    </group>
  )
}

function Earcup({ side, color, material }: EarcupProps) {
  const cushionShape = useMemo(() => createCushionShape(), [])

  const isCarbonFibre = material === 'carbon-fibre'

  return (
    <group position={[side * 1.08, -0.47, 0]} rotation={[0, side * 1.4, 0]}>
      {/* Main housing */}

      <RoundedBox args={[1.02, 1.34, 0.3]} radius={0.145} smoothness={6} castShadow receiveShadow>
        <meshStandardMaterial color={color} metalness={0.85} roughness={0.33} />
      </RoundedBox>

      {/* Thin metallic perimeter trim */}

      <RoundedBox args={[0.99, 1.31, 0.08]} position={[0, 0, 0.14]} radius={0.035} smoothness={4}>
        <meshStandardMaterial color="#b0a99c" metalness={1} roughness={0.23} />
      </RoundedBox>

      {/* Outer faceplate */}

      <RoundedBox
        args={[0.955, 1.275, 0.12]}
        position={[0, 0, 0.185]}
        radius={0.055}
        smoothness={6}
        castShadow
      >
        <meshPhysicalMaterial
          color={isCarbonFibre ? '#292b2e' : color}
          metalness={isCarbonFibre ? 0.2 : 0.9}
          roughness={isCarbonFibre ? 0.55 : 0.26}
          clearcoat={isCarbonFibre ? 0.15 : 0.35}
          clearcoatRoughness={0.4}
        />
      </RoundedBox>

      {/* Recessed speaker interior */}

      <RoundedBox args={[0.72, 1.01, 0.08]} position={[0, 0, -0.18]} radius={0.04} smoothness={4}>
        <meshStandardMaterial color="#111214" roughness={1} />
      </RoundedBox>

      {/* Memory foam cushion */}

      <mesh position={[0, 0, -0.36]} castShadow>
        <extrudeGeometry args={[cushionShape, cushionOptions]} />

        <meshStandardMaterial color="#1b1c1e" metalness={0} roughness={0.92} />
      </mesh>

      {/* Physical control button */}

      {side === 1 && (
        <RoundedBox
          args={[0.08, 0.16, 0.035]}
          position={[0.28, -0.4, 0.25]}
          radius={0.015}
          smoothness={4}
        >
          <meshStandardMaterial color="#444649" metalness={0.7} roughness={0.32} />
        </RoundedBox>
      )}
    </group>
  )
}

export default function HeadphoneModel({ finish, material }: HeadphoneModelProps) {
  const color = finishes[finish].hex

  return (
    <group>
      <Headband color={color} />

      <Earcup side={-1} color={color} material={material} />

      <Earcup side={1} color={color} material={material} />
    </group>
  )
}
