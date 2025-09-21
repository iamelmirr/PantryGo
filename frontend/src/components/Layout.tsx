import { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { BottomNavigation } from './BottomNavigation';

interface LayoutProps {
  children: ReactNode;
}

export const Layout = ({ children }: LayoutProps) => {
  const location = useLocation();
  const hideNavOnPaths = ['/onboarding'];
  const shouldHideNav = hideNavOnPaths.some(path => location.pathname.startsWith(path));

  return (
    <div className="min-h-screen bg-gray-50">
      <main className={`${!shouldHideNav ? 'pb-20' : ''}`}>
        {children}
      </main>
      
      {!shouldHideNav && <BottomNavigation />}
    </div>
  );
};