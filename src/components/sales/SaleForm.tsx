import { useState, useMemo } from 'react';
import type { Sale, SaleFormData, Print, Settings } from '../../types';
import { VALIDATION_LIMITS } from '../../utils/constants';
import { calculateShippingCost, calculateProfit, calculateProfitMargin } from '../../utils/calculations';
import { formatCurrency, formatWeight } from '../../utils/formatters';
import './SaleForm.css';

interface SaleFormProps {
  sale?: Sale;
  availablePrints: Print[];
  settings: Settings;
  onSubmit: (data: SaleFormData) => void;
  onCancel: () => void;
}

export default function SaleForm({
  sale,
  availablePrints,
  settings,
  onSubmit,
  onCancel
}: SaleFormProps) {
  const [formData, setFormData] = useState<SaleFormData>({
    printId: sale?.printId || '',
    salePrice: sale?.salePrice || 0,
    shippingCost: sale?.shippingCost || 0,
    shippingMethod: sale?.shippingMethod || '',
    customer: sale?.customer || '',
    notes: sale?.notes || '',
    saleDate: sale?.saleDate || new Date().toISOString()
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Compute selected print as derived state
  const selectedPrint = useMemo(() => {
    if (!formData.printId) return undefined;
    return availablePrints.find(p => p.id === formData.printId);
  }, [formData.printId, availablePrints]);

  // Compute suggested shipping as derived state
  const suggestedShipping = useMemo(() => {
    if (!selectedPrint) return null;
    return calculateShippingCost(
      selectedPrint.finalWeight,
      settings.shippingRates
    );
  }, [selectedPrint, settings.shippingRates]);

  // Calcular precio sugerido con margen
  const suggestedPrice = selectedPrint
    ? selectedPrint.totalCost * (1 + settings.defaultMargin / 100)
    : 0;

  // Calcular beneficio estimado
  const estimatedProfit = selectedPrint
    ? calculateProfit(formData.salePrice, selectedPrint.totalCost, formData.shippingCost)
    : 0;

  const profitMargin = formData.salePrice > 0
    ? calculateProfitMargin(estimatedProfit, selectedPrint?.totalCost || 0)
    : 0;

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.printId) {
      newErrors.printId = 'Debes seleccionar una impresión';
    }

    if (formData.salePrice < VALIDATION_LIMITS.MIN_COST) {
      newErrors.salePrice = `El precio de venta debe ser al menos ${formatCurrency(VALIDATION_LIMITS.MIN_COST)}`;
    }

    if (formData.shippingCost < 0) {
      newErrors.shippingCost = 'El coste de envío no puede ser negativo';
    }

    if (!formData.shippingMethod.trim()) {
      newErrors.shippingMethod = 'El método de envío es obligatorio';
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

    setFormData(prev => {
      const newData = {
        ...prev,
        [name]: name === 'salePrice' || name === 'shippingCost'
          ? parseFloat(value) || 0
          : value
      };

      // Auto-populate shipping when print is selected for the first time
      if (name === 'printId' && value && !prev.shippingMethod) {
        const print = availablePrints.find(p => p.id === value);
        if (print) {
          const shipping = calculateShippingCost(print.finalWeight, settings.shippingRates);
          if (shipping) {
            newData.shippingMethod = shipping.method;
            newData.shippingCost = shipping.cost;
          }
        }
      }

      return newData;
    });

    // Limpiar error del campo
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleUseSuggestedPrice = () => {
    setFormData(prev => ({
      ...prev,
      salePrice: suggestedPrice
    }));
  };

  const handleUseSuggestedShipping = () => {
    if (suggestedShipping) {
      setFormData(prev => ({
        ...prev,
        shippingMethod: suggestedShipping.method,
        shippingCost: suggestedShipping.cost
      }));
    }
  };

  return (
    <form className="sale-form" onSubmit={handleSubmit}>
      <div className="form-header">
        <h3>{sale ? 'Editar Venta' : 'Nueva Venta'}</h3>
      </div>

      <div className="form-grid">
        {/* Impresión */}
        <div className="form-group form-group-full">
          <label htmlFor="printId" className="form-label">
            Impresión a Vender *
          </label>
          <select
            id="printId"
            name="printId"
            className={`form-select ${errors.printId ? 'error' : ''}`}
            value={formData.printId}
            onChange={handleChange}
          >
            <option value="">Selecciona una impresión...</option>
            {availablePrints.map(print => (
              <option key={print.id} value={print.id}>
                {print.name} - Coste: {formatCurrency(print.totalCost)} - Peso: {formatWeight(print.finalWeight)}
              </option>
            ))}
          </select>
          {errors.printId && <span className="error-message">{errors.printId}</span>}
        </div>

        {/* Cliente */}
        <div className="form-group">
          <label htmlFor="customer" className="form-label">
            Cliente (opcional)
          </label>
          <input
            type="text"
            id="customer"
            name="customer"
            className="form-input"
            value={formData.customer}
            onChange={handleChange}
            placeholder="Nombre del cliente"
          />
        </div>

        {/* Precio de venta */}
        <div className="form-group">
          <label htmlFor="salePrice" className="form-label">
            Precio de Venta (€) *
          </label>
          <div className="input-with-suggestion">
            <input
              type="number"
              id="salePrice"
              name="salePrice"
              className={`form-input ${errors.salePrice ? 'error' : ''}`}
              value={formData.salePrice || ''}
              onChange={handleChange}
              min={VALIDATION_LIMITS.MIN_COST}
              step="any"
              placeholder="25.00"
            />
            {selectedPrint && suggestedPrice > 0 && (
              <button
                type="button"
                className="suggestion-btn"
                onClick={handleUseSuggestedPrice}
              >
                Usar sugerido: {formatCurrency(suggestedPrice)}
              </button>
            )}
          </div>
          {errors.salePrice && <span className="error-message">{errors.salePrice}</span>}
          {selectedPrint && (
            <span className="form-help">
              Coste de producción: {formatCurrency(selectedPrint.totalCost)}
            </span>
          )}
        </div>

        {/* Método de envío */}
        <div className="form-group">
          <label htmlFor="shippingMethod" className="form-label">
            Método de Envío *
          </label>
          <div className="input-with-suggestion">
            <select
              id="shippingMethod"
              name="shippingMethod"
              className={`form-select ${errors.shippingMethod ? 'error' : ''}`}
              value={formData.shippingMethod}
              onChange={handleChange}
            >
              <option value="">Selecciona método...</option>
              {settings.shippingRates.map(rate => (
                <option key={rate.id} value={rate.name}>
                  {rate.name} - hasta {formatWeight(rate.maxWeight)} - {formatCurrency(rate.cost)}
                </option>
              ))}
              <option value="Recogida en persona">Recogida en persona</option>
              <option value="Otro">Otro</option>
            </select>
            {suggestedShipping && (
              <button
                type="button"
                className="suggestion-btn"
                onClick={handleUseSuggestedShipping}
              >
                ✓ Sugerido para {formatWeight(selectedPrint?.finalWeight || 0)}
              </button>
            )}
          </div>
          {errors.shippingMethod && <span className="error-message">{errors.shippingMethod}</span>}
        </div>

        {/* Coste de envío */}
        <div className="form-group">
          <label htmlFor="shippingCost" className="form-label">
            Coste de Envío (€) *
          </label>
          <input
            type="number"
            id="shippingCost"
            name="shippingCost"
            className={`form-input ${errors.shippingCost ? 'error' : ''}`}
            value={formData.shippingCost || ''}
            onChange={handleChange}
            min="0"
            step="any"
            placeholder="5.00"
          />
          {errors.shippingCost && <span className="error-message">{errors.shippingCost}</span>}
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
            placeholder="Información adicional sobre la venta..."
            rows={3}
          />
        </div>
      </div>

      {/* Resumen de la venta */}
      {formData.salePrice > 0 && selectedPrint && (
        <div className={`sale-summary ${estimatedProfit > 0 ? 'profitable' : 'unprofitable'}`}>
          <h4>Resumen de la Venta</h4>
          <div className="sale-summary-grid">
            <div className="summary-item">
              <span className="summary-label">Precio Venta:</span>
              <span className="summary-value">{formatCurrency(formData.salePrice)}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Coste Producción:</span>
              <span className="summary-value">-{formatCurrency(selectedPrint.totalCost)}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Coste Envío:</span>
              <span className="summary-value">-{formatCurrency(formData.shippingCost)}</span>
            </div>
            <div className="summary-item total">
              <span className="summary-label">Beneficio Neto:</span>
              <span
                className="summary-value"
                style={{ color: estimatedProfit > 0 ? '#48bb78' : '#f56565' }}
              >
                {formatCurrency(estimatedProfit)}
              </span>
            </div>
            <div className="summary-item margin">
              <span className="summary-label">Margen:</span>
              <span
                className="summary-value"
                style={{ color: profitMargin > 0 ? '#48bb78' : '#f56565' }}
              >
                {profitMargin.toFixed(1)}%
              </span>
            </div>
          </div>
          {estimatedProfit <= 0 && (
            <div className="warning-message">
              ⚠️ Esta venta resultará en pérdidas. Considera aumentar el precio.
            </div>
          )}
        </div>
      )}

      <div className="form-actions">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancelar
        </button>
        <button type="submit" className="btn">
          {sale ? 'Actualizar' : 'Registrar'} Venta
        </button>
      </div>
    </form>
  );
}
