import { useState } from 'react';
import { type NavSection } from '../components/Layout';

interface LayoutContextType {
  currentSection: NavSection;
  setCurrentSection: (section: NavSection) => void;
}

export const useLayout = (): LayoutContextType => {
  const [currentSection, setCurrentSection] = useState<NavSection>('dashboard');
  return { currentSection, setCurrentSection };
};