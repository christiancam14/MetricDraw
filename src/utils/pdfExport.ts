import jsPDF from 'jspdf'
import { Line, Measurement } from '@/types/line'

interface ExportData {
  verticalLines: Line[]
  horizontalLines: Line[]
  measurements: Measurement[]
  canvasWidth: number
  canvasHeight: number
}

/**
 * Exporta el diseño a PDF
 */
export function exportToPDF(data: ExportData): void {
  const pdf = new jsPDF({
    orientation: data.canvasWidth > data.canvasHeight ? 'landscape' : 'portrait',
    unit: 'cm',
    format: [data.canvasWidth / 10, data.canvasHeight / 10] // Convertir píxeles a cm (asumiendo 10px = 1cm)
  })
  
  const scale = 10 // 10 píxeles = 1 cm
  
  // Dibujar líneas verticales
  data.verticalLines.forEach(line => {
    const x = line.position / scale
    pdf.setLineWidth(0.05)
    pdf.setDrawColor(0, 0, 0)
    pdf.line(x, 0, x, data.canvasHeight / scale)
  })
  
  const pdfHeight = data.canvasHeight / scale
  
  // Dibujar líneas horizontales (convertir Y: nuestro sistema tiene Y creciendo hacia arriba, PDF hacia abajo)
  data.horizontalLines.forEach(line => {
    const y = pdfHeight - (line.position / scale)
    pdf.setLineWidth(0.05)
    pdf.setDrawColor(0, 0, 0)
    pdf.line(0, y, data.canvasWidth / scale, y)
  })
  
  // Dibujar medidas
  pdf.setFontSize(8)
  pdf.setTextColor(100, 100, 100)
  
  data.measurements.forEach(measurement => {
    const line = [...data.verticalLines, ...data.horizontalLines].find(l => l.id === measurement.lineId)
    if (!line) return
    
    if (line.type === 'vertical') {
      // Medida para línea vertical (mostrar horizontalmente)
      const x = measurement.position / scale
      const y = pdfHeight - (line.position / scale) // Invertir Y
      const text = `${measurement.distance.toFixed(1)} cm`
      const textWidth = pdf.getTextWidth(text)
      pdf.text(text, x - textWidth / 2, y - 0.3) // Ajustar posición Y
    } else {
      // Medida para línea horizontal (mostrar verticalmente)
      const x = line.position / scale
      const y = pdfHeight - (measurement.position / scale) // Invertir Y
      const text = `${measurement.distance.toFixed(1)} cm`
      pdf.text(text, x + 0.2, y)
    }
  })
  
  // Guardar PDF
  pdf.save('metricdraw-design.pdf')
}

