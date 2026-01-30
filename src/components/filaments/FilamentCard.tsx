import type { Filament } from '../../types';
import { formatCurrency, formatWeight, formatDate, formatFilamentType } from '../../utils/formatters';
import { getColorCode } from '../../utils/colorMapper';
import './FilamentCard.css';

interface FilamentCardProps {
  filament: Filament;
  onEdit: (filament: Filament) => void;
  onDelete: (id: string) => void;
}

export default function FilamentCard({ filament, onEdit, onDelete }: FilamentCardProps) {
  const stockPercentage = (filament.currentWeight / filament.originalWeight) * 100;
  const isLowStock = stockPercentage < 20;
  const isOutOfStock = filament.currentWeight === 0;

  const getStockColor = () => {
    if (isOutOfStock) return '#f56565'; // Rojo
    if (isLowStock) return '#ed8936'; // Naranja
    return '#48bb78'; // Verde
  };

  const handleDelete = () => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este filamento?')) {
      onDelete(filament.id);
    }
  };

  return (
    <div className="filament-card">
      <div className="filament-card-header">
        <div
          className="filament-color-indicator"
          style={{
            background: getColorCode(filament.color),
            boxShadow: `0 0 12px ${getColorCode(filament.color)}40`
          }}
        />
        <div className="filament-title">
          <h3>{filament.brand}</h3>
          <span className="filament-type">{formatFilamentType(filament.type)}</span>
        </div>
      </div>

      <div className="filament-details">
        <div className="filament-detail-row">
          <span className="detail-label">Color:</span>
          <span className="detail-value">{filament.color}</span>
        </div>

        <div className="filament-detail-row">
          <span className="detail-label">Coste:</span>
          <span className="detail-value">{formatCurrency(filament.cost)}</span>
        </div>

        <div className="filament-detail-row">
          <span className="detail-label">Coste/gramo:</span>
          <span className="detail-value">{formatCurrency(filament.costPerGram)}</span>
        </div>

        <div className="filament-detail-row">
          <span className="detail-label">Comprado:</span>
          <span className="detail-value">{formatDate(filament.purchaseDate)}</span>
        </div>
      </div>

      <div className="filament-stock">
        <div className="stock-header">
          <span className="stock-label">Stock:</span>
          <span className="stock-value">
            {formatWeight(filament.currentWeight)} / {formatWeight(filament.originalWeight)}
          </span>
        </div>

        <div className="stock-bar-container">
          <div
            className="stock-bar"
            style={{
              width: `${Math.min(100, stockPercentage)}%`,
              backgroundColor: getStockColor()
            }}
          />
        </div>

        <div className="stock-percentage" style={{ color: getStockColor() }}>
          {stockPercentage.toFixed(1)}% disponible
        </div>

        {isLowStock && !isOutOfStock && (
          <div className="stock-warning">⚠️ Stock bajo</div>
        )}

        {isOutOfStock && (
          <div className="stock-warning out-of-stock">❌ Sin stock</div>
        )}
      </div>

      <div className="filament-actions">
        <button
          className="btn-secondary btn-sm"
          onClick={() => onEdit(filament)}
        >
          ✏️ Editar
        </button>
        <button
          className="btn-danger btn-sm"
          onClick={handleDelete}
        >
          🗑️ Eliminar
        </button>
      </div>
    </div>
  );
}
