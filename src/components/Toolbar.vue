<template>
  <div class="toolbar">
    <div class="toolbar-section">
      <h3 class="toolbar-title">MetricDraw</h3>
    </div>
    
    <div class="toolbar-section">
      <button
        class="toolbar-button"
        :class="{ active: selectedLineId && selectedLineType }"
        @click="handleLockToggle"
        :disabled="!selectedLineId"
        title="Bloquear/Desbloquear línea"
      >
        {{ isSelectedLineLocked ? '🔓' : '🔒' }}
      </button>
      
      <button
        class="toolbar-button"
        @click="handleDeleteLine"
        :disabled="!selectedLineId"
        title="Eliminar línea"
      >
        🗑️
      </button>
    </div>
    
    <div class="toolbar-section">
      <button
        class="toolbar-button"
        @click="handleClearAll"
        title="Limpiar todo"
      >
        Limpiar
      </button>
      
      <button
        class="toolbar-button"
        @click="handleExportPDF"
        title="Exportar a PDF"
      >
        📄 Exportar PDF
      </button>
    </div>
    
    <div class="toolbar-section">
      <label class="toolbar-checkbox">
        <input
          type="checkbox"
          v-model="localShowGrid"
          @change="handleGridToggle"
        />
        <span>Mostrar grid</span>
      </label>
    </div>
    
    <div class="toolbar-section stats">
      <div class="stat">
        <span class="stat-label">Verticales:</span>
        <span class="stat-value">{{ verticalLinesCount }}</span>
      </div>
      <div class="stat">
        <span class="stat-label">Horizontales:</span>
        <span class="stat-value">{{ horizontalLinesCount }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useDrawingStore } from '@/store/useDrawingStore'
import { exportToPDF } from '@/utils/pdfExport'
import type { LineType } from '@/types/line'

const props = defineProps<{
  selectedLineId?: string | null
  selectedLineType?: LineType | null
  showGrid?: boolean
}>()

const emit = defineEmits<{
  'update:showGrid': [value: boolean]
  'clear-selection': []
}>()

const store = useDrawingStore()
const localShowGrid = ref(props.showGrid ?? false)

const verticalLinesCount = computed(() => store.state.verticalLines.length)
const horizontalLinesCount = computed(() => store.state.horizontalLines.length)

const isSelectedLineLocked = computed(() => {
  if (!props.selectedLineId || !props.selectedLineType) return false
  
  const line = props.selectedLineType === 'vertical'
    ? store.state.verticalLines.find(l => l.id === props.selectedLineId)
    : store.state.horizontalLines.find(l => l.id === props.selectedLineId)
  
  return line?.locked ?? false
})

function handleLockToggle(): void {
  if (!props.selectedLineId || !props.selectedLineType) return
  
  store.toggleLockLine(props.selectedLineId, props.selectedLineType)
}

function handleDeleteLine(): void {
  if (!props.selectedLineId || !props.selectedLineType) return
  
  if (confirm('¿Eliminar esta línea?')) {
    store.deleteLine(props.selectedLineId, props.selectedLineType)
    emit('clear-selection')
  }
}

function handleClearAll(): void {
  if (confirm('¿Eliminar todas las líneas? Esta acción no se puede deshacer.')) {
    store.clearAll()
    emit('clear-selection')
  }
}

function handleExportPDF(): void {
  exportToPDF({
    verticalLines: store.state.verticalLines,
    horizontalLines: store.state.horizontalLines,
    measurements: store.state.measurements,
    canvasWidth: store.state.canvasWidth,
    canvasHeight: store.state.canvasHeight
  })
}

function handleGridToggle(): void {
  emit('update:showGrid', localShowGrid.value)
}
</script>

<style scoped>
.toolbar {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 1rem;
  background: white;
  border-bottom: 1px solid #e0e0e0;
  flex-wrap: wrap;
}

.toolbar-section {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.toolbar-title {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #333;
}

.toolbar-button {
  padding: 0.5rem 1rem;
  border: 1px solid #ddd;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.2s;
}

.toolbar-button:hover:not(:disabled) {
  background: #f5f5f5;
  border-color: #999;
}

.toolbar-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.toolbar-button.active {
  background: #e3f2fd;
  border-color: #2196f3;
}

.toolbar-checkbox {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  font-size: 0.9rem;
}

.toolbar-checkbox input {
  cursor: pointer;
}

.stats {
  margin-left: auto;
  gap: 1rem;
}

.stat {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
}

.stat-label {
  color: #666;
}

.stat-value {
  font-weight: 600;
  color: #333;
}
</style>

