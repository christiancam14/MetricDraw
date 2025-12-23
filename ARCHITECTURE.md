# Arquitectura de MetricDraw

## 📋 Resumen Ejecutivo

MetricDraw es una aplicación web minimalista para diseñar closets y muebles en 2D, enfocada en la creación de divisiones mediante líneas y la visualización de medidas dinámicas en tiempo real.

## 🏗️ Decisiones de Arquitectura

### 1. Framework: Vue 3 + TypeScript

**Justificación:**
- Vue 3 ofrece excelente reactividad y rendimiento
- Composition API permite código más modular y reutilizable
- TypeScript proporciona type safety y mejor DX
- Ecosistema maduro y bien documentado

### 2. Renderizado Gráfico: SVG

**Decisión: SVG sobre Canvas**

**Razones:**
1. **Interactividad nativa**: SVG permite eventos nativos en cada elemento (líneas, círculos), facilitando drag & drop sin gestión manual de hit testing
2. **Escalabilidad vectorial**: Sin pérdida de calidad al escalar
3. **Integración con Vue**: Reactividad directa mediante `v-for` y bindings
4. **Simplicidad**: Manipulación directa de elementos DOM
5. **Mejor para este caso de uso**: Líneas y texto son elementos nativos de SVG

**Cuándo usar Canvas:**
- Renderizado de miles de elementos (performance)
- Manipulación de píxeles
- Animaciones complejas frame-by-frame

### 3. Estado Global: Zustand

**Decisión: Zustand sobre Pinia/Vuex**

**Razones:**
1. **Minimalismo**: API simple, sin boilerplate
2. **TypeScript first-class**: Tipado excelente sin configuración adicional
3. **No requiere providers**: No necesita envolver la app en providers
4. **Ligero**: Bundle size pequeño
5. **Perfecto para apps pequeñas/medianas**: Ideal para este MVP

**Alternativas consideradas:**
- **Pinia**: Más "Vue-like" pero requiere más setup
- **Vuex**: Más verboso y complejo para este caso

### 4. Sistema de Coordenadas

**Especificación:**
- Origen (0,0) en esquina inferior izquierda
- Eje Y crece hacia arriba
- Eje X crece hacia la derecha

**Implementación:**
- SVG usa coordenadas con origen arriba-izquierda
- Conversión en tiempo real: `y_svg = canvasHeight - y_system`
- Funciones de conversión en `src/types/coordinate.ts`

### 5. Escala y Unidades

**Decisión: 10 píxeles = 1 centímetro**

**Justificación:**
- Escala simple y fácil de entender
- Permite trabajar con medidas realistas (ej: 50cm = 500px)
- No requiere sistema de escala explícito (como solicitado)
- Conversión directa en cálculos

## 📐 Modelo de Datos

### Líneas

```typescript
interface Line {
  id: string                    // Identificador único
  type: 'vertical' | 'horizontal'  // Orientación
  position: number              // Posición en píxeles (eje principal)
  locked: boolean              // Si está bloqueada
}
```

### Mediciones

```typescript
interface Measurement {
  id: string                   // Identificador único
  lineId: string              // Línea a la que pertenece
  distance: number            // Distancia en centímetros
  position: number           // Posición donde mostrar (eje perpendicular)
  startLine: number          // Inicio de la medida (píxeles)
  endLine: number            // Fin de la medida (píxeles)
}
```

## 🔄 Flujo de Datos

```
User Interaction
    ↓
Component Event Handler
    ↓
Zustand Store Action
    ↓
State Update
    ↓
Reactive Computed Properties
    ↓
Component Re-render (SVG)
```

### Ejemplo: Mover una línea

1. Usuario arrastra handle de línea → `startDrag()` en `DrawingCanvas.vue`
2. Mouse move → `handleMouseMove()` → `store.moveLine()`
3. Store actualiza posición → `updateMeasurements()` recalcula
4. Componente re-renderiza con nuevas posiciones y medidas

## 🧮 Lógica de Mediciones

### Algoritmo

Para cada línea:
1. **Encontrar líneas opuestas**: Filtrar líneas del mismo tipo
2. **Calcular distancias**:
   - **Antes**: Distancia a la línea anterior más cercana (o borde del canvas)
   - **Después**: Distancia a la línea siguiente más cercana (o borde del canvas)
3. **Convertir a centímetros**: `distance_cm = distance_px / 10`
4. **Crear objetos Measurement**: Uno por cada distancia calculada

### Optimización

- Mediciones se recalculan solo cuando:
  - Se agrega/mueve/elimina una línea
  - Cambia el tamaño del canvas
- No se recalculan en cada frame de drag (solo al finalizar)

## 🎨 Componentes

### DrawingCanvas.vue

**Responsabilidades:**
- Renderizar SVG con líneas y medidas
- Manejar eventos de mouse (click, drag, move)
- Convertir coordenadas entre sistemas
- Gestionar tamaño del canvas

**Props:**
- `showGrid`: Mostrar/ocultar grid
- `gridSize`: Tamaño del grid en píxeles

**Events:**
- `lineSelected`: Cuando se selecciona una línea

### Toolbar.vue

**Responsabilidades:**
- Controles de edición (bloquear, eliminar)
- Acciones globales (limpiar, exportar)
- Estadísticas (contador de líneas)
- Toggle de grid

**Props:**
- `selectedLineId`: ID de línea seleccionada
- `selectedLineType`: Tipo de línea seleccionada
- `showGrid`: Estado del grid

## 💾 Persistencia

### LocalStorage

**Estrategia:**
- Guardado automático cada 2 segundos
- Guardado al cerrar la aplicación
- Carga automática al iniciar

**Datos guardados:**
```typescript
{
  verticalLines: Line[]
  horizontalLines: Line[]
  canvasWidth: number
  canvasHeight: number
}
```

**Nota:** No se guardan las medidas (se recalculan al cargar)

## 📄 Exportación PDF

### Implementación

1. **jsPDF**: Biblioteca para generar PDFs
2. **Conversión de coordenadas**: 
   - Píxeles → Centímetros (÷ 10)
   - Sistema Y invertido (PDF: Y crece hacia abajo)
3. **Elementos exportados**:
   - Líneas (verticales y horizontales)
   - Medidas (texto con distancias)

### Limitaciones

- No se exporta el grid
- Formato fijo basado en dimensiones del canvas
- Escala implícita (10px = 1cm)

## 🔒 Gestión de Estado (Zustand)

### Store Structure

```typescript
{
  // Estado
  verticalLines: Line[]
  horizontalLines: Line[]
  measurements: Measurement[]
  canvasWidth: number
  canvasHeight: number
  draggingLineId: string | null
  draggingLineType: LineType | null
  
  // Acciones
  addLine()
  moveLine()
  deleteLine()
  toggleLockLine()
  setDraggingLine()
  setCanvasSize()
  updateMeasurements()
  clearAll()
}
```

### Patrones

- **Inmutabilidad**: Todas las actualizaciones crean nuevos arrays/objetos
- **Ordenamiento**: Líneas se mantienen ordenadas por posición
- **Validación**: Posiciones se limitan a los bordes del canvas
- **Cálculos reactivos**: `updateMeasurements()` se llama después de cambios

## 🚀 Extensibilidad Futura

### Posibles Mejoras

1. **Sistema de capas**: Agrupar líneas en secciones
2. **Líneas transversales**: Líneas que cruzan múltiples secciones
3. **Snap to grid**: Ajuste automático a grid
4. **Undo/Redo**: Historial de acciones
5. **Zoom y Pan**: Navegación en diseños grandes
6. **Templates**: Plantillas predefinidas
7. **Exportación a otros formatos**: DXF, SVG, etc.

### Arquitectura Preparada Para:

- ✅ Agregar nuevos tipos de elementos
- ✅ Extender sistema de mediciones
- ✅ Agregar validaciones de diseño
- ✅ Integrar con APIs externas
- ✅ Sistema de plugins

## 📊 Performance

### Optimizaciones Implementadas

1. **Cálculos lazy**: Mediciones solo se recalculan cuando es necesario
2. **Reactividad selectiva**: Solo componentes afectados se re-renderizan
3. **Event delegation**: Eventos manejados eficientemente en SVG
4. **LocalStorage throttling**: Guardado cada 2s, no en cada cambio

### Métricas Esperadas

- **Tiempo de renderizado inicial**: < 100ms
- **Tiempo de actualización en drag**: < 16ms (60fps)
- **Tamaño del bundle**: < 200KB (gzipped)

## 🧪 Testing (Futuro)

### Estrategia Recomendada

1. **Unit tests**: Funciones de cálculo (mediciones, coordenadas)
2. **Component tests**: Componentes Vue con Vue Test Utils
3. **Integration tests**: Flujos completos (crear → mover → exportar)
4. **E2E tests**: Cypress o Playwright para interacciones reales

## 📚 Referencias

- [Vue 3 Documentation](https://vuejs.org/)
- [Zustand Documentation](https://github.com/pmndrs/zustand)
- [SVG Specification](https://www.w3.org/Graphics/SVG/)
- [jsPDF Documentation](https://github.com/parallax/jsPDF)

