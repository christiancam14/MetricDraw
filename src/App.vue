<template>
  <div class="app">
    <Toolbar
      :selected-line-id="selectedLineId"
      :selected-line-type="selectedLineType"
      :show-grid="showGrid"
      @update:show-grid="showGrid = $event"
      @clear-selection="selectedLineId = null; selectedLineType = null"
    />
    
    <div class="canvas-container">
      <DrawingCanvas
        :show-grid="showGrid"
        :grid-size="20"
        @line-selected="handleLineSelected"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useDrawingStore } from '@/store/useDrawingStore'
import { saveDesign, loadDesign } from '@/utils/storage'
import DrawingCanvas from '@/components/DrawingCanvas.vue'
import Toolbar from '@/components/Toolbar.vue'
import type { LineType } from '@/types/line'

const store = useDrawingStore()
const selectedLineId = ref<string | null>(null)
const selectedLineType = ref<LineType | null>(null)
const showGrid = ref(false)

function handleLineSelected(lineId: string, type: LineType): void {
  selectedLineId.value = lineId
  selectedLineType.value = type
}

let saveInterval: number | null = null

// Cargar diseño guardado al iniciar
onMounted(() => {
  const saved = loadDesign()
  if (saved) {
    store.loadDesign(
      saved.verticalLines,
      saved.horizontalLines,
      saved.canvasWidth,
      saved.canvasHeight
    )
  }
  
  // Guardar automáticamente cada 2 segundos
  saveInterval = window.setInterval(() => {
    saveDesign({
      verticalLines: store.state.verticalLines,
      horizontalLines: store.state.horizontalLines,
      canvasWidth: store.state.canvasWidth,
      canvasHeight: store.state.canvasHeight
    })
  }, 2000)
})

onBeforeUnmount(() => {
  if (saveInterval !== null) {
    clearInterval(saveInterval)
  }
  // Guardar al cerrar
  saveDesign({
    verticalLines: store.state.verticalLines,
    horizontalLines: store.state.horizontalLines,
    canvasWidth: store.state.canvasWidth,
    canvasHeight: store.state.canvasHeight
  })
})
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  overflow: hidden;
}

#app {
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.app {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.canvas-container {
  flex: 1;
  overflow: hidden;
}
</style>

