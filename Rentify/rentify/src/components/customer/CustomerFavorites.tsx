import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth-context';
import { Heart, Car, Fuel, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

export function CustomerFavorites() {
  const { user } = useAuth();
  const qc = useQueryClient();

  const { data: favorites, isLoading } = useQuery({
    queryKey: ['customer-favorites', user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('favorites')
        .select('*, vehicles(id, name, category, image_url, price_per_day, seats, fuel_type, transmission)')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false });
      return data ?? [];
    },
    enabled: !!user,
  });

  const removeFav = useMutation({
    mutationFn: async (favId: string) => {
      await supabase.from('favorites').delete().eq('id', favId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['customer-favorites'] });
      toast.success('Removed from favorites');
    },
  });

  if (isLoading) return <div className="flex justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>;

  if (!favorites?.length) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Heart className="h-16 w-16 text-muted-foreground/30 mb-4" />
        <h3 className="text-lg font-semibold text-foreground">No saved cars</h3>
        <p className="text-sm text-muted-foreground mt-1">Browse the fleet and save your favorites!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="font-heading text-xl font-bold text-foreground">Saved Cars</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {favorites.map((f: any) => {
          const v = f.vehicles;
          if (!v) return null;
          return (
            <div key={f.id} className="rounded-xl border border-border/50 bg-card/60 backdrop-blur-sm overflow-hidden">
              <div className="aspect-video bg-muted/30 relative">
                {v.image_url ? (
                  <img src={v.image_url} alt={v.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center"><Car className="h-12 w-12 text-muted-foreground/30" /></div>
                )}
                <button
                  onClick={() => removeFav.mutate(f.id)}
                  className="absolute top-2 right-2 rounded-full bg-background/80 p-2 hover:bg-destructive/20 transition-colors"
                >
                  <Heart className="h-4 w-4 fill-destructive text-destructive" />
                </button>
              </div>
              <div className="p-4 space-y-2">
                <h3 className="font-semibold text-foreground">{v.name}</h3>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Users className="h-3 w-3" />{v.seats}</span>
                  <span className="flex items-center gap-1"><Fuel className="h-3 w-3" />{v.fuel_type}</span>
                  <span>{v.transmission}</span>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-lg font-bold text-primary">Rs {v.price_per_day}<span className="text-xs text-muted-foreground font-normal">/day</span></span>
                  <Link to={`/booking?vehicle=${v.id}`}>
                    <Button size="sm" className="text-xs">Book Now</Button>
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
