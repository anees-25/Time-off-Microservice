import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth-context';
import { format } from 'date-fns';
import { CheckCircle, Clock, CreditCard, Car } from 'lucide-react';

const statusSteps = [
  { key: 'new', label: 'Submitted', icon: Clock },
  { key: 'accepted', label: 'Accepted', icon: CreditCard },
  { key: 'confirmed', label: 'Confirmed', icon: CheckCircle },
];

function BookingStepper({ status }: { status: string }) {
  const currentIdx = statusSteps.findIndex(s => s.key === status);
  const activeIdx = currentIdx === -1 ? 0 : currentIdx;

  return (
    <div className="flex items-center gap-1">
      {statusSteps.map((step, i) => {
        const done = i <= activeIdx;
        return (
          <div key={step.key} className="flex items-center gap-1">
            <div className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
              done ? 'bg-primary/15 text-primary' : 'bg-muted/50 text-muted-foreground'
            }`}>
              <step.icon className="h-3 w-3" />
              <span className="hidden sm:inline">{step.label}</span>
            </div>
            {i < statusSteps.length - 1 && (
              <div className={`h-px w-4 ${done ? 'bg-primary' : 'bg-border'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

export function CustomerBookings() {
  const { user } = useAuth();

  const { data: bookings, isLoading } = useQuery({
    queryKey: ['customer-bookings', user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('bookings')
        .select('*, vehicles(name, category, image_url)')
        .eq('customer_id', user!.id)
        .order('created_at', { ascending: false });
      return data ?? [];
    },
    enabled: !!user,
  });

  if (isLoading) return <div className="flex justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>;

  if (!bookings?.length) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Car className="h-16 w-16 text-muted-foreground/30 mb-4" />
        <h3 className="text-lg font-semibold text-foreground">No bookings yet</h3>
        <p className="text-sm text-muted-foreground mt-1">Browse our fleet and book your first ride!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="font-heading text-xl font-bold text-foreground">My Bookings</h2>
      <div className="space-y-3">
        {bookings.map((b: any) => (
          <div key={b.id} className="rounded-xl border border-border/50 bg-card/60 backdrop-blur-sm p-5 space-y-3">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-semibold text-foreground">{b.vehicles?.name || 'Vehicle'}</h3>
                <p className="text-xs text-muted-foreground">{b.vehicles?.category}</p>
              </div>
              <span className="text-xs text-muted-foreground">{format(new Date(b.created_at), 'MMM d, yyyy')}</span>
            </div>
            {(b.pickup_date || b.return_date) && (
              <p className="text-xs text-muted-foreground">
                {b.pickup_date && `Pickup: ${format(new Date(b.pickup_date), 'MMM d')}`}
                {b.return_date && ` — Return: ${format(new Date(b.return_date), 'MMM d')}`}
              </p>
            )}
            <BookingStepper status={b.status} />
          </div>
        ))}
      </div>
    </div>
  );
}
