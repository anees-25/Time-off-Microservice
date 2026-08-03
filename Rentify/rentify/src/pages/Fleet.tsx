import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { VehicleCard } from '@/components/VehicleCard';
import { Button } from '@/components/ui/button';
import { Search, SlidersHorizontal } from 'lucide-react';
import { motion } from 'framer-motion';

const categories = ['All', 'Sedan', 'SUV', 'Hatchback', 'Van', 'Luxury'];
const transmissions = ['All', 'Automatic', 'Manual'];
const fuelTypes = ['All', 'Petrol', 'Diesel'];

const Fleet = () => {
  const [searchParams] = useSearchParams();
  const initialCat = searchParams.get('category') || 'All';
  const initialSearch = searchParams.get('search') || '';
  const [activeCategory, setActiveCategory] = useState(initialCat);
  const [activeTrans, setActiveTrans] = useState('All');
  const [activeFuel, setActiveFuel] = useState('All');
  const [search, setSearch] = useState(initialSearch);
  const [showFilters, setShowFilters] = useState(false);

  const { data: vehicles, isLoading } = useQuery({
    queryKey: ['vehicles', activeCategory, activeTrans, activeFuel, search],
    queryFn: async () => {
      let query = supabase.from('vehicles').select('*').eq('is_available', true).order('created_at', { ascending: false });
      if (activeCategory !== 'All') query = query.eq('category', activeCategory);
      if (activeTrans !== 'All') query = query.eq('transmission', activeTrans);
      if (activeFuel !== 'All') query = query.eq('fuel_type', activeFuel);
      if (search) query = query.ilike('name', `%${search}%`);
      const { data } = await query;
      return data ?? [];
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-heading text-4xl font-bold tracking-tight text-foreground">
            Our <span className="text-gradient">Fleet</span>
          </h1>
          <p className="mt-2 text-muted-foreground">Find the perfect car for your journey.</p>
        </motion.div>

        <div className="mt-8 flex flex-col gap-6 lg:flex-row">
          {/* Sidebar Filters */}
          <motion.aside
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:sticky lg:top-24 lg:h-fit lg:w-64 lg:shrink-0"
          >
            <button
              className="mb-4 flex items-center gap-2 text-sm font-medium text-muted-foreground lg:hidden"
              onClick={() => setShowFilters(!showFilters)}
            >
              <SlidersHorizontal className="h-4 w-4" /> {showFilters ? 'Hide' : 'Show'} Filters
            </button>

            <div className={`space-y-6 rounded-xl glass p-5 ${showFilters ? 'block' : 'hidden lg:block'}`}>
              {/* Search */}
              <div>
                <label className="mb-2 block font-heading text-xs font-bold uppercase tracking-widest text-muted-foreground">Search</label>
                <div className="flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2">
                  <Search className="h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Car name..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                  />
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="mb-2 block font-heading text-xs font-bold uppercase tracking-widest text-muted-foreground">Category</label>
                <div className="flex flex-wrap gap-2">
                  {categories.map(c => (
                    <Button
                      key={c}
                      variant={activeCategory === c ? 'default' : 'outline'}
                      size="sm"
                      className="text-xs"
                      onClick={() => setActiveCategory(c)}
                    >
                      {c}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Transmission */}
              <div>
                <label className="mb-2 block font-heading text-xs font-bold uppercase tracking-widest text-muted-foreground">Transmission</label>
                <div className="flex flex-wrap gap-2">
                  {transmissions.map(t => (
                    <Button
                      key={t}
                      variant={activeTrans === t ? 'default' : 'outline'}
                      size="sm"
                      className="text-xs"
                      onClick={() => setActiveTrans(t)}
                    >
                      {t}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Fuel */}
              <div>
                <label className="mb-2 block font-heading text-xs font-bold uppercase tracking-widest text-muted-foreground">Fuel Type</label>
                <div className="flex flex-wrap gap-2">
                  {fuelTypes.map(f => (
                    <Button
                      key={f}
                      variant={activeFuel === f ? 'default' : 'outline'}
                      size="sm"
                      className="text-xs"
                      onClick={() => setActiveFuel(f)}
                    >
                      {f}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </motion.aside>

          {/* Grid */}
          <div className="flex-1">
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {isLoading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-72 animate-pulse rounded-xl bg-muted" />
                ))
              ) : vehicles && vehicles.length > 0 ? (
                vehicles.map(v => <VehicleCard key={v.id} {...v} />)
              ) : (
                <p className="col-span-full py-20 text-center text-muted-foreground">No vehicles found matching your filters.</p>
              )}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Fleet;
