import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Shield, Heart, Mountain } from 'lucide-react';
import { motion } from 'framer-motion';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.15 } },
};

const About = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="mesh-animated py-24">
        <div className="container mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <h1 className="font-heading text-5xl font-extrabold tracking-tight text-foreground md:text-6xl">
              About <span className="text-gradient">Rentify</span>
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
              Rentify connects you with reliable vehicles for every journey, whether you are traveling locally or planning a long-distance road trip across the country.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Story */}
      <section className="container mx-auto px-4 py-20">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          variants={stagger}
          className="grid gap-12 md:grid-cols-2"
        >
          <motion.div variants={fadeUp}>
            <h2 className="font-heading text-3xl font-bold tracking-tight text-foreground">
              Our <span className="text-gradient">Story</span>
            </h2>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              Rentify was created to solve a simple problem: making it easy and safe for everyone 
              to rent vehicles. Whether you need a car for a weekend getaway, a family trip, 
              or a business commute — we've got a ride for you.
            </p>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              We partner with verified vendors who maintain their vehicles to the highest standards 
              and are committed to providing a seamless rental experience every time.
            </p>
          </motion.div>
          <motion.div variants={fadeUp} className="grid grid-cols-2 gap-4">
            <div className="rounded-xl glass p-6 text-center">
              <span className="block font-heading text-3xl font-bold text-primary">50+</span>
              <span className="text-sm text-muted-foreground">Vehicles</span>
            </div>
            <div className="rounded-xl glass p-6 text-center">
              <span className="block font-heading text-3xl font-bold text-accent">100%</span>
              <span className="text-sm text-muted-foreground">Verified</span>
            </div>
            <div className="rounded-xl glass p-6 text-center">
              <span className="block font-heading text-3xl font-bold text-primary">500+</span>
              <span className="text-sm text-muted-foreground">Happy Riders</span>
            </div>
            <div className="rounded-xl glass p-6 text-center">
              <span className="block font-heading text-3xl font-bold text-accent">24/7</span>
              <span className="text-sm text-muted-foreground">Support</span>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* Values */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            variants={stagger}
            className="grid gap-6 md:grid-cols-3"
          >
            {[
              { icon: Shield, title: 'Trust & Safety', desc: 'Every vendor is verified. Every vehicle is inspected. Your safety comes first.' },
              { icon: Heart, title: 'Customer First', desc: 'Your satisfaction is our priority. We ensure a smooth and hassle-free rental experience every time.' },
              { icon: Mountain, title: 'Adventure Awaits', desc: 'From highways to hill stations, we provide vehicles built for every kind of terrain.' },
            ].map(v => (
              <motion.div key={v.title} variants={fadeUp} className="rounded-xl glass p-8 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                  <v.icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="mt-4 font-heading text-lg font-bold tracking-wide text-foreground">{v.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{v.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;
