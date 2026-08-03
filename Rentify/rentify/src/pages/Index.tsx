import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { VehicleCard } from '@/components/VehicleCard';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { Shield, Clock, Headphones, ArrowRight, Star, CalendarIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { format } from 'date-fns';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import heroBg from '@/assets/hero-car-bg.jpg';
import { CategoryIcons } from '@/components/CategoryIcons';

const features = [
  { icon: Shield, title: 'Trusted Vendors', desc: 'All vendors are verified and vetted for your safety and peace of mind.' },
  { icon: Clock, title: 'Instant Booking', desc: 'Book your ride in under 2 minutes with our streamlined process.' },
  { icon: Headphones, title: 'Local & Reliable Service', desc: 'Dedicated support and dependable cars wherever you need them.' },
];

const categories = [
  { name: 'SUV', key: 'suv' as const },
  { name: 'Sedan', key: 'sedan' as const },
  { name: 'Hatchback', key: 'hatchback' as const },
  { name: 'Van', key: 'van' as const },
  { name: 'Luxury', key: 'luxury' as const },
];

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const Index = () => {
  const navigate = useNavigate();
  const [pickupLocation, setPickupLocation] = useState('');
  const [pickupDate, setPickupDate] = useState<Date>();
  const [dropoffDate, setDropoffDate] = useState<Date>();

  const { data: vehicles } = useQuery({
    queryKey: ['featured-vehicles'],
    queryFn: async () => {
      const { data } = await supabase
        .from('vehicles')
        .select('*')
        .eq('is_available', true)
        .limit(6);
      return data ?? [];
    },
  });

  const { data: topRated } = useQuery({
    queryKey: ['top-rated-vehicles'],
    queryFn: async () => {
      const { data } = await supabase
        .from('vehicles')
        .select('*')
        .eq('is_available', true)
        .in('category', ['Luxury', 'SUV'])
        .limit(3);
      return data ?? [];
    },
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (pickupLocation) params.set('location', pickupLocation);
    if (pickupDate) params.set('pickup', format(pickupDate, 'yyyy-MM-dd'));
    if (dropoffDate) params.set('dropoff', format(dropoffDate, 'yyyy-MM-dd'));
    navigate(`/fleet?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero with car background */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroBg} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/60 to-background" />
        </div>
        <div className="container relative mx-auto flex min-h-[700px] flex-col items-center justify-center px-4 py-20 text-center">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="max-w-3xl"
          >
            <motion.span
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-block text-sm font-semibold tracking-wide text-secondary"
            >
              Top Car Rental Deals
            </motion.span>
            <h1 className="mt-4 font-heading text-4xl font-extrabold leading-tight tracking-tight text-foreground md:text-6xl">
              Book your Car <span className="text-gradient">today!</span>
            </h1>
          </motion.div>

          {/* Search Bar */}
          <motion.form
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            onSubmit={handleSearch}
            className="mt-10 w-full max-w-4xl rounded-xl bg-card/95 backdrop-blur-sm p-5 shadow-lg"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4 sm:items-end">
              {/* Pick-up Location */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-muted-foreground">Pick-up location *</label>
                <input
                  type="text"
                  placeholder="Pick-up location *"
                  value={pickupLocation}
                  onChange={(e) => setPickupLocation(e.target.value)}
                  className="h-11 rounded-md border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              {/* Pick-up Date */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-muted-foreground">Pick-up Date *</label>
                <Popover>
                  <PopoverTrigger asChild>
                    <button
                      type="button"
                      className={cn(
                        "flex h-11 w-full items-center justify-between rounded-md border border-input bg-background px-3 text-sm",
                        !pickupDate && "text-muted-foreground"
                      )}
                    >
                      {pickupDate ? format(pickupDate, "dd/MM/yyyy") : "Select date"}
                      <CalendarIcon className="h-4 w-4 opacity-50" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={pickupDate}
                      onSelect={setPickupDate}
                      disabled={(date) => date < new Date()}
                      initialFocus
                      className={cn("p-3 pointer-events-auto")}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {/* Drop-off Date */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-muted-foreground">Drop-off Date *</label>
                <Popover>
                  <PopoverTrigger asChild>
                    <button
                      type="button"
                      className={cn(
                        "flex h-11 w-full items-center justify-between rounded-md border border-input bg-background px-3 text-sm",
                        !dropoffDate && "text-muted-foreground"
                      )}
                    >
                      {dropoffDate ? format(dropoffDate, "dd/MM/yyyy") : "Select date"}
                      <CalendarIcon className="h-4 w-4 opacity-50" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={dropoffDate}
                      onSelect={setDropoffDate}
                      disabled={(date) => date < (pickupDate || new Date())}
                      initialFocus
                      className={cn("p-3 pointer-events-auto")}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {/* Search Button */}
              <Button type="submit" size="lg" className="h-11 rounded-md font-heading text-sm tracking-wider uppercase">
                Search
              </Button>
            </div>
          </motion.form>

          {/* Quick stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="mt-8 flex flex-wrap justify-center gap-8 text-center text-sm text-muted-foreground"
          >
            <div><span className="block font-heading text-2xl font-bold text-foreground">50+</span>Vehicles</div>
            <div><span className="block font-heading text-2xl font-bold text-foreground">100%</span>Verified</div>
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      <section className="container mx-auto px-4 py-20">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          variants={stagger}
          className="text-center"
        >
          <motion.h2 variants={fadeUp} className="font-heading text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            Browse by <span className="text-gradient">Category</span>
          </motion.h2>
          <motion.p variants={fadeUp} className="mt-2 text-muted-foreground">Find the perfect ride for every journey.</motion.p>
        </motion.div>
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          variants={stagger}
          className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5"
        >
          {categories.map(c => (
            <motion.div key={c.name} variants={fadeUp}>
              <Link
                to={`/fleet?category=${c.name}`}
                className="flex flex-col items-center gap-3 rounded-xl glass p-6 transition-all duration-300 hover:glow-primary hover:border-primary/30"
              >
                <CategoryIcons type={c.key} className="h-10 w-10 text-foreground" />
                <span className="font-heading text-sm font-bold tracking-wider uppercase text-foreground">{c.name}</span>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Featured Vehicles */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            variants={stagger}
            className="flex items-end justify-between"
          >
            <motion.div variants={fadeUp}>
              <h2 className="font-heading text-3xl font-bold tracking-tight text-foreground md:text-4xl">
                Featured <span className="text-gradient">Deals</span>
              </h2>
              <p className="mt-2 text-muted-foreground">Handpicked vehicles at the best prices.</p>
            </motion.div>
            <motion.div variants={fadeUp}>
              <Link to="/fleet" className="group flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                View All <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </motion.div>
          </motion.div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {vehicles && vehicles.length > 0 ? (
              vehicles.map(v => <VehicleCard key={v.id} {...v} />)
            ) : (
              <p className="col-span-full py-20 text-center text-muted-foreground">No vehicles available yet.</p>
            )}
          </div>
        </div>
      </section>

      {/* Top Rated */}
      {topRated && topRated.length > 0 && (
        <section className="py-20 mesh-gradient">
          <div className="container mx-auto px-4">
            <motion.div
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              variants={stagger}
            >
              <motion.div variants={fadeUp} className="flex items-center gap-2">
                <Star className="h-6 w-6 text-accent" />
                <h2 className="font-heading text-3xl font-bold tracking-tight text-foreground md:text-4xl">
                  Top <span className="text-gradient">Rated</span>
                </h2>
              </motion.div>
              <motion.p variants={fadeUp} className="mt-2 text-muted-foreground">Our most popular premium vehicles.</motion.p>
            </motion.div>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {topRated.map(v => <VehicleCard key={v.id} {...v} />)}
            </div>
          </div>
        </section>
      )}

      {/* Features */}
      <section className="container mx-auto px-4 py-20">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          variants={stagger}
          className="grid gap-6 md:grid-cols-3"
        >
          {features.map(f => (
            <motion.div
              key={f.title}
              variants={fadeUp}
              className="flex flex-col items-center rounded-xl glass p-8 text-center transition-all duration-300 hover:glow-primary"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                <f.icon className="h-7 w-7 text-primary" />
              </div>
              <h3 className="mt-4 font-heading text-lg font-bold tracking-wide text-foreground">{f.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
