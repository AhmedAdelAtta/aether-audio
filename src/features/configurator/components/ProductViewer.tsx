import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'

import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei'

import type { FinishId, MaterialId } from '@/types/product'

import heroImage from '@/assets/images/aether-one-hero.png'

import HeadphoneModel from './HeadphoneModel'

import styles from './ProductViewer.module.css'

interface ProductViewerProps {
  finish: FinishId
  material: MaterialId
  autoRotate?: boolean
}

export default function ProductViewer({
  finish,
  material,
  autoRotate = false,
}: ProductViewerProps) {
  return (
    <div className={styles.viewer}>
      <Canvas
        dpr={[1, 1.5]}
        camera={{
          position: [4.4, 2.2, 5.7],
          fov: 35,
          near: 0.1,
          far: 100,
        }}
        gl={{ antialias: true }}
        fallback={<img className={styles.fallback} src={heroImage} alt="AETHER ONE in Obsidian" />}
      >
        <color attach="background" args={['#18191b']} />

        <ambientLight intensity={0.35} />

        <directionalLight position={[4, 5, 5]} intensity={2.2} color="#ffffff" />

        <directionalLight position={[-4, 2, -3]} intensity={1.4} color="#c3d3e8" />

        <Suspense fallback={null}>
          {/* Reflection environment */}

          <Environment resolution={256} frames={1}>
            <Lightformer
              form="rect"
              intensity={3.5}
              position={[0, 5, 2]}
              scale={[6, 4]}
              target={[0, 0, 0]}
            />

            <Lightformer
              form="rect"
              intensity={2}
              position={[-4, 1, 2]}
              scale={[2, 5]}
              target={[0, 0, 0]}
            />

            <Lightformer
              form="rect"
              intensity={4}
              position={[4, 2, -4]}
              scale={[1.5, 5]}
              target={[0, 0, 0]}
            />
          </Environment>

          <HeadphoneModel finish={finish} material={material} />

          <ContactShadows
            position={[0, -1.2, 0]}
            opacity={0.65}
            scale={8}
            blur={2.5}
            far={3}
            resolution={512}
            frames={1}
          />
        </Suspense>

        <OrbitControls
          makeDefault
          target={[0, 0.35, 0]}
          enablePan={false}
          enableZoom
          enableDamping
          dampingFactor={0.08}
          minDistance={4.5}
          maxDistance={10}
          minPolarAngle={0.35}
          maxPolarAngle={1.85}
          autoRotate={autoRotate}
          autoRotateSpeed={1}
        />
      </Canvas>

      <div className={styles.instructions}>Drag to rotate · Scroll or pinch to zoom</div>
    </div>
  )
}
