# Plan de Implementación - Aplicación de Gestión de Costes de Impresión 3D

## Stack Tecnológico

- **Frontend**: React 19 + TypeScript
- **Build Tool**: Vite 7
- **Estilos**: CSS (mejorable con Tailwind CSS)
- **Persistencia**: LocalStorage (MVP) → IndexedDB (futuro)

## Objetivos de la Aplicación

Gestionar el coste completo de impresiones 3D considerando:
- ✅ Cantidad de filamento utilizado
- ✅ Coste del filamento (basado en rollo original)
- ✅ Coste de electricidad
- ✅ Peso final del objeto (para envíos)
- ✅ Estimación de márgenes de ganancia

## Estructura de Datos

### Filament
```typescript
interface Filament {
  id: string;
  brand: string;
  type: string; // PLA, ABS, PETG, etc.
  color: string;
  originalWeight: number; // gramos
  currentWeight: number; // gramos
  cost: number; // precio del rollo
  costPerGram: number; // calculado
  purchaseDate: Date;
}
```

### Print
```typescript
interface Print {
  id: string;
  name: string;
  filamentId: string;
  weightUsed: number; // gramos
  finalWeight: number; // peso del objeto terminado
  printTime: number; // minutos
  filamentCost: number; // calculado
  electricityCost: number; // calculado
  totalCost: number; // calculado
  date: Date;
}
```

### Sale
```typescript
interface Sale {
  id: string;
  printId: string;
  salePrice: number;
  shippingCost: number;
  shippingMethod: string;
  totalRevenue: number;
  profit: number; // calculado
  saleDate: Date;
  customer?: string;
}
```

### Settings
```typescript
interface Settings {
  electricityRate: number; // €/kWh
  printerPower: number; // Watts
  defaultMargin: number; // % margen deseado
  shippingRates: ShippingRate[];
}

interface ShippingRate {
  name: string;
  maxWeight: number;
  cost: number;
}
```

## Arquitectura de Componentes

```
src/
├── components/
│   ├── filaments/
│   │   ├── FilamentList.tsx
│   │   ├── FilamentForm.tsx
│   │   └── FilamentCard.tsx
│   ├── prints/
│   │   ├── PrintList.tsx
│   │   ├── PrintForm.tsx
│   │   └── PrintCard.tsx
│   ├── sales/
│   │   ├── SalesList.tsx
│   │   ├── SaleForm.tsx
│   │   └── SaleCard.tsx
│   ├── calculator/
│   │   ├── CostCalculator.tsx
│   │   └── ProfitCalculator.tsx
│   ├── dashboard/
│   │   ├── Dashboard.tsx
│   │   └── Stats.tsx
│   └── settings/
│       └── Settings.tsx
├── hooks/
│   ├── useFilaments.ts
│   ├── usePrints.ts
│   ├── useSales.ts
│   └── useLocalStorage.ts
├── types/
│   └── index.ts
├── utils/
│   ├── calculations.ts
│   ├── formatters.ts
│   └── constants.ts
├── App.tsx
└── main.tsx
```

## Plan de Implementación por Fases

### FASE 1: Fundamentos y Estructura Base ⚙️
**Objetivo**: Establecer la base del proyecto

- [ ] Crear tipos TypeScript en `src/types/index.ts`
- [ ] Implementar hook `useLocalStorage` para persistencia
- [ ] Crear utilidades de cálculo en `src/utils/calculations.ts`
  - Cálculo de coste por gramo
  - Cálculo de coste eléctrico
  - Cálculo de margen de beneficio
- [ ] Implementar formatters (moneda, peso, tiempo)
- [ ] Crear layout y navegación básica
- [ ] Configurar constantes del proyecto

**Entregables**:
- Sistema de tipos completo
- Persistencia de datos funcionando
- Layout con navegación entre secciones

---

### FASE 2: Gestión de Filamentos 🧵
**Objetivo**: Gestionar inventario de filamentos

- [ ] Crear `FilamentForm.tsx` - Formulario para añadir/editar filamentos
- [ ] Crear `FilamentCard.tsx` - Tarjeta de visualización
- [ ] Crear `FilamentList.tsx` - Lista de todos los filamentos
- [ ] Implementar hook `useFilaments.ts`
- [ ] Cálculo automático de coste por gramo
- [ ] Visualización de stock actual
- [ ] Funcionalidad de editar/eliminar filamento

**Entregables**:
- CRUD completo de filamentos
- Visualización de inventario
- Cálculos automáticos de costes

---

### FASE 3: Registro de Impresiones 🖨️
**Objetivo**: Registrar impresiones y calcular costes

- [ ] Crear `PrintForm.tsx` - Formulario de nueva impresión
- [ ] Crear `PrintCard.tsx` - Tarjeta de impresión
- [ ] Crear `PrintList.tsx` - Historial de impresiones
- [ ] Implementar hook `usePrints.ts`
- [ ] Selector de filamento disponible
- [ ] Cálculo automático de costes:
  - Coste de material (filamento usado)
  - Coste eléctrico (tiempo × consumo × tarifa)
  - Coste total
- [ ] Actualización automática de stock de filamento
- [ ] Filtros y búsqueda de impresiones

**Entregables**:
- CRUD de impresiones
- Cálculos automáticos de todos los costes
- Integración con inventario de filamentos

---

### FASE 4: Sistema de Ventas 💰
**Objetivo**: Gestionar ventas y calcular beneficios

- [ ] Crear `SaleForm.tsx` - Formulario de venta
- [ ] Crear `SaleCard.tsx` - Tarjeta de venta
- [ ] Crear `SalesList.tsx` - Historial de ventas
- [ ] Implementar hook `useSales.ts`
- [ ] Selector de impresión disponible para venta
- [ ] Calculadora de costes de envío (basado en peso)
- [ ] Cálculo de beneficio real:
  - Ingresos (precio venta)
  - Costes (producción + envío)
  - Beneficio neto
- [ ] Métricas de rentabilidad

**Entregables**:
- CRUD de ventas
- Sistema de cálculo de envíos
- Análisis de beneficios por venta

---

### FASE 5: Dashboard y Analytics 📊 ✅
**Objetivo**: Visualizar métricas y estadísticas

- [x] Crear `Dashboard.tsx` - Panel principal
- [x] Resumen de métricas clave:
  - Total invertido en filamentos
  - Coste total de impresiones
  - Ingresos totales
  - Beneficio neto
  - ROI (Return on Investment)
- [x] Inventario visual de filamentos
- [x] Top impresiones más rentables
- [x] Análisis de margen promedio
- [x] Estadísticas de producción
- [x] Estilos completos y responsive

**Entregables**:
- ✅ Dashboard funcional con métricas clave
- ✅ Visualización de inventario con alertas de stock
- ✅ Análisis de rentabilidad y ROI
- ✅ Top 5 ventas más rentables
- ✅ Resumen del negocio

---

### FASE 6: Configuración y Mejoras ⚡ ✅
**Objetivo**: Configuración personalizable y mejoras finales

- [x] Crear `Settings.tsx` - Panel de configuración
- [x] Configuración de:
  - Tarifa eléctrica (€/kWh)
  - Consumo de impresora (Watts)
  - Margen de beneficio por defecto
  - Tarifas de envío personalizables (CRUD completo)
  - Moneda
- [x] Exportación de datos (JSON completo + CSV de ventas)
- [x] Importación de datos con confirmación
- [x] Resetear configuración a valores por defecto
- [x] Mejoras de UX:
  - ✅ Validación de formularios en todas las secciones
  - ✅ Mensajes de confirmación para acciones destructivas
  - ✅ Error handling
- [x] Responsive design en todos los componentes

**Entregables**:
- ✅ Sistema de configuración completo con gestión de tarifas
- ✅ Import/Export de datos (JSON y CSV)
- ✅ UX mejorada y pulida
- ✅ Interfaz completamente responsive

---

## Tecnologías Adicionales Recomendadas

### Gestión de Estado
- **React Context API** (para empezar)
- **Zustand** o **Redux Toolkit** (si crece la complejidad)

### UI/Styling
- **Tailwind CSS** (desarrollo rápido)
- **shadcn/ui** o **MUI** (componentes pre-diseñados)
- **Lucide React** (iconos)

### Validación
- **Zod** (validación de schemas)
- **React Hook Form** (gestión de formularios)

### Gráficos
- **Recharts** o **Chart.js** (visualización de datos)

### Utilidades
- **date-fns** (manejo de fechas)
- **clsx** (gestión de clases CSS)

## Fórmulas de Cálculo

### Coste por Gramo
```
costPerGram = totalCost / originalWeight
```

### Coste de Filamento Usado
```
filamentCost = weightUsed * costPerGram
```

### Coste Eléctrico
```
electricityCost = (printerPower / 1000) * (printTime / 60) * electricityRate
```

### Coste Total de Impresión
```
totalCost = filamentCost + electricityCost
```

### Precio Sugerido con Margen
```
suggestedPrice = totalCost * (1 + marginPercentage / 100)
```

### Beneficio Real
```
profit = salePrice - totalCost - shippingCost
```

### ROI (Return on Investment)
```
roi = ((totalRevenue - totalCosts) / totalCosts) * 100
```

## Criterios de Éxito

- ✅ Gestión completa de inventario de filamentos
- ✅ Registro preciso de costes de impresión
- ✅ Cálculo automático de todos los costes
- ✅ Sistema de ventas con análisis de beneficios
- ✅ Dashboard con métricas clave
- ✅ Persistencia de datos local
- ✅ Interfaz intuitiva y responsive
- ✅ Exportación de datos para análisis externo

## Mejoras Futuras (Post-MVP)

- 🔮 Backend con API REST (Node.js + Express)
- 🔮 Base de datos (PostgreSQL/MongoDB)
- 🔮 Autenticación de usuarios
- 🔮 Multi-impresora (gestión de varias impresoras)
- 🔮 Integración con slicers (Cura, PrusaSlicer)
- 🔮 Notificaciones (stock bajo, ventas realizadas)
- 🔮 App móvil (React Native)
- 🔮 Marketplace integrado
- 🔮 Gestión de clientes y pedidos
- 🔮 Facturación automática

---

**Última actualización**: 30 de Enero de 2026