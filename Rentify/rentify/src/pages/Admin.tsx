import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth-context';
import { Navigate } from 'react-router-dom';
import {
  Users, Car, FileText, CheckCircle, XCircle,
  Trash2, Shield, AlertTriangle, Banknote, Search,
  Bell, TrendingUp, Coins, MessageSquare, Eye, EyeOff, Send,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { DashboardSidebar } from '@/components/DashboardSidebar';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const Admin = () => {
  const { user, role, loading: authLoading } = useAuth();
  const queryClient = useQueryClient();
  const [bookingFilter, setBookingFilter] = useState<string>('all');
  const [activeSection, setActiveSection] = useState('overview');
  const [globalSearch, setGlobalSearch] = useState('');
  const [verifyModal, setVerifyModal] = useState<{ id: string; name: string; current: boolean } | null>(null);
  const [deleteVendorModal, setDeleteVendorModal] = useState<{ userId: string; name: string } | null>(null);
  const [commissionModal, setCommissionModal] = useState<{ id: string; name: string; amount: number } | null>(null);
  const [deleteBookingModal, setDeleteBookingModal] = useState<{ id: string; name: string } | null>(null);
  const [notificationSeen, setNotificationSeen] = useState(false);
  const [expandedMessage, setExpandedMessage] = useState<string | null>(null);
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [replyingSending, setReplyingSending] = useState(false);

  const { data: vendors, refetch: refetchVendors } = useQuery({
    queryKey: ['admin-vendors'],
    queryFn: async () => {
      const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
      return data ?? [];
    },
    enabled: !!user && role === 'admin',
  });

  const { data: allVehicles, refetch: refetchVehicles } = useQuery({
    queryKey: ['admin-vehicles'],
    queryFn: async () => {
      const { data: vehiclesData } = await supabase.from('vehicles').select('*').order('created_at', { ascending: false });
      const { data: profilesData } = await supabase.from('profiles').select('user_id, full_name, business_name');
      const profileMap = new Map((profilesData ?? []).map(p => [p.user_id, p]));
      return (vehiclesData ?? []).map(v => ({ ...v, vendor_profile: profileMap.get(v.vendor_id) ?? null }));
    },
    enabled: !!user && role === 'admin',
  });

  const { data: allBookings, refetch: refetchBookings } = useQuery({
    queryKey: ['admin-bookings'],
    queryFn: async () => {
      const { data } = await supabase.from('bookings').select('*, vehicles(name, price_per_day)').order('created_at', { ascending: false });
      return data ?? [];
    },
    enabled: !!user && role === 'admin',
  });

  const { data: contactMessages, refetch: refetchMessages } = useQuery({
    queryKey: ['admin-contact-messages'],
    queryFn: async () => {
      const { data } = await supabase.from('contact_messages').select('*').order('created_at', { ascending: false });
      return data ?? [];
    },
    enabled: !!user && role === 'admin',
  });

  const markMessageRead = async (id: string, isRead: boolean) => {
    const { error } = await supabase.from('contact_messages').update({ is_read: !isRead }).eq('id', id);
    if (error) toast.error('Failed to update');
    else refetchMessages();
  };

  const deleteMessage = async (id: string) => {
    const { error } = await supabase.from('contact_messages').delete().eq('id', id);
    if (error) toast.error('Failed to delete');
    else { toast.success('Message deleted'); refetchMessages(); }
  };

  const sendReply = async (msgId: string) => {
    const text = replyText[msgId]?.trim();
    if (!text) return;
    setReplyingSending(true);
    const { error } = await supabase.from('contact_messages').update({
      admin_reply: text,
      replied_at: new Date().toISOString(),
      is_read: true,
    }).eq('id', msgId);
    setReplyingSending(false);
    if (error) toast.error('Failed to send reply');
    else {
      toast.success('Reply saved!');
      setReplyText(p => ({ ...p, [msgId]: '' }));
      refetchMessages();
    }
  };

  const toggleVerify = async (profileId: string, current: boolean) => {
    const { error } = await supabase.from('profiles').update({ is_verified: !current }).eq('id', profileId);
    if (error) toast.error('Failed to update');
    else {
      toast.success(current ? 'Vendor unverified' : 'Vendor verified');
      refetchVendors();
    }
    setVerifyModal(null);
  };

  const updateBookingStatus = async (bookingId: string, status: string, commissionAmount?: number) => {
    const updateData: any = { status };
    if (commissionAmount !== undefined) {
      updateData.commission_amount = commissionAmount;
    }
    if (status === 'fully_confirmed') {
      updateData.payment_status = 'paid_to_admin';
    }
    const { error } = await supabase.from('bookings').update(updateData).eq('id', bookingId);
    if (error) toast.error('Failed to update booking');
    else { toast.success(`Booking updated to ${status.replace(/_/g, ' ')}`); refetchBookings(); }
  };

  const markCommissionPaid = async (bookingId: string) => {
    const { error } = await supabase.from('bookings').update({ 
      status: 'fully_confirmed',
      payment_status: 'paid_to_admin'
    }).eq('id', bookingId);
    if (error) toast.error('Failed to update');
    else { toast.success('Commission marked as paid — booking fully confirmed!'); refetchBookings(); }
    setCommissionModal(null);
  };

  const deleteVendor = async (userId: string) => {
    const { data: vendorVehicles } = await supabase.from('vehicles').select('id').eq('vendor_id', userId);
    if (vendorVehicles && vendorVehicles.length > 0) {
      const vehicleIds = vendorVehicles.map(v => v.id);
      await supabase.from('bookings').delete().in('vehicle_id', vehicleIds);
      await supabase.from('vehicles').delete().eq('vendor_id', userId);
    }
    await supabase.from('user_roles').delete().eq('user_id', userId);
    const { error } = await supabase.from('profiles').delete().eq('user_id', userId);
    if (error) toast.error('Failed to delete vendor');
    else {
      toast.success('Vendor deleted successfully');
      refetchVendors();
      refetchVehicles();
      refetchBookings();
    }
    setDeleteVendorModal(null);
  };

  const deleteVehicle = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('vehicles').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success('Vehicle removed'); refetchVehicles(); },
    onError: () => toast.error('Failed to delete vehicle'),
  });

  // Revenue chart data (last 30 days)
  const revenueChartData = useMemo(() => {
    if (!allBookings) return [];
    const days: Record<string, number> = {};
    const now = new Date();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      days[d.toISOString().split('T')[0]] = 0;
    }
    allBookings.filter(b => b.status === 'fully_confirmed' || b.status === 'confirmed').forEach(b => {
      const day = b.created_at.split('T')[0];
      if (days[day] !== undefined) days[day] += (b.vehicles as any)?.price_per_day ?? 0;
    });
    return Object.entries(days).map(([date, amount]) => ({
      date: new Date(date).toLocaleDateString('en-PK', { day: 'numeric', month: 'short' }),
      amount,
    }));
  }, [allBookings]);

  if (authLoading) return null;
  if (!user) return <Navigate to="/login" />;
  if (role !== 'admin') return <Navigate to="/dashboard" />;

  // Computed stats
  const verifiedCount = vendors?.filter(v => v.is_verified).length ?? 0;
  const pendingBookings = allBookings?.filter(b => b.status === 'new').length ?? 0;
  const availableVehicles = allVehicles?.filter(v => v.is_available).length ?? 0;
  const totalRevenue = allBookings?.filter(b => b.status === 'fully_confirmed' || b.status === 'confirmed').reduce((sum, b) => sum + ((b.vehicles as any)?.price_per_day ?? 0), 0) ?? 0;
  const totalCommissionDue = allBookings?.filter(b => b.status === 'commission_pending' || (b.payment_status as string) === 'pending_vendor_payment')
    .reduce((sum, b) => sum + ((b.vehicles as any)?.price_per_day ?? 0) * 0.10, 0) ?? 0;

  // New leads today
  const today = new Date().toISOString().split('T')[0];
  const newLeadsToday = allBookings?.filter(b => b.created_at.startsWith(today)).length ?? 0;
  const unreadMessages = contactMessages?.filter((m: any) => !m.is_read).length ?? 0;

  // Filtered data based on global search
  const filteredVendors = vendors?.filter(v =>
    !globalSearch || [v.full_name, v.business_name, v.phone].some(f => f?.toLowerCase().includes(globalSearch.toLowerCase()))
  );
  const filteredVehicles = allVehicles?.filter(v =>
    !globalSearch || [v.name, (v as any).vendor_profile?.full_name].some(f => f?.toLowerCase().includes(globalSearch.toLowerCase()))
  );
  const filteredBookings = (bookingFilter === 'all' ? allBookings : allBookings?.filter(b => b.status === bookingFilter))
    ?.filter(b => !globalSearch || [b.customer_name, b.customer_phone, (b.vehicles as any)?.name].some(f => f?.toLowerCase().includes(globalSearch.toLowerCase())));

  const stats = [
    { icon: Users, label: 'Total Vendors', value: vendors?.length ?? 0, sub: `${verifiedCount} verified`, color: 'text-primary' },
    { icon: Car, label: 'Vehicles', value: allVehicles?.length ?? 0, sub: `${availableVehicles} available`, color: 'text-secondary' },
    { icon: FileText, label: 'Bookings', value: allBookings?.length ?? 0, sub: `${pendingBookings} new`, color: 'text-primary' },
    { icon: Banknote, label: 'Est. Revenue', value: `Rs. ${totalRevenue.toLocaleString()}`, sub: 'Confirmed bookings', color: 'text-secondary' },
  ];

  const getStatusBadge = (status: string) => {
    const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string; className?: string }> = {
      new: { variant: 'outline', label: 'New' },
      vendor_accepted: { variant: 'secondary', label: 'Vendor Accepted' },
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
        <DashboardSidebar variant="admin" activeSection={activeSection} onSectionChange={setActiveSection} />

        <div className="flex-1 flex flex-col min-w-0">
          {/* Top bar */}
          <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b glass-strong px-4">
            <SidebarTrigger />
            <div className="flex flex-1 items-center gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search vehicles, bookings, vendors..."
                  value={globalSearch}
                  onChange={e => setGlobalSearch(e.target.value)}
                  className="pl-9 bg-muted/30 border-border/50"
                />
              </div>
              <div className="ml-auto flex items-center gap-2">
                {unreadMessages > 0 && (
                  <button
                    onClick={() => setActiveSection('messages')}
                    className="relative flex items-center gap-2 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/20"
                  >
                    <span className="absolute -right-1 -top-1 flex h-3 w-3">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                      <span className="relative inline-flex h-3 w-3 rounded-full bg-primary" />
                    </span>
                    <MessageSquare className="h-3.5 w-3.5" />
                    {unreadMessages} Unread
                  </button>
                )}
                {newLeadsToday > 0 && (
                  <button
                    onClick={() => setActiveSection('bookings')}
                    className="relative flex items-center gap-2 rounded-lg bg-secondary/10 px-3 py-1.5 text-xs font-medium text-secondary transition-colors hover:bg-secondary/20"
                  >
                    <Bell className="h-3.5 w-3.5" />
                    {newLeadsToday} New Today
                  </button>
                )}
              </div>
            </div>
          </header>

          <main className="flex-1 overflow-auto p-4 md:p-6">
            {/* Overview Section */}
            {activeSection === 'overview' && (
              <div className="space-y-6">
                <div>
                  <h1 className="font-heading text-2xl font-bold text-foreground">Dashboard Overview</h1>
                  <p className="text-sm text-muted-foreground">Welcome back, Admin.</p>
                </div>

                {/* Stats */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {stats.map(s => (
                    <div key={s.label} className="glass rounded-xl p-5 card-shadow">
                      <div className="flex items-center gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                          <s.icon className={`h-5 w-5 ${s.color}`} />
                        </div>
                        <div>
                          <p className="text-2xl font-bold text-foreground">{s.value}</p>
                          <p className="text-xs text-muted-foreground">{s.label}</p>
                          <p className="text-[11px] text-muted-foreground/60">{s.sub}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Commission Due Card */}
                <div className="commission-gold-bg rounded-xl p-5 card-shadow flex items-center gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[hsl(45,90%,60%,0.15)]">
                    <Coins className="h-5 w-5 commission-gold" />
                  </div>
                  <div>
                    <p className="text-lg font-bold commission-gold">Rs. {totalCommissionDue.toLocaleString()} Commission Due</p>
                    <p className="text-xs text-muted-foreground">Platform fees pending collection from vendors</p>
                  </div>
                </div>

                {/* New Leads Today Card */}
                <button
                  onClick={() => setActiveSection('bookings')}
                  className="w-full glass rounded-xl p-5 card-shadow flex items-center gap-4 text-left transition-colors hover:bg-muted/20 cursor-pointer"
                >
                  <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary/10">
                    <Bell className="h-5 w-5 text-secondary" />
                    {newLeadsToday > 0 && (
                      <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-secondary text-[10px] font-bold text-secondary-foreground">
                        {newLeadsToday}
                      </span>
                    )}
                  </div>
                  <div>
                    <p className="text-lg font-bold text-foreground">{newLeadsToday} New Leads Today</p>
                    <p className="text-xs text-muted-foreground">Booking requests received today — click to view →</p>
                  </div>
                </button>

                {/* Unread Messages Card */}
                {unreadMessages > 0 && (
                  <button
                    onClick={() => setActiveSection('messages')}
                    className="w-full glass rounded-xl p-5 card-shadow flex items-center gap-4 text-left transition-colors hover:bg-muted/20 cursor-pointer"
                  >
                    <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                      <MessageSquare className="h-5 w-5 text-primary" />
                      <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                        {unreadMessages}
                      </span>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-foreground">{unreadMessages} Unread Message{unreadMessages > 1 ? 's' : ''}</p>
                      <p className="text-xs text-muted-foreground">Contact form inquiries — click to view →</p>
                    </div>
                  </button>
                )}

                {/* Revenue Chart */}
                <div className="glass rounded-xl p-5 card-shadow">
                  <div className="flex items-center gap-2 mb-4">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    <h2 className="font-heading text-lg font-bold text-foreground">Revenue Trends (Last 30 Days)</h2>
                  </div>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={revenueChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(230 12% 20%)" />
                        <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'hsl(220 10% 55%)' }} interval="preserveStartEnd" />
                        <YAxis tick={{ fontSize: 11, fill: 'hsl(220 10% 55%)' }} tickFormatter={v => `Rs.${v}`} />
                        <Tooltip
                          contentStyle={{
                            background: 'hsl(230 15% 12% / 0.95)',
                            border: '1px solid hsl(220 15% 95% / 0.1)',
                            borderRadius: '0.5rem',
                            backdropFilter: 'blur(10px)',
                          }}
                          labelStyle={{ color: 'hsl(220 15% 95%)' }}
                          formatter={(value: number) => [`Rs. ${value.toLocaleString()}`, 'Revenue']}
                        />
                        <Line type="monotone" dataKey="amount" stroke="hsl(250 80% 62%)" strokeWidth={2} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Pending Alert */}
                {pendingBookings > 0 && (
                  <button
                    onClick={() => { setNotificationSeen(true); setActiveSection('bookings'); }}
                    className="flex w-full items-center gap-3 rounded-xl border border-secondary/30 glass p-4 text-left transition-colors hover:bg-secondary/10"
                  >
                    <AlertTriangle className="h-5 w-5 text-secondary" />
                    <p className="text-sm text-foreground">
                      <span className="font-semibold">{pendingBookings} new booking{pendingBookings > 1 ? 's' : ''}</span> need your attention.
                      <span className="text-muted-foreground"> Click to view →</span>
                    </p>
                  </button>
                )}
              </div>
            )}

            {/* Vendors Section */}
            {activeSection === 'vendors' && (
              <div className="space-y-4">
                <h2 className="font-heading text-xl font-bold text-foreground">Vendor Management</h2>
                <div className="glass rounded-xl overflow-hidden card-shadow">
                  {filteredVendors && filteredVendors.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-border/30">
                            <th className="px-5 py-3.5 text-left font-medium text-muted-foreground">Vendor</th>
                            <th className="px-5 py-3.5 text-left font-medium text-muted-foreground">Business</th>
                            <th className="px-5 py-3.5 text-left font-medium text-muted-foreground">Phone</th>
                            <th className="px-5 py-3.5 text-left font-medium text-muted-foreground">Joined</th>
                            <th className="px-5 py-3.5 text-left font-medium text-muted-foreground">Status</th>
                            <th className="px-5 py-3.5 text-left font-medium text-muted-foreground">Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredVendors.map(v => (
                            <tr key={v.id} className="border-b border-border/10 transition-colors hover:bg-muted/20">
                              <td className="px-5 py-3.5">
                                <div className="flex items-center gap-3">
                                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                                    {(v.full_name ?? 'V').charAt(0).toUpperCase()}
                                  </div>
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-medium text-foreground">{v.full_name || '—'}</span>
                                    {v.is_verified && <CheckCircle className="h-3.5 w-3.5 text-primary" />}
                                  </div>
                                </div>
                              </td>
                              <td className="px-5 py-3.5 text-foreground">{v.business_name || '—'}</td>
                              <td className="px-5 py-3.5 text-foreground">{v.phone || '—'}</td>
                              <td className="px-5 py-3.5 text-muted-foreground text-xs">
                                {new Date(v.created_at).toLocaleDateString()}
                              </td>
                              <td className="px-5 py-3.5">
                                {v.is_verified ? (
                                  <Badge variant="secondary" className="gap-1">
                                    <CheckCircle className="h-3 w-3" /> Verified
                                  </Badge>
                                ) : (
                                  <Badge variant="outline" className="gap-1 text-destructive border-destructive/30">
                                    <XCircle className="h-3 w-3" /> Unverified
                                  </Badge>
                                )}
                              </td>
                              <td className="px-5 py-3.5">
                                <div className="flex items-center gap-2">
                                  <Button
                                    size="sm"
                                    variant={v.is_verified ? 'outline' : 'default'}
                                    className="text-xs"
                                    onClick={() => setVerifyModal({ id: v.id, name: v.full_name ?? 'Vendor', current: v.is_verified })}
                                  >
                                    {v.is_verified ? 'Unverify' : 'Verify'}
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="destructive"
                                    className="text-xs"
                                    onClick={() => setDeleteVendorModal({ userId: v.user_id, name: v.full_name ?? 'Vendor' })}
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="p-6 text-muted-foreground">No vendors found.</p>
                  )}
                </div>
              </div>
            )}

            {/* Vehicles Section */}
            {activeSection === 'vehicles' && (
              <div className="space-y-4">
                <h2 className="font-heading text-xl font-bold text-foreground">All Vehicles</h2>
                <div className="glass rounded-xl overflow-hidden card-shadow">
                  {filteredVehicles && filteredVehicles.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-border/30">
                            <th className="px-5 py-3.5 text-left font-medium text-muted-foreground">Car</th>
                            <th className="px-5 py-3.5 text-left font-medium text-muted-foreground">Vendor</th>
                            <th className="px-5 py-3.5 text-left font-medium text-muted-foreground">Category</th>
                            <th className="px-5 py-3.5 text-left font-medium text-muted-foreground">Price/Day</th>
                            <th className="px-5 py-3.5 text-left font-medium text-muted-foreground">Status</th>
                            <th className="px-5 py-3.5 text-left font-medium text-muted-foreground">Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredVehicles.map(v => (
                            <tr key={v.id} className="border-b border-border/10 transition-colors hover:bg-muted/20">
                              <td className="px-5 py-3.5">
                                <div className="flex items-center gap-3">
                                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted/50">
                                    <Car className="h-4 w-4 text-muted-foreground" />
                                  </div>
                                  <div>
                                    <p className="font-medium text-foreground">{v.name}</p>
                                    <p className="text-xs text-muted-foreground">{v.transmission} · {v.fuel_type}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-5 py-3.5 text-foreground">
                                {(v as any).vendor_profile?.full_name || (v as any).vendor_profile?.business_name || '—'}
                              </td>
                              <td className="px-5 py-3.5"><Badge variant="secondary">{v.category}</Badge></td>
                              <td className="px-5 py-3.5 font-medium text-foreground">Rs. {v.price_per_day.toLocaleString()}</td>
                              <td className="px-5 py-3.5">
                                {v.is_available ? (
                                  <Badge variant="secondary">Available</Badge>
                                ) : (
                                  <Badge variant="outline" className="text-destructive border-destructive/30">Unavailable</Badge>
                                )}
                              </td>
                              <td className="px-5 py-3.5">
                                <Button size="sm" variant="ghost" onClick={() => deleteVehicle.mutate(v.id)} className="text-destructive hover:text-destructive">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="p-6 text-muted-foreground">No vehicles found.</p>
                  )}
                </div>
              </div>
            )}

            {/* Bookings Section */}
            {activeSection === 'bookings' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-heading text-xl font-bold text-foreground">All Bookings</h2>
                  <Select value={bookingFilter} onValueChange={setBookingFilter}>
                    <SelectTrigger className="w-[180px]"><SelectValue placeholder="Filter" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="new">New</SelectItem>
                      <SelectItem value="vendor_accepted">Vendor Accepted</SelectItem>
                      <SelectItem value="commission_pending">Commission Pending</SelectItem>
                      <SelectItem value="fully_confirmed">Fully Confirmed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="glass rounded-xl overflow-hidden card-shadow">
                  {filteredBookings && filteredBookings.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-border/30">
                            <th className="px-5 py-3.5 text-left font-medium text-muted-foreground">Car</th>
                            <th className="px-5 py-3.5 text-left font-medium text-muted-foreground">Customer</th>
                            <th className="px-5 py-3.5 text-left font-medium text-muted-foreground">From</th>
                            <th className="px-5 py-3.5 text-left font-medium text-muted-foreground">To</th>
                            <th className="px-5 py-3.5 text-left font-medium text-muted-foreground">Price</th>
                            <th className="px-5 py-3.5 text-left font-medium commission-gold">Commission Due</th>
                            <th className="px-5 py-3.5 text-left font-medium text-muted-foreground">Status</th>
                            <th className="px-5 py-3.5 text-left font-medium text-muted-foreground">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredBookings.map(b => {
                            const price = (b.vehicles as any)?.price_per_day ?? 0;
                            const commissionDue = price * 0.10;
                            return (
                              <tr key={b.id} className="border-b border-border/10 transition-colors hover:bg-muted/20">
                                <td className="px-5 py-3.5 font-medium text-foreground">{(b.vehicles as any)?.name ?? '—'}</td>
                                <td className="px-5 py-3.5">
                                  <div>
                                    <p className="font-medium text-foreground">{b.customer_name}</p>
                                    <p className="text-xs text-muted-foreground">{b.customer_phone}</p>
                                  </div>
                                </td>
                                <td className="px-5 py-3.5 text-foreground">{b.pickup_date ? new Date(b.pickup_date).toLocaleDateString() : '—'}</td>
                                <td className="px-5 py-3.5 text-foreground">{b.return_date ? new Date(b.return_date).toLocaleDateString() : '—'}</td>
                                <td className="px-5 py-3.5 font-medium text-foreground">Rs. {price.toLocaleString()}</td>
                                <td className="px-5 py-3.5">
                                  <span className="commission-gold-bg rounded-md px-2 py-1 text-xs font-bold commission-gold">
                                    Admin Share: Rs. {commissionDue.toLocaleString()}
                                  </span>
                                </td>
                                <td className="px-5 py-3.5">{getStatusBadge(b.status)}</td>
                                <td className="px-5 py-3.5">
                                  <div className="flex flex-wrap gap-1">
                                    {b.status === 'new' && (
                                      <span className="text-xs text-muted-foreground italic">Waiting for vendor...</span>
                                    )}
                                    {b.status === 'vendor_accepted' && (
                                      <Button size="sm" className="h-7 text-xs commission-gold-bg commission-gold border-0 hover:opacity-80" onClick={() => updateBookingStatus(b.id, 'commission_pending', commissionDue)}>
                                        <Coins className="h-3 w-3 mr-1" /> Set Commission
                                      </Button>
                                    )}
                                    {b.status === 'commission_pending' && (
                                      <Button
                                        size="sm"
                                        className="h-7 text-xs bg-[hsl(45,90%,60%)] text-[hsl(230,15%,8%)] hover:bg-[hsl(45,90%,50%)]"
                                        onClick={() => setCommissionModal({ id: b.id, name: b.customer_name, amount: commissionDue })}
                                      >
                                        <Coins className="h-3 w-3 mr-1" /> Mark Commission Paid
                                      </Button>
                                    )}
                                    {b.status === 'fully_confirmed' && (
                                      <Button size="sm" variant="secondary" className="h-7 text-xs" onClick={() => updateBookingStatus(b.id, 'completed')}>Complete</Button>
                                    )}
                                    <Button size="sm" variant="ghost" className="h-7 text-xs text-destructive hover:text-destructive" onClick={() => setDeleteBookingModal({ id: b.id, name: b.customer_name })}>
                                      <Trash2 className="h-3 w-3" />
                                    </Button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="p-6 text-muted-foreground">No bookings found.</p>
                  )}
                </div>
              </div>
            )}

            {/* Messages Section */}
            {activeSection === 'messages' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-heading text-xl font-bold text-foreground">Contact Messages</h2>
                  <Badge variant="secondary">{contactMessages?.filter(m => !(m as any).is_read).length ?? 0} unread</Badge>
                </div>
                <div className="glass rounded-xl overflow-hidden card-shadow">
                  {contactMessages && contactMessages.length > 0 ? (
                    <div className="divide-y divide-border/10">
                      {contactMessages.map((msg: any) => (
                        <div key={msg.id} className={`transition-colors ${!msg.is_read ? 'bg-primary/5' : ''}`}>
                          <button
                            onClick={() => {
                              setExpandedMessage(expandedMessage === msg.id ? null : msg.id);
                              if (!msg.is_read) markMessageRead(msg.id, false);
                            }}
                            className="w-full p-5 text-left hover:bg-muted/20 transition-colors"
                          >
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="font-medium text-foreground">{msg.name}</span>
                                  {!msg.is_read && (
                                    <span className="h-2 w-2 rounded-full bg-primary" />
                                  )}
                                  {msg.admin_reply && (
                                    <Badge variant="secondary" className="text-[10px]">Replied</Badge>
                                  )}
                                </div>
                                <p className="text-xs text-muted-foreground mb-1">{msg.email} · {msg.phone}</p>
                                <p className="text-xs text-muted-foreground mb-2">{new Date(msg.created_at).toLocaleString()}</p>
                                <p className="text-sm text-foreground/80 line-clamp-2">{msg.message}</p>
                              </div>
                              <div className="flex items-center gap-1 shrink-0" onClick={e => e.stopPropagation()}>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                  onClick={() => deleteMessage(msg.id)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </button>
                          
                          {/* Expanded Reply Section */}
                          {expandedMessage === msg.id && (
                            <div className="px-5 pb-5 border-t border-border/10 bg-muted/10">
                              <div className="pt-4 space-y-3">
                                <p className="text-sm text-foreground">{msg.message}</p>
                                
                                {msg.admin_reply && (
                                  <div className="rounded-lg bg-primary/10 p-3">
                                    <p className="text-xs text-muted-foreground mb-1">Your Reply · {msg.replied_at ? new Date(msg.replied_at).toLocaleString() : ''}</p>
                                    <p className="text-sm text-foreground">{msg.admin_reply}</p>
                                  </div>
                                )}
                                
                                <div className="flex gap-2">
                                  <textarea
                                    value={replyText[msg.id] ?? ''}
                                    onChange={e => setReplyText(p => ({ ...p, [msg.id]: e.target.value }))}
                                    placeholder={msg.admin_reply ? 'Update your reply...' : 'Write a reply...'}
                                    className="flex-1 resize-none rounded-lg border border-border bg-muted/50 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                                    rows={2}
                                  />
                                  <Button
                                    size="sm"
                                    onClick={() => sendReply(msg.id)}
                                    disabled={!replyText[msg.id]?.trim() || replyingSending}
                                    className="self-end"
                                  >
                                    <Send className="h-4 w-4" />
                                  </Button>
                                </div>
                                <p className="text-xs text-muted-foreground">
                                  Reply will be saved. User can view it when they check their message status.
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="p-6 text-muted-foreground">No messages yet.</p>
                  )}
                </div>
              </div>
            )}
          </main>
        </div>

        {/* Verify Confirmation Modal */}
        <Dialog open={!!verifyModal} onOpenChange={() => setVerifyModal(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{verifyModal?.current ? 'Unverify' : 'Verify'} Vendor</DialogTitle>
              <DialogDescription>
                Are you sure you want to {verifyModal?.current ? 'remove verification from' : 'verify'}{' '}
                <span className="font-semibold text-foreground">{verifyModal?.name}</span>?
                {!verifyModal?.current && ' This will allow them to appear as a trusted vendor.'}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setVerifyModal(null)}>Cancel</Button>
              <Button onClick={() => verifyModal && toggleVerify(verifyModal.id, verifyModal.current)}>
                {verifyModal?.current ? 'Unverify' : 'Verify'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Vendor Confirmation Modal */}
        <Dialog open={!!deleteVendorModal} onOpenChange={() => setDeleteVendorModal(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Vendor</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete{' '}
                <span className="font-semibold text-foreground">{deleteVendorModal?.name}</span>?
                This will permanently remove the vendor, all their vehicles, and associated bookings.
                This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteVendorModal(null)}>Cancel</Button>
              <Button variant="destructive" onClick={() => deleteVendorModal && deleteVendor(deleteVendorModal.userId)}>
                Delete Vendor
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Commission Paid Confirmation Modal */}
        <Dialog open={!!commissionModal} onOpenChange={() => setCommissionModal(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Coins className="h-5 w-5 commission-gold" /> Confirm Commission Payment
              </DialogTitle>
              <DialogDescription>
                Confirm that the vendor has paid the 10% platform fee of{' '}
                <span className="font-bold commission-gold">Rs. {commissionModal?.amount?.toLocaleString()}</span>{' '}
                for booking by <span className="font-semibold text-foreground">{commissionModal?.name}</span>.
                <br /><br />
                This will move the booking to <span className="font-semibold text-foreground">Fully Confirmed</span> and release customer contact details to the vendor.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCommissionModal(null)}>Cancel</Button>
              <Button 
                className="bg-[hsl(45,90%,60%)] text-[hsl(230,15%,8%)] hover:bg-[hsl(45,90%,50%)]"
                onClick={() => commissionModal && markCommissionPaid(commissionModal.id)}
              >
                <Coins className="h-4 w-4 mr-1" /> Confirm Payment Received
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Booking Confirmation Modal */}
        <Dialog open={!!deleteBookingModal} onOpenChange={() => setDeleteBookingModal(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Booking</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete the booking by{' '}
                <span className="font-semibold text-foreground">{deleteBookingModal?.name}</span>?
                This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteBookingModal(null)}>Cancel</Button>
              <Button variant="destructive" onClick={async () => {
                if (!deleteBookingModal) return;
                const { error } = await supabase.from('bookings').delete().eq('id', deleteBookingModal.id);
                if (error) toast.error('Failed to delete booking');
                else { toast.success('Booking deleted'); refetchBookings(); }
                setDeleteBookingModal(null);
              }}>
                Delete Booking
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </SidebarProvider>
  );
};

export default Admin;