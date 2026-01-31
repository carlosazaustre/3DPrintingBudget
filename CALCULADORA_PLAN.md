# Plan: Calculadora de Costes 🧮

## Objetivo
Crear una herramienta de simulación que permita calcular costes, márgenes y ganancias de una impresión **antes** de realizarla, sin necesidad de crear registros en el sistema.

---

## Casos de Uso

1. **Planificación Pre-Impresión**: Quiero saber si vale la pena imprimir un objeto antes de gastar filamento
2. **Simulación de Precios**: Quiero probar diferentes precios de venta para ver cuál me da mejor margen
3. **Comparación de Filamentos**: Quiero ver qué filamento me sale más rentable para un objeto específico
4. **Cálculo Rápido**: Un cliente me pregunta cuánto costaría una pieza y necesito responder rápido

---

## Diseño de la Funcionalidad

### Ubicación
- Nueva sección en la navegación: **"🧮 Calculadora"**
- Accesible desde cualquier momento sin necesidad de tener datos previos

### Modo de Funcionamiento
Dos modos de cálculo:

#### **Modo 1: Cálculo Básico (Quick)**
Cálculo rápido sin seleccionar filamento del inventario:
- Input: Coste por gramo (manual)
- Input: Peso usado (gramos)
- Input: Tiempo de impresión (horas)
- Input: Peso final del objeto (gramos)
- **Cálculo automático de todos los costes**

#### **Modo 2: Cálculo Detallado (Advanced)**
Usando datos del inventario:
- Select: Filamento del inventario (usa su coste real)
- Input: Peso usado (gramos)
- Input: Tiempo de impresión (horas)
- Input: Peso final del objeto (gramos)
- **Validación de stock disponible**
- **Sugerencias basadas en configuración**

---

## Componentes a Crear

### 1. `Calculator.tsx` (Componente Principal)
```typescript
interface CalculatorInputs {
  // Modo básico
  manualCostPerGram?: number;

  // Modo avanzado
  filamentId?: string;

  // Común
  weightUsed: number;        // gramos de filamento usado
  printTime: number;         // horas
  finalWeight: number;       // peso final del objeto (gramos)

  // Opcional - para calcular ganancia
  desiredSalePrice?: number;
  shippingMethod?: string;
}

interface CalculatorResults {
  // Costes
  filamentCost: number;
  electricityCost: number;
  totalProductionCost: number;

  // Precio sugerido
  suggestedPrice: number;

  // Envío
  suggestedShipping: {
    method: string;
    cost: number;
  } | null;

  // Si hay precio de venta
  salePrice?: number;
  shippingCost?: number;
  netProfit?: number;
  profitMargin?: number;
  roi?: number;

  // Break-even
  breakEvenPrice: number;
}
```

### 2. Secciones del Componente

#### A. Selector de Modo
```
[ ] Cálculo Básico (manual)
[ ] Cálculo Detallado (con inventario)
```

#### B. Panel de Inputs
- **Filamento**:
  - Modo Básico: Input numérico "Coste por gramo (€)"
  - Modo Detallado: Select de filamentos disponibles (muestra marca, color, coste/g)

- **Parámetros de Impresión**:
  - Peso usado (gramos)
  - Tiempo de impresión (horas y minutos)
  - Peso final del objeto (gramos)

- **Simulación de Venta** (Opcional, colapsable):
  - Precio de venta deseado
  - Método de envío (select con tarifas configuradas)

#### C. Panel de Resultados (Live Update)
Tarjetas con información calculada en tiempo real:

1. **💰 Costes de Producción**
   ```
   Filamento:     X.XX €
   Electricidad:  X.XX €
   ----------------------
   TOTAL:         X.XX €
   ```

2. **💡 Precio Sugerido**
   ```
   Con margen del XX%:  X.XX €
   ```

3. **📦 Envío Sugerido**
   ```
   Método: XXXX
   Coste:  X.XX €
   ```

4. **📈 Análisis de Ganancia** (si hay precio de venta)
   ```
   Precio Venta:   X.XX €
   - Producción:  -X.XX €
   - Envío:       -X.XX €
   ----------------------
   Beneficio:      X.XX €
   Margen:         XX.X%
   ROI:            XX.X%
   ```

5. **⚖️ Punto de Equilibrio**
   ```
   Precio mínimo de venta: X.XX €
   (para cubrir costes + envío)
   ```

#### D. Gráfico de Distribución de Costes
Gráfico circular o barra mostrando:
- % Filamento
- % Electricidad
- % Envío
- % Ganancia

#### E. Simulador de Precios
Tabla comparativa con diferentes precios:
```
| Precio | Beneficio | Margen | ROI  |
|--------|-----------|--------|------|
| 10€    | 2.50€     | 25%    | 33%  |
| 15€    | 7.50€     | 50%    | 100% |
| 20€    | 12.50€    | 62.5%  | 167% |
```

#### F. Acciones
- **Limpiar Calculadora**: Reset todos los campos
- **Guardar como Impresión**: Crear registro en la lista de impresiones
- **Exportar Cálculo**: Descargar PDF/JSON con el análisis

---

## Validaciones

1. **Stock Disponible** (Modo Detallado):
   - Si `weightUsed > filamento.currentWeight`: Mostrar warning
   - Sugerencia: "No hay suficiente filamento. Stock actual: XXXg"

2. **Valores Mínimos**:
   - Peso usado > 0
   - Tiempo > 0
   - Peso final >= 0

3. **Precio de Venta**:
   - Si es menor que el coste total: Warning "⚠️ Venderías a pérdida"

---

## Cálculos Requeridos

```typescript
// Ya existen en utils/calculations.ts:
- calculateFilamentCost()
- calculateElectricityCost()
- calculateShippingCost()
- calculateProfit()
- calculateProfitMargin()
- calculateROI()

// Nuevos a añadir:
function calculateBreakEven(
  productionCost: number,
  shippingCost: number
): number {
  return productionCost + shippingCost;
}

function generatePriceScenarios(
  baseCost: number,
  shippingCost: number,
  minMargin: number = 0,
  maxMargin: number = 200,
  step: number = 25
): PriceScenario[] {
  // Genera diferentes escenarios de precio
}
```

---

## Interfaz de Usuario

### Layout
```
┌─────────────────────────────────────────┐
│  🧮 Calculadora de Costes               │
│  Simula tus impresiones antes de hacer  │
└─────────────────────────────────────────┘

┌────────────────┬────────────────┐
│ [ ] Básico     │ [x] Detallado  │
└────────────────┴────────────────┘

┌───────────────────────────────────────────┐
│ 📋 Datos de la Impresión                  │
│                                           │
│ Filamento: [Select ▼] Prusament PLA Rojo │
│                      (0.025€/g)           │
│                                           │
│ Peso usado: [___] g                       │
│ Tiempo:     [__] h [__] min              │
│ Peso final: [___] g                       │
│                                           │
│ ┌─ Simular Venta ────────────────┐       │
│ │ Precio venta: [____] €         │       │
│ │ Envío: [Select ▼] Correos 5€   │       │
│ └────────────────────────────────┘       │
└───────────────────────────────────────────┘

┌─────────────┬─────────────┬─────────────┐
│ 💰 COSTES   │ 💡 SUGERIDO │ 📈 GANANCIA │
│             │             │             │
│ Fil: 2.50€  │ Con 50%:    │ Venta: 15€  │
│ Elec: 0.30€ │ 4.20€       │ -Prod: 2.80€│
│ ─────────── │             │ -Envío: 5€  │
│ Total: 2.80€│             │ ═══════════ │
│             │             │ Benef: 7.20€│
│             │             │ 48% margen  │
└─────────────┴─────────────┴─────────────┘

┌───────────────────────────────────────────┐
│ ⚖️ Punto de Equilibrio: 7.80€            │
│ (mínimo para no perder dinero)           │
└───────────────────────────────────────────┘

┌───────────────────────────────────────────┐
│ 📊 Distribución de Costes                 │
│ [Gráfico circular]                        │
└───────────────────────────────────────────┘

┌───────────────────────────────────────────┐
│ 🔢 Simulador de Precios                   │
│ ┌─────┬──────────┬────────┬──────┐        │
│ │ 10€ │  1.40€   │  14%   │ 50%  │        │
│ │ 15€ │  6.40€   │  43%   │ 229% │        │
│ │ 20€ │ 11.40€   │  57%   │ 407% │ ✓      │
│ └─────┴──────────┴────────┴──────┘        │
└───────────────────────────────────────────┘

[Limpiar]  [Guardar como Impresión]  [Exportar]
```

---

## Archivos a Crear/Modificar

### Nuevos
1. `src/components/calculator/Calculator.tsx` - Componente principal
2. `src/components/calculator/Calculator.css` - Estilos
3. `src/components/calculator/PriceSimulator.tsx` - Tabla de simulación
4. `src/components/calculator/CostChart.tsx` - Gráfico (opcional)

### Modificar
1. `src/components/layout/Navigation.tsx` - Añadir enlace "Calculadora"
2. `src/App.tsx` - Añadir ruta `/calculator`
3. `src/utils/calculations.ts` - Añadir `calculateBreakEven()` y `generatePriceScenarios()`

---

## Ventajas de esta Implementación

✅ **No requiere crear registros**: Simulación pura
✅ **Feedback instantáneo**: Cálculos en tiempo real
✅ **Toma de decisiones informada**: Ver si vale la pena antes de imprimir
✅ **Ahorro de tiempo**: No necesitas imprimir para saber el coste
✅ **Herramienta de presupuestos**: Para responder a clientes rápidamente
✅ **Educativa**: Entender cómo afecta cada variable al coste final
✅ **Flexible**: Dos modos para diferentes necesidades

---

## Fases de Implementación

### Fase 1: Calculadora Básica ✨ ✅
- [x] Crear componente `Calculator.tsx`
- [x] Implementar modo básico (inputs manuales)
- [x] Panel de costes de producción
- [x] Precio sugerido
- [x] Punto de equilibrio
- [x] Estilos básicos
- [x] Margen personalizable
- [x] Auto-cálculo desde inventario

### Fase 2: Integración con Inventario 🔗 ✅
- [x] Modo detallado con selector de filamentos
- [x] Validación de stock
- [x] Cálculo de envío sugerido
- [x] Toggle entre modo básico y detallado
- [x] Input de peso final del objeto
- [x] Mensaje de stock suficiente/insuficiente
- [x] Panel de envío sugerido con método y coste

### Fase 3: Simulación de Venta 💰 ✅
- [x] Sección colapsable de venta
- [x] Análisis de ganancia
- [x] Warnings de pérdidas
- [x] Input de precio de venta simulado
- [x] Cálculo de beneficio neto y margen
- [x] Alert visual cuando se vende a pérdida
- [x] Mensaje de éxito cuando es rentable

### Fase 4: Herramientas Avanzadas 📊 ✅
- [x] Simulador de precios (tabla comparativa)
- [x] Gráfico de distribución de costes
- [x] Exportar cálculo (JSON, TXT, Portapapeles)

### Fase 5: Integración Completa 🚀 ✅
- [x] Botón "Guardar como Impresión"
- [x] Pre-rellenar formulario de impresión con datos
- [x] Navegación fluida entre calculadora y registro
- [x] Aviso visual cuando se importan datos desde calculadora
- [x] Validación de modo y filamento seleccionado

---

## Estimación de Complejidad

- **Fase 1**: ~2 horas (componente base + cálculos)
- **Fase 2**: ~1 hora (integración inventario)
- **Fase 3**: ~1 hora (simulación venta)
- **Fase 4**: ~2 horas (features avanzadas)
- **Fase 5**: ~1 hora (integración)

**Total**: ~7 horas de desarrollo

---

## Ejemplo de Uso

### Escenario: Cliente pregunta precio
1. Entro en Calculadora
2. Modo Detallado → Selecciono "Prusament PLA Rojo"
3. Introduzco: 50g usados, 3 horas, 45g peso final
4. **Resultado instantáneo**: Coste 1.55€
5. Simulación de venta con 15€ → Beneficio: 8.15€ (54% margen)
6. Respondo al cliente: "15€ + envío"

### Escenario: Planificar impresión
1. Quiero imprimir una figura grande
2. Calculadora → 150g, 10 horas
3. **Resultado**: Coste 4.10€
4. Veo que tengo 120g en stock → ⚠️ No suficiente
5. Decido comprar más filamento antes de imprimir

---

## Conclusión

Esta calculadora será una herramienta esencial para:
- ✅ Planificación eficiente
- ✅ Toma de decisiones rápida
- ✅ Optimización de márgenes
- ✅ Profesionalizar el servicio de presupuestos
