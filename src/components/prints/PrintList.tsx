import { useState, useEffect } from 'react';
import { usePrints } from '../../hooks/usePrints';
import { useFilaments } from '../../hooks/useFilaments';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import PrintCard from './PrintCard';
import PrintForm from './PrintForm';
import type { Print, PrintFormData, Settings } from '../../types';
import { formatCurrency, formatWeight, formatTime } from '../../utils/formatters';
import { MESSAGES, STORAGE_KEYS, DEFAULT_SETTINGS } from '../../utils/constants';
import './PrintList.css';

export default function PrintList() {
  const { prints, addPrint, deletePrint, getPrintStats } = usePrints();
  const { filaments, getFilamentById, getAvailableFilaments, reduceFilamentWeight } = useFilaments();
  const [settings] = useLocalStorage<Settings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);

  const [showForm, setShowForm] = useState(false);
  const [editingPrint, setEditingPrint] = useState<Print | undefined>();
  const [searchQuery, setSearchQuery] = useState('');
  const [prefilledData, setPrefilledData] = useState<Partial<PrintFormData> | null>(null);

  const stats = getPrintStats();
  const availableFilaments = getAvailableFilaments();

  // Detectar datos pre-llenados desde la calculadora
  useEffect(() => {
    const savedData = localStorage.getItem('CALCULATOR_TO_PRINT_DATA');
    if (savedData) {
      try {
        const data = JSON.parse(savedData);
        setPrefilledData(data);
        setShowForm(true);
        // Limpiar los datos de localStorage
        localStorage.removeItem('CALCULATOR_TO_PRINT_DATA');
      } catch (error) {
        console.error('Error loading calculator data:', error);
        localStorage.removeItem('CALCULATOR_TO_PRINT_DATA');
      }
    }
  }, []);

  const handleAddClick = () => {
    if (availableFilaments.length === 0) {
      alert('No hay filamentos con stock disponible. Añade filamentos primero.');
      return;
    }
    setEditingPrint(undefined);
    setShowForm(true);
  };

  const handleFormSubmit = (data: PrintFormData) => {
    const filament = getFilamentById(data.filamentId);
    if (!filament) {
      alert('Filamento no encontrado');
      return;
    }

    // Añadir la impresión
    addPrint(data, filament.costPerGram, settings);

    // Reducir el stock del filamento
    reduceFilamentWeight(data.filamentId, data.weightUsed);

    setShowForm(false);
    setEditingPrint(undefined);
    setPrefilledData(null);
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingPrint(undefined);
    setPrefilledData(null);
  };

  const handleDelete = (id: string) => {
    deletePrint(id);
  };

  const filteredPrints = searchQuery
    ? prints.filter(p =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.notes?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : prints;

  return (
    <div className="section-container">
      <div className="section-header">
        <div>
          <h2>🖨️ Registro de Impresiones</h2>
          <p>Registra y gestiona tus impresiones 3D</p>
        </div>
        <button className="btn" onClick={handleAddClick}>
          ➕ Nueva Impresión
        </button>
      </div>

      {/* Estadísticas */}
      {prints.length > 0 && (
        <div className="print-stats">
          <div className="stat-card">
            <span className="stat-icon">🖨️</span>
            <div className="stat-info">
              <span className="stat-value">{stats.totalPrints}</span>
              <span className="stat-label">Impresiones</span>
            </div>
          </div>

          <div className="stat-card">
            <span className="stat-icon">💰</span>
            <div className="stat-info">
              <span className="stat-value">{formatCurrency(stats.totalCost)}</span>
              <span className="stat-label">Coste Total</span>
            </div>
          </div>

          <div className="stat-card">
            <span className="stat-icon">🧵</span>
            <div className="stat-info">
              <span className="stat-value">{formatWeight(stats.totalFilamentUsed, false)}</span>
              <span className="stat-label">Filamento Usado</span>
            </div>
          </div>

          <div className="stat-card">
            <span className="stat-icon">⏱️</span>
            <div className="stat-info">
              <span className="stat-value">{formatTime(stats.totalTime)}</span>
              <span className="stat-label">Tiempo Total</span>
            </div>
          </div>

          <div className="stat-card">
            <span className="stat-icon">📊</span>
            <div className="stat-info">
              <span className="stat-value">{formatCurrency(stats.averageCost)}</span>
              <span className="stat-label">Coste Promedio</span>
            </div>
          </div>
        </div>
      )}

      {/* Formulario */}
      {showForm && (
        <div className="form-container">
          {prefilledData && (
            <div className="calculator-notice">
              <span className="notice-icon">🧮</span>
              <div className="notice-content">
                <strong>Datos importados desde la Calculadora</strong>
                <p>Los campos se han pre-llenado con los datos de tu cálculo. Solo necesitas añadir el nombre del objeto.</p>
              </div>
            </div>
          )}
          <PrintForm
            print={editingPrint}
            availableFilaments={availableFilaments}
            settings={settings}
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
            initialData={prefilledData || undefined}
          />
        </div>
      )}

      {/* Búsqueda */}
      {prints.length > 0 && !showForm && (
        <div className="search-container">
          <input
            type="text"
            className="search-input"
            placeholder="🔍 Buscar impresiones por nombre o notas..."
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

      {/* Lista de Impresiones */}
      {!showForm && (
        <>
          {filteredPrints.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">🖨️</span>
              <h3>
                {prints.length === 0
                  ? 'No hay impresiones'
                  : 'No se encontraron impresiones'}
              </h3>
              <p>
                {prints.length === 0
                  ? MESSAGES.NO_PRINTS
                  : 'Intenta con otra búsqueda'}
              </p>
              {prints.length === 0 && availableFilaments.length > 0 && (
                <button className="btn mt-3" onClick={handleAddClick}>
                  ➕ Registrar Primera Impresión
                </button>
              )}
              {prints.length === 0 && availableFilaments.length === 0 && (
                <p className="mt-2" style={{ color: '#ed8936' }}>
                  Primero debes añadir filamentos con stock disponible
                </p>
              )}
            </div>
          ) : (
            <div className="prints-grid">
              {filteredPrints.map(print => {
                const filament = getFilamentById(print.filamentId);
                return (
                  <PrintCard
                    key={print.id}
                    print={print}
                    filament={filament}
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
