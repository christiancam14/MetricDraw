# MetricDraw

Aplicación web para diseñar closets y muebles en 2D, enfocada en divisiones y módulos con mediciones dinámicas.

## 🎯 Características

- **Diseño 2D**: Creación de líneas verticales y horizontales para representar divisiones
- **Mediciones dinámicas**: Muestra distancias en tiempo real (cm) entre líneas opuestas
- **Interacción intuitiva**: Drag & drop para mover líneas, click para crear nuevas
- **Persistencia**: Guardado automático en LocalStorage
- **Exportación**: Exporta el diseño a PDF con líneas y medidas

## 🛠️ Tecnologías

- **Vue 3** con Composition API
- **TypeScript** para type safety
- **Zustand** para gestión de estado
- **SVG** para renderizado gráfico
- **jsPDF** para exportación a PDF

## 📐 Sistema de Coordenadas

- Origen (0,0) en esquina inferior izquierda
- Eje Y crece hacia arriba
- Eje X crece hacia la derecha

## 🚀 Instalación

```bash
npm install
```

## 💻 Desarrollo

```bash
npm run dev
```

## 📦 Build

```bash
npm run build
```

## 🎨 Uso

1. **Crear línea**: Click en el canvas para crear una línea vertical u horizontal
2. **Mover línea**: Arrastra el círculo (handle) en el centro de la línea
3. **Seleccionar línea**: Click en una línea para seleccionarla
4. **Bloquear/Desbloquear**: Botón 🔒 en la toolbar (solo si hay línea seleccionada)
5. **Eliminar línea**: Botón 🗑️ en la toolbar (solo si hay línea seleccionada)
6. **Exportar PDF**: Botón "📄 Exportar PDF" en la toolbar

## 🏗️ Arquitectura

### Estructura de Carpetas

```
src/
├── components/      # Componentes Vue
│   ├── DrawingCanvas.vue  # Canvas SVG principal
│   └── Toolbar.vue        # Barra de herramientas
├── store/          # Estado global (Zustand)
│   └── useDrawingStore.ts
├── types/          # Definiciones TypeScript
│   ├── line.ts            # Tipos de líneas y medidas
│   └── coordinate.ts      # Utilidades de coordenadas
├── utils/          # Utilidades
│   ├── storage.ts         # LocalStorage
│   └── pdfExport.ts      # Exportación PDF
├── App.vue         # Componente raíz
└── main.ts         # Punto de entrada
```

### Decisiones de Diseño

#### SVG vs Canvas
**Elegido: SVG**

- **Razones**:
  - Mejor para interactividad (eventos nativos en elementos)
  - Escalado vectorial sin pérdida de calidad
  - Más simple para manipular elementos individuales
  - Mejor integración con Vue (reactividad directa)
  - Ideal para este caso de uso (líneas y texto)

#### Estado Global: Zustand
**Elegido: Zustand**

- **Razones**:
  - Ligero y minimalista
  - TypeScript first-class
  - No requiere providers ni boilerplate
  - Perfecto para aplicaciones pequeñas/medianas
  - API simple y directa

### Modelo de Datos

```typescript
interface Line {
  id: string
  type: 'vertical' | 'horizontal'
  position: number
  locked: boolean
}

interface Measurement {
  id: string
  lineId: string
  distance: number  // en centímetros
  position: number
  startLine: number
  endLine: number
}
```

### Lógica de Mediciones

Las medidas se calculan automáticamente para cada línea:
- **Líneas verticales**: Miden distancia a líneas verticales más cercanas (izquierda y derecha)
- **Líneas horizontales**: Miden distancia a líneas horizontales más cercanas (arriba y abajo)
- Si no hay líneas opuestas, mide desde/hasta los bordes del canvas

## 📝 Notas

- Las medidas se muestran en centímetros (asumiendo 1px = 0.1cm por defecto)
- El diseño se guarda automáticamente cada 2 segundos
- Las líneas bloqueadas se muestran con línea punteada y no se pueden mover

