// @ts-nocheck
import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Shield, Clock, CheckCircle, ExternalLink, LogOut, AlertCircle, Sparkles, RefreshCw, Music, Star, Mail, XCircle, FileText, ScanFace, CreditCard, Eye } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import auth from '@/lib/shared/kliv-auth.js';
import db from '@/lib/shared/kliv-database.js';

const VerificationPending = () => {
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [verificationCode, setVerificationCode] = useState<string>('');
  const [userProfile, setUserProfile] = useState<{
    account_type?: string;
    display_name?: string;
    label_name?: string;
    verification_status?: string;
    verification_code?: string;
    email_verified?: number;
    admin_notes?: string;
    _row_id?: number;
    user_id?: string;
    is_blocked?: number;
    block_reason?: string;
  } | null>(null);
  const [user, setUser] = useState<{ userUuid?: string; uuid?: string; email?: string } | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  const checkVerification = async () => {
    setChecking(true);
    try {
      const currentUser = await auth.getUser();
      if (!currentUser) {
        console.log('No current user, redirecting to login');
        navigate('/login');
        return;
      }
      setUser(currentUser);
      const userId = currentUser.userUuid || currentUser.uuid;
      console.log('Checking verification for user:', userId);

      const profiles = await db.query('user_profiles', { user_id: `eq.${userId}` });
      console.log('User profiles found:', profiles?.length);
      
      if (profiles && profiles.length > 0) {
        const profile = profiles[0];
        setUserProfile(profile);
        setVerificationCode(profile.verification_code || '');
        console.log('Profile status:', profile.verification_status, 'Blocked:', profile.is_blocked);
        
        // Check if user is blocked
        if (profile.is_blocked === 1) {
          console.log('User is blocked');
          toast({ title: 'Account Blocked', description: 'Your account has been blocked. Please contact support.', variant: 'destructive' });
          setLoading(false);
          setChecking(false);
          return;
        }
        
        // Check if approved or verified - redirect to dashboard
        if (profile.verification_status === 'approved') {
          console.log('User is approved, redirecting to dashboard');
          toast({ title: 'Account Verified! 🎉', description: 'Redirecting to your dashboard...' });
          setTimeout(() => navigate('/dashboard'), 1000);
          return;
        }
        
        // Handle old 'verified' status - update to 'approved' and redirect
        if (profile.verification_status === 'verified') {
          console.log('User has old verified status, updating to approved...');
          await db.update('user_profiles', { _row_id: `eq.${profile._row_id}` }, { 
            verification_status: 'approved',
            verified_at: Math.floor(Date.now() / 1000)
          });
          toast({ title: 'Account Verified! 🎉', description: 'Redirecting to your dashboard...' });
          setTimeout(() => navigate('/dashboard'), 1000);
          return;
        }

      }
    } catch (error) {
      console.error('Error checking verification:', error);
    } finally {
      setLoading(false);
      setChecking(false);
    }
  };

  useEffect(() => {
    checkVerification();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCheckStatus = async () => {
    setChecking(true);
    try {
      const userId = user?.userUuid || user?.uuid;
      console.log('Manual check status for user:', userId);
      
      if (!userId) {
        console.error('No user ID available');
        toast({ title: 'Error', description: 'Unable to check status', variant: 'destructive' });
        setChecking(false);
        return;
      }
      
      const profiles = await db.query('user_profiles', { user_id: `eq.${userId}` });
      console.log('Profile check result:', profiles?.length, 'profiles');
      
      if (profiles && profiles.length > 0) {
        const profile = profiles[0];
        setUserProfile(profile);
        console.log('Current verification_status:', profile.verification_status);
        console.log('Current is_blocked:', profile.is_blocked);
        
        // Check if user is blocked
        if (profile.is_blocked === 1) {
          console.log('User is blocked');
          toast({ title: 'Account Blocked', description: 'Your account has been blocked. Please contact support.', variant: 'destructive' });
          setChecking(false);
          return;
        }
        
        if (profile.verification_status === 'approved') {
          console.log('User is APPROVED! Redirecting to dashboard...');
          toast({ title: 'Account Verified! 🎉', description: 'Your account has been approved! Redirecting...' });
          setTimeout(() => {
            console.log('Navigating to dashboard now...');
            navigate('/dashboard');
          }, 1500);
        } else if (profile.verification_status === 'rejected') {
          console.log('User is rejected');
          toast({ title: 'Verification Rejected', description: 'Please check the notes below.', variant: 'destructive' });
        } else if (profile.verification_status === 'verified') {
          console.log('User is verified (old status), converting to approved...');
          // Update old 'verified' status to 'approved'
          await db.update('user_profiles', { _row_id: `eq.${profile._row_id}` }, { 
            verification_status: 'approved',
            verified_at: Math.floor(Date.now() / 1000)
          });
          toast({ title: 'Account Verified! 🎉', description: 'Your account has been approved! Redirecting...' });
          setTimeout(() => {
            console.log('Navigating to dashboard now...');
            navigate('/dashboard');
          }, 1500);
        } else {
          console.log('Status:', profile.verification_status, '- Still pending');
          toast({ title: 'Still Pending', description: 'Your verification is still being processed.' });
        }
      }
    } catch (error) {
      console.error('Error checking status:', error);
      toast({ title: 'Error', description: 'Failed to check status', variant: 'destructive' });
    } finally {
      setChecking(false);
    }
  };

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 relative">
            <div className="w-full h-full border-4 border-purple-500/30 rounded-full" />
            <div className="absolute inset-0 w-full h-full border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
          </div>
          <p className="text-gray-400">Checking verification status...</p>
        </div>
      </div>
    );
  }

  const accountType = userProfile?.account_type || 'artist';
  const displayName = userProfile?.display_name || userProfile?.label_name || 'User';
  const status = userProfile?.verification_status || 'pending';
  const isBlocked = userProfile?.is_blocked === 1;
  const blockReason = userProfile?.block_reason || 'Contact support for more information';
  const finalStatus = isBlocked ? 'blocked' : status;

  console.log('Rendering with finalStatus:', finalStatus, 'status:', status);

  return (
    <div className="min-h-screen bg-background flex flex-col overflow-hidden">
      {/* Animated background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      {/* Header */}
      <header className="relative border-b border-white/10 bg-card/50 backdrop-blur-lg z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <img 
              src="/content/brand/rb-logo.png" 
              alt="Royal Banjara Studios" 
              className="w-10 h-10 object-contain group-hover:scale-110 transition-transform"
            />
            <span className="font-display font-bold text-white">Royal Banjara Studios</span>
          </Link>
          <Button variant="ghost" onClick={handleLogout} className="text-gray-400 hover:text-white">
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="relative flex-1 flex items-center justify-center p-4 z-10">
        <div className="max-w-lg w-full">
          <div className="rounded-3xl glass-morphism p-8 text-center relative overflow-hidden">
            {/* Status Icon with animation */}
            <div className="relative mb-6">
              <div className={`w-24 h-24 rounded-full mx-auto flex items-center justify-center relative ${
                finalStatus === 'blocked' ? 'bg-red-500/20' :
                finalStatus === 'rejected' ? 'bg-red-500/20' : 
                finalStatus === 'approved' ? 'bg-green-500/20' : 
                'bg-gradient-to-br from-purple-500/20 to-pink-500/20'
              }`}>
                {finalStatus === 'pending' && (
                  <div className="absolute inset-0 rounded-full border-2 border-purple-500/30 border-t-purple-500 animate-spin" style={{ animationDuration: '3s' }} />
                )}
                
                {finalStatus === 'blocked' ? (
                  <XCircle className="w-12 h-12 text-red-400" />
                ) : finalStatus === 'rejected' ? (
                  <AlertCircle className="w-12 h-12 text-red-400" />
                ) : finalStatus === 'approved' ? (
                  <CheckCircle className="w-12 h-12 text-green-400 animate-pulse" />
                ) : (
                  <Clock className="w-12 h-12 text-purple-400" />
                )}
              </div>
              
              {finalStatus !== 'blocked' && finalStatus !== 'rejected' && (
                <>
                  <Sparkles className="absolute top-0 right-1/4 w-5 h-5 text-yellow-400 animate-bounce" style={{ animationDelay: '0.2s' }} />
                  <Star className="absolute bottom-2 left-1/4 w-4 h-4 text-pink-400 animate-bounce" style={{ animationDelay: '0.5s' }} />
                </>
              )}
            </div>

            {/* Status Message */}
            {userProfile?.email_verified === 1 && (
              <span data-testid="email-verified-badge" className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-green-500/15 border border-green-400/40 text-green-300 mb-3">
                ✓ Email Verified (OTP)
              </span>
            )}
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white mb-2">
              {finalStatus === 'blocked' ? 'Account Blocked' :
               finalStatus === 'rejected' ? 'Verification Rejected' : 
               finalStatus === 'approved' ? 'Account Verified!' : 
               'Verification Pending'}
            </h1>
            <p className="text-gray-400 mb-6">
              {finalStatus === 'blocked' 
                ? `Your account has been permanently blocked. ${blockReason}`
                : finalStatus === 'rejected' 
                ? 'Your account verification was not approved.'
                : finalStatus === 'approved'
                ? 'Welcome! Your account is ready to use.'
                : `Welcome ${displayName}! Your ${accountType} account is awaiting approval.`
              }
            </p>

            {/* Account Type Badge */}
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border mb-6 ${
              finalStatus === 'blocked' 
                ? 'bg-red-500/20 border-red-500/30' 
                : 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 border-purple-500/30'
            }`}>
              {finalStatus === 'blocked' ? (
                <Shield className="w-4 h-4 text-red-400" />
              ) : (
                <Music className="w-4 h-4 text-purple-400" />
              )}
              <span className={`text-sm ${finalStatus === 'blocked' ? 'text-red-300' : 'text-purple-300'} capitalize`}>
                {finalStatus === 'blocked' ? 'Blocked' : accountType} Account
              </span>
            </div>

            {/* Verification Code Card */}
            {verificationCode && (
              <div className="mb-6 p-5 rounded-xl bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/30 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600/0 via-pink-600/10 to-purple-600/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                <div className="relative">
                  <p className="text-sm text-purple-400 font-medium mb-2">Your Verification Code</p>
                  <div className="flex items-center justify-center gap-3">
                    <code className="text-2xl sm:text-3xl font-mono font-bold text-white tracking-wider bg-black/30 px-4 py-3 rounded-lg border border-purple-500/50">
                      {verificationCode}
                    </code>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        navigator.clipboard.writeText(verificationCode);
                        toast({ title: 'Code copied!' });
                      }}
                      className="hover:bg-white/10"
                    >
                      <CheckCircle className="w-4 h-4 text-green-400" />
                    </Button>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Share this code with admin for faster verification</p>
                </div>
              </div>
            )}

            {/* Admin Notes if rejected */}
            {finalStatus === 'rejected' && userProfile?.admin_notes && (
              <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-left">
                <p className="text-sm text-red-400 font-medium mb-1">Reason:</p>
                <p className="text-sm text-red-300">{userProfile.admin_notes}</p>
              </div>
            )}

            {/* Block Reason if blocked */}
            {finalStatus === 'blocked' && (
              <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-left">
                <p className="text-sm text-red-400 font-medium mb-1">Block Reason:</p>
                <p className="text-sm text-red-300">{blockReason}</p>
              </div>
            )}

            {/* Automatic Verification Info */}
            {finalStatus === 'pending' && !verificationCode && (
              <div className="mb-6 p-5 rounded-xl bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-500/30">
                <div className="flex items-start gap-3 text-left">
                  <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <p className="text-blue-300 font-medium mb-1">Automatic Verification</p>
                    <p className="text-sm text-gray-400">
                      Complete verification on the portal with same email/name. Admin will automatically approve when details match!
                    </p>
                  </div>
                </div>
              </div>
            )}


            {/* Action Buttons */}
            <div className="space-y-3">
              {finalStatus === 'pending' && (
                <>
                  <a href="https://verification-rbstudiosmusic.kliv.site/register" target="_blank" rel="noopener noreferrer" className="block">
                    <Button className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-lg shadow-purple-500/25 transition-all hover:scale-[1.02]">
                      <FileText className="w-4 h-4 mr-2" />
                      Complete Registration
                    </Button>
                  </a>
                  <p className="text-xs text-gray-500 text-center">
                    Registration portal par apni details complete karein — admin approval ke baad dashboard khul jayega
                  </p>
                  <Button 
                    onClick={handleCheckStatus}
                    disabled={checking}
                    variant="outline"
                    className="w-full border-white/20 hover:bg-white/5"
                  >
                    {checking ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Checking...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Check Approval Status
                      </>
                    )}
                  </Button>
                </>
              )}
              
              {finalStatus === 'approved' && (
                <Button 
                  onClick={() => navigate('/dashboard')}
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-lg shadow-green-500/25"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Go to Dashboard
                </Button>
              )}

              {finalStatus === 'blocked' && (
                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-center">
                  <p className="text-sm text-red-300">Your account is permanently blocked.</p>
                  <p className="text-xs text-gray-400 mt-2">Contact support if you believe this is a mistake.</p>
                  <Button 
                    onClick={handleLogout}
                    variant="destructive"
                    className="mt-4"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </Button>
                </div>
              )}
            </div>

            {/* Steps Timeline */}
            {finalStatus === 'pending' && (
              <div className="mt-8 pt-6 border-t border-white/10">
                <p className="text-sm text-white font-medium mb-4 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  Your Journey to Dashboard:
                </p>
                <div className="space-y-3">
                  {[
                    { 
                      step: 1, 
                      title: '✅ Account Created', 
                      desc: 'Your account has been registered',
                      status: 'complete',
                      icon: CheckCircle
                    },
                    { 
                      step: 2, 
                      title: '⏳ Admin Review', 
                      desc: 'Admin aapki details verify kar raha hai',
                      status: 'in_progress',
                      icon: Shield
                    },
                    { 
                      step: 3, 
                      title: '🎵 Access Dashboard', 
                      desc: 'Approval ke turant baad dashboard khul jayega!',
                      status: 'pending',
                      icon: Music
                    }
                  ].map((item) => (
                    <div 
                      key={item.step}
                      className={`flex items-start gap-3 p-3 rounded-xl border transition-all ${
                        item.status === 'complete' 
                          ? 'bg-green-500/10 border-green-500/30' 
                          : item.status === 'in_progress'
                          ? 'bg-blue-500/10 border-blue-500/30'
                          : 'bg-white/5 border-white/10'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                        item.status === 'complete' ? 'bg-green-500' : 
                        item.status === 'in_progress' ? 'bg-blue-500 animate-pulse' :
                        'bg-white/10'
                      }`}>
                        <item.icon className={`w-4 h-4 ${
                          item.status === 'complete' ? 'text-white' : 
                          item.status === 'in_progress' ? 'text-white' :
                          'text-gray-400'
                        }`} />
                      </div>
                      <div className="flex-1">
                        <p className={`text-sm font-medium ${
                          item.status === 'complete' ? 'text-green-400' : 
                          item.status === 'in_progress' ? 'text-blue-400' :
                          'text-white'
                        }`}>
                          {item.title}
                        </p>
                        <p className="text-xs text-gray-400">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Support Link */}
            <div className="mt-6 pt-6 border-t border-white/10">
              <p className="text-sm text-gray-500">
                Need help? Contact{' '}
                <a href="mailto:rbstudiosmusic@proton.me" className="text-purple-400 hover:underline">
                  rbstudiosmusic@proton.me
                </a>
              </p>
              {/* Verification Portal Link */}
              <div className="mt-4 p-3 rounded-lg bg-gradient-to-br from-green-500/10 to-blue-500/10 border border-green-500/30">
                <p className="text-xs text-green-300 flex items-center gap-2 mb-2">
                  <span className="text-lg">🔗</span>
                  <span className="font-medium">Verification Portal:</span>
                </p>
                <a 
                  href="https://verification-rbstudiosmusic.kliv.site/register"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-white hover:text-green-300 transition-colors underline decoration-dotted"
                >
                  Click here to verify with your code
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerificationPending;
