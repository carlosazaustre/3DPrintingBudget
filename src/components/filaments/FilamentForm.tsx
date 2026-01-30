import { useState, useEffect } from 'react';
import type { Filament, FilamentFormData } from '../../types';
import {
  FILAMENT_TYPES,
  COMMON_FILAMENT_BRANDS,
  COMMON_FILAMENT_COLORS,
  VALIDATION_LIMITS
} from '../../utils/constants';
import './FilamentForm.css';

interface FilamentFormProps {
  filament?: Filament;
  onSubmit: (data: FilamentFormData) => void;
  onCancel: () => void;
}

export default function FilamentForm({ filament, onSubmit, onCancel }: FilamentFormProps) {
  const [formData, setFormData] = useState<FilamentFormData>({
    brand: filament?.brand || '',
    type: filament?.type || 'PLA',
    color: filament?.color || '',
    originalWeight: filament?.originalWeight || 1000,
    currentWeight: filament?.currentWeight || 1000,
    cost: filament?.cost || 0,
    purchaseDate: filament?.purchaseDate || new Date().toISOString().split('T')[0]
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.brand.trim()) {
      newErrors.brand = 'La marca es obligatoria';
    }

    if (!formData.color.trim()) {
      newErrors.color = 'El color es obligatorio';
    }

    if (formData.originalWeight < VALIDATION_LIMITS.MIN_WEIGHT ||
        formData.originalWeight > VALIDATION_LIMITS.MAX_WEIGHT) {
      newErrors.originalWeight = `El peso debe estar entre ${VALIDATION_LIMITS.MIN_WEIGHT}g y ${VALIDATION_LIMITS.MAX_WEIGHT}g`;
    }

    if (formData.currentWeight < 0 || formData.currentWeight > formData.originalWeight) {
      newErrors.currentWeight = `El peso actual debe estar entre 0g y ${formData.originalWeight}g`;
    }

    if (formData.cost < VALIDATION_LIMITS.MIN_COST || formData.cost > VALIDATION_LIMITS.MAX_COST) {
      newErrors.cost = `El coste debe estar entre ${VALIDATION_LIMITS.MIN_COST}€ y ${VALIDATION_LIMITS.MAX_COST}€`;
    }

    if (!formData.purchaseDate) {
      newErrors.purchaseDate = 'La fecha de compra es obligatoria';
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
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    setFormData(prev => {
      const numericValue = name === 'originalWeight' || name === 'currentWeight' || name === 'cost'
        ? parseFloat(value) || 0
        : value;

      // Si estamos creando un nuevo filamento y cambiamos el peso original,
      // sincronizar automáticamente el peso actual
      if (!filament && name === 'originalWeight') {
        return {
          ...prev,
          originalWeight: numericValue as number,
          currentWeight: numericValue as number
        };
      }

      return {
        ...prev,
        [name]: numericValue
      };
    });

    // Limpiar error del campo cuando el usuario empiece a escribir
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const costPerGram = formData.originalWeight > 0
    ? (formData.cost / formData.originalWeight).toFixed(4)
    : '0.0000';

  return (
    <form className="filament-form" onSubmit={handleSubmit}>
      <div className="form-header">
        <h3>{filament ? 'Editar Filamento' : 'Nuevo Filamento'}</h3>
      </div>

      <div className="form-grid">
        {/* Marca */}
        <div className="form-group">
          <label htmlFor="brand" className="form-label">
            Marca *
          </label>
          <input
            type="text"
            id="brand"
            name="brand"
            list="brand-suggestions"
            className={`form-input ${errors.brand ? 'error' : ''}`}
            value={formData.brand}
            onChange={handleChange}
            placeholder="Ej: Prusament, eSUN..."
          />
          <datalist id="brand-suggestions">
            {COMMON_FILAMENT_BRANDS.map(brand => (
              <option key={brand} value={brand} />
            ))}
          </datalist>
          {errors.brand && <span className="error-message">{errors.brand}</span>}
        </div>

        {/* Tipo */}
        <div className="form-group">
          <label htmlFor="type" className="form-label">
            Tipo *
          </label>
          <select
            id="type"
            name="type"
            className="form-select"
            value={formData.type}
            onChange={handleChange}
          >
            {FILAMENT_TYPES.map(type => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        {/* Color */}
        <div className="form-group">
          <label htmlFor="color" className="form-label">
            Color *
          </label>
          <input
            type="text"
            id="color"
            name="color"
            list="color-suggestions"
            className={`form-input ${errors.color ? 'error' : ''}`}
            value={formData.color}
            onChange={handleChange}
            placeholder="Ej: Rojo, Negro..."
          />
          <datalist id="color-suggestions">
            {COMMON_FILAMENT_COLORS.map(color => (
              <option key={color} value={color} />
            ))}
          </datalist>
          {errors.color && <span className="error-message">{errors.color}</span>}
        </div>

        {/* Peso Original */}
        <div className="form-group">
          <label htmlFor="originalWeight" className="form-label">
            Peso Original (g) *
          </label>
          <input
            type="number"
            id="originalWeight"
            name="originalWeight"
            className={`form-input ${errors.originalWeight ? 'error' : ''}`}
            value={formData.originalWeight}
            onChange={handleChange}
            min={VALIDATION_LIMITS.MIN_WEIGHT}
            max={VALIDATION_LIMITS.MAX_WEIGHT}
            step="any"
          />
          {errors.originalWeight && (
            <span className="error-message">{errors.originalWeight}</span>
          )}
          <span className="form-help">
            Pesos comunes: 250g, 500g, 750g, 1000g (1kg), 2000g (2kg)
          </span>
        </div>

        {/* Peso Actual */}
        <div className="form-group">
          <label htmlFor="currentWeight" className="form-label">
            Peso Actual (g) *
          </label>
          <input
            type="number"
            id="currentWeight"
            name="currentWeight"
            className={`form-input ${errors.currentWeight ? 'error' : ''}`}
            value={formData.currentWeight}
            onChange={handleChange}
            min="0"
            max={formData.originalWeight}
            step="any"
          />
          {errors.currentWeight && (
            <span className="error-message">{errors.currentWeight}</span>
          )}
          <span className="form-help">
            {((formData.currentWeight / formData.originalWeight) * 100).toFixed(1)}% disponible
          </span>
        </div>

        {/* Coste */}
        <div className="form-group">
          <label htmlFor="cost" className="form-label">
            Coste (€) *
          </label>
          <input
            type="number"
            id="cost"
            name="cost"
            className={`form-input ${errors.cost ? 'error' : ''}`}
            value={formData.cost}
            onChange={handleChange}
            min={VALIDATION_LIMITS.MIN_COST}
            max={VALIDATION_LIMITS.MAX_COST}
            step="any"
            placeholder="20.00"
          />
          {errors.cost && <span className="error-message">{errors.cost}</span>}
          <span className="form-help">
            Coste/gramo: €{costPerGram}
          </span>
        </div>

        {/* Fecha de Compra */}
        <div className="form-group">
          <label htmlFor="purchaseDate" className="form-label">
            Fecha de Compra *
          </label>
          <input
            type="date"
            id="purchaseDate"
            name="purchaseDate"
            className={`form-input ${errors.purchaseDate ? 'error' : ''}`}
            value={formData.purchaseDate}
            onChange={handleChange}
            max={new Date().toISOString().split('T')[0]}
          />
          {errors.purchaseDate && (
            <span className="error-message">{errors.purchaseDate}</span>
          )}
        </div>
      </div>

      <div className="form-actions">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancelar
        </button>
        <button type="submit" className="btn">
          {filament ? 'Actualizar' : 'Añadir'} Filamento
        </button>
      </div>
    </form>
  );
}
