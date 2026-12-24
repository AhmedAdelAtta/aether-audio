import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CameraControls, CameraControlsImpl } from '@react-three/drei'

export type CameraView = 'front' | 'side' | 'perspective'

export interface CameraRequest {
  view: CameraView
}

interface SceneCameraProps {
  request: CameraRequest
  autoRotate: boolean
  exploded: boolean
  reducedMotion: boolean
  onInteraction?: () => void
}

const cameraPositions: Record<CameraView, [number, number, number]> = {
  front: [0, 0.65, 6.4],
  side: [6.4, 0.65, 0],
  perspective: [4, 1.6, 5.2],
}

const target: [number, number, number] = [0, 0.35, 0]

const { ACTION } = CameraControlsImpl

export default function SceneCamera({
  request,
  autoRotate,
  exploded,
  reducedMotion,
  onInteraction,
}: SceneCameraProps) {
  const controls = useRef<CameraControlsImpl>(null)

  const aspect = useThree((state) => state.size.width / Math.max(state.size.height, 1))

  useEffect(() => {
    const instance = controls.current

    if (!instance) return

    const position = cameraPositions[request.view]

    const responsiveScale = Math.max(1, 0.9 / aspect)
    const expansionScale = exploded ? 1.35 : 1
    const scale = responsiveScale * expansionScale

    instance.stop()
    instance.normalizeRotations()

    void instance.setLookAt(
      position[0] * scale,
      target[1] + (position[1] - target[1]) * scale,
      position[2] * scale,
      ...target,
      !reducedMotion,
    )
  }, [request, exploded, reducedMotion, aspect])

  useFrame((_, delta) => {
    if (!autoRotate || !controls.current) return

    void controls.current.rotate(delta * 0.22, 0, false)
  })

  return (
    <CameraControls
      ref={controls}
      makeDefault
      smoothTime={0.55}
      draggingSmoothTime={0.15}
      minDistance={4.2}
      maxDistance={16}
      minPolarAngle={0.35}
      maxPolarAngle={1.85}
      onControlStart={onInteraction}
      mouseButtons={{
        left: ACTION.ROTATE,
        middle: ACTION.DOLLY,
        right: ACTION.NONE,
        wheel: ACTION.DOLLY,
      }}
      touches={{
        one: ACTION.TOUCH_ROTATE,
        two: ACTION.TOUCH_DOLLY,
        three: ACTION.NONE,
      }}
    />
  )
}
