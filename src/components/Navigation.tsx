import { type NavSection } from './Layout';
import './Navigation.css';

interface NavigationProps {
  currentSection: NavSection;
  onSectionChange: (section: NavSection) => void;
}

interface NavItem {
  id: NavSection;
  label: string;
  icon: string;
  description: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: '📊',
    description: 'Resumen y estadísticas'
  },
  {
    id: 'filaments',
    label: 'Filamentos',
    icon: '🧵',
    description: 'Gestión de inventario'
  },
  {
    id: 'prints',
    label: 'Impresiones',
    icon: '🖨️',
    description: 'Registro de impresiones'
  },
  {
    id: 'sales',
    label: 'Ventas',
    icon: '💰',
    description: 'Gestión de ventas'
  },
  {
    id: 'calculator',
    label: 'Calculadora',
    icon: '🧮',
    description: 'Calcular precios'
  },
  {
    id: 'settings',
    label: 'Ajustes',
    icon: '⚙️',
    description: 'Configuración'
  }
];

export default function Navigation({ currentSection, onSectionChange }: NavigationProps) {
  return (
    <nav className="navigation">
      <div className="nav-grid">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            className={`nav-item ${currentSection === item.id ? 'active' : ''}`}
            onClick={() => onSectionChange(item.id)}
            title={item.description}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
