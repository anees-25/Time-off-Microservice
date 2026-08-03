import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { MessageSquare, Send, CheckCircle, Clock } from 'lucide-react';

export function CustomerSupport() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const { data: tickets, isLoading } = useQuery({
    queryKey: ['customer-tickets', user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('support_tickets')
        .select('*')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false });
      return data ?? [];
    },
    enabled: !!user,
  });

  const createTicket = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from('support_tickets').insert({
        user_id: user!.id,
        subject: subject.trim(),
        message: message.trim(),
      });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['customer-tickets'] });
      setSubject('');
      setMessage('');
      toast.success('Support ticket submitted!');
    },
    onError: () => toast.error('Failed to submit ticket'),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) { toast.error('Please fill in all fields'); return; }
    createTicket.mutate();
  };

  return (
    <div className="space-y-6">
      <h2 className="font-heading text-xl font-bold text-foreground">Support</h2>

      {/* New ticket form */}
      <div className="rounded-xl border border-border/50 bg-card/60 backdrop-blur-sm p-6">
        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
          <Send className="h-4 w-4 text-primary" /> New Ticket
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="subject">Subject</Label>
            <Input id="subject" value={subject} onChange={e => setSubject(e.target.value)} placeholder="Brief summary of your issue" required />
          </div>
          <div>
            <Label htmlFor="msg">Message</Label>
            <Textarea id="msg" value={message} onChange={e => setMessage(e.target.value)} placeholder="Describe your issue in detail..." rows={4} required />
          </div>
          <Button type="submit" disabled={createTicket.isPending}>
            {createTicket.isPending ? 'Submitting...' : 'Submit Ticket'}
          </Button>
        </form>
      </div>

      {/* Ticket history */}
      {isLoading ? (
        <div className="flex justify-center py-8"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>
      ) : !tickets?.length ? (
        <p className="text-center text-sm text-muted-foreground py-8">No tickets yet.</p>
      ) : (
        <div className="space-y-3">
          {tickets.map((t: any) => (
            <div key={t.id} className="rounded-xl border border-border/50 bg-card/60 backdrop-blur-sm p-5 space-y-2">
              <div className="flex items-start justify-between gap-3">
                <h4 className="font-semibold text-foreground">{t.subject}</h4>
                <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                  t.status === 'open' ? 'bg-accent/15 text-accent' : 'bg-primary/15 text-primary'
                }`}>
                  {t.status === 'open' ? <Clock className="h-3 w-3" /> : <CheckCircle className="h-3 w-3" />}
                  {t.status}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">{t.message}</p>
              <p className="text-xs text-muted-foreground">{format(new Date(t.created_at), 'MMM d, yyyy h:mm a')}</p>
              {t.admin_reply && (
                <div className="mt-3 rounded-lg bg-primary/5 border border-primary/10 p-3">
                  <p className="text-xs font-medium text-primary mb-1">Admin Reply</p>
                  <p className="text-sm text-foreground">{t.admin_reply}</p>
                  {t.replied_at && <p className="text-xs text-muted-foreground mt-1">{format(new Date(t.replied_at), 'MMM d, yyyy h:mm a')}</p>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
