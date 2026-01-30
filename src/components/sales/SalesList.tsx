import { useState } from 'react';
import { useSales } from '../../hooks/useSales';
import { usePrints } from '../../hooks/usePrints';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import SaleCard from './SaleCard';
import SaleForm from './SaleForm';
import type { Sale, SaleFormData, Settings } from '../../types';
import { formatCurrency, formatPercentage } from '../../utils/formatters';
import { MESSAGES, STORAGE_KEYS, DEFAULT_SETTINGS } from '../../utils/constants';
import './SalesList.css';

export default function SalesList() {
  const { sales, addSale, deleteSale, getSalesStats } = useSales();
  const { prints, getPrintById } = usePrints();
  const [settings] = useLocalStorage<Settings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);

  const [showForm, setShowForm] = useState(false);
  const [editingSale, setEditingSale] = useState<Sale | undefined>();
  const [searchQuery, setSearchQuery] = useState('');

  const stats = getSalesStats();

  // Filtrar impresiones que no han sido vendidas
  const availablePrints = prints.filter(print =>
    !sales.some(sale => sale.printId === print.id)
  );

  const handleAddClick = () => {
    if (availablePrints.length === 0) {
      alert('No hay impresiones disponibles para vender. Registra impresiones primero.');
      return;
    }
    setEditingSale(undefined);
    setShowForm(true);
  };

  const handleFormSubmit = (data: SaleFormData) => {
    const print = getPrintById(data.printId);
    if (!print) {
      alert('Impresión no encontrada');
      return;
    }

    // Añadir la venta
    addSale(data, print.totalCost);

    setShowForm(false);
    setEditingSale(undefined);
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingSale(undefined);
  };

  const handleDelete = (id: string) => {
    deleteSale(id);
  };

  const filteredSales = searchQuery
    ? sales.filter(s =>
        s.customer?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.notes?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : sales;

  return (
    <div className="section-container">
      <div className="section-header">
        <div>
          <h2>💰 Gestión de Ventas</h2>
          <p>Registra tus ventas y calcula beneficios</p>
        </div>
        <button className="btn" onClick={handleAddClick}>
          ➕ Nueva Venta
        </button>
      </div>

      {/* Estadísticas */}
      {sales.length > 0 && (
        <div className="sales-stats">
          <div className="stat-card">
            <span className="stat-icon">💵</span>
            <div className="stat-info">
              <span className="stat-value">{stats.totalSales}</span>
              <span className="stat-label">Ventas Totales</span>
            </div>
          </div>

          <div className="stat-card">
            <span className="stat-icon">💰</span>
            <div className="stat-info">
              <span className="stat-value">{formatCurrency(stats.totalRevenue)}</span>
              <span className="stat-label">Ingresos</span>
            </div>
          </div>

          <div className="stat-card">
            <span className="stat-icon">📈</span>
            <div className="stat-info">
              <span className="stat-value" style={{ color: stats.totalProfit > 0 ? '#48bb78' : '#f56565' }}>
                {formatCurrency(stats.totalProfit)}
              </span>
              <span className="stat-label">Beneficio Total</span>
            </div>
          </div>

          <div className="stat-card">
            <span className="stat-icon">📊</span>
            <div className="stat-info">
              <span className="stat-value">{formatPercentage(stats.averageMargin, 1)}</span>
              <span className="stat-label">Margen Promedio</span>
            </div>
          </div>

          <div className="stat-card">
            <span className="stat-icon">📦</span>
            <div className="stat-info">
              <span className="stat-value">{formatCurrency(stats.totalShippingCost)}</span>
              <span className="stat-label">Envíos Totales</span>
            </div>
          </div>

          <div className="stat-card">
            <span className="stat-icon">✅</span>
            <div className="stat-info">
              <span className="stat-value">{stats.profitableSales}</span>
              <span className="stat-label">Rentables</span>
            </div>
          </div>
        </div>
      )}

      {/* Formulario */}
      {showForm && (
        <div className="form-container">
          <SaleForm
            sale={editingSale}
            availablePrints={availablePrints}
            settings={settings}
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
          />
        </div>
      )}

      {/* Búsqueda */}
      {sales.length > 0 && !showForm && (
        <div className="search-container">
          <input
            type="text"
            className="search-input"
            placeholder="🔍 Buscar ventas por cliente o notas..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              className="search-clear"
              onClick={() => setSearchQuery('')}
            >
              ✕
            </button>
          )}
        </div>
      )}

      {/* Lista de Ventas */}
      {!showForm && (
        <>
          {filteredSales.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">💰</span>
              <h3>
                {sales.length === 0
                  ? 'No hay ventas'
                  : 'No se encontraron ventas'}
              </h3>
              <p>
                {sales.length === 0
                  ? MESSAGES.NO_SALES
                  : 'Intenta con otra búsqueda'}
              </p>
              {sales.length === 0 && availablePrints.length > 0 && (
                <button className="btn mt-3" onClick={handleAddClick}>
                  ➕ Registrar Primera Venta
                </button>
              )}
              {sales.length === 0 && availablePrints.length === 0 && (
                <p className="mt-2" style={{ color: '#ed8936' }}>
                  Primero debes registrar impresiones para poder vender
                </p>
              )}
            </div>
          ) : (
            <div className="sales-grid">
              {filteredSales.map(sale => {
                const print = getPrintById(sale.printId);
                return (
                  <SaleCard
                    key={sale.id}
                    sale={sale}
                    print={print}
                    onEdit={() => {}}
                    onDelete={handleDelete}
                  />
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
