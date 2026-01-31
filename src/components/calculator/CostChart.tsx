import { formatCurrency } from '../../utils/formatters';
import './CostChart.css';

interface CostChartProps {
  filamentCost: number;
  electricityCost: number;
  shippingCost?: number;
  profit?: number;
}

export default function CostChart({
  filamentCost,
  electricityCost,
  shippingCost = 0,
  profit = 0
}: CostChartProps) {
  const total = filamentCost + electricityCost + shippingCost + (profit > 0 ? profit : 0);

  if (total <= 0) {
    return null;
  }

  const filamentPercentage = (filamentCost / total) * 100;
  const electricityPercentage = (electricityCost / total) * 100;
  const shippingPercentage = (shippingCost / total) * 100;
  const profitPercentage = profit > 0 ? (profit / total) * 100 : 0;

  const segments = [
    {
      label: 'Filamento',
      value: filamentCost,
      percentage: filamentPercentage,
      color: '#667eea',
      icon: '🧵'
    },
    {
      label: 'Electricidad',
      value: electricityCost,
      percentage: electricityPercentage,
      color: '#ed8936',
      icon: '⚡'
    }
  ];

  if (shippingCost > 0) {
    segments.push({
      label: 'Envío',
      value: shippingCost,
      percentage: shippingPercentage,
      color: '#4299e1',
      icon: '📦'
    });
  }

  if (profit > 0) {
    segments.push({
      label: 'Beneficio',
      value: profit,
      percentage: profitPercentage,
      color: '#48bb78',
      icon: '💰'
    });
  }

  return (
    <div className="cost-chart">
      <div className="chart-header">
        <span className="chart-icon">📊</span>
        <h4>Distribución de Costes</h4>
      </div>
      <p className="chart-description">
        Visualización de cómo se distribuye el {profit > 0 ? 'precio total' : 'coste'}
      </p>

      {/* Bar Chart */}
      <div className="chart-bar">
        {segments.map((segment, index) => (
          <div
            key={index}
            className="bar-segment"
            style={{
              width: `${segment.percentage}%`,
              backgroundColor: segment.color
            }}
            title={`${segment.label}: ${segment.percentage.toFixed(1)}%`}
          />
        ))}
      </div>

      {/* Legend */}
      <div className="chart-legend">
        {segments.map((segment, index) => (
          <div key={index} className="legend-item">
            <div className="legend-color" style={{ backgroundColor: segment.color }} />
            <div className="legend-info">
              <div className="legend-label">
                <span className="legend-icon">{segment.icon}</span>
                <span>{segment.label}</span>
              </div>
              <div className="legend-details">
                <span className="legend-value">{formatCurrency(segment.value)}</span>
                <span className="legend-percentage">({segment.percentage.toFixed(1)}%)</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="chart-total">
        <span>Total:</span>
        <span className="total-value">{formatCurrency(total)}</span>
      </div>
    </div>
  );
}
