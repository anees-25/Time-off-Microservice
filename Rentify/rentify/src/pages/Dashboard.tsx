import { useState, useMemo, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Navigate } from 'react-router-dom';
import {
  Plus, Trash2, Car, Phone, User, Calendar, Banknote,
  MessageCircle, PhoneCall, Wrench, FileText, Coins, Lock, Upload, Image,
} from 'lucide-react';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { DashboardSidebar } from '@/components/DashboardSidebar';
import { Switch } from '@/components/ui/switch';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle,
} from '@/components/ui/dialog';

const Dashboard = () => {
  const { user, role, loading: authLoading } = useAuth();
  const queryClient = useQueryClient();
  const [activeSection, setActiveSection] = useState('dashboard');
  const [showAddForm, setShowAddForm] = useState(false);
  const [paymentConfirmModal, setPaymentConfirmModal] = useState<{ id: string; amount: number; vehicleName: string } | null>(null);
  const [isNewVendor, setIsNewVendor] = useState(false);
  const [newVehicle, setNewVehicle] = useState({
    name: '', category: 'Sedan', price_per_day: '', description: '', image_url: '', seats: '5', transmission: 'Manual', fuel_type: 'Petrol',
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem('just_signed_up') === 'true') {
      setIsNewVendor(true);
      sessionStorage.removeItem('just_signed_up');
    }
  }, []);

  const { data: vehicles, isLoading } = useQuery({
    queryKey: ['my-vehicles', user?.id],
    queryFn: async () => {
      const { data } = await supabase.from('vehicles').select('*').eq('vendor_id', user!.id).order('created_at', { ascending: false });
      return data ?? [];
    },
    enabled: !!user,
  });

  const { data: bookings } = useQuery({
    queryKey: ['my-bookings', user?.id],
    queryFn: async () => {
      const { data } = await supabase.from('bookings').select('*, vehicles(name, price_per_day)').order('created_at', { ascending: false });
      return data ?? [];
    },
    enabled: !!user,
  });

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)) {
      toast.error('Please upload a JPG, JPEG, or PNG image');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB');
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const uploadImage = async (): Promise<string | null> => {
    if (!imageFile || !user) return null;
    const ext = imageFile.name.split('.').pop();
    const path = `${user.id}/${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from('vehicle-images').upload(path, imageFile);
    if (error) throw error;
    const { data } = supabase.storage.from('vehicle-images').getPublicUrl(path);
    return data.publicUrl;
  };

  const addVehicle = useMutation({
    mutationFn: async () => {
      setUploading(true);
      let imageUrl = newVehicle.image_url || null;
      if (imageFile) {
        imageUrl = await uploadImage();
      }
      const { error } = await supabase.from('vehicles').insert({
        vendor_id: user!.id,
        name: newVehicle.name,
        category: newVehicle.category,
        price_per_day: parseInt(newVehicle.price_per_day),
        description: newVehicle.description || null,
        image_url: imageUrl,
        seats: parseInt(newVehicle.seats),
        transmission: newVehicle.transmission,
        fuel_type: newVehicle.fuel_type,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success('Vehicle added!');
      queryClient.invalidateQueries({ queryKey: ['my-vehicles'] });
      setShowAddForm(false);
      setNewVehicle({ name: '', category: 'Sedan', price_per_day: '', description: '', image_url: '', seats: '5', transmission: 'Manual', fuel_type: 'Petrol' });
      setImageFile(null);
      setImagePreview(null);
      setUploading(false);
    },
    onError: () => { toast.error('Failed to add vehicle'); setUploading(false); },
  });

  const deleteVehicle = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('vehicles').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success('Vehicle deleted');
      queryClient.invalidateQueries({ queryKey: ['my-vehicles'] });
    },
  });

  const toggleAvailability = useMutation({
    mutationFn: async ({ id, available }: { id: string; available: boolean }) => {
      const { error } = await supabase.from('vehicles').update({ is_available: available }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-vehicles'] });
      toast.success('Vehicle status updated');
    },
  });

  const acceptBooking = async (bookingId: string) => {
    const { error } = await supabase.from('bookings').update({ status: 'vendor_accepted' }).eq('id', bookingId);
    if (error) toast.error('Failed to accept booking');
    else { toast.success('Booking accepted! Now pay the 10% platform fee.'); queryClient.invalidateQueries({ queryKey: ['my-bookings'] }); }
  };

  const rejectBooking = async (bookingId: string) => {
    const { error } = await supabase.from('bookings').update({ status: 'cancelled' }).eq('id', bookingId);
    if (error) toast.error('Failed to reject booking');
    else { toast.success('Booking rejected.'); queryClient.invalidateQueries({ queryKey: ['my-bookings'] }); }
  };

  const confirmPaymentSent = async (bookingId: string) => {
    const { error } = await supabase.from('bookings').update({ 
      payment_status: 'paid_to_admin',
      status: 'commission_pending'
    }).eq('id', bookingId);
    if (error) toast.error('Failed to notify admin');
    else {
      toast.success('Admin notified! Waiting for confirmation.');
      queryClient.invalidateQueries({ queryKey: ['my-bookings'] });
    }
    setPaymentConfirmModal(null);
  };

  const { data: profile } = useQuery({
    queryKey: ['my-profile', user?.id],
    queryFn: async () => {
      const { data } = await supabase.from('profiles').select('*').eq('user_id', user!.id).maybeSingle();
      return data;
    },
    enabled: !!user,
  });

  if (authLoading) return null;
  if (!user) return <Navigate to="/login" />;
  if (role === 'admin') return <Navigate to="/admin" />;

  if (role === 'vendor' && profile && !profile.is_verified && isNewVendor) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="glass rounded-2xl p-8 max-w-md text-center card-shadow space-y-4">
          <div className="flex h-16 w-16 mx-auto items-center justify-center rounded-full bg-primary/10">
            <Lock className="h-8 w-8 text-primary" />
          </div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Pending Approval</h1>
          <p className="text-muted-foreground">Your vendor account is pending admin approval. You'll be able to access the dashboard once an admin verifies your account.</p>
          <Button variant="outline" onClick={() => supabase.auth.signOut()}>Sign Out</Button>
        </div>
      </div>
    );
  }

  const vendorGreeting = isNewVendor ? 'Welcome' : 'Welcome back';

  // Computed
  const confirmedBookings = bookings?.filter(b => b.status === 'fully_confirmed' || b.status === 'confirmed') ?? [];
  const potentialEarnings = confirmedBookings.reduce((sum, b) => sum + ((b.vehicles as any)?.price_per_day ?? 0), 0);
  const inWorkshop = vehicles?.filter(v => !v.is_available).length ?? 0;
  const commissionPendingBookings = bookings?.filter(b => 
    b.status === 'vendor_accepted' || b.status === 'commission_pending'
  ) ?? [];

  const getWhatsAppLink = (phone: string, vehicleName: string) => {
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    const message = encodeURIComponent(`Hi, this is Rentify regarding your car booking for ${vehicleName}. How can we help you?`);
    return `https://wa.me/${cleanPhone}?text=${message}`;
  };

  const isContactLocked = (status: string) => {
    return status !== 'fully_confirmed' && status !== 'completed' && status !== 'confirmed';
  };

  const getStatusBadge = (status: string) => {
    const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string; className?: string }> = {
      new: { variant: 'outline', label: 'New Lead' },
      vendor_accepted: { variant: 'secondary', label: 'Accepted — Pay Fee' },
      commission_pending: { variant: 'outline', label: 'Commission Pending', className: 'commission-gold border-[hsl(45,90%,60%,0.3)]' },
      fully_confirmed: { variant: 'default', label: 'Fully Confirmed' },
      confirmed: { variant: 'default', label: 'Confirmed' },
      cancelled: { variant: 'destructive', label: 'Cancelled' },
      completed: { variant: 'secondary', label: 'Completed' },
      pending: { variant: 'outline', label: 'Pending' },
    };
    const s = map[status] ?? { variant: 'outline' as const, label: status };
    return <Badge variant={s.variant} className={s.className}>{s.label}</Badge>;
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <DashboardSidebar variant="vendor" activeSection={activeSection} onSectionChange={setActiveSection} />

        <div className="flex-1 flex flex-col min-w-0">
          <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b glass-strong px-4">
            <SidebarTrigger />
            <h1 className="font-heading text-lg font-bold text-foreground">Vendor Dashboard</h1>
          </header>

          <main className="flex-1 overflow-auto p-4 md:p-6">
            {/* Dashboard Overview */}
            {activeSection === 'dashboard' && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-heading text-2xl font-bold text-foreground">{vendorGreeting}, <span className="text-gradient">{user?.user_metadata?.full_name || 'there'}</span>!</h2>
                  <p className="text-sm text-muted-foreground">Manage your fleet and view booking leads.</p>
                </div>

                {/* Stat cards */}
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="glass rounded-xl p-5 card-shadow">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                        <Car className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-foreground">{vehicles?.length ?? 0}</p>
                        <p className="text-xs text-muted-foreground">My Vehicles</p>
                        {inWorkshop > 0 && <p className="text-[11px] text-destructive">{inWorkshop} in workshop</p>}
                      </div>
                    </div>
                  </div>
                  <div className="glass rounded-xl p-5 card-shadow">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                        <FileText className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-foreground">{bookings?.length ?? 0}</p>
                        <p className="text-xs text-muted-foreground">Total Leads</p>
                      </div>
                    </div>
                  </div>
                  <div className="glass rounded-xl p-5 card-shadow">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary/10">
                        <Banknote className="h-5 w-5 text-secondary" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-foreground">Rs. {potentialEarnings.toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground">Potential Earnings</p>
                        <p className="text-[11px] text-muted-foreground/60">{confirmedBookings.length} confirmed</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Commission Alert */}
                {commissionPendingBookings.length > 0 && (
                  <div className="commission-gold-bg rounded-xl p-4 card-shadow flex items-center gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[hsl(45,90%,60%,0.15)]">
                      <Coins className="h-5 w-5 commission-gold" />
                    </div>
                    <div>
                      <p className="text-sm font-bold commission-gold">{commissionPendingBookings.length} booking{commissionPendingBookings.length > 1 ? 's' : ''} awaiting platform fee payment</p>
                      <p className="text-xs text-muted-foreground">Pay the 10% commission to unlock customer contact details</p>
                    </div>
                    <Button size="sm" variant="ghost" className="ml-auto commission-gold" onClick={() => setActiveSection('leads')}>
                      View →
                    </Button>
                  </div>
                )}

                {/* Recent Leads */}
                {bookings && bookings.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="font-heading text-lg font-bold text-foreground">Recent Leads</h3>
                    {bookings.slice(0, 3).map(b => {
                      const locked = isContactLocked(b.status);
                      return (
                        <div key={b.id} className="glass rounded-xl p-4 card-shadow">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="space-y-1">
                              <p className="flex items-center gap-2 font-semibold text-foreground">
                                <User className="h-4 w-4 text-muted-foreground" /> {b.customer_name}
                              </p>
                              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Car className="h-3.5 w-3.5" /> {(b.vehicles as any)?.name ?? 'Unknown'}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              {locked ? (
                                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                  <Lock className="h-3.5 w-3.5" /> Contact locked
                                </div>
                              ) : (
                                <>
                                  <a href={`tel:${b.customer_phone}`} className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors hover:bg-primary/20">
                                    <PhoneCall className="h-4 w-4" />
                                  </a>
                                  <a href={getWhatsAppLink(b.customer_phone, (b.vehicles as any)?.name ?? '')} target="_blank" rel="noopener noreferrer"
                                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary/10 text-secondary transition-colors hover:bg-secondary/20">
                                    <MessageCircle className="h-4 w-4" />
                                  </a>
                                </>
                              )}
                              {getStatusBadge(b.status)}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    <Button variant="ghost" size="sm" className="text-primary" onClick={() => setActiveSection('leads')}>
                      View all leads →
                    </Button>
                  </div>
                )}
              </div>
            )}

            {/* My Fleet Section */}
            {activeSection === 'fleet' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-heading text-xl font-bold text-foreground">My Fleet</h2>
                  <Button onClick={() => setShowAddForm(!showAddForm)} className="gap-2">
                    <Plus className="h-4 w-4" /> Add Vehicle
                  </Button>
                </div>

                {/* Add Vehicle Form */}
                {showAddForm && (
                  <div className="glass rounded-xl p-6 card-shadow">
                    <h3 className="font-heading text-lg font-bold text-foreground">Add New Vehicle</h3>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div><Label>Vehicle Name</Label><Input value={newVehicle.name} onChange={e => setNewVehicle(v => ({ ...v, name: e.target.value }))} placeholder="e.g. Toyota Corolla 2024" /></div>
                      <div>
                        <Label>Category</Label>
                        <Select value={newVehicle.category} onValueChange={v => setNewVehicle(f => ({ ...f, category: v }))}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>{['Sedan', 'SUV', 'Hatchback', 'Van', 'Luxury'].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                      <div><Label>Price per Day (Rs.)</Label><Input type="number" value={newVehicle.price_per_day} onChange={e => setNewVehicle(v => ({ ...v, price_per_day: e.target.value }))} placeholder="5000" /></div>
                      <div><Label>Seats</Label><Input type="number" value={newVehicle.seats} onChange={e => setNewVehicle(v => ({ ...v, seats: e.target.value }))} /></div>
                      <div>
                        <Label>Transmission</Label>
                        <Select value={newVehicle.transmission} onValueChange={v => setNewVehicle(f => ({ ...f, transmission: v }))}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent><SelectItem value="Manual">Manual</SelectItem><SelectItem value="Automatic">Automatic</SelectItem></SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Fuel Type</Label>
                        <Select value={newVehicle.fuel_type} onValueChange={v => setNewVehicle(f => ({ ...f, fuel_type: v }))}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent><SelectItem value="Petrol">Petrol</SelectItem><SelectItem value="Diesel">Diesel</SelectItem><SelectItem value="CNG">CNG</SelectItem><SelectItem value="Hybrid">Hybrid</SelectItem></SelectContent>
                        </Select>
                      </div>
                      <div className="sm:col-span-2">
                        <Label>Image Upload</Label>
                        <div className="mt-1">
                          {imagePreview ? (
                            <div className="relative w-full max-w-xs">
                              <img src={imagePreview} alt="Preview" className="h-32 w-full rounded-lg object-cover border border-border" />
                              <Button
                                type="button"
                                variant="destructive"
                                size="sm"
                                className="absolute top-1 right-1 h-6 w-6 p-0"
                                onClick={() => { setImageFile(null); setImagePreview(null); }}
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          ) : (
                            <label className="flex h-32 w-full max-w-xs cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border bg-muted/30 transition-colors hover:bg-muted/50">
                              <Upload className="h-6 w-6 text-muted-foreground" />
                              <span className="text-sm text-muted-foreground">Click to upload (JPG, PNG)</span>
                              <input type="file" accept=".jpg,.jpeg,.png" className="hidden" onChange={handleImageSelect} />
                            </label>
                          )}
                        </div>
                      </div>
                      <div className="sm:col-span-2"><Label>Description</Label><Textarea value={newVehicle.description} onChange={e => setNewVehicle(v => ({ ...v, description: e.target.value }))} /></div>
                    </div>
                    <div className="mt-4 flex gap-2">
                      <Button onClick={() => addVehicle.mutate()} disabled={addVehicle.isPending || uploading}>{addVehicle.isPending || uploading ? 'Uploading...' : 'Add Vehicle'}</Button>
                      <Button variant="outline" onClick={() => setShowAddForm(false)}>Cancel</Button>
                    </div>
                  </div>
                )}

                {/* Vehicle List */}
                {isLoading ? (
                  <div className="space-y-3">{[1, 2].map(i => <div key={i} className="h-20 animate-pulse rounded-xl bg-muted" />)}</div>
                ) : vehicles && vehicles.length > 0 ? (
                  <div className="space-y-3">
                    {vehicles.map(v => (
                      <div key={v.id} className="glass rounded-xl p-4 card-shadow flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-muted/50">
                            <Car className="h-6 w-6 text-muted-foreground" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-heading font-semibold text-foreground">{v.name}</p>
                              {!v.is_available && (
                                <Badge variant="outline" className="gap-1 text-destructive border-destructive/30 text-[10px]">
                                  <Wrench className="h-3 w-3" /> In Workshop
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">{v.category} · Rs. {v.price_per_day.toLocaleString()}/day</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">{v.is_available ? 'Active' : 'Workshop'}</span>
                            <Switch
                              checked={v.is_available}
                              onCheckedChange={(checked) => toggleAvailability.mutate({ id: v.id, available: checked })}
                            />
                          </div>
                          <Button variant="ghost" size="icon" onClick={() => deleteVehicle.mutate(v.id)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground">No vehicles yet. Click "Add Vehicle" to get started.</p>
                )}
              </div>
            )}

            {/* Leads Section */}
            {activeSection === 'leads' && (
              <div className="space-y-4">
                <h2 className="font-heading text-xl font-bold text-foreground">Booking Leads</h2>
                {bookings && bookings.length > 0 ? (
                  <div className="space-y-3">
                    {bookings.map(b => {
                      const price = (b.vehicles as any)?.price_per_day ?? 0;
                      const commissionAmount = price * 0.10;
                      const locked = isContactLocked(b.status);

                      return (
                        <div key={b.id} className="glass rounded-xl p-4 card-shadow">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="space-y-1">
                              <p className="flex items-center gap-2 font-semibold text-foreground">
                                <User className="h-4 w-4 text-muted-foreground" /> {b.customer_name}
                              </p>
                              {locked ? (
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                  <Lock className="h-3.5 w-3.5" />
                                  <span>Phone: ******* (locked)</span>
                                </div>
                              ) : (
                                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                                  <Phone className="h-3.5 w-3.5" /> {b.customer_phone}
                                </p>
                              )}
                              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Car className="h-3.5 w-3.5" /> {(b.vehicles as any)?.name ?? 'Unknown'}
                              </p>
                              {b.pickup_date && (
                                <p className="flex items-center gap-2 text-xs text-muted-foreground">
                                  <Calendar className="h-3 w-3" /> {new Date(b.pickup_date).toLocaleDateString()} → {b.return_date ? new Date(b.return_date).toLocaleDateString() : '—'}
                                </p>
                              )}
                            </div>
                            <div className="flex flex-col items-end gap-2">
                              {getStatusBadge(b.status)}
                              
                              {/* Accept/Reject for new bookings */}
                              {b.status === 'new' && (
                                <div className="flex gap-2">
                                  <Button size="sm" className="h-7 text-xs" onClick={() => acceptBooking(b.id)}>Accept</Button>
                                  <Button size="sm" variant="outline" className="h-7 text-xs text-destructive hover:text-destructive" onClick={() => rejectBooking(b.id)}>Reject</Button>
                                </div>
                              )}

                              {/* Commission info for accepted/pending bookings */}
                              {(b.status === 'vendor_accepted' || b.status === 'commission_pending') && (
                                <div className="commission-gold-bg rounded-lg p-3 text-xs max-w-xs">
                                  <p className="font-semibold commission-gold flex items-center gap-1">
                                    <Coins className="h-3.5 w-3.5" /> Platform Fee Required
                                  </p>
                                  <p className="text-muted-foreground mt-1">
                                    To unlock customer details, pay the 10% platform fee of{' '}
                                    <span className="font-bold commission-gold">Rs. {commissionAmount.toLocaleString()}</span>{' '}
                                    to the admin account.
                                  </p>
                                  {b.status === 'vendor_accepted' && (
                                    <Button
                                      size="sm"
                                      className="mt-2 h-7 text-xs bg-[hsl(45,90%,60%)] text-[hsl(230,15%,8%)] hover:bg-[hsl(45,90%,50%)] w-full"
                                      onClick={() => setPaymentConfirmModal({ id: b.id, amount: commissionAmount, vehicleName: (b.vehicles as any)?.name ?? '' })}
                                    >
                                      <Coins className="h-3 w-3 mr-1" /> Confirm Payment Sent
                                    </Button>
                                  )}
                                  {b.status === 'commission_pending' && (
                                    <p className="mt-2 text-muted-foreground italic">⏳ Waiting for admin to confirm receipt...</p>
                                  )}
                                </div>
                              )}

                              {!locked && (
                                <div className="flex gap-2">
                                  <a
                                    href={`tel:${b.customer_phone}`}
                                    className="flex items-center gap-1.5 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/20"
                                  >
                                    <PhoneCall className="h-3.5 w-3.5" /> Direct Call
                                  </a>
                                  <a
                                    href={getWhatsAppLink(b.customer_phone, (b.vehicles as any)?.name ?? '')}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-1.5 rounded-lg bg-secondary/10 px-3 py-1.5 text-xs font-medium text-secondary transition-colors hover:bg-secondary/20"
                                  >
                                    <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                                  </a>
                                </div>
                              )}
                              <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                                <Calendar className="h-3 w-3" /> {new Date(b.created_at).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                          {b.message && <p className="mt-2 text-sm text-muted-foreground italic">"{b.message}"</p>}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-muted-foreground">No booking leads yet.</p>
                )}
              </div>
            )}

            {/* Earnings Section */}
            {activeSection === 'earnings' && (
              <div className="space-y-6">
                <h2 className="font-heading text-xl font-bold text-foreground">Earnings Summary</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="glass rounded-xl p-6 card-shadow">
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary/10">
                        <Banknote className="h-6 w-6 text-secondary" />
                      </div>
                      <div>
                        <p className="text-3xl font-bold text-foreground">Rs. {potentialEarnings.toLocaleString()}</p>
                        <p className="text-sm text-muted-foreground">Potential Earnings</p>
                        <p className="text-xs text-muted-foreground/60">From {confirmedBookings.length} confirmed bookings</p>
                      </div>
                    </div>
                  </div>
                  <div className="commission-gold-bg rounded-xl p-6 card-shadow">
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[hsl(45,90%,60%,0.15)]">
                        <Coins className="h-6 w-6 commission-gold" />
                      </div>
                      <div>
                        <p className="text-3xl font-bold commission-gold">Rs. {(potentialEarnings * 0.10).toLocaleString()}</p>
                        <p className="text-sm text-muted-foreground">Platform Fees (10%)</p>
                        <p className="text-xs text-muted-foreground/60">Commission on confirmed bookings</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Confirmed bookings detail */}
                {confirmedBookings.length > 0 && (
                  <div>
                    <h3 className="font-heading text-lg font-bold text-foreground mb-3">Confirmed Bookings</h3>
                    <div className="glass rounded-xl overflow-hidden card-shadow">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-border/30">
                            <th className="px-5 py-3.5 text-left font-medium text-muted-foreground">Vehicle</th>
                            <th className="px-5 py-3.5 text-left font-medium text-muted-foreground">Customer</th>
                            <th className="px-5 py-3.5 text-left font-medium text-muted-foreground">Price/Day</th>
                            <th className="px-5 py-3.5 text-left font-medium commission-gold">Commission</th>
                            <th className="px-5 py-3.5 text-left font-medium text-muted-foreground">Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {confirmedBookings.map(b => (
                            <tr key={b.id} className="border-b border-border/10 transition-colors hover:bg-muted/20">
                              <td className="px-5 py-3.5 font-medium text-foreground">{(b.vehicles as any)?.name ?? '—'}</td>
                              <td className="px-5 py-3.5 text-foreground">{b.customer_name}</td>
                              <td className="px-5 py-3.5 font-medium text-foreground">Rs. {((b.vehicles as any)?.price_per_day ?? 0).toLocaleString()}</td>
                              <td className="px-5 py-3.5">
                                <span className="commission-gold font-medium">Rs. {(((b.vehicles as any)?.price_per_day ?? 0) * 0.10).toLocaleString()}</span>
                              </td>
                              <td className="px-5 py-3.5 text-muted-foreground">{new Date(b.created_at).toLocaleDateString()}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}
          </main>
        </div>

        {/* Payment Confirmation Modal */}
        <Dialog open={!!paymentConfirmModal} onOpenChange={() => setPaymentConfirmModal(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Coins className="h-5 w-5 commission-gold" /> Confirm Payment Sent
              </DialogTitle>
              <DialogDescription>
                Please confirm that you have sent the 10% platform fee of{' '}
                <span className="font-bold commission-gold">Rs. {paymentConfirmModal?.amount?.toLocaleString()}</span>{' '}
                for the booking of <span className="font-semibold text-foreground">{paymentConfirmModal?.vehicleName}</span>.
                <br /><br />
                Once the admin confirms receipt, the customer's contact details will be unlocked for you.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setPaymentConfirmModal(null)}>Cancel</Button>
              <Button 
                className="bg-[hsl(45,90%,60%)] text-[hsl(230,15%,8%)] hover:bg-[hsl(45,90%,50%)]"
                onClick={() => paymentConfirmModal && confirmPaymentSent(paymentConfirmModal.id)}
              >
                <Coins className="h-4 w-4 mr-1" /> Yes, Payment Sent
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </SidebarProvider>
  );
};

export default Dashboard;