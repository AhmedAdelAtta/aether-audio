import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'

import { ContactShadows, Environment, Html, Lightformer } from '@react-three/drei'

import { Maximize2, Minimize2 } from 'lucide-react'

import { useReducedMotion } from '@/hooks/useReducedMotion'

import PremiumHeadphoneModel from '@/components/studio/PremiumHeadphoneModel'
import SceneCamera, { type CameraRequest, type CameraView } from './SceneCamera'

import styles from './ProductViewer.module.css'

interface ProductViewerProps {
  modelUrl: string
  finishColor: string
  material: string
  fallbackImage: string
  fallbackAlt: string
  autoRotate?: boolean
  exploded?: boolean
  onInteraction?: () => void
}

const cameraViews: {
  label: string
  value: CameraView
}[] = [
  { label: 'Front', value: 'front' },
  { label: 'Side', value: 'side' },
  { label: '3/4', value: 'perspective' },
]

export default function ProductViewer({
  modelUrl,
  finishColor,
  material,
  fallbackImage,
  fallbackAlt,
  autoRotate = false,
  exploded = false,
  onInteraction,
}: ProductViewerProps) {
  const reducedMotion = useReducedMotion()

  const viewerRef = useRef<HTMLDivElement>(null)

  const [isFullscreen, setIsFullscreen] = useState(false)
  const [fullscreenError, setFullscreenError] = useState('')

  const fullscreenSupported = Boolean(document.fullscreenEnabled)

  useEffect(() => {
    function handleFullscreenChange() {
      setIsFullscreen(document.fullscreenElement === viewerRef.current)
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange)

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
    }
  }, [])

  async function toggleFullscreen() {
    const viewer = viewerRef.current

    if (!viewer) return

    setFullscreenError('')

    try {
      if (document.fullscreenElement === viewer) {
        await document.exitFullscreen()
      } else {
        await viewer.requestFullscreen()
      }
    } catch {
      setFullscreenError('Fullscreen is unavailable.')
    }
  }

  const [cameraRequest, setCameraRequest] = useState<CameraRequest>({
    view: 'perspective',
  })

  function changeView(view: CameraView) {
    onInteraction?.()
    setCameraRequest({ view })
  }

  return (
    <div ref={viewerRef} className={styles.viewer}>
      <Canvas
        dpr={[1, 1.5]}
        camera={{
          position: [4, 1.6, 5.2],
          fov: 37,
          near: 0.1,
          far: 100,
        }}
        gl={{ antialias: true }}
        fallback={
          fallbackImage ? (
            <img className={styles.fallback} src={fallbackImage} alt={fallbackAlt} />
          ) : (
            <p>3D rendering is unavailable on this device.</p>
          )
        }
      >
        <color attach="background" args={['#222326']} />

        <ambientLight intensity={0.65} />

        <directionalLight position={[4, 5, 5]} intensity={2.1} color="#ffffff" />

        <directionalLight position={[-4, 2, 3]} intensity={1.1} color="#e4e9f2" />

        <Suspense
          fallback={
            <Html center>
              <div className={styles.modelLoader} role="status">
                <span className={styles.modelLoaderBrand}>AETHER</span>

                <div className={styles.modelLoaderTrack} aria-hidden="true">
                  <span />
                </div>

                <span className={styles.modelLoaderLabel}>Loading 3D experience</span>
              </div>
            </Html>
          }
        >
          <Environment resolution={256} frames={1}>
            <Lightformer
              form="rect"
              intensity={4}
              position={[0, 5, 3]}
              scale={[7, 5]}
              target={[0, 0, 0]}
            />

            <Lightformer
              form="rect"
              intensity={2.5}
              position={[-4, 1, 3]}
              scale={[3, 5]}
              target={[0, 0, 0]}
            />

            <Lightformer
              form="rect"
              intensity={3.5}
              position={[4, 3, -4]}
              scale={[2, 5]}
              target={[0, 0, 0]}
            />

            <Lightformer
              form="rect"
              intensity={0.8}
              position={[0, 1, 5]}
              scale={[6, 5]}
              target={[0, 0, 0]}
            />
          </Environment>

          <PremiumHeadphoneModel
            modelUrl={modelUrl}
            finishColor={finishColor}
            material={material}
            exploded={exploded}
          />

          <ContactShadows
            position={[0, -1.2, 0]}
            opacity={0.45}
            scale={8}
            blur={3}
            far={3}
            resolution={512}
            frames={1}
          />
        </Suspense>

        <SceneCamera
          request={cameraRequest}
          autoRotate={autoRotate}
          exploded={exploded}
          reducedMotion={reducedMotion}
          onInteraction={onInteraction}
        />
      </Canvas>

      <div className={styles.cameraToolbar}>
        {cameraViews.map((view) => (
          <button
            key={view.value}
            type="button"
            aria-label={`${view.label} camera view`}
            onClick={() => changeView(view.value)}
          >
            {view.label}
          </button>
        ))}

        {fullscreenSupported && (
          <button
            type="button"
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            aria-pressed={isFullscreen}
            onClick={() => void toggleFullscreen()}
          >
            {isFullscreen ? (
              <Minimize2 size={14} aria-hidden="true" />
            ) : (
              <Maximize2 size={14} aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      <div className={styles.instructions}>Drag to rotate · Scroll or pinch to zoom</div>
      {fullscreenError && (
        <p className={styles.fullscreenError} role="status">
          {fullscreenError}
        </p>
      )}
    </div>
  )
}
