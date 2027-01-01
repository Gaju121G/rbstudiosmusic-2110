import { safeLocal } from '@/lib/safeStorage';
import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import auth from '@/lib/shared/kliv-auth.js';

// OTP pending flag — Login isse tab set karta hai jab password verify ho chuka hai
// par OTP abhi verify NAHI hua. Jab tak ye flag laga hai, dashboard kabhi nahi
// khulega — chahe session ban ho. OTP verify hone par Login flag hata deta hai.
const OTP_PENDING_KEY = 'rbs_otp_pending';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const [checking, setChecking] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const user = await auth.getUser();
        // OTP ke bina session? Turant sign-out — dashboard sirf OTP verify ke baad.
        if (user && safeLocal.getItem(OTP_PENDING_KEY) === '1') {
          safeLocal.removeItem(OTP_PENDING_KEY);
          try { await auth.signOut(); } catch { /* pehle se signed out */ }
          console.log('ProtectedRoute: OTP pending tha — dashboard band, login par bheja gaya');
          setIsLoggedIn(false);
          return;
        }
        console.log('ProtectedRoute auth check:', user ? 'logged in' : 'not logged in');
        setIsLoggedIn(!!user);
      } catch (err) {
        console.log('Auth check error:', err);
        setIsLoggedIn(false);
      } finally {
        setChecking(false);
      }
    };
    checkAuth();
  }, []);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 mx-auto border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
          <p className="text-white">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
