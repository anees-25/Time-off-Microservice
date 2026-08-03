import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Navbar } from '@/components/Navbar';
import { toast } from 'sonner';
import { Car } from 'lucide-react';

const Login = () => {
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const [isSignUp, setIsSignUp] = useState(false);
  const [signUpType, setSignUpType] = useState<'customer' | 'vendor'>('customer');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ email: '', password: '', fullName: '', businessName: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (isSignUp) {
      const { error } = await signUp(
        form.email,
        form.password,
        form.fullName,
        signUpType === 'vendor' ? form.businessName : undefined,
        signUpType
      );
      setLoading(false);
      if (error) {
        toast.error(error.message);
      } else {
        sessionStorage.setItem('just_signed_up', 'true');
        if (signUpType === 'vendor') {
          toast.success('Account created! Please wait for approval from our team. Check back after 6 hours.');
          setIsSignUp(false);
        } else {
          toast.success('Account created successfully!');
          navigate('/my-account');
        }
      }
    } else {
      const { error } = await signIn(form.email, form.password);
      setLoading(false);
      if (error) {
        toast.error(error.message);
      } else {
        navigate('/dashboard');
      }
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto flex min-h-[80vh] items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl border bg-card p-8 card-shadow">
          <div className="mb-6 text-center">
            <Car className="mx-auto h-10 w-10 text-primary" />
            <h1 className="mt-2 font-heading text-2xl font-bold text-foreground">
              {isSignUp ? (signUpType === 'vendor' ? 'Vendor Sign Up' : 'Create Account') : 'Sign In'}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {isSignUp
                ? signUpType === 'vendor'
                  ? 'Create an account to list your vehicles'
                  : 'Sign up to book cars and manage your rides'
                : 'Access your account'}
            </p>
          </div>

          {isSignUp && (
            <div className="flex rounded-lg border border-border overflow-hidden mb-2">
              <button
                type="button"
                onClick={() => setSignUpType('customer')}
                className={`flex-1 py-2 text-sm font-medium transition-colors ${signUpType === 'customer' ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground hover:text-foreground'}`}
              >
                Customer
              </button>
              <button
                type="button"
                onClick={() => setSignUpType('vendor')}
                className={`flex-1 py-2 text-sm font-medium transition-colors ${signUpType === 'vendor' ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground hover:text-foreground'}`}
              >
                Vendor
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <>
                <div>
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input id="fullName" value={form.fullName} onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))} required />
                </div>
                {signUpType === 'vendor' && (
                  <div>
                    <Label htmlFor="businessName">Business Name</Label>
                    <Input id="businessName" value={form.businessName} onChange={e => setForm(f => ({ ...f, businessName: e.target.value }))} />
                  </div>
                )}
              </>
            )}
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Please wait...' : isSignUp ? 'Create Account' : 'Sign In'}
            </Button>
          </form>

          <div className="mt-4 text-center">
            <button
              type="button"
              className="text-sm text-primary hover:underline"
              onClick={() => setIsSignUp(!isSignUp)}
            >
              {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
