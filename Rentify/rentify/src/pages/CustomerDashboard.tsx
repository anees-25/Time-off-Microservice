import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { Navigate } from 'react-router-dom';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { CustomerSidebar } from '@/components/CustomerSidebar';
import { CustomerBookings } from '@/components/customer/CustomerBookings';
import { CustomerFavorites } from '@/components/customer/CustomerFavorites';
import { CustomerProfile } from '@/components/customer/CustomerProfile';
import { CustomerSupport } from '@/components/customer/CustomerSupport';
import { CustomerOverview } from '@/components/customer/CustomerOverview';

const CustomerDashboard = () => {
  const { user, role, loading } = useAuth();
  const [activeSection, setActiveSection] = useState('overview');

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (role === 'admin') return <Navigate to="/admin" replace />;
  if (role === 'vendor') return <Navigate to="/dashboard" replace />;

  const renderSection = () => {
    switch (activeSection) {
      case 'bookings': return <CustomerBookings />;
      case 'favorites': return <CustomerFavorites />;
      case 'profile': return <CustomerProfile />;
      case 'support': return <CustomerSupport />;
      default: return <CustomerOverview onNavigate={setActiveSection} />;
    }
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <CustomerSidebar activeSection={activeSection} onSectionChange={setActiveSection} />
        <div className="flex-1 flex flex-col">
          <header className="sticky top-0 z-40 flex h-14 items-center gap-4 border-b border-border/50 glass-strong px-6">
            <SidebarTrigger />
            <h2 className="font-heading text-lg font-semibold text-foreground capitalize">{activeSection}</h2>
          </header>
          <main className="flex-1 p-6">{renderSection()}</main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default CustomerDashboard;
