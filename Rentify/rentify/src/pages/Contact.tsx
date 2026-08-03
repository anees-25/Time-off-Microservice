import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { MapPin, Phone, Mail, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const Contact = () => {
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const { error } = await supabase.from('contact_messages').insert({
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      message: form.message.trim(),
    });
    setSubmitting(false);
    if (error) {
      toast.error('Failed to send message. Please try again.');
    } else {
      toast.success('Message sent! Our team will get back to you shortly.');
      setForm({ name: '', email: '', phone: '', message: '' });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="mesh-animated py-24">
        <div className="container mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="font-heading text-5xl font-extrabold tracking-tight text-foreground md:text-6xl">
              Get in <span className="text-gradient">Touch</span>
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground">
              Have questions? We'd love to hear from you. Fill out the form below, and our team will get back to you shortly.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-20">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          variants={stagger}
          className="grid gap-10 lg:grid-cols-2"
        >
          {/* Contact Info + Map */}
          <motion.div variants={fadeUp} className="space-y-6">
            <div className="space-y-4">
              {[
                { icon: MapPin, label: 'Location', value: 'Pakistan' },
                { icon: Phone, label: 'Phone', value: '+92 300 123 4567' },
                { icon: Mail, label: 'Email', value: 'info@rentify.pk' },
              ].map(item => (
                <div key={item.label} className="flex items-center gap-4 rounded-xl glass p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                    <item.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-widest text-muted-foreground">{item.label}</p>
                    <p className="font-medium text-foreground">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Google Map */}
            <div className="overflow-hidden rounded-xl glass">
              <iframe
                title="Mirpur, Azad Kashmir Location"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d106695.99862430498!2d73.68094584863282!3d33.14782840000001!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x391f51a0f89e8c13%3A0x9d8b0d8e5b6e0d4a!2sMirpur%2C%20Azad%20Kashmir!5e0!3m2!1sen!2spk!4v1709900000000!5m2!1sen!2spk"
                width="100%"
                height="256"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="rounded-xl"
              />
            </div>
          </motion.div>

          {/* Contact Form */}
          <motion.div variants={fadeUp}>
            <form onSubmit={handleSubmit} className="space-y-5 rounded-xl glass p-8">
              <h3 className="font-heading text-xl font-bold tracking-wide text-foreground">Send us a message</h3>
              <div>
                <label className="mb-1 block text-xs uppercase tracking-widest text-muted-foreground">Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))}
                  className="w-full rounded-lg border border-border bg-muted/50 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs uppercase tracking-widest text-muted-foreground">Email</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm(p => ({ ...p, email: e.target.value }))}
                  className="w-full rounded-lg border border-border bg-muted/50 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="your@email.com"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs uppercase tracking-widest text-muted-foreground">Phone</label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm(p => ({ ...p, phone: e.target.value }))}
                  className="w-full rounded-lg border border-border bg-muted/50 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="03XX-XXXXXXX"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs uppercase tracking-widest text-muted-foreground">Message</label>
                <textarea
                  required
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm(p => ({ ...p, message: e.target.value }))}
                  className="w-full resize-none rounded-lg border border-border bg-muted/50 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="How can we help?"
                />
              </div>
              <Button type="submit" size="lg" className="w-full font-heading tracking-wider uppercase" disabled={submitting}>
                {submitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending...</> : 'Send Message'}
              </Button>
            </form>
          </motion.div>
        </motion.div>
      </section>

      <Footer />
    </div>
  );
};

export default Contact;
