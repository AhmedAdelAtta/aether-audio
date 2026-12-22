import { Path, Shape } from 'three'

function traceRoundedProfile(
  path: Path,
  width: number,
  height: number,
  exponent = 2.5,
  segments = 96,
  clockwise = false,
) {
  const direction = clockwise ? -1 : 1

  for (let index = 0; index <= segments; index++) {
    const angle = direction * (index / segments) * Math.PI * 2

    const cos = Math.cos(angle)
    const sin = Math.sin(angle)

    const x = (width / 2) * Math.sign(cos) * Math.pow(Math.abs(cos), 2 / exponent)

    const y = (height / 2) * Math.sign(sin) * Math.pow(Math.abs(sin), 2 / exponent)

    if (index === 0) {
      path.moveTo(x, y)
    } else {
      path.lineTo(x, y)
    }
  }

  path.closePath()
}

export function createEarcupShape(width: number, height: number): Shape {
  const shape = new Shape()

  traceRoundedProfile(shape, width, height)

  return shape
}

export function createCushionShape(): Shape {
  const shape = createEarcupShape(0.94, 1.28)

  const opening = new Path()

  traceRoundedProfile(opening, 0.59, 0.91, 2.4, 96, true)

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
