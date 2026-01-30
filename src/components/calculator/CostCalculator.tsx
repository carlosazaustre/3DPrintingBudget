import { useState, useEffect } from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useFilaments } from '../../hooks/useFilaments';
import type { Settings } from '../../types';
import { STORAGE_KEYS, DEFAULT_SETTINGS } from '../../utils/constants';
import {
  calculateFilamentCost,
  calculateElectricityCost,
  calculateTotalPrintCost,
  calculateSuggestedPrice,
  calculateBreakEven
} from '../../utils/calculations';
import { formatCurrency } from '../../utils/formatters';
import './CostCalculator.css';

export default function CostCalculator() {
  const [settings] = useLocalStorage<Settings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
  const { filaments } = useFilaments();

  // Calcular coste promedio por gramo del inventario
  const averageCostPerGram = filaments.length > 0
    ? filaments.reduce((sum, f) => sum + f.costPerGram, 0) / filaments.length
    : 0;

  // Input state - Modo Básico
  const [costPerGram, setCostPerGram] = useState<number>(0);
  const [weightUsed, setWeightUsed] = useState<number>(0);
  const [printTimeHours, setPrintTimeHours] = useState<number>(0);
  const [printTimeMinutes, setPrintTimeMinutes] = useState<number>(0);
  const [customMargin, setCustomMargin] = useState<number>(settings.defaultMargin);

  // Auto-actualizar coste por gramo cuando cambia el promedio del inventario
  useEffect(() => {
    if (costPerGram === 0 && averageCostPerGram > 0) {
      setCostPerGram(averageCostPerGram);
    }
  }, [averageCostPerGram, costPerGram]);

  // Cálculos derivados
  const totalPrintMinutes = printTimeHours * 60 + printTimeMinutes;
  const filamentCost = calculateFilamentCost(weightUsed, costPerGram);
  const electricityCost = calculateElectricityCost(
    totalPrintMinutes,
    settings.printerPower,
    settings.electricityRate
  );
  const totalProductionCost = calculateTotalPrintCost(filamentCost, electricityCost);
  const suggestedPrice = calculateSuggestedPrice(totalProductionCost, customMargin);
  const breakEvenPrice = calculateBreakEven(totalProductionCost);

  // Reset
  const handleReset = () => {
    setCostPerGram(averageCostPerGram || 0);
    setWeightUsed(0);
    setPrintTimeHours(0);
    setPrintTimeMinutes(0);
    setCustomMargin(settings.defaultMargin);
  };

  // Usar coste promedio
  const handleUseAverageCost = () => {
    if (averageCostPerGram > 0) {
      setCostPerGram(averageCostPerGram);
    }
  };

  return (
    <div className="section-container">
      <div className="section-header">
        <div>
          <h2>🧮 Calculadora de Costes</h2>
          <p>Simula costes y precios antes de imprimir</p>
        </div>
        <button className="btn-secondary" onClick={handleReset}>
          🔄 Limpiar
        </button>
      </div>

      <div className="calculator-layout">
        {/* Panel de Inputs */}
        <div className="calculator-inputs">
          <h3>📋 Datos de la Impresión</h3>

          <div className="input-group">
            <label htmlFor="costPerGram" className="input-label">
              Coste por Gramo (€/g)
            </label>
            <input
              type="number"
              id="costPerGram"
              className="form-input"
              value={costPerGram === 0 ? '' : costPerGram}
              onChange={(e) => {
                const value = e.target.value === '' ? 0 : parseFloat(e.target.value);
                setCostPerGram(isNaN(value) ? 0 : value);
              }}
              step="0.001"
              min="0"
              placeholder="0.025"
            />
            {averageCostPerGram > 0 && (
              <button
                type="button"
                className="suggestion-btn"
                onClick={handleUseAverageCost}
                style={{ marginTop: '0.5rem' }}
              >
                📊 Usar promedio de inventario: {formatCurrency(averageCostPerGram)}/g
              </button>
            )}
            <span className="input-help">
              {filaments.length > 0
                ? `Promedio calculado de ${filaments.length} filamento(s) en stock`
                : 'Ejemplo: PLA básico ~0.020€/g, Premium ~0.030€/g'}
            </span>
          </div>

          <div className="input-group">
            <label htmlFor="weightUsed" className="input-label">
              Peso Usado (g)
            </label>
            <input
              type="number"
              id="weightUsed"
              className="form-input"
              value={weightUsed === 0 ? '' : weightUsed}
              onChange={(e) => {
                const value = e.target.value === '' ? 0 : parseFloat(e.target.value);
                setWeightUsed(isNaN(value) ? 0 : value);
              }}
              step="any"
              min="0"
              placeholder="50"
            />
            <span className="input-help">Gramos de filamento consumidos en la impresión</span>
          </div>

          <div className="input-group">
            <label className="input-label">Tiempo de Impresión</label>
            <div className="time-inputs">
              <div className="time-input-wrapper">
                <input
                  type="number"
                  className="form-input"
                  value={printTimeHours === 0 ? '' : printTimeHours}
                  onChange={(e) => {
                    const value = e.target.value === '' ? 0 : parseFloat(e.target.value);
                    setPrintTimeHours(isNaN(value) ? 0 : value);
                  }}
                  min="0"
                  placeholder="0"
                />
                <span className="time-unit">horas</span>
              </div>
              <div className="time-input-wrapper">
                <input
                  type="number"
                  className="form-input"
                  value={printTimeMinutes === 0 ? '' : printTimeMinutes}
                  onChange={(e) => {
                    const value = e.target.value === '' ? 0 : parseFloat(e.target.value);
                    setPrintTimeMinutes(isNaN(value) ? 0 : value);
                  }}
                  min="0"
                  max="59"
                  placeholder="0"
                />
                <span className="time-unit">min</span>
              </div>
            </div>
            <span className="input-help">
              Duración total de la impresión
            </span>
          </div>

          <div className="input-group">
            <label htmlFor="customMargin" className="input-label">
              Margen de Beneficio Deseado (%)
            </label>
            <input
              type="number"
              id="customMargin"
              className="form-input"
              value={customMargin === 0 ? '' : customMargin}
              onChange={(e) => {
                const value = e.target.value === '' ? 0 : parseFloat(e.target.value);
                setCustomMargin(isNaN(value) ? 0 : value);
              }}
              step="1"
              min="0"
              max="500"
              placeholder="50"
            />
            <span className="input-help">
              Ajusta el margen para ver diferentes precios sugeridos
            </span>
          </div>

          <div className="config-info">
            <h4>⚙️ Configuración Actual</h4>
            <div className="config-item">
              <span>Tarifa eléctrica:</span>
              <span>{formatCurrency(settings.electricityRate)}/kWh</span>
            </div>
            <div className="config-item">
              <span>Potencia impresora:</span>
              <span>{settings.printerPower}W</span>
            </div>
            <div className="config-item">
              <span>Margen por defecto:</span>
              <span>{settings.defaultMargin}%</span>
            </div>
          </div>
        </div>

        {/* Panel de Resultados */}
        <div className="calculator-results">
          <h3>📊 Resultados</h3>

          {totalProductionCost > 0 ? (
            <>
              {/* Costes de Producción */}
              <div className="result-card production">
                <div className="result-header">
                  <span className="result-icon">💰</span>
                  <h4>Costes de Producción (sin margen)</h4>
                </div>
                <div className="result-breakdown">
                  <div className="breakdown-item">
                    <span>Filamento:</span>
                    <span className="breakdown-value">{formatCurrency(filamentCost)}</span>
                  </div>
                  <div className="breakdown-item">
                    <span>Electricidad:</span>
                    <span className="breakdown-value">{formatCurrency(electricityCost)}</span>
                  </div>
                  <div className="breakdown-divider" />
                  <div className="breakdown-item total">
                    <span>COSTE TOTAL:</span>
                    <span className="breakdown-value">{formatCurrency(totalProductionCost)}</span>
                  </div>
                </div>
                {weightUsed > 0 && (
                  <div className="result-info">
                    Coste por gramo producido: {formatCurrency(totalProductionCost / weightUsed)}/g
                  </div>
                )}
                <div className="result-info" style={{ marginTop: '0.75rem', fontSize: '0.85rem', color: '#718096' }}>
                  ℹ️ Este es tu coste, no el precio de venta
                </div>
              </div>

              {/* Precio Sugerido */}
              <div className="result-card suggested">
                <div className="result-header">
                  <span className="result-icon">💡</span>
                  <h4>Precio de Venta Recomendado</h4>
                </div>
                <div className="result-value-large" style={{ color: '#48bb78' }}>
                  {formatCurrency(suggestedPrice)}
                </div>
                <div className="result-info" style={{ fontSize: '0.95rem', fontWeight: 600, color: '#48bb78' }}>
                  👆 Este es el precio que debes cobrar
                </div>
                <div className="result-info" style={{ marginTop: '0.5rem' }}>
                  Con margen del {customMargin}%
                </div>
                <div className="result-details">
                  <div className="detail-item">
                    <span>Tu beneficio neto:</span>
                    <span style={{ color: '#48bb78', fontWeight: 600, fontSize: '1.1rem' }}>
                      {formatCurrency(suggestedPrice - totalProductionCost)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Punto de Equilibrio */}
              <div className="result-card breakeven">
                <div className="result-header">
                  <span className="result-icon">⚖️</span>
                  <h4>Punto de Equilibrio</h4>
                </div>
                <div className="result-value-large">
                  {formatCurrency(breakEvenPrice)}
                </div>
                <div className="result-info">
                  Precio mínimo para no perder dinero
                </div>
                <div className="warning-notice">
                  ⚠️ Cualquier precio inferior resultará en pérdidas
                </div>
              </div>
            </>
          ) : (
            <div className="empty-calculator">
              <span className="empty-icon">🧮</span>
              <p>Introduce los datos de tu impresión para ver los cálculos</p>
            </div>
          )}
        </div>
      </div>

      {/* Info Footer */}
      <div className="calculator-footer">
        <div className="info-box">
          <strong>💡 Consejo:</strong> Esta calculadora te ayuda a planificar antes de imprimir. Los cálculos se basan en tu configuración actual de electricidad y margen por defecto. Puedes ajustar estos valores en{' '}
          <a href="/settings" style={{ color: '#667eea', fontWeight: 600 }}>Configuración</a>.
        </div>
      </div>
    </div>
  );
}
