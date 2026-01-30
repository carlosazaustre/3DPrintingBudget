import { useState } from 'react';
import { useFilaments } from '../../hooks/useFilaments';
import FilamentCard from './FilamentCard';
import FilamentForm from './FilamentForm';
import type { Filament, FilamentFormData } from '../../types';
import { formatCurrency, formatWeight } from '../../utils/formatters';
import { MESSAGES } from '../../utils/constants';
import './FilamentList.css';

export default function FilamentList() {
  const {
    filaments,
    addFilament,
    updateFilament,
    deleteFilament,
    getFilamentStats
  } = useFilaments();

  const [showForm, setShowForm] = useState(false);
  const [editingFilament, setEditingFilament] = useState<Filament | undefined>();
  const [filter, setFilter] = useState<'all' | 'available' | 'low' | 'out'>('all');

  const stats = getFilamentStats();

  const handleAddClick = () => {
    setEditingFilament(undefined);
    setShowForm(true);
  };

  const handleEditClick = (filament: Filament) => {
    setEditingFilament(filament);
    setShowForm(true);
  };

  const handleFormSubmit = (data: FilamentFormData) => {
    if (editingFilament) {
      updateFilament(editingFilament.id, data);
    } else {
      addFilament(data);
    }
    setShowForm(false);
    setEditingFilament(undefined);
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingFilament(undefined);
  };

  const handleDelete = (id: string) => {
    deleteFilament(id);
  };

  const getFilteredFilaments = () => {
    switch (filter) {
      case 'available':
        return filaments.filter(f => f.currentWeight > 0);
      case 'low':
        return filaments.filter(f => {
          const percentage = (f.currentWeight / f.originalWeight) * 100;
          return percentage < 20 && percentage > 0;
        });
      case 'out':
        return filaments.filter(f => f.currentWeight === 0);
      default:
        return filaments;
    }
  };

  const filteredFilaments = getFilteredFilaments();

  return (
    <div className="section-container">
      <div className="section-header">
        <div>
          <h2>🧵 Gestión de Filamentos</h2>
          <p>Administra tu inventario de filamentos</p>
        </div>
        <button className="btn" onClick={handleAddClick}>
          ➕ Añadir Filamento
        </button>
      </div>

      {/* Estadísticas */}
      {filaments.length > 0 && (
        <div className="filament-stats">
          <div className="stat-card">
            <span className="stat-icon">📦</span>
            <div className="stat-info">
              <span className="stat-value">{stats.totalFilaments}</span>
              <span className="stat-label">Total Filamentos</span>
            </div>
          </div>

          <div className="stat-card">
            <span className="stat-icon">✅</span>
            <div className="stat-info">
              <span className="stat-value">{stats.availableFilaments}</span>
              <span className="stat-label">Con Stock</span>
            </div>
          </div>

          <div className="stat-card">
            <span className="stat-icon">⚠️</span>
            <div className="stat-info">
              <span className="stat-value">{stats.lowStockFilaments}</span>
              <span className="stat-label">Stock Bajo</span>
            </div>
          </div>

          <div className="stat-card">
            <span className="stat-icon">⚖️</span>
            <div className="stat-info">
              <span className="stat-value">{formatWeight(stats.totalWeightRemaining, false)}</span>
              <span className="stat-label">Gramos Disponibles</span>
            </div>
          </div>

          <div className="stat-card">
            <span className="stat-icon">💰</span>
            <div className="stat-info">
              <span className="stat-value">{formatCurrency(stats.totalInvested)}</span>
              <span className="stat-label">Invertido</span>
            </div>
          </div>

          <div className="stat-card">
            <span className="stat-icon">💵</span>
            <div className="stat-info">
              <span className="stat-value">{formatCurrency(stats.currentValue)}</span>
              <span className="stat-label">Valor Actual</span>
            </div>
          </div>
        </div>
      )}

      {/* Formulario */}
      {showForm && (
        <div className="form-container">
          <FilamentForm
            filament={editingFilament}
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
          />
        </div>
      )}

      {/* Filtros */}
      {filaments.length > 0 && !showForm && (
        <div className="filter-container">
          <button
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            Todos ({filaments.length})
          </button>
          <button
            className={`filter-btn ${filter === 'available' ? 'active' : ''}`}
            onClick={() => setFilter('available')}
          >
            Con Stock ({stats.availableFilaments})
          </button>
          <button
            className={`filter-btn ${filter === 'low' ? 'active' : ''}`}
            onClick={() => setFilter('low')}
          >
            Stock Bajo ({stats.lowStockFilaments})
          </button>
          <button
            className={`filter-btn ${filter === 'out' ? 'active' : ''}`}
            onClick={() => setFilter('out')}
          >
            Sin Stock ({stats.totalFilaments - stats.availableFilaments})
          </button>
        </div>
      )}

      {/* Lista de Filamentos */}
      {!showForm && (
        <>
          {filteredFilaments.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">🧵</span>
              <h3>{filaments.length === 0 ? 'No hay filamentos' : 'No hay filamentos con este filtro'}</h3>
              <p>
                {filaments.length === 0
                  ? MESSAGES.NO_FILAMENTS
                  : 'Intenta cambiar el filtro para ver otros filamentos'}
              </p>
              {filaments.length === 0 && (
                <button className="btn mt-3" onClick={handleAddClick}>
                  ➕ Añadir Primer Filamento
                </button>
              )}
            </div>
          ) : (
            <div className="filaments-grid">
              {filteredFilaments.map(filament => (
                <FilamentCard
                  key={filament.id}
                  filament={filament}
                  onEdit={handleEditClick}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
