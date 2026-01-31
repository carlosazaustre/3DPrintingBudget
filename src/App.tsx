import { useState } from 'react';
import Layout, { type NavSection } from './components/Layout';
import Navigation from './components/Navigation';
import Dashboard from './components/dashboard/Dashboard';
import FilamentList from './components/filaments/FilamentList';
import PrintList from './components/prints/PrintList';
import SalesList from './components/sales/SalesList';
import CostCalculator from './components/calculator/CostCalculator';
import Settings from './components/settings/Settings';
import './App.css';

function App() {
  const [currentSection, setCurrentSection] = useState<NavSection>('dashboard');

  const renderSection = () => {
    switch (currentSection) {
      case 'dashboard':
        return <Dashboard />;
      case 'filaments':
        return <FilamentList />;
      case 'prints':
        return <PrintList />;
      case 'sales':
        return <SalesList />;
      case 'calculator':
        return <CostCalculator onNavigateToPrints={() => setCurrentSection('prints')} />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout>
      <Navigation
        currentSection={currentSection}
        onSectionChange={setCurrentSection}
      />
      {renderSection()}
    </Layout>
  );
}

export default App;
