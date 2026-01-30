import { type ReactNode } from 'react';
import { APP_NAME } from '../utils/constants';
import './Layout.css';

interface LayoutProps {
  children: ReactNode;
}

export type NavSection = 'dashboard' | 'filaments' | 'prints' | 'sales' | 'calculator' | 'settings';

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="layout">
      <header className="layout-header">
        <h1 className="app-title">🖨️ {APP_NAME}</h1>
        <p className="app-subtitle">Gestión de costes de impresión 3D</p>
      </header>
      <main className="layout-main">
        {children}
      </main>
      <footer className="layout-footer">
        <p>© 2026 {APP_NAME} - Gestiona tus impresiones de forma eficiente</p>
      </footer>
    </div>
  );
}
