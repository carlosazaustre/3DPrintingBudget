import { useFilaments } from '../../hooks/useFilaments';
import { usePrints } from '../../hooks/usePrints';
import { useSales } from '../../hooks/useSales';
import { formatCurrency, formatPercentage, formatWeight } from '../../utils/formatters';
import { calculateROI } from '../../utils/calculations';
import { getColorCode } from '../../utils/colorMapper';
import './Dashboard.css';

export default function Dashboard() {
  const { filaments, getTotalInventoryValue, getLowStockFilaments } = useFilaments();
  const { prints, getTotalPrintCost, getTotalFilamentUsed } = usePrints();
  const { sales, getSalesStats } = useSales();

  const salesStats = getSalesStats();
  const totalInventoryValue = getTotalInventoryValue();
  const totalPrintsCost = getTotalPrintCost();
  const totalFilamentUsed = getTotalFilamentUsed();
  const lowStockFilaments = getLowStockFilaments();

  // Calcular ROI global
  const totalInvested = totalInventoryValue + totalPrintsCost;
  const roi = calculateROI(salesStats.totalRevenue, totalInvested);

  // Top impresiones más rentables
  const topProfitableSales = [...sales]
    .sort((a, b) => b.profit - a.profit)
    .slice(0, 5);

  return (
    <div className="section-container">
      <div className="section-header">
        <div>
          <h2>📊 Dashboard</h2>
          <p>Vista general de tu negocio de impresión 3D</p>
        </div>
      </div>

      {/* Métricas Globales */}
      <div className="dashboard-metrics">
        <div className="metric-card primary">
          <div className="metric-icon">💰</div>
          <div className="metric-content">
            <span className="metric-label">Inversión Total</span>
            <span className="metric-value">{formatCurrency(totalInvested)}</span>
            <span className="metric-help">Inventario + Costes de Producción</span>
          </div>
        </div>

        <div className="metric-card success">
          <div className="metric-icon">📈</div>
          <div className="metric-content">
            <span className="metric-label">Ingresos Totales</span>
            <span className="metric-value">{formatCurrency(salesStats.totalRevenue)}</span>
            <span className="metric-help">{salesStats.totalSales} ventas realizadas</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon">💵</div>
          <div className="metric-content">
            <span className="metric-label">Beneficio Neto</span>
            <span
              className="metric-value"
              style={{ color: salesStats.totalProfit > 0 ? '#48bb78' : '#f56565' }}
            >
              {formatCurrency(salesStats.totalProfit)}
            </span>
            <span className="metric-help">
              Margen: {formatPercentage(salesStats.averageMargin, 1)}
            </span>
          </div>
        </div>

        <div className="metric-card info">
          <div className="metric-icon">📊</div>
          <div className="metric-content">
            <span className="metric-label">ROI</span>
            <span
              className="metric-value"
              style={{ color: roi > 0 ? '#48bb78' : '#f56565' }}
            >
              {formatPercentage(roi, 1)}
            </span>
            <span className="metric-help">Retorno de la Inversión</span>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Inventario de Filamentos */}
        <div className="dashboard-section">
          <div className="dashboard-section-header">
            <h3>🎨 Inventario de Filamentos</h3>
            <span className="section-count">{filaments.length} rollos</span>
          </div>

          {filaments.length === 0 ? (
            <div className="empty-state-small">
              <p>No hay filamentos en inventario</p>
            </div>
          ) : (
            <div className="filament-inventory">
              {filaments.map(filament => {
                const stockPercentage = (filament.currentWeight / filament.originalWeight) * 100;
                const isLowStock = stockPercentage < 20;

                return (
                  <div key={filament.id} className="inventory-item">
                    <div className="inventory-color" style={{
                      backgroundColor: getColorCode(filament.color),
                      boxShadow: `0 0 8px ${getColorCode(filament.color)}40`
                    }} />
                    <div className="inventory-info">
                      <div className="inventory-name">{filament.brand} - {filament.color}</div>
                      <div className="inventory-stock">
                        <div className="stock-bar">
                          <div
                            className={`stock-fill ${isLowStock ? 'low' : ''}`}
                            style={{ width: `${Math.max(stockPercentage, 0)}%` }}
                          />
                        </div>
                        <span className="stock-text">
                          {formatWeight(filament.currentWeight)} / {formatWeight(filament.originalWeight)}
                        </span>
                      </div>
                    </div>
                    {isLowStock && <span className="low-stock-badge">⚠️ Bajo</span>}
                  </div>
                );
              })}
            </div>
          )}

          {lowStockFilaments.length > 0 && (
            <div className="warning-box">
              <strong>⚠️ Alerta de Stock:</strong> {lowStockFilaments.length} filamento(s) con stock bajo (&lt;20%)
            </div>
          )}
        </div>

        {/* Estadísticas de Producción */}
        <div className="dashboard-section">
          <div className="dashboard-section-header">
            <h3>🖨️ Estadísticas de Producción</h3>
          </div>

          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-icon-small">📦</span>
              <div className="stat-details">
                <span className="stat-value-small">{prints.length}</span>
                <span className="stat-label-small">Impresiones</span>
              </div>
            </div>

            <div className="stat-item">
              <span className="stat-icon-small">💸</span>
              <div className="stat-details">
                <span className="stat-value-small">{formatCurrency(totalPrintsCost)}</span>
                <span className="stat-label-small">Coste Total</span>
              </div>
            </div>

            <div className="stat-item">
              <span className="stat-icon-small">⚖️</span>
              <div className="stat-details">
                <span className="stat-value-small">{formatWeight(totalFilamentUsed)}</span>
                <span className="stat-label-small">Filamento Usado</span>
              </div>
            </div>

            <div className="stat-item">
              <span className="stat-icon-small">💵</span>
              <div className="stat-details">
                <span className="stat-value-small">
                  {prints.length > 0 ? formatCurrency(totalPrintsCost / prints.length) : formatCurrency(0)}
                </span>
                <span className="stat-label-small">Coste Medio</span>
              </div>
            </div>
          </div>
        </div>

        {/* Top Ventas Rentables */}
        <div className="dashboard-section full-width">
          <div className="dashboard-section-header">
            <h3>🏆 Top Ventas Más Rentables</h3>
            <span className="section-count">Top {Math.min(topProfitableSales.length, 5)}</span>
          </div>

          {topProfitableSales.length === 0 ? (
            <div className="empty-state-small">
              <p>No hay ventas registradas aún</p>
            </div>
          ) : (
            <div className="top-sales-list">
              {topProfitableSales.map((sale, index) => (
                <div key={sale.id} className="top-sale-item">
                  <div className="top-sale-rank">#{index + 1}</div>
                  <div className="top-sale-info">
                    <div className="top-sale-name">{sale.customer || 'Sin cliente'}</div>
                    <div className="top-sale-details">
                      Precio: {formatCurrency(sale.salePrice)} |
                      Envío: {sale.shippingMethod}
                    </div>
                  </div>
                  <div className="top-sale-profit">
                    <div className="profit-amount" style={{ color: '#48bb78' }}>
                      {formatCurrency(sale.profit)}
                    </div>
                    <div className="profit-margin-badge">
                      {formatPercentage((sale.profit / sale.salePrice) * 100, 1)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Resumen Final */}
      {sales.length > 0 && (
        <div className="dashboard-summary">
          <h4>📋 Resumen del Negocio</h4>
          <div className="summary-grid">
            <div className="summary-stat">
              <span className="summary-label">Ventas Rentables:</span>
              <span className="summary-value">{salesStats.profitableSales} de {salesStats.totalSales}</span>
            </div>
            <div className="summary-stat">
              <span className="summary-label">Tasa de Rentabilidad:</span>
              <span className="summary-value">
                {formatPercentage((salesStats.profitableSales / salesStats.totalSales) * 100, 0)}
              </span>
            </div>
            <div className="summary-stat">
              <span className="summary-label">Valor del Inventario:</span>
              <span className="summary-value">{formatCurrency(totalInventoryValue)}</span>
            </div>
            <div className="summary-stat">
              <span className="summary-label">Gastos de Envío:</span>
              <span className="summary-value">{formatCurrency(salesStats.totalShippingCost)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
