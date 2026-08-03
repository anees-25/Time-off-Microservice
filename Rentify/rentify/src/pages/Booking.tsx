import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth-context';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { z } from 'zod';
import { Car, CheckCircle } from 'lucide-react';

const bookingSchema = z.object({
  customer_name: z.string().trim().min(2, 'Name is required').max(100),
  customer_phone: z.string().trim().min(7, 'Valid phone number required').max(20),
  vehicle_id: z.string().uuid('Please select a vehicle'),
  message: z.string().max(500).optional(),
});

const Booking = () => {
  const [searchParams] = useSearchParams();
  const preselectedVehicle = searchParams.get('vehicle') || '';
  const { user } = useAuth();
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    customer_name: '',
    customer_phone: '',
    vehicle_id: preselectedVehicle,
    message: '',
  });

  // Auto-fill from profile
  const { data: profile } = useQuery({
    queryKey: ['booking-profile', user?.id],
    queryFn: async () => {
      const { data } = await supabase.from('profiles').select('full_name, phone').eq('user_id', user!.id).maybeSingle();
      return data;
    },
    enabled: !!user,
  });

  useEffect(() => {
    if (profile) {
      setForm(f => ({
        ...f,
        customer_name: f.customer_name || profile.full_name || '',
        customer_phone: f.customer_phone || profile.phone || '',
      }));
    }
  }, [profile]);

  const { data: vehicles } = useQuery({
    queryKey: ['vehicles-list'],
    queryFn: async () => {
      const { data } = await supabase.from('vehicles').select('id, name, category').eq('is_available', true);
      return data ?? [];
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = bookingSchema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.errors[0].message);
      return;
    }
    setLoading(true);
    const { error } = await supabase.from('bookings').insert({
      customer_name: parsed.data.customer_name,
      customer_phone: parsed.data.customer_phone,
      vehicle_id: parsed.data.vehicle_id,
      message: parsed.data.message || null,
      customer_id: user?.id || null,
    } as any);
    setLoading(false);
    if (error) {
      toast.error('Failed to submit booking. Please try again.');
    } else {
      setSubmitted(true);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto flex min-h-[60vh] items-center justify-center px-4">
          <div className="text-center">
            <CheckCircle className="mx-auto h-16 w-16 text-green-500" />
            <h2 className="mt-4 font-heading text-2xl font-bold text-foreground">Booking Submitted!</h2>
            <p className="mt-2 text-muted-foreground">The vendor will contact you shortly on your phone number.</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-12">
        <div className="mx-auto max-w-lg">
          <h1 className="font-heading text-3xl font-bold text-foreground">Book a Car</h1>
          <p className="mt-2 text-muted-foreground">Fill in your details and the vendor will reach out to you.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                placeholder="Your name"
                value={form.customer_name}
                onChange={e => setForm(f => ({ ...f, customer_name: e.target.value }))}
                required
              />
            </div>
            <div>
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                placeholder="03XX-XXXXXXX"
                value={form.customer_phone}
                onChange={e => setForm(f => ({ ...f, customer_phone: e.target.value }))}
                required
              />
            </div>
            <div>
              <Label>Select Vehicle</Label>
              <Select value={form.vehicle_id} onValueChange={v => setForm(f => ({ ...f, vehicle_id: v }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a vehicle" />
                </SelectTrigger>
                <SelectContent>
                  {vehicles?.map(v => (
                    <SelectItem key={v.id} value={v.id}>
                      <span className="flex items-center gap-2">
                        <Car className="h-4 w-4" /> {v.name} ({v.category})
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="message">Message (optional)</Label>
              <Textarea
                id="message"
                placeholder="Any specific requirements..."
                value={form.message}
                onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
              />
            </div>
            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              {loading ? 'Submitting...' : 'Submit Booking'}
            </Button>
          </form>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Booking;
