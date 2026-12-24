import { useEffect, useRef } from 'react'

import { useReducedMotion } from 'motion/react'

import styles from './SpectrumVisualizer.module.css'

interface SpectrumVisualizerProps {
  analyser: AnalyserNode | null
  isPlaying: boolean
}

export default function SpectrumVisualizer({ analyser, isPlaying }: SpectrumVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current

    if (!canvas) return

    const context = canvas.getContext('2d')

    if (!context) return

    let animationFrame = 0
    let width = 0
    let height = 0

    const barCount = 48

    const data = analyser ? new Uint8Array(analyser.frequencyBinCount) : null

    function draw(activeAnalyser: AnalyserNode | null) {
      if (!context) return

      context.clearRect(0, 0, width, height)

      const gap = 4
      const barWidth = Math.max(1, (width - gap * (barCount - 1)) / barCount)

      if (activeAnalyser && data) {
        activeAnalyser.getByteFrequencyData(data)
      }

      for (let index = 0; index < barCount; index++) {
        const ratio = index / (barCount - 1)

        const frequency = 45 * Math.pow(12000 / 45, ratio)

        const bin = activeAnalyser
          ? Math.min(
              activeAnalyser.frequencyBinCount - 1,
              Math.round((frequency * activeAnalyser.fftSize) / activeAnalyser.context.sampleRate),
            )
          : 0

        const amplitude = activeAnalyser && data ? data[bin] / 255 : 0

        const barHeight = Math.max(4, amplitude * height * 0.9)

        const x = index * (barWidth + gap)
        const y = (height - barHeight) / 2

        context.fillStyle = activeAnalyser ? '#c4f552' : '#454545'

        context.fillRect(x, y, barWidth, barHeight)
      }
    }

    function resize() {
      if (!canvas || !context) return

      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)

      const bounds = canvas.getBoundingClientRect()

      width = bounds.width
      height = bounds.height

      canvas.width = Math.round(width * pixelRatio)
      canvas.height = Math.round(height * pixelRatio)

      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)

      draw(isPlaying && !reduceMotion ? analyser : null)
    }

    function render() {
      draw(analyser)

      animationFrame = requestAnimationFrame(render)
    }

    const resizeObserver = new ResizeObserver(resize)

    resizeObserver.observe(canvas)
    resize()

    if (isPlaying && analyser && !reduceMotion) {
      animationFrame = requestAnimationFrame(render)
    }

    return () => {
      cancelAnimationFrame(animationFrame)
      resizeObserver.disconnect()
    }
  }, [analyser, isPlaying, reduceMotion])

  return <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
}
