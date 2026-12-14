// @ts-nocheck
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
  Mail, 
  AlertTriangle, 
  Settings, 
  CheckCircle, 
  ExternalLink,
  Zap,
  Server,
  Shield,
  Clock,
  ArrowRight,
  Key,
  Lock,
  Wifi,
  RefreshCw,
  Globe,
  Loader2
} from 'lucide-react';
import SMTPConfigGmail from './SMTPConfigGmail';
import functions from '@/lib/shared/kliv-functions';

interface AdminEmailSettingsProps {
  onClose?: () => void;
}

const AdminEmailSettings = ({ onClose }: AdminEmailSettingsProps) => {
  const [showDetails, setShowDetails] = useState(false);
  const [showSMTPConfig, setShowSMTPConfig] = useState(false);
  const [smtpConfigured, setSmtpConfigured] = useState(false);
  const [loading, setLoading] = useState(true);
  const [smtpInfo, setSmtpInfo] = useState<{ fromEmail?: string; host?: string; port?: number; fromName?: string; configuredAt?: string } | null>(null);

  // Check SMTP status on mount
  useEffect(() => {
    const checkStatus = async () => {
      try {
        const result = await functions.get('get-smtp-status');
        setSmtpConfigured(result.configured || false);
        setSmtpInfo(result.config);
      } catch (e) {
        console.log('SMTP status check:', e);
      } finally {
        setLoading(false);
      }
    };
    checkStatus();
  }, [showSMTPConfig]); // Recheck when dialog closes

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
        <span className="ml-3 text-gray-400">Checking email configuration...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Status Alert - Dynamic based on configuration */}
      {smtpConfigured ? (
        <Alert className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 border-green-500/30">
          <CheckCircle className="h-5 w-5 text-green-400" />
          <AlertTitle className="text-green-400 font-bold">✅ Email System Configured!</AlertTitle>
          <AlertDescription className="text-green-300/90">
            <strong className="text-green-200">Unlimited emails enabled!</strong> You can send notifications to all artists and labels without any limits.
            {smtpInfo?.fromEmail && (
              <span className="block mt-1 text-sm">
                Sending from: <strong>{smtpInfo.fromEmail}</strong>
              </span>
            )}
          </AlertDescription>
        </Alert>
      ) : (
        <Alert className="bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border-yellow-500/30">
          <AlertTriangle className="h-5 w-5 text-yellow-400" />
          <AlertTitle className="text-yellow-400 font-bold">⚠️ Configure Email for Unlimited Sending</AlertTitle>
          <AlertDescription className="text-yellow-300/90">
            <strong className="text-green-200">SMTP connected = unlimited emails (logo ke saath).</strong> Platform default sirf ~2/din — isliye SMTP zaroor rakhein. 
            <a href="https://myaccount.google.com/apppasswords" target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:text-cyan-300 underline font-semibold ml-2">
              Get Gmail App Password →
            </a>
          </AlertDescription>
        </Alert>
      )}

      {/* Main Card */}
      <Card className="bg-gradient-to-br from-purple-900/40 to-indigo-900/40 border-purple-500/30">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Mail className="w-5 h-5 text-purple-400" />
            Email Configuration
            {smtpConfigured ? (
              <Badge className="bg-green-500/20 text-green-400 border-green-500/30">✓ Active</Badge>
            ) : (
              <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">Setup Recommended</Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-gray-300">
            {smtpConfigured 
              ? 'Your email system is configured and ready to send unlimited notifications.'
              : 'Configure email settings to send unlimited notifications to artists and labels.'}
          </p>

          {/* Current Status */}
          {smtpConfigured ? (
            <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/20">
              <div className="flex items-center gap-3 mb-2">
                <CheckCircle className="w-5 h-5 text-green-400" />
                <span className="text-green-300 font-medium">✅ Email System Active</span>
              </div>
              <ul className="text-sm text-green-300/80 space-y-1 ml-8 list-disc">
                <li><strong className="text-green-200">Unlimited emails</strong> to artists & labels</li>
                <li>All notifications delivered instantly</li>
                <li>Artist verification emails work</li>
                <li>Payment confirmations sent</li>
                <li>No rate limits</li>
              </ul>
            </div>
          ) : (
            <>
              <div className="p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20">
                <div className="flex items-center gap-3 mb-2">
                  <Clock className="w-5 h-5 text-yellow-400" />
                  <span className="text-yellow-300 font-medium">📧 Platform Default: Limited emails/day</span>
                </div>
                <ul className="text-sm text-yellow-300/80 space-y-1 ml-8 list-disc">
                  <li>Some emails may be rate limited</li>
                  <li>Configure SMTP for unlimited sending</li>
                </ul>
              </div>

              {/* Benefits of Configuration */}
              <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/20">
                <div className="flex items-center gap-3 mb-2">
                  <CheckCircle className="w-5 h-5 text-green-400" />
                  <span className="text-green-300 font-medium">✅ After Configuration:</span>
                </div>
                <ul className="text-sm text-green-300/80 space-y-1 ml-8 list-disc">
                  <li><strong className="text-green-200">Unlimited emails</strong> to artists & labels</li>
                  <li>All notifications delivered instantly</li>
                  <li>Artist verification emails work</li>
                  <li>Payment confirmations sent</li>
                  <li>No rate limits</li>
                </ul>
              </div>
            </>
          )}

          {/* Quick Gmail Setup */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/20">
            <div className="flex items-center gap-2 mb-3">
              <Globe className="w-5 h-5 text-blue-400" />
              <span className="text-blue-300 font-medium">🔧 Quick Gmail Setup (2 minutes):</span>
            </div>
            <ol className="text-sm text-blue-200/90 space-y-2 ml-6 list-decimal">
              <li>Go to <a href="https://myaccount.google.com/apppasswords" target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:text-cyan-300 underline font-medium">Google App Passwords</a></li>
              <li>Select "Mail" and "Other device" → Generate</li>
              <li>Copy the 16-character password</li>
              <li>Click "Configure SMTP Now" button below</li>
              <li>Enter your Gmail & the app password</li>
              <li>Click "Test Connection" then "Save"</li>
            </ol>
          </div>

          {showDetails && (
            <div className="space-y-4 pt-4 border-t border-white/10">
              <h4 className="text-white font-medium flex items-center gap-2">
                <Settings className="w-4 h-4 text-purple-400" />
                How to Configure SMTP
              </h4>

              <div className="grid sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-center">
                  <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-purple-500/20 flex items-center justify-center">
                    <span className="text-purple-400 font-bold">1</span>
                  </div>
                  <p className="text-sm text-white font-medium">Open Kliv Admin</p>
                  <p className="text-xs text-gray-400">Go to Site Configuration</p>
                </div>
                <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-center">
                  <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-purple-500/20 flex items-center justify-center">
                    <span className="text-purple-400 font-bold">2</span>
                  </div>
                  <p className="text-sm text-white font-medium">Click Email</p>
                  <p className="text-xs text-gray-400">Configure SMTP settings</p>
                </div>
                <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-center">
                  <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-purple-500/20 flex items-center justify-center">
                    <span className="text-purple-400 font-bold">3</span>
                  </div>
                  <p className="text-sm text-white font-medium">Save Settings</p>
                  <p className="text-xs text-gray-400">Test & verify connection</p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
                <div className="flex items-center gap-2 mb-2">
                  <Server className="w-5 h-5 text-blue-400" />
                  <span className="text-blue-300 font-medium">Recommended SMTP Providers:</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3">
                  <div className="p-2 rounded-lg bg-white/5 text-center text-xs text-gray-300">Gmail SMTP</div>
                  <div className="p-2 rounded-lg bg-white/5 text-center text-xs text-gray-300">SendGrid</div>
                  <div className="p-2 rounded-lg bg-white/5 text-center text-xs text-gray-300">Mailgun</div>
                  <div className="p-2 rounded-lg bg-white/5 text-center text-xs text-gray-300">Amazon SES</div>
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            {!smtpConfigured && (
              <Button
                onClick={() => setShowDetails(!showDetails)}
                variant="outline"
                className="flex-1 border-purple-500/30 text-purple-400 hover:bg-purple-500/10"
              >
                {showDetails ? 'Hide' : 'Show'} Setup Instructions
              </Button>
            )}
            <Button
              onClick={() => setShowSMTPConfig(true)}
              className={`flex-1 ${smtpConfigured 
                ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700'
                : 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-lg shadow-green-500/30'
              }`}
            >
              <Key className="w-4 h-4 mr-2" />
              {smtpConfigured ? 'Update Settings' : 'Configure SMTP Now'}
            </Button>
            <Button
              onClick={() => window.open('https://docs.kliv.dev', '_blank')}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
            >
              <ExternalLink className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Email System Info */}
      <Card className="bg-gradient-to-br from-green-900/30 to-emerald-900/30 border-green-500/20">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center flex-shrink-0">
              <Zap className="w-6 h-6 text-green-400" />
            </div>
            <div className="flex-1">
              <h4 className="text-white font-medium mb-1">
                {smtpConfigured ? '🎉 Email System Ready!' : 'Dashboard Always Available'}
              </h4>
              <p className="text-sm text-gray-400 mb-3">
                {smtpConfigured 
                  ? 'Your email system is fully configured. Send unlimited notifications to artists, labels, and users.'
                  : 'All data is visible in real-time in the Admin Dashboard. Configure email to send notifications.'}
              </p>
              <div className="flex flex-wrap gap-2">
                <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                  <CheckCircle className="w-3 h-3 mr-1" /> {smtpConfigured ? 'Unlimited emails' : 'Users visible'}
                </Badge>
                <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                  <CheckCircle className="w-3 h-3 mr-1" /> {smtpConfigured ? 'Instant delivery' : 'Tracks visible'}
                </Badge>
                {smtpConfigured && (
                  <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                    <CheckCircle className="w-3 h-3 mr-1" /> No rate limits
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* SMTP Configuration Dialog */}
      <Dialog open={showSMTPConfig} onOpenChange={setShowSMTPConfig}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-gradient-to-br from-slate-900 to-slate-950 border-violet-500/30">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent">
              SMTP Email Configuration
            </DialogTitle>
          </DialogHeader>
          <SMTPConfigGmail onClose={() => setShowSMTPConfig(false)} />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminEmailSettings;
