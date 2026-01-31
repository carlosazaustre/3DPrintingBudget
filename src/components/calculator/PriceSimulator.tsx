import { generatePriceScenarios } from '../../utils/calculations';
import { formatCurrency } from '../../utils/formatters';
import './PriceSimulator.css';

interface PriceSimulatorProps {
  productionCost: number;
  shippingCost: number;
  currentPrice?: number;
}

export default function PriceSimulator({
  productionCost,
  shippingCost,
  currentPrice
}: PriceSimulatorProps) {
  const baseCost = productionCost + shippingCost;
  const scenarios = generatePriceScenarios(baseCost, productionCost, 5);

  if (scenarios.length === 0) {
    return null;
  }

  return (
    <div className="price-simulator">
      <div className="simulator-header">
        <span className="simulator-icon">🔢</span>
        <h4>Simulador de Precios</h4>
      </div>
      <p className="simulator-description">
        Compara diferentes escenarios de precio para tu impresión
      </p>

      <div className="scenarios-table">
        <div className="table-header">
          <div className="header-cell">Precio</div>
          <div className="header-cell">Beneficio</div>
          <div className="header-cell">Margen</div>
          <div className="header-cell">ROI</div>
        </div>

        {scenarios.map((scenario, index) => {
          const isCurrent = currentPrice && Math.abs(scenario.price - currentPrice) < 0.01;

          return (
            <div
              key={index}
              className={`table-row ${scenario.isLoss ? 'loss-row' : ''} ${
                isCurrent ? 'current-row' : ''
              }`}
            >
              <div className="table-cell price-cell">
                <span className="price-value">{formatCurrency(scenario.price)}</span>
                {isCurrent && <span className="current-badge">Actual</span>}
                {scenario.isBreakEven && <span className="breakeven-badge">Break-even</span>}
              </div>
              <div className="table-cell">
                <span
                  className="profit-value"
                  style={{ color: scenario.profit > 0 ? '#48bb78' : '#f56565' }}
                >
                  {formatCurrency(scenario.profit)}
                </span>
              </div>
              <div className="table-cell">
                <span
                  className="margin-value"
                  style={{ color: scenario.profitMargin > 0 ? '#48bb78' : '#f56565' }}
                >
                  {scenario.profitMargin.toFixed(1)}%
                </span>
              </div>
              <div className="table-cell">
                <span
                  className="roi-value"
                  style={{ color: scenario.roi > 0 ? '#48bb78' : '#f56565' }}
                >
                  {scenario.roi.toFixed(0)}%
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="simulator-footer">
        <p className="footer-note">
          💡 El margen se calcula sobre el coste de producción. El ROI muestra el retorno sobre la inversión total.
        </p>
      </div>
    </div>
  );
}
