import { useState, useMemo } from 'react';
import type { Print, PrintFormData, Filament, Settings } from '../../types';
import { VALIDATION_LIMITS } from '../../utils/constants';
import {
  calculateFilamentCost,
  calculateElectricityCost,
  calculateTotalPrintCost,
  hasEnoughFilament
} from '../../utils/calculations';
import { formatCurrency, formatWeight } from '../../utils/formatters';
import './PrintForm.css';

interface PrintFormProps {
  print?: Print;
  availableFilaments: Filament[];
  settings: Settings;
  onSubmit: (data: PrintFormData) => void;
  onCancel: () => void;
  initialData?: Partial<PrintFormData>;
}

export default function PrintForm({
  print,
  availableFilaments,
  settings,
  onSubmit,
  onCancel,
  initialData
}: PrintFormProps) {
  const [formData, setFormData] = useState<PrintFormData>({
    name: print?.name || initialData?.name || '',
    filamentId: print?.filamentId || initialData?.filamentId || '',
    weightUsed: print?.weightUsed || initialData?.weightUsed || 0,
    finalWeight: print?.finalWeight || initialData?.finalWeight || 0,
    printTime: print?.printTime || initialData?.printTime || 0,
    notes: print?.notes || initialData?.notes || '',
    date: print?.date || initialData?.date || new Date().toISOString()
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Calcular filamento seleccionado
  const selectedFilament = useMemo(() => {
    if (formData.filamentId) {
      return availableFilaments.find(f => f.id === formData.filamentId);
    }
  }, [formData.filamentId, availableFilaments]);

  // Calcular costes en tiempo real
  const filamentCost = selectedFilament
    ? calculateFilamentCost(formData.weightUsed, selectedFilament.costPerGram)
    : 0;

  const electricityCost = calculateElectricityCost(
    formData.printTime,
    settings.printerPower,
    settings.electricityRate
  );

  const totalCost = calculateTotalPrintCost(filamentCost, electricityCost);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'El nombre es obligatorio';
    }

    if (!formData.filamentId) {
      newErrors.filamentId = 'Debes seleccionar un filamento';
    }

    if (formData.weightUsed < VALIDATION_LIMITS.MIN_WEIGHT) {
      newErrors.weightUsed = `El peso usado debe ser al menos ${VALIDATION_LIMITS.MIN_WEIGHT}g`;
    }

    if (selectedFilament && !hasEnoughFilament(selectedFilament.currentWeight, formData.weightUsed)) {
      newErrors.weightUsed = `No hay suficiente filamento. Disponible: ${formatWeight(selectedFilament.currentWeight)}`;
    }

    if (formData.finalWeight < 0 || formData.finalWeight > formData.weightUsed) {
      newErrors.finalWeight = 'El peso final no puede ser mayor al peso usado';
    }

    if (formData.printTime < VALIDATION_LIMITS.MIN_TIME) {
      newErrors.printTime = `El tiempo debe ser al menos ${VALIDATION_LIMITS.MIN_TIME} minuto`;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      onSubmit(formData);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setFormData(prev => ({
      ...prev,
      [name]: name === 'weightUsed' || name === 'finalWeight' || name === 'printTime'
        ? parseFloat(value) || 0
        : value
    }));

    // Limpiar error del campo
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  return (
    <form className="print-form" onSubmit={handleSubmit}>
      <div className="form-header">
        <h3>{print ? 'Editar Impresión' : 'Nueva Impresión'}</h3>
      </div>

      <div className="form-grid">
        {/* Nombre */}
        <div className="form-group form-group-full">
          <label htmlFor="name" className="form-label">
            Nombre del Objeto *
          </label>
          <input
            type="text"
            id="name"
            name="name"
            className={`form-input ${errors.name ? 'error' : ''}`}
            value={formData.name}
            onChange={handleChange}
            placeholder="Ej: Maceta pequeña, Figura decorativa..."
          />
          {errors.name && <span className="error-message">{errors.name}</span>}
        </div>

        {/* Filamento */}
        <div className="form-group">
          <label htmlFor="filamentId" className="form-label">
            Filamento *
          </label>
          <select
            id="filamentId"
            name="filamentId"
            className={`form-select ${errors.filamentId ? 'error' : ''}`}
            value={formData.filamentId}
            onChange={handleChange}
          >
            <option value="">Selecciona un filamento...</option>
            {availableFilaments.map(filament => (
              <option key={filament.id} value={filament.id}>
                {filament.brand} - {filament.color} ({formatWeight(filament.currentWeight)} disponibles)
              </option>
            ))}
          </select>
          {errors.filamentId && <span className="error-message">{errors.filamentId}</span>}
          {selectedFilament && (
            <span className="form-help">
              Coste/gramo: {formatCurrency(selectedFilament.costPerGram)}
            </span>
          )}
        </div>

        {/* Peso usado */}
        <div className="form-group">
          <label htmlFor="weightUsed" className="form-label">
            Peso de Filamento Usado (g) *
          </label>
          <input
            type="number"
            id="weightUsed"
            name="weightUsed"
            className={`form-input ${errors.weightUsed ? 'error' : ''}`}
            value={formData.weightUsed || ''}
            onChange={handleChange}
            min={VALIDATION_LIMITS.MIN_WEIGHT}
            step="any"
            placeholder="50"
          />
          {errors.weightUsed && <span className="error-message">{errors.weightUsed}</span>}
          {formData.weightUsed > 0 && selectedFilament && (
            <span className="form-help">
              Coste filamento: {formatCurrency(filamentCost)}
            </span>
          )}
        </div>

        {/* Peso final */}
        <div className="form-group">
          <label htmlFor="finalWeight" className="form-label">
            Peso Final del Objeto (g) *
          </label>
          <input
            type="number"
            id="finalWeight"
            name="finalWeight"
            className={`form-input ${errors.finalWeight ? 'error' : ''}`}
            value={formData.finalWeight || ''}
            onChange={handleChange}
            min="0"
            step="any"
            placeholder="45"
          />
          {errors.finalWeight && <span className="error-message">{errors.finalWeight}</span>}
          <span className="form-help">
            Peso del objeto una vez terminado (para envíos)
          </span>
        </div>

        {/* Tiempo de impresión */}
        <div className="form-group">
          <label htmlFor="printTime" className="form-label">
            Tiempo de Impresión (minutos) *
          </label>
          <input
            type="number"
            id="printTime"
            name="printTime"
            className={`form-input ${errors.printTime ? 'error' : ''}`}
            value={formData.printTime || ''}
            onChange={handleChange}
            min={VALIDATION_LIMITS.MIN_TIME}
            step="any"
            placeholder="120"
          />
          {errors.printTime && <span className="error-message">{errors.printTime}</span>}
          {formData.printTime > 0 && (
            <span className="form-help">
              Coste eléctrico: {formatCurrency(electricityCost)}
            </span>
          )}
        </div>

        {/* Notas */}
        <div className="form-group form-group-full">
          <label htmlFor="notes" className="form-label">
            Notas (opcional)
          </label>
          <textarea
            id="notes"
            name="notes"
            className="form-textarea"
            value={formData.notes}
            onChange={handleChange}
            placeholder="Configuración de impresión, problemas encontrados, etc."
            rows={3}
          />
        </div>
      </div>

      {/* Resumen de costes */}
      {formData.weightUsed > 0 && formData.printTime > 0 && selectedFilament && (
        <div className="cost-summary">
          <h4>Resumen de Costes</h4>
          <div className="cost-summary-grid">
            <div className="cost-summary-item">
              <span className="cost-summary-label">Filamento:</span>
              <span className="cost-summary-value">{formatCurrency(filamentCost)}</span>
            </div>
            <div className="cost-summary-item">
              <span className="cost-summary-label">Electricidad:</span>
              <span className="cost-summary-value">{formatCurrency(electricityCost)}</span>
            </div>
            <div className="cost-summary-item total">
              <span className="cost-summary-label">Total:</span>
              <span className="cost-summary-value">{formatCurrency(totalCost)}</span>
            </div>
          </div>
        </div>
      )}

      <div className="form-actions">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancelar
        </button>
        <button type="submit" className="btn">
          {print ? 'Actualizar' : 'Registrar'} Impresión
        </button>
      </div>
    </form>
  );
}
