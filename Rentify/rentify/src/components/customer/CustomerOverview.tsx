import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth-context';
import { FileText, Heart, MessageSquare } from 'lucide-react';
import { useState, useEffect } from 'react';

interface Props {
  onNavigate: (section: string) => void;
}

export function CustomerOverview({ onNavigate }: Props) {
  const { user } = useAuth();

  const { data: bookingCount = 0 } = useQuery({
    queryKey: ['customer-booking-count', user?.id],
    queryFn: async () => {
      const { count } = await supabase
        .from('bookings')
        .select('*', { count: 'exact', head: true })
        .eq('customer_id', user!.id);
      return count ?? 0;
    },
    enabled: !!user,
  });

  const { data: favCount = 0 } = useQuery({
    queryKey: ['customer-fav-count', user?.id],
    queryFn: async () => {
      const { count } = await supabase
        .from('favorites')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user!.id);
      return count ?? 0;
    },
    enabled: !!user,
  });

  const { data: ticketCount = 0 } = useQuery({
    queryKey: ['customer-ticket-count', user?.id],
    queryFn: async () => {
      const { count } = await supabase
        .from('support_tickets')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user!.id);
      return count ?? 0;
    },
    enabled: !!user,
  });

  const cards = [
    { label: 'My Bookings', count: bookingCount, icon: FileText, section: 'bookings', color: 'text-primary' },
    { label: 'Saved Cars', count: favCount, icon: Heart, section: 'favorites', color: 'text-destructive' },
    { label: 'Support Tickets', count: ticketCount, icon: MessageSquare, section: 'support', color: 'text-accent' },
  ];

  const [isNewUser, setIsNewUser] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem('just_signed_up') === 'true') {
      setIsNewUser(true);
      sessionStorage.removeItem('just_signed_up');
    }
  }, []);

  const greeting = isNewUser ? 'Welcome' : 'Welcome back';

  return (
    <div className="space-y-6">
      <h1 className="font-heading text-2xl font-bold text-foreground">
        {greeting}, <span className="text-gradient">{user?.user_metadata?.full_name || 'there'}</span>!
      </h1>
      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map((c) => (
          <button
            key={c.section}
            onClick={() => onNavigate(c.section)}
            className="group rounded-xl border border-border/50 bg-card/60 backdrop-blur-sm p-6 text-left transition-all hover:border-primary/30 hover:bg-card/80"
          >
            <c.icon className={`h-8 w-8 ${c.color} mb-3`} />
            <p className="text-3xl font-bold text-foreground">{c.count}</p>
            <p className="text-sm text-muted-foreground">{c.label}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
