import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import OverviewPage from './pages/OverviewPage';
import ParkingPage from './pages/ParkingPage';
import RidesPage from './pages/RidesPage';
import AvailabilityPage from './pages/AvailabilityPage';
import PricingPage from './pages/PricingPage';
import SettingsPage from './pages/SettingsPage';
import { ToastProvider } from './context/ToastContext';
import './index.css';

function App() {
  const [activePage, setActivePage] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const renderPage = () => {
    switch (activePage) {
      case 'overview': return <OverviewPage />;
      case 'parking': return <ParkingPage />;
      case 'rides': return <RidesPage />;
      case 'availability': return <AvailabilityPage />;
      case 'pricing': return <PricingPage />;
      case 'settings': return <SettingsPage />;
      default: return <OverviewPage />;
    }
  };

  return (
    <ToastProvider>
      <div className="app-layout">
        <Sidebar
          activePage={activePage}
          onPageChange={setActivePage}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
        <main className="main-content">
          {!isOnline && (
            <div className="offline-banner">
              <span className="icon">📴</span>
              <span>You are offline. Showing cached data. Changes will sync when reconnected.</span>
            </div>
          )}
          <Header
            activePage={activePage}
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          />
          {renderPage()}
        </main>
      </div>
    </ToastProvider>
  );
}

export default App;
