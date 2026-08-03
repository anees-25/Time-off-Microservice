import { Car } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-border bg-muted/30 py-12">
      <div className="container mx-auto px-4">
        <div className="grid gap-8 md:grid-cols-4">
          <div>
            <div className="flex items-center gap-2 font-heading text-lg font-bold tracking-wider text-foreground">
              <Car className="h-5 w-5 text-primary" />
              RENTIFY
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Premium car rentals you can trust. Reliable vehicles for every journey.
            </p>
          </div>
          <div>
            <h4 className="font-heading text-xs font-bold uppercase tracking-widest text-muted-foreground">Navigation</h4>
            <div className="mt-3 flex flex-col gap-1.5">
              <Link to="/" className="text-sm text-muted-foreground hover:text-primary transition-colors">Home</Link>
              <Link to="/fleet" className="text-sm text-muted-foreground hover:text-primary transition-colors">Our Fleet</Link>
              <Link to="/about" className="text-sm text-muted-foreground hover:text-primary transition-colors">About Us</Link>
              <Link to="/contact" className="text-sm text-muted-foreground hover:text-primary transition-colors">Contact</Link>
            </div>
          </div>
          <div>
            <h4 className="font-heading text-xs font-bold uppercase tracking-widest text-muted-foreground">Services</h4>
            <div className="mt-3 flex flex-col gap-1.5">
              <Link to="/booking" className="text-sm text-muted-foreground hover:text-primary transition-colors">Book a Car</Link>
              <Link to="/login" className="text-sm text-muted-foreground hover:text-primary transition-colors">Vendor Portal</Link>
            </div>
          </div>
          <div>
            <h4 className="font-heading text-xs font-bold uppercase tracking-widest text-muted-foreground">Contact</h4>
            <div className="mt-3 space-y-1.5">
              <p className="text-sm text-muted-foreground">Pakistan</p>
              <p className="text-sm text-muted-foreground">+92 300 123 4567</p>
              <p className="text-sm text-muted-foreground">info@rentify.pk</p>
            </div>
          </div>
        </div>
        <div className="mt-10 border-t border-border pt-4 text-center">
          <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} Rentify. All rights reserved.</p>
          <p className="mt-1.5 text-xs text-muted-foreground/50 tracking-wide">Designed &amp; Developed by Anees</p>
        </div>
      </div>
    </footer>
  );
}
