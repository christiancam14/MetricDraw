import { Line } from '@/types/line'

const STORAGE_KEY = 'metricdraw-design'

export interface StoredDesign {
  verticalLines: Line[]
  horizontalLines: Line[]
  canvasWidth: number
  canvasHeight: number
}

/**
 * Guarda el diseño actual en LocalStorage
 */
export function saveDesign(design: StoredDesign): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(design))
  } catch (error) {
    console.error('Error al guardar diseño:', error)
  }
}

/**
 * Carga el diseño desde LocalStorage
 */
export function loadDesign(): StoredDesign | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return null
    
    return JSON.parse(stored) as StoredDesign
  } catch (error) {
    console.error('Error al cargar diseño:', error)
    return null
  }
}

/**
 * Limpia el diseño guardado
 */
export function clearDesign(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch (error) {
    console.error('Error al limpiar diseño:', error)
  }
}

