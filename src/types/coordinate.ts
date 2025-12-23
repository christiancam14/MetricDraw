/**
 * Sistema de coordenadas:
 * - Origen (0,0) en esquina inferior izquierda
 * - Eje Y crece hacia arriba
 * - Eje X crece hacia la derecha
 */

export interface Point {
  x: number
  y: number
}

/**
 * Convierte coordenadas del sistema (0,0 abajo-izquierda) a coordenadas SVG (0,0 arriba-izquierda)
 */
export function toSVGCoordinates(
  point: Point,
  svgHeight: number
): Point {
  return {
    x: point.x,
    y: svgHeight - point.y
  }
}

/**
 * Convierte coordenadas SVG (0,0 arriba-izquierda) a coordenadas del sistema (0,0 abajo-izquierda)
 */
export function fromSVGCoordinates(
  point: Point,
  svgHeight: number
): Point {
  return {
    x: point.x,
    y: svgHeight - point.y
  }
}

