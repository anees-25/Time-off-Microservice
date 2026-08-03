import { Car, Users, Fuel, Settings, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/integrations/supabase/client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

interface VehicleCardProps {
  id: string;
  name: string;
  category: string;
  price_per_day: number;
  image_url?: string | null;
  seats?: number;
  transmission?: string;
  fuel_type?: string;
}

export function VehicleCard({ id, name, category, price_per_day, image_url, seats, transmission, fuel_type }: VehicleCardProps) {
  const { user, role } = useAuth();
  const qc = useQueryClient();
  const isCustomer = !!user && role === 'customer';

  const { data: isFavorited } = useQuery({
    queryKey: ['is-fav', id, user?.id],
    queryFn: async () => {
      const { data } = await supabase.from('favorites').select('id').eq('user_id', user!.id).eq('vehicle_id', id).maybeSingle();
      return !!data;
    },
    enabled: isCustomer,
  });

  const toggleFav = useMutation({
    mutationFn: async () => {
      if (isFavorited) {
        await supabase.from('favorites').delete().eq('user_id', user!.id).eq('vehicle_id', id);
      } else {
        await supabase.from('favorites').insert({ user_id: user!.id, vehicle_id: id });
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['is-fav', id] });
      qc.invalidateQueries({ queryKey: ['customer-favorites'] });
      qc.invalidateQueries({ queryKey: ['customer-fav-count'] });
      toast.success(isFavorited ? 'Removed from favorites' : 'Added to favorites');
    },
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 40, rotateX: 8 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      whileHover={{ y: -8, transition: { duration: 0.25 } }}
      className="group overflow-hidden rounded-xl glass card-shadow transition-shadow duration-300 hover:card-shadow-hover"
      style={{ perspective: 1000 }}
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        {image_url ? (
          <img src={image_url} alt={name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Car className="h-16 w-16 text-muted-foreground/30" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
        <span className="absolute left-3 top-3 rounded-full bg-primary/90 px-3 py-1 text-xs font-bold tracking-wider uppercase text-primary-foreground backdrop-blur-sm">
          {category}
        </span>
        {isCustomer && (
          <button
            onClick={(e) => { e.preventDefault(); toggleFav.mutate(); }}
            className="absolute top-3 right-3 rounded-full bg-background/70 backdrop-blur-sm p-2 transition-colors hover:bg-background/90"
          >
            <Heart className={`h-4 w-4 transition-colors ${isFavorited ? 'fill-destructive text-destructive' : 'text-foreground/70'}`} />
          </button>
        )}
        <div className="absolute bottom-3 right-3 rounded-lg bg-accent px-3 py-1.5 font-heading text-sm font-bold text-accent-foreground">
          Rs. {price_per_day.toLocaleString()}/day
        </div>
      </div>
      <div className="p-5">
        <h3 className="font-heading text-lg font-bold tracking-wide text-foreground">{name}</h3>
        <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1">
            <Users className="h-3.5 w-3.5 text-primary" />{seats ?? 5} seats
          </span>
          <span className="flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1">
            <Settings className="h-3.5 w-3.5 text-primary" />{transmission ?? 'Manual'}
          </span>
          <span className="flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1">
            <Fuel className="h-3.5 w-3.5 text-primary" />{fuel_type ?? 'Petrol'}
          </span>
        </div>
        <div className="mt-4">
          <Link to={`/booking?vehicle=${id}`}>
            <Button size="sm" className="w-full font-heading tracking-wider uppercase text-xs">
              Book Now
            </Button>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
