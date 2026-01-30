import type { Sale, Print } from '../../types';
import { formatCurrency, formatDate, formatPercentage } from '../../utils/formatters';
import './SaleCard.css';

interface SaleCardProps {
  sale: Sale;
  print?: Print;
  onEdit: (sale: Sale) => void;
  onDelete: (id: string) => void;
}

export default function SaleCard({ sale, print, onEdit, onDelete }: SaleCardProps) {
  const handleDelete = () => {
    if (window.confirm('¿Estás seguro de que quieres eliminar esta venta?')) {
      onDelete(sale.id);
    }
  };

  const isProfitable = sale.profit > 0;
  const profitColor = isProfitable ? '#48bb78' : '#f56565';

  // Calcular margen de beneficio
  const profitMargin = (sale.profit / sale.salePrice) * 100;

  // Calcular desglose de ingresos
  const productionCost = print ? print.totalCost : 0;
  const netProfit = sale.profit;

  return (
    <div className={`sale-card ${isProfitable ? 'profitable' : 'unprofitable'}`}>
      <div className="sale-card-header">
        <div className="sale-info">
          {sale.customer && (
            <div className="customer-badge">
              <span className="customer-icon">👤</span>
              <span className="customer-name">{sale.customer}</span>
            </div>
          )}
          <h3 className="sale-print-name">{print?.name || 'Impresión no disponible'}</h3>
          <span className="sale-date">{formatDate(sale.saleDate)}</span>
        </div>
        <div className="sale-profit-badge" style={{ borderColor: profitColor }}>
          <span className="profit-label">Beneficio</span>
          <span className="profit-value" style={{ color: profitColor }}>
            {formatCurrency(sale.profit)}
          </span>
          <span className="profit-margin" style={{ color: profitColor }}>
            {formatPercentage(profitMargin, 1)}
          </span>
        </div>
      </div>

      <div className="sale-details-grid">
        {/* Precio de venta */}
        <div className="sale-detail-item">
          <span className="detail-icon">💵</span>
          <div className="detail-content">
            <span className="detail-label">Precio de Venta</span>
            <span className="detail-value">{formatCurrency(sale.salePrice)}</span>
          </div>
        </div>

        {/* Coste de producción */}
        <div className="sale-detail-item">
          <span className="detail-icon">🏭</span>
          <div className="detail-content">
            <span className="detail-label">Coste Producción</span>
            <span className="detail-value">{formatCurrency(productionCost)}</span>
          </div>
        </div>

        {/* Envío */}
        <div className="sale-detail-item">
          <span className="detail-icon">📦</span>
          <div className="detail-content">
            <span className="detail-label">Envío</span>
            <span className="detail-value">{formatCurrency(sale.shippingCost)}</span>
            <span className="detail-subtitle">{sale.shippingMethod}</span>
          </div>
        </div>

        {/* Ingresos totales */}
        <div className="sale-detail-item">
          <span className="detail-icon">💰</span>
          <div className="detail-content">
            <span className="detail-label">Ingresos Totales</span>
            <span className="detail-value">{formatCurrency(sale.totalRevenue)}</span>
          </div>
        </div>
      </div>

      {/* Gráfico de breakdown */}
      <div className="sale-breakdown">
        <div className="breakdown-header">
          <span>Desglose Financiero</span>
        </div>
        <div className="breakdown-bar">
          <div
            className="breakdown-segment production"
            style={{
              width: `${(productionCost / sale.totalRevenue) * 100}%`
            }}
            title={`Producción: ${formatCurrency(productionCost)}`}
          >
            {((productionCost / sale.totalRevenue) * 100) > 15 && (
              <span className="segment-label">
                {((productionCost / sale.totalRevenue) * 100).toFixed(0)}%
              </span>
            )}
          </div>
          <div
            className="breakdown-segment shipping"
            style={{
              width: `${(sale.shippingCost / sale.totalRevenue) * 100}%`
            }}
            title={`Envío: ${formatCurrency(sale.shippingCost)}`}
          >
            {((sale.shippingCost / sale.totalRevenue) * 100) > 10 && (
              <span className="segment-label">
                {((sale.shippingCost / sale.totalRevenue) * 100).toFixed(0)}%
              </span>
            )}
          </div>
          <div
            className={`breakdown-segment profit ${isProfitable ? 'positive' : 'negative'}`}
            style={{
              width: `${Math.abs((netProfit / sale.totalRevenue) * 100)}%`
            }}
            title={`Beneficio: ${formatCurrency(netProfit)}`}
          >
            {Math.abs((netProfit / sale.totalRevenue) * 100) > 15 && (
              <span className="segment-label">
                {Math.abs((netProfit / sale.totalRevenue) * 100).toFixed(0)}%
              </span>
            )}
          </div>
        </div>
        <div className="breakdown-legend">
          <div className="legend-item">
            <span className="legend-color production"></span>
            <span>Producción</span>
          </div>
          <div className="legend-item">
            <span className="legend-color shipping"></span>
            <span>Envío</span>
          </div>
          <div className="legend-item">
            <span className={`legend-color profit ${isProfitable ? 'positive' : 'negative'}`}></span>
            <span>Beneficio</span>
          </div>
        </div>
      </div>

      {/* Notas */}
      {sale.notes && (
        <div className="sale-notes">
          <span className="notes-icon">📝</span>
          <p>{sale.notes}</p>
        </div>
      )}

      {/* Acciones */}
      <div className="sale-actions">
        <button className="btn-secondary btn-sm" onClick={() => onEdit(sale)}>
          ✏️ Editar
        </button>
        <button className="btn-danger btn-sm" onClick={handleDelete}>
          🗑️ Eliminar
        </button>
      </div>
    </div>
  );
}
