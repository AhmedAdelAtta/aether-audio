import { useRef, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils, type Group } from 'three'

type Position = [number, number, number]

interface ExplodablePartProps {
  position: Position
  offset: Position
  exploded: boolean
  reducedMotion?: boolean
  children: ReactNode
}

export default function ExplodablePart({
  position,
  offset,
  exploded,
  reducedMotion = false,
  children,
}: ExplodablePartProps) {
  const ref = useRef<Group>(null)

  useFrame((_, delta) => {
    const group = ref.current

    if (!group) return

    const x = position[0] + (exploded ? offset[0] : 0)
    const y = position[1] + (exploded ? offset[1] : 0)
    const z = position[2] + (exploded ? offset[2] : 0)

    if (reducedMotion) {
      group.position.set(x, y, z)
      return
    }

    group.position.x = MathUtils.damp(group.position.x, x, 5, delta)

    group.position.y = MathUtils.damp(group.position.y, y, 5, delta)

    group.position.z = MathUtils.damp(group.position.z, z, 5, delta)
  })

  return (
    <group ref={ref} position={position}>
      {children}
    </group>
  )
}
