/**
 * Tipo de línea: vertical u horizontal
 */
export type LineType = 'vertical' | 'horizontal'

/**
 * Representa una línea divisoria en el diseño
 */
export interface Line {
  id: string
  type: LineType
  position: number // Posición en el eje principal (x para vertical, y para horizontal)
  locked: boolean // Si la línea está bloqueada y no se puede mover
}

/**
 * Representa una medida visual entre dos líneas
 */
export interface Measurement {
  id: string
  lineId: string // ID de la línea a la que pertenece esta medida
  distance: number // Distancia en centímetros
  position: number // Posición donde mostrar la medida (en el eje perpendicular)
  startLine: number // Posición de la línea de inicio
  endLine: number // Posición de la línea de fin
}

