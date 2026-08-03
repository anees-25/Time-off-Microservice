import { Link, useLocation } from 'react-router-dom';
import { Car, Menu, X, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth-context';
import { useState } from 'react';

export function Navbar() {
  const { user, role, signOut } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = [
    { to: '/', label: 'Home' },
    { to: '/fleet', label: 'Fleet' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
    { to: '/booking', label: 'Book Now' },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 border-b glass-strong">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 font-heading text-xl font-bold tracking-wider text-foreground">
          <Car className="h-6 w-6 text-primary" />
          <span>RENTIFY</span>
        </Link>

        {/* Desktop */}
        <div className="hidden items-center gap-1 md:flex">
          {links.filter(l => l.to !== '/booking').map(l => (
            <Link
              key={l.to}
              to={l.to}
              className={`rounded-lg px-4 py-2 text-sm font-medium tracking-wide transition-colors ${
                isActive(l.to)
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {l.label}
            </Link>
          ))}
          <Link
            to="/booking"
            className="neon-border-btn ml-2 rounded-lg bg-primary px-5 py-2 text-sm font-bold tracking-wider uppercase text-primary-foreground shadow-md transition-transform duration-300 hover:scale-105"
          >
            Book Now
          </Link>
        </div>

        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <Link to={role === 'admin' ? '/admin' : role === 'vendor' ? '/dashboard' : '/my-account'}>
                <Button variant="outline" size="sm" className="tracking-wider uppercase text-xs">
                  {role === 'admin' ? 'Admin Dashboard' : role === 'vendor' ? 'Dashboard' : 'My Bookings'}
                </Button>
              </Link>
              <Button variant="ghost" size="sm" onClick={signOut}>Logout</Button>
            </>
          ) : (
            <Link to="/login">
              <Button size="sm" className="gap-2 tracking-wider uppercase text-xs">
                <LogIn className="h-4 w-4" /> Join Us
              </Button>
            </Link>
          )}
        </div>

        {/* Mobile toggle */}
        <button className="md:hidden" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t glass-strong p-4 md:hidden">
          <div className="flex flex-col gap-2">
            {links.filter(l => l.to !== '/booking').map(l => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setMobileOpen(false)}
                className={`rounded-lg px-4 py-2 text-sm font-medium ${
                  isActive(l.to) ? 'bg-primary/10 text-primary' : 'text-muted-foreground'
                }`}
              >
                {l.label}
              </Link>
            ))}
            <Link
              to="/booking"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg bg-primary px-4 py-2 text-center text-sm font-bold tracking-wider uppercase text-primary-foreground shadow-md"
            >
              Book Now
            </Link>
            {user ? (
              <>
                <Link to={role === 'admin' ? '/admin' : role === 'vendor' ? '/dashboard' : '/my-account'} onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" size="sm" className="w-full">
                    {role === 'admin' ? 'Admin Dashboard' : role === 'vendor' ? 'Dashboard' : 'My Bookings'}
                  </Button>
                </Link>
                <Button variant="ghost" size="sm" onClick={() => { signOut(); setMobileOpen(false); }}>Logout</Button>
              </>
            ) : (
              <Link to="/login" onClick={() => setMobileOpen(false)}>
                <Button size="sm" className="w-full gap-2"><LogIn className="h-4 w-4" /> Sign In</Button>
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
