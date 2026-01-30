import type { Print, Filament } from '../../types';
import {
  formatCurrency,
  formatWeight,
  formatTime,
  formatDate,
  formatElectricityConsumption
} from '../../utils/formatters';
import { getColorCode } from '../../utils/colorMapper';
import './PrintCard.css';

interface PrintCardProps {
  print: Print;
  filament?: Filament;
  onEdit: (print: Print) => void;
  onDelete: (id: string) => void;
}

export default function PrintCard({ print, filament, onEdit, onDelete }: PrintCardProps) {
  const handleDelete = () => {
    if (window.confirm('¿Estás seguro de que quieres eliminar esta impresión?')) {
      onDelete(print.id);
    }
  };

  // Calcular porcentajes de coste
  const filamentPercentage = (print.filamentCost / print.totalCost) * 100;
  const electricityPercentage = (print.electricityCost / print.totalCost) * 100;

  return (
    <div className="print-card">
      <div className="print-card-header">
        <div className="print-name-section">
          {filament && (
            <div
              className="print-filament-indicator"
              style={{ background: getColorCode(filament.color) }}
              title={`${filament.brand} - ${filament.color}`}
            />
          )}
          <div>
            <h3>{print.name}</h3>
            <span className="print-date">{formatDate(print.date)}</span>
          </div>
        </div>
        <div className="print-total-cost">
          <span className="cost-label">Coste Total</span>
          <span className="cost-value">{formatCurrency(print.totalCost)}</span>
        </div>
      </div>

      <div className="print-details-grid">
        {/* Filamento */}
        <div className="print-detail-card">
          <div className="detail-icon">🧵</div>
          <div className="detail-content">
            <span className="detail-label">Filamento</span>
            {filament ? (
              <>
                <span className="detail-value">{filament.brand}</span>
                <span className="detail-subtitle">
                  {filament.color} - {filament.type}
                </span>
              </>
            ) : (
              <span className="detail-value text-muted">No disponible</span>
            )}
          </div>
        </div>

        {/* Peso usado */}
        <div className="print-detail-card">
          <div className="detail-icon">⚖️</div>
          <div className="detail-content">
            <span className="detail-label">Peso Usado</span>
            <span className="detail-value">{formatWeight(print.weightUsed)}</span>
            <span className="detail-subtitle">
              {formatCurrency(print.filamentCost)} ({filamentPercentage.toFixed(0)}%)
            </span>
          </div>
        </div>

        {/* Peso final */}
        <div className="print-detail-card">
          <div className="detail-icon">📦</div>
          <div className="detail-content">
            <span className="detail-label">Peso Final</span>
            <span className="detail-value">{formatWeight(print.finalWeight)}</span>
            <span className="detail-subtitle">Objeto terminado</span>
          </div>
        </div>

        {/* Tiempo */}
        <div className="print-detail-card">
          <div className="detail-icon">⏱️</div>
          <div className="detail-content">
            <span className="detail-label">Tiempo</span>
            <span className="detail-value">{formatTime(print.printTime)}</span>
            <span className="detail-subtitle">
              {formatElectricityConsumption(print.printTime, 200)}
            </span>
          </div>
        </div>

        {/* Coste eléctrico */}
        <div className="print-detail-card">
          <div className="detail-icon">⚡</div>
          <div className="detail-content">
            <span className="detail-label">Electricidad</span>
            <span className="detail-value">{formatCurrency(print.electricityCost)}</span>
            <span className="detail-subtitle">
              {electricityPercentage.toFixed(0)}% del total
            </span>
          </div>
        </div>
      </div>

      {/* Notas */}
      {print.notes && (
        <div className="print-notes">
          <span className="notes-icon">📝</span>
          <p>{print.notes}</p>
        </div>
      )}

      {/* Gráfico de costes */}
      <div className="cost-breakdown">
        <div className="cost-breakdown-header">
          <span>Desglose de costes</span>
        </div>
        <div className="cost-breakdown-bar">
          <div
            className="cost-bar filament-cost"
            style={{ width: `${filamentPercentage}%` }}
            title={`Filamento: ${formatCurrency(print.filamentCost)}`}
          >
            <span className="cost-bar-label">
              {filamentPercentage > 15 && `${filamentPercentage.toFixed(0)}%`}
            </span>
          </div>
          <div
            className="cost-bar electricity-cost"
            style={{ width: `${electricityPercentage}%` }}
            title={`Electricidad: ${formatCurrency(print.electricityCost)}`}
          >
            <span className="cost-bar-label">
              {electricityPercentage > 15 && `${electricityPercentage.toFixed(0)}%`}
            </span>
          </div>
        </div>
        <div className="cost-breakdown-legend">
          <div className="legend-item">
            <span className="legend-color filament"></span>
            <span>Filamento</span>
          </div>
          <div className="legend-item">
            <span className="legend-color electricity"></span>
            <span>Electricidad</span>
          </div>
        </div>
      </div>

      {/* Acciones */}
      <div className="print-actions">
        <button className="btn-secondary btn-sm" onClick={() => onEdit(print)}>
          ✏️ Editar
        </button>
        <button className="btn-danger btn-sm" onClick={handleDelete}>
          🗑️ Eliminar
        </button>
      </div>
    </div>
  );
}
