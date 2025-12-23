import { reactive } from 'vue'
import { Line, LineType, Measurement } from '@/types/line'

/**
 * Escala: 10 píxeles = 1 cm
 */
const PIXELS_PER_CM = 10

/**
 * Convierte píxeles a centímetros
 */
function pixelsToCm(pixels: number): number {
  return pixels / PIXELS_PER_CM
}

/**
 * Calcula las medidas para una línea específica
 */
function calculateMeasurementsForLine(
  line: Line,
  oppositeLines: Line[],
  canvasSize: number
): Measurement[] {
  const measurements: Measurement[] = []
  
  if (oppositeLines.length === 0) {
    // Si no hay líneas opuestas, medir desde los bordes del canvas
    const distancePx = line.position
    const distanceCm = pixelsToCm(distancePx)
    
    if (distanceCm > 0) {
      measurements.push({
        id: `${line.id}-measure-start`,
        lineId: line.id,
        distance: distanceCm,
        position: line.position / 2,
        startLine: 0,
        endLine: line.position
      })
    }
    
    const distanceEndPx = canvasSize - line.position
    const distanceEndCm = pixelsToCm(distanceEndPx)
    
    if (distanceEndCm > 0) {
      measurements.push({
        id: `${line.id}-measure-end`,
        lineId: line.id,
        distance: distanceEndCm,
        position: line.position + distanceEndPx / 2,
        startLine: line.position,
        endLine: canvasSize
      })
    }
  } else {
    // Encontrar las líneas más cercanas a cada lado
    const linesBefore = oppositeLines.filter(l => l.position < line.position)
    const linesAfter = oppositeLines.filter(l => l.position > line.position)
    
    // Medida desde el inicio del canvas o la línea anterior más cercana
    const closestBefore = linesBefore.length > 0
      ? Math.max(...linesBefore.map(l => l.position))
      : 0
    
    const distanceBeforePx = line.position - closestBefore
    const distanceBeforeCm = pixelsToCm(distanceBeforePx)
    
    if (distanceBeforeCm > 0) {
      measurements.push({
        id: `${line.id}-measure-before`,
        lineId: line.id,
        distance: distanceBeforeCm,
        position: closestBefore + distanceBeforePx / 2,
        startLine: closestBefore,
        endLine: line.position
      })
    }
    
    // Medida hasta el final del canvas o la línea siguiente más cercana
    const closestAfter = linesAfter.length > 0
      ? Math.min(...linesAfter.map(l => l.position))
      : canvasSize
    
    const distanceAfterPx = closestAfter - line.position
    const distanceAfterCm = pixelsToCm(distanceAfterPx)
    
    if (distanceAfterCm > 0) {
      measurements.push({
        id: `${line.id}-measure-after`,
        lineId: line.id,
        distance: distanceAfterCm,
        position: line.position + distanceAfterPx / 2,
        startLine: line.position,
        endLine: closestAfter
      })
    }
  }
  
  return measurements
}

// Estado reactivo global
const state = reactive({
  // Líneas del diseño
  verticalLines: [] as Line[],
  horizontalLines: [] as Line[],
  
  // Medidas calculadas
  measurements: [] as Measurement[],
  
  // Dimensiones del canvas
  canvasWidth: 1000,
  canvasHeight: 800,
  
  // Línea actualmente siendo arrastrada
  draggingLineId: null as string | null,
  draggingLineType: null as LineType | null
})

// Función para actualizar medidas
const updateMeasurements = () => {
  const measurements: Measurement[] = []
  
  // Calcular medidas para líneas verticales
  state.verticalLines.forEach(line => {
    const lineMeasurements = calculateMeasurementsForLine(
      line,
      state.verticalLines.filter(l => l.id !== line.id),
      state.canvasWidth
    )
    measurements.push(...lineMeasurements)
  })
  
  // Calcular medidas para líneas horizontales
  state.horizontalLines.forEach(line => {
    const lineMeasurements = calculateMeasurementsForLine(
      line,
      state.horizontalLines.filter(l => l.id !== line.id),
      state.canvasHeight
    )
    measurements.push(...lineMeasurements)
  })
  
  state.measurements = measurements
}

// Store con métodos
export const useDrawingStore = () => {
  return {
    // Estado reactivo (acceso directo al objeto reactivo)
    state,
    
    // Acciones
    addLine: (type: LineType, position: number) => {
      const newLine: Line = {
        id: `line-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        type,
        position,
        locked: false
      }
      
      if (type === 'vertical') {
        state.verticalLines.push(newLine)
        state.verticalLines.sort((a, b) => a.position - b.position)
      } else {
        state.horizontalLines.push(newLine)
        state.horizontalLines.sort((a, b) => a.position - b.position)
      }
      
      updateMeasurements()
    },
    
    moveLine: (id: string, type: LineType, newPosition: number) => {
      if (type === 'vertical') {
        const line = state.verticalLines.find(l => l.id === id)
        if (line && !line.locked) {
          line.position = Math.max(0, Math.min(newPosition, state.canvasWidth))
          state.verticalLines.sort((a, b) => a.position - b.position)
        }
      } else {
        const line = state.horizontalLines.find(l => l.id === id)
        if (line && !line.locked) {
          line.position = Math.max(0, Math.min(newPosition, state.canvasHeight))
          state.horizontalLines.sort((a, b) => a.position - b.position)
        }
      }
      
      updateMeasurements()
    },
    
    deleteLine: (id: string, type: LineType) => {
      if (type === 'vertical') {
        const index = state.verticalLines.findIndex(l => l.id === id)
        if (index !== -1) {
          state.verticalLines.splice(index, 1)
        }
      } else {
        const index = state.horizontalLines.findIndex(l => l.id === id)
        if (index !== -1) {
          state.horizontalLines.splice(index, 1)
        }
      }
      
      updateMeasurements()
    },
    
    toggleLockLine: (id: string, type: LineType) => {
      if (type === 'vertical') {
        const line = state.verticalLines.find(l => l.id === id)
        if (line) {
          line.locked = !line.locked
        }
      } else {
        const line = state.horizontalLines.find(l => l.id === id)
        if (line) {
          line.locked = !line.locked
        }
      }
    },
    
    setDraggingLine: (id: string | null, type: LineType | null) => {
      state.draggingLineId = id
      state.draggingLineType = type
    },
    
    setCanvasSize: (width: number, height: number) => {
      state.canvasWidth = width
      state.canvasHeight = height
      updateMeasurements()
    },
    
    updateMeasurements: () => updateMeasurements(),
    
    clearAll: () => {
      state.verticalLines = []
      state.horizontalLines = []
      state.measurements = []
    },
    
    loadDesign: (verticalLines: Line[], horizontalLines: Line[], width: number, height: number) => {
      state.verticalLines = [...verticalLines].sort((a, b) => a.position - b.position)
      state.horizontalLines = [...horizontalLines].sort((a, b) => a.position - b.position)
      state.canvasWidth = width
      state.canvasHeight = height
      updateMeasurements()
    }
  }
}
