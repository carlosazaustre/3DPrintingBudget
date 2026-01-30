import { useState } from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useFilaments } from '../../hooks/useFilaments';
import { usePrints } from '../../hooks/usePrints';
import { useSales } from '../../hooks/useSales';
import type { Settings as SettingsType, ShippingRate } from '../../types';
import { STORAGE_KEYS, DEFAULT_SETTINGS } from '../../utils/constants';
import { formatCurrency } from '../../utils/formatters';
import './Settings.css';

export default function Settings() {
  const [settings, setSettings] = useLocalStorage<SettingsType>(
    STORAGE_KEYS.SETTINGS,
    DEFAULT_SETTINGS
  );
  const { filaments } = useFilaments();
  const { prints } = usePrints();
  const { sales } = useSales();

  const [editingRate, setEditingRate] = useState<ShippingRate | null>(null);
  const [showRateForm, setShowRateForm] = useState(false);
  const [rateFormData, setRateFormData] = useState({
    name: '',
    maxWeight: 0,
    cost: 0
  });

  // Actualizar configuración general
  const handleSettingChange = (key: keyof SettingsType, value: number | string) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  // Gestión de tarifas de envío
  const handleAddRate = () => {
    setEditingRate(null);
    setRateFormData({ name: '', maxWeight: 0, cost: 0 });
    setShowRateForm(true);
  };

  const handleEditRate = (rate: ShippingRate) => {
    setEditingRate(rate);
    setRateFormData({
      name: rate.name,
      maxWeight: rate.maxWeight,
      cost: rate.cost
    });
    setShowRateForm(true);
  };

  const handleDeleteRate = (rateId: string) => {
    if (confirm('¿Eliminar esta tarifa de envío?')) {
      setSettings(prev => ({
        ...prev,
        shippingRates: prev.shippingRates.filter(r => r.id !== rateId)
      }));
    }
  };

  const handleSaveRate = () => {
    if (!rateFormData.name.trim() || rateFormData.maxWeight <= 0 || rateFormData.cost < 0) {
      alert('Por favor completa todos los campos correctamente');
      return;
    }

    if (editingRate) {
      // Editar tarifa existente
      setSettings(prev => ({
        ...prev,
        shippingRates: prev.shippingRates.map(r =>
          r.id === editingRate.id
            ? { ...r, ...rateFormData }
            : r
        )
      }));
    } else {
      // Añadir nueva tarifa
      const newRate: ShippingRate = {
        id: Date.now().toString(),
        ...rateFormData
      };
      setSettings(prev => ({
        ...prev,
        shippingRates: [...prev.shippingRates, newRate]
      }));
    }

    setShowRateForm(false);
    setEditingRate(null);
  };

  // Exportar datos
  const handleExportJSON = () => {
    const data = {
      filaments,
      prints,
      sales,
      settings,
      exportDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `3d-printing-budget-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCSV = () => {
    // Exportar ventas a CSV
    if (sales.length === 0) {
      alert('No hay datos de ventas para exportar');
      return;
    }

    const headers = ['Fecha', 'Cliente', 'Precio Venta', 'Método Envío', 'Coste Envío', 'Beneficio', 'Margen %'];
    const rows = sales.map(sale => [
      new Date(sale.saleDate).toLocaleDateString(),
      sale.customer || 'Sin cliente',
      sale.salePrice.toFixed(2),
      sale.shippingMethod,
      sale.shippingCost.toFixed(2),
      sale.profit.toFixed(2),
      ((sale.profit / sale.salePrice) * 100).toFixed(1)
    ]);

    const csv = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ventas-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Importar datos
  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);

        if (confirm('¿Importar estos datos? Esto sobrescribirá todos los datos actuales.')) {
          if (data.filaments) localStorage.setItem(STORAGE_KEYS.FILAMENTS, JSON.stringify(data.filaments));
          if (data.prints) localStorage.setItem(STORAGE_KEYS.PRINTS, JSON.stringify(data.prints));
          if (data.sales) localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(data.sales));
          if (data.settings) setSettings(data.settings);

          alert('Datos importados correctamente. Recarga la página para ver los cambios.');
          window.location.reload();
        }
      } catch (error) {
        alert('Error al importar: archivo JSON inválido');
      }
    };
    reader.readAsText(file);
  };

  // Resetear configuración
  const handleResetSettings = () => {
    if (confirm('¿Resetear configuración a valores por defecto?')) {
      setSettings(DEFAULT_SETTINGS);
    }
  };

  return (
    <div className="section-container">
      <div className="section-header">
        <div>
          <h2>⚙️ Configuración</h2>
          <p>Personaliza los parámetros de tu negocio</p>
        </div>
      </div>

      <div className="settings-grid">
        {/* Configuración Eléctrica */}
        <div className="settings-section">
          <h3>⚡ Configuración Eléctrica</h3>

          <div className="setting-item">
            <label htmlFor="electricityRate" className="setting-label">
              Tarifa Eléctrica (€/kWh)
            </label>
            <input
              type="number"
              id="electricityRate"
              className="form-input"
              value={settings.electricityRate}
              onChange={(e) => handleSettingChange('electricityRate', parseFloat(e.target.value) || 0)}
              step="0.01"
              min="0"
            />
            <span className="setting-help">
              Coste actual: {formatCurrency(settings.electricityRate)}/kWh
            </span>
          </div>

          <div className="setting-item">
            <label htmlFor="printerPower" className="setting-label">
              Consumo de Impresora (Watts)
            </label>
            <input
              type="number"
              id="printerPower"
              className="form-input"
              value={settings.printerPower}
              onChange={(e) => handleSettingChange('printerPower', parseFloat(e.target.value) || 0)}
              step="1"
              min="0"
            />
            <span className="setting-help">
              Potencia: {settings.printerPower}W
            </span>
          </div>
        </div>

        {/* Configuración de Ventas */}
        <div className="settings-section">
          <h3>💰 Configuración de Ventas</h3>

          <div className="setting-item">
            <label htmlFor="defaultMargin" className="setting-label">
              Margen de Beneficio por Defecto (%)
            </label>
            <input
              type="number"
              id="defaultMargin"
              className="form-input"
              value={settings.defaultMargin}
              onChange={(e) => handleSettingChange('defaultMargin', parseFloat(e.target.value) || 0)}
              step="1"
              min="0"
              max="200"
            />
            <span className="setting-help">
              Margen sugerido: {settings.defaultMargin}%
            </span>
          </div>

          <div className="setting-item">
            <label htmlFor="currency" className="setting-label">
              Moneda
            </label>
            <select
              id="currency"
              className="form-select"
              value={settings.currency}
              onChange={(e) => handleSettingChange('currency', e.target.value)}
            >
              <option value="EUR">EUR (€)</option>
              <option value="USD">USD ($)</option>
              <option value="GBP">GBP (£)</option>
            </select>
          </div>
        </div>

        {/* Tarifas de Envío */}
        <div className="settings-section full-width">
          <div className="section-header-small">
            <h3>📦 Tarifas de Envío</h3>
            <button className="btn-sm" onClick={handleAddRate}>
              ➕ Nueva Tarifa
            </button>
          </div>

          {showRateForm && (
            <div className="rate-form">
              <h4>{editingRate ? 'Editar Tarifa' : 'Nueva Tarifa'}</h4>
              <div className="rate-form-grid">
                <div className="form-group">
                  <label className="form-label">Nombre</label>
                  <input
                    type="text"
                    className="form-input"
                    value={rateFormData.name}
                    onChange={(e) => setRateFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Ej: Correos - Carta"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Peso Máximo (g)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={rateFormData.maxWeight || ''}
                    onChange={(e) => setRateFormData(prev => ({ ...prev, maxWeight: parseFloat(e.target.value) || 0 }))}
                    step="any"
                    min="0"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Coste (€)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={rateFormData.cost || ''}
                    onChange={(e) => setRateFormData(prev => ({ ...prev, cost: parseFloat(e.target.value) || 0 }))}
                    step="any"
                    min="0"
                  />
                </div>
              </div>
              <div className="rate-form-actions">
                <button className="btn-secondary" onClick={() => setShowRateForm(false)}>
                  Cancelar
                </button>
                <button className="btn" onClick={handleSaveRate}>
                  {editingRate ? 'Actualizar' : 'Guardar'}
                </button>
              </div>
            </div>
          )}

          <div className="rates-list">
            {settings.shippingRates.map(rate => (
              <div key={rate.id} className="rate-item">
                <div className="rate-info">
                  <div className="rate-name">{rate.name}</div>
                  <div className="rate-details">
                    Hasta {rate.maxWeight}g · {formatCurrency(rate.cost)}
                  </div>
                </div>
                <div className="rate-actions">
                  <button className="btn-icon" onClick={() => handleEditRate(rate)}>
                    ✏️
                  </button>
                  <button className="btn-icon danger" onClick={() => handleDeleteRate(rate.id)}>
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Exportar/Importar Datos */}
        <div className="settings-section full-width">
          <h3>💾 Gestión de Datos</h3>

          <div className="data-actions">
            <div className="action-group">
              <h4>Exportar Datos</h4>
              <p className="action-help">Descarga una copia de seguridad de todos tus datos</p>
              <div className="action-buttons">
                <button className="btn-secondary" onClick={handleExportJSON}>
                  📄 Exportar JSON
                </button>
                <button className="btn-secondary" onClick={handleExportCSV}>
                  📊 Exportar Ventas (CSV)
                </button>
              </div>
            </div>

            <div className="action-group">
              <h4>Importar Datos</h4>
              <p className="action-help">Restaura datos desde un archivo JSON previamente exportado</p>
              <label htmlFor="importFile" className="btn-secondary">
                📁 Seleccionar Archivo
                <input
                  type="file"
                  id="importFile"
                  accept=".json"
                  onChange={handleImportJSON}
                  style={{ display: 'none' }}
                />
              </label>
            </div>

            <div className="action-group">
              <h4>Resetear Configuración</h4>
              <p className="action-help">Restaura la configuración a valores por defecto</p>
              <button className="btn-danger" onClick={handleResetSettings}>
                ⚠️ Resetear Configuración
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
