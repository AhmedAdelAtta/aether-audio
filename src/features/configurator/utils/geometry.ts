import { Path, Shape } from 'three'

function traceRoundedRectangle(path: Path, width: number, height: number, radius: number) {
  const x = -width / 2
  const y = -height / 2
  const r = Math.min(radius, width / 2, height / 2)

  path.moveTo(x + r, y)
  path.lineTo(x + width - r, y)

  path.quadraticCurveTo(x + width, y, x + width, y + r)

  path.lineTo(x + width, y + height - r)

  path.quadraticCurveTo(x + width, y + height, x + width - r, y + height)

  path.lineTo(x + r, y + height)

  path.quadraticCurveTo(x, y + height, x, y + height - r)

  path.lineTo(x, y + r)
  path.quadraticCurveTo(x, y, x + r, y)
  path.closePath()
}

export function createCushionShape(): Shape {
  const shape = new Shape()

  traceRoundedRectangle(shape, 0.98, 1.3, 0.39)

  const opening = new Path()

  traceRoundedRectangle(opening, 0.58, 0.88, 0.25)

  shape.holes.push(opening)

  return shape
}

interface ArcOptions {
  outerRadiusX: number
  outerRadiusY: number
  innerRadiusX: number
  innerRadiusY: number
  startAngle?: number
  endAngle?: number
  segments?: number
}

export function createArcShape({
  outerRadiusX,
  outerRadiusY,
  innerRadiusX,
  innerRadiusY,
  startAngle = 0,
  endAngle = Math.PI,
  segments = 64,
}: ArcOptions): Shape {
  const shape = new Shape()

  for (let index = 0; index <= segments; index++) {
    const progress = index / segments
    const angle = startAngle + (endAngle - startAngle) * progress

    const x = Math.cos(angle) * outerRadiusX
    const y = Math.sin(angle) * outerRadiusY

    if (index === 0) {
      shape.moveTo(x, y)
    } else {
      shape.lineTo(x, y)
    }
  }

  for (let index = segments; index >= 0; index--) {
    const progress = index / segments
    const angle = startAngle + (endAngle - startAngle) * progress

    shape.lineTo(Math.cos(angle) * innerRadiusX, Math.sin(angle) * innerRadiusY)
  }

  shape.closePath()

  return shape
}
