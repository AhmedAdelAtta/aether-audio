import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'

import { Color, MathUtils, type MeshPhysicalMaterial, type Texture } from 'three'

interface AnimatedSurfaceProps {
  color: string
  metalness: number
  roughness: number
  map?: Texture | null
  reducedMotion?: boolean
}

export default function AnimatedSurface({
  color,
  metalness,
  roughness,
  map = null,
  reducedMotion = false,
}: AnimatedSurfaceProps) {
  const ref = useRef<MeshPhysicalMaterial>(null)

  const targetColor = useMemo(() => new Color(color), [color])

  useFrame((_, delta) => {
    const surface = ref.current

    if (!surface) return

    const factor = reducedMotion ? 1 : 1 - Math.exp(-7 * delta)

    surface.color.lerp(targetColor, factor)

    surface.metalness = reducedMotion
      ? metalness
      : MathUtils.damp(surface.metalness, metalness, 7, delta)

    surface.roughness = reducedMotion
      ? roughness
      : MathUtils.damp(surface.roughness, roughness, 7, delta)
  })

  return (
    <meshPhysicalMaterial
      ref={ref}
      color="#343538"
      metalness={0.65}
      roughness={0.4}
      clearcoat={0.2}
      clearcoatRoughness={0.4}
      map={map}
    />
  )
}
