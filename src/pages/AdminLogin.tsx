import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Loader, ShieldCheck } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import auth from '@/lib/shared/kliv-auth.js';

// ADMIN LOGIN — NO LOCK, EVER.
// Kitne bhi galat password daalein, page kabhi block nahi hota — har baar
// turant naya try allowed. (Purana 2-attempt / 24h lock system hata diya gaya.)

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    // Purana lock (agar kabhi laga tha) clear — admin login kabhi block nahi hota
    localStorage.removeItem('rbs_admin_ip_block');
    localStorage.removeItem('rbs_admin_login_attempts');
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      try {
        await auth.signOut();
      } catch (signOutError) {
        console.log('Pre-login signout:', signOutError);
      }

      await auth.signIn(email, password);
      const user = await auth.getUser();
      console.log('Admin login - user data:', user);

      const adminEmails = ['rbstudiosmusic@proton.me', 'adegajanan819@gmail.com'];
      const adminUuids = ['us8e6780f5593f4376sv0f940e3t9e6qf1', 'us0v1448s7532v483e995v3838sv0q287q'];
      const adminKeys = ['tenant_admin', 'kliv-administrators', 'super-admins'];
      const userId = user?.userUuid;
      const userEmail = user?.email?.toLowerCase() || '';

      const isAdmin = adminEmails.includes(userEmail) ||
                      adminUuids.includes(userId || "") ||
                      user?.groups?.some((g: string | { key?: string }) => {
                        const key = typeof g === 'string' ? g : g?.key;
                        return key && adminKeys.includes(key);
                      });

      if (!isAdmin) {
        await auth.signOut();
        toast({
          title: 'Access denied',
          description: 'You do not have admin privileges.',
          variant: 'destructive',
        });
        setLoading(false);
        return;
      }

      toast({
        title: 'Welcome, Admin!',
        description: 'Successfully signed in to admin panel.',
      });
      navigate('/admin');
    } catch (error) {
      console.error('Admin login error:', error);
      // NO LOCK — unlimited retries, kabhi block nahi
      toast({
        title: 'Sign in failed',
        description: 'Invalid email or password — dobara try karein (koi lock nahi hota).',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <Link to="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-8">
          <ArrowLeft className="w-4 h-4" />
          Back to home
        </Link>

        <div className="rounded-2xl glass-morphism p-8">
          <div className="flex items-center gap-3 mb-8">
            <img
              src="/content/brand/rb-logo.png"
              alt="Royal Banjara Studios"
              className="w-14 h-14 object-contain"
            />
            <div>
              <h1 className="text-2xl font-bold text-white">Admin Login</h1>
              <p className="text-gray-400">Access the admin panel</p>
            </div>
          </div>

          <div className="mb-6 flex items-center gap-2 rounded-xl border border-green-500/30 bg-green-500/10 px-3 py-2.5" data-testid="admin-login-nolock">
            <ShieldCheck className="w-4 h-4 text-green-400 shrink-0" />
            <p className="text-xs text-green-200/90 leading-relaxed">
              Ye login page kabhi lock/block nahi hota — jitne bhi galat password ho, har baar turant retry karein.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email">Admin Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-white/5 border-white/10 focus:border-red-500"
                data-testid="admin-login-email"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="bg-white/5 border-white/10 focus:border-red-500"
                data-testid="admin-login-password"
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700"
              disabled={loading}
              data-testid="admin-login-submit"
            >
              {loading ? (
                <>
                  <Loader className="w-4 h-4 mr-2 animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign In as Admin'
              )}
            </Button>
          </form>

          <p className="mt-6 text-center text-gray-500 text-sm">
            Only authorized administrators can access this panel.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
