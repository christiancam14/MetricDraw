<template>
  <div class="drawing-canvas-container">
    <svg
      ref="svgRef"
      :width="canvasWidth"
      :height="canvasHeight"
      class="drawing-canvas"
      @click="handleCanvasClick"
      @mousemove="handleMouseMove"
      @mouseup="handleMouseUp"
      @mouseleave="handleMouseUp"
    >
      <!-- Grid opcional (sutil) -->
      <defs>
        <pattern
          id="grid"
          :width="gridSize"
          :height="gridSize"
          patternUnits="userSpaceOnUse"
        >
          <path
            :d="`M ${gridSize} 0 L 0 0 0 ${gridSize}`"
            fill="none"
            stroke="#e0e0e0"
            stroke-width="0.5"
            opacity="0.5"
          />
        </pattern>
      </defs>
      
      <rect
        :width="canvasWidth"
        :height="canvasHeight"
        fill="white"
        :fill-opacity="showGrid ? 0 : 1"
      />
      
      <rect
        v-if="showGrid"
        :width="canvasWidth"
        :height="canvasHeight"
        fill="url(#grid)"
      />
      
      <!-- Líneas horizontales -->
      <g v-for="line in horizontalLines" :key="line.id">
        <line
          :x1="0"
          :y1="canvasHeight - line.position"
          :x2="canvasWidth"
          :y2="canvasHeight - line.position"
          :class="[
            'drawing-line',
            'line-horizontal',
            { 'line-locked': line.locked, 'line-dragging': isDragging(line.id, 'horizontal') }
          ]"
          @mousedown.stop="startDrag($event, line.id, 'horizontal')"
        />
        <!-- Handle para arrastrar -->
        <circle
          :cx="canvasWidth / 2"
          :cy="canvasHeight - line.position"
          r="6"
          class="line-handle"
          :class="{ 'handle-locked': line.locked }"
          @mousedown.stop="startDrag($event, line.id, 'horizontal')"
        />
      </g>
      
      <!-- Líneas verticales -->
      <g v-for="line in verticalLines" :key="line.id">
        <line
          :x1="line.position"
          :y1="0"
          :x2="line.position"
          :y2="canvasHeight"
          :class="[
            'drawing-line',
            'line-vertical',
            { 'line-locked': line.locked, 'line-dragging': isDragging(line.id, 'vertical') }
          ]"
          @mousedown.stop="startDrag($event, line.id, 'vertical')"
        />
        <!-- Handle para arrastrar -->
        <circle
          :cx="line.position"
          :cy="canvasHeight / 2"
          r="6"
          class="line-handle"
          :class="{ 'handle-locked': line.locked }"
          @mousedown.stop="startDrag($event, line.id, 'vertical')"
        />
      </g>
      
      <!-- Medidas -->
      <g v-for="measurement in measurements" :key="measurement.id">
        <g v-if="getLineType(measurement.lineId) === 'vertical'">
          <!-- Línea de medida horizontal -->
          <line
            :x1="measurement.startLine"
            :y1="canvasHeight - measurement.position"
            :x2="measurement.endLine"
            :y2="canvasHeight - measurement.position"
            class="measurement-line"
            stroke-dasharray="3,3"
          />
          <!-- Texto de medida -->
          <text
            :x="measurement.position"
            :y="canvasHeight - measurement.position - 5"
            class="measurement-text"
            text-anchor="middle"
          >
            {{ formatDistance(measurement.distance) }}
          </text>
        </g>
        <g v-else>
          <!-- Línea de medida vertical -->
          <line
            :x1="measurement.position"
            :y1="canvasHeight - measurement.startLine"
            :x2="measurement.position"
            :y2="canvasHeight - measurement.endLine"
            class="measurement-line"
            stroke-dasharray="3,3"
          />
          <!-- Texto de medida -->
          <text
            :x="measurement.position + 5"
            :y="canvasHeight - measurement.position"
            class="measurement-text"
          >
            {{ formatDistance(measurement.distance) }}
          </text>
        </g>
      </g>
    </svg>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useDrawingStore } from '@/store/useDrawingStore'
import type { LineType } from '@/types/line'

const props = defineProps<{
  showGrid?: boolean
  gridSize?: number
}>()

const emit = defineEmits<{
  lineSelected: [lineId: string, type: LineType]
}>()

const store = useDrawingStore()
const svgRef = ref<SVGSVGElement | null>(null)

const canvasWidth = computed(() => store.state.canvasWidth)
const canvasHeight = computed(() => store.state.canvasHeight)
const verticalLines = computed(() => store.state.verticalLines)
const horizontalLines = computed(() => store.state.horizontalLines)
const measurements = computed(() => store.state.measurements)

const showGrid = computed(() => props.showGrid ?? false)
const gridSize = computed(() => props.gridSize ?? 20)

// Estado para rastrear si Alt está presionado (snap a centímetros)
const isAltPressed = ref(false)

function isDragging(lineId: string, type: LineType): boolean {
  return store.state.draggingLineId === lineId && store.state.draggingLineType === type
}

function getLineType(lineId: string): LineType | null {
  if (store.state.verticalLines.some(l => l.id === lineId)) return 'vertical'
  if (store.state.horizontalLines.some(l => l.id === lineId)) return 'horizontal'
  return null
}

function formatDistance(distance: number): string {
  return `${distance.toFixed(1)} cm`
}

function getSVGPoint(event: MouseEvent): { x: number; y: number } | null {
  if (!svgRef.value) return null
  
  const rect = svgRef.value.getBoundingClientRect()
  const svg = svgRef.value
  
  // Convertir coordenadas del mouse a coordenadas SVG
  const point = svg.createSVGPoint()
  point.x = event.clientX - rect.left
  point.y = event.clientY - rect.top
  
  // Convertir de coordenadas SVG (0,0 arriba) a coordenadas del sistema (0,0 abajo)
  return {
    x: point.x,
    y: canvasHeight.value - point.y
  }
}

function handleCanvasClick(event: MouseEvent): void {
  // Si hay una línea siendo arrastrada, no crear nueva
  if (store.state.draggingLineId) return
  
  const point = getSVGPoint(event)
  if (!point) return
  
  // Determinar si crear línea vertical u horizontal basado en la posición
  // Si está más cerca del borde vertical, crear vertical; si del horizontal, horizontal
  const distToVerticalEdge = Math.min(point.x, canvasWidth.value - point.x)
  const distToHorizontalEdge = Math.min(point.y, canvasHeight.value - point.y)
  
  if (distToVerticalEdge < distToHorizontalEdge) {
    // Crear línea vertical
    store.addLine('vertical', point.x)
  } else {
    // Crear línea horizontal
    store.addLine('horizontal', point.y)
  }
}

function startDrag(event: MouseEvent, lineId: string, type: LineType): void {
  const line = type === 'vertical'
    ? store.state.verticalLines.find(l => l.id === lineId)
    : store.state.horizontalLines.find(l => l.id === lineId)
  
  if (!line || line.locked) return
  
  event.preventDefault()
  store.setDraggingLine(lineId, type)
  emit('lineSelected', lineId, type)
}

function handleMouseMove(event: MouseEvent): void {
  if (!store.state.draggingLineId || !store.state.draggingLineType) return
  
  const point = getSVGPoint(event)
  if (!point) return
  
  const newPosition = store.state.draggingLineType === 'vertical' ? point.x : point.y
  store.moveLine(store.state.draggingLineId, store.state.draggingLineType, newPosition)
}

function handleMouseUp(): void {
  store.setDraggingLine(null, null)
}

let resizeHandler: (() => void) | null = null

onMounted(() => {
  // Ajustar tamaño del canvas al contenedor
  if (svgRef.value) {
    const container = svgRef.value.parentElement
    if (container) {
      const updateSize = () => {
        const rect = container.getBoundingClientRect()
        store.setCanvasSize(rect.width, rect.height)
      }
      
      updateSize()
      resizeHandler = updateSize
      window.addEventListener('resize', updateSize)
    }
  }
})

onUnmounted(() => {
  if (resizeHandler) {
    window.removeEventListener('resize', resizeHandler)
  }
})
</script>

<style scoped>
.drawing-canvas-container {
  width: 100%;
  height: 100%;
  overflow: auto;
  background: #f5f5f5;
}

.drawing-canvas {
  display: block;
  background: white;
  cursor: crosshair;
}

.drawing-line {
  stroke: #333;
  stroke-width: 2;
  cursor: move;
  pointer-events: stroke;
}

.line-locked {
  stroke: #999;
  stroke-dasharray: 5, 5;
  cursor: not-allowed;
}

.line-dragging {
  stroke: #0066cc;
  stroke-width: 3;
}

.line-handle {
  fill: #0066cc;
  cursor: move;
  pointer-events: all;
}

.handle-locked {
  fill: #999;
  cursor: not-allowed;
}

.measurement-line {
  stroke: #666;
  stroke-width: 1;
  pointer-events: none;
}

.measurement-text {
  font-size: 12px;
  fill: #666;
  font-family: Arial, sans-serif;
  pointer-events: none;
  user-select: none;
}
</style>

