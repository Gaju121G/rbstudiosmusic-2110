// @ts-nocheck
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { LogOut, Bell, Shield, CreditCard, Loader, CheckCircle, Smartphone, Building, Moon, Sun, Palette } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import auth from '@/lib/shared/kliv-auth.js';
import db from '@/lib/shared/kliv-database.js';
import { useTheme } from 'next-themes';

interface PaymentSettings {
  _row_id?: number;
  payment_method?: string;
  phone_pay?: string;
  gpay?: string;
  bank_name?: string;
  bank_account_name?: string;
  bank_account_number?: string;
  bank_ifsc?: string;
}

const Settings = () => {
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [royaltyAlerts, setRoyaltyAlerts] = useState(true);
  const [marketingEmails, setMarketingEmails] = useState(false);
  const [loading, setLoading] = useState(false);
  const [savingPayment, setSavingPayment] = useState(false);
  const [paymentSettings, setPaymentSettings] = useState<PaymentSettings>({});
  const [paymentMethod, setPaymentMethod] = useState('');
  const navigate = useNavigate();
  const { toast } = useToast();
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    const fetchPaymentSettings = async () => {
      try {
        const user = await auth.getUser();
        if (user) {
          const userId = user.userUuid || user.uuid;
          console.log('Current user:', userId);
          // Filter to show only this user's payment settings
          const data = await db.query('user_payment_settings', { 
            _created_by: `eq.${userId}` 
          });
          if (data && data.length > 0) {
            setPaymentSettings(data[0]);
            setPaymentMethod(data[0].payment_method || '');
          }
        }
      } catch (error) {
        console.error('Error fetching payment settings:', error);
      }
    };
    fetchPaymentSettings();
  }, []);

  const handleLogout = async () => {
    setLoading(true);
    try {
      await auth.signOut();
      toast({
        title: 'Signed out',
        description: 'You have been signed out successfully.',
      });
      navigate('/');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSavePayment = async () => {
    if (!paymentMethod) {
      toast({ title: 'Select payment method', description: 'Please select a payment method', variant: 'destructive' });
      return;
    }

    setSavingPayment(true);
    try {
      const user = await auth.getUser();
      const payload = {
        user_id: user?.userUuid || user?.uuid,
        payment_method: paymentMethod,
        phone_pay: paymentSettings.phone_pay || '',
        gpay: paymentSettings.gpay || '',
        bank_name: paymentSettings.bank_name || '',
        bank_account_name: paymentSettings.bank_account_name || '',
        bank_account_number: paymentSettings.bank_account_number || '',
        bank_ifsc: paymentSettings.bank_ifsc || ''
      };

      if (paymentSettings._row_id) {
        await db.update('user_payment_settings', { _row_id: `eq.${paymentSettings._row_id}` }, payload);
      } else {
        await db.insert('user_payment_settings', payload);
      }

      toast({ title: 'Payment settings saved!', description: 'Your payment method has been updated.' });
      
// Refresh payment settings - filter by user
      const userId = user?.userUuid || user?.uuid;
      const data = await db.query('user_payment_settings', { 
        user_id: `eq.${userId}` 
      });
      if (data && data.length > 0) {
        setPaymentSettings(data[0]);
      }
    } catch (error) {
      console.error('Save payment error:', error);
      toast({ title: 'Error', description: 'Failed to save payment settings', variant: 'destructive' });
    } finally {
      setSavingPayment(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-white">Settings</h1>
          <p className="text-gray-400 mt-1">Manage your account preferences</p>
        </div>

        <div className="rounded-2xl glass-morphism p-6 space-y-6">
          <div className="flex items-center gap-3">
            <CreditCard className="w-6 h-6 text-purple-400" />
            <h2 className="text-xl font-bold text-white">Payment Settings</h2>
          </div>
          
          <div className="space-y-6">
            <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
              <div className="grid gap-4">
                <div 
                  className={`flex items-center space-x-4 p-4 rounded-xl border cursor-pointer transition-colors ${
                    paymentMethod === 'phonepe' ? 'bg-purple-500/20 border-purple-500' : 'bg-white/5 border-white/10 hover:border-white/30'
                  }`}
                  onClick={() => setPaymentMethod('phonepe')}
                >
                  <RadioGroupItem value="phonepe" id="phonepe" />
                  <Smartphone className="w-6 h-6 text-purple-400" />
                  <Label htmlFor="phonepe" className="flex-1 cursor-pointer">
                    <p className="font-medium text-white">PhonePe</p>
                    <p className="text-sm text-gray-400">Receive payments via PhonePe</p>
                  </Label>
                </div>
                
                <div 
                  className={`flex items-center space-x-4 p-4 rounded-xl border cursor-pointer transition-colors ${
                    paymentMethod === 'gpay' ? 'bg-blue-500/20 border-blue-500' : 'bg-white/5 border-white/10 hover:border-white/30'
                  }`}
                  onClick={() => setPaymentMethod('gpay')}
                >
                  <RadioGroupItem value="gpay" id="gpay" />
                  <Smartphone className="w-6 h-6 text-blue-400" />
                  <Label htmlFor="gpay" className="flex-1 cursor-pointer">
                    <p className="font-medium text-white">Google Pay</p>
                    <p className="text-sm text-gray-400">Receive payments via Google Pay</p>
                  </Label>
                </div>
                
                <div 
                  className={`flex items-center space-x-4 p-4 rounded-xl border cursor-pointer transition-colors ${
                    paymentMethod === 'bank' ? 'bg-green-500/20 border-green-500' : 'bg-white/5 border-white/10 hover:border-white/30'
                  }`}
                  onClick={() => setPaymentMethod('bank')}
                >
                  <RadioGroupItem value="bank" id="bank" />
                  <Building className="w-6 h-6 text-green-400" />
                  <Label htmlFor="bank" className="flex-1 cursor-pointer">
                    <p className="font-medium text-white">Bank Account</p>
                    <p className="text-sm text-gray-400">Direct bank transfer (NEFT/IMPS)</p>
                  </Label>
                </div>
              </div>
            </RadioGroup>

            {paymentMethod === 'phonepe' && (
              <div className="space-y-4 p-4 rounded-xl bg-white/5 border border-white/10">
                <div className="space-y-2">
                  <Label htmlFor="phonepe-number">PhonePe Number</Label>
                  <Input
                    id="phonepe-number"
                    type="tel"
                    placeholder="Enter your PhonePe number"
                    value={paymentSettings.phone_pay || ''}
                    onChange={(e) => setPaymentSettings({ ...paymentSettings, phone_pay: e.target.value })}
                    className="bg-white/5 border-white/10 focus:border-purple-500"
                  />
                </div>
              </div>
            )}

            {paymentMethod === 'gpay' && (
              <div className="space-y-4 p-4 rounded-xl bg-white/5 border border-white/10">
                <div className="space-y-2">
                  <Label htmlFor="gpay-number">Google Pay Number</Label>
                  <Input
                    id="gpay-number"
                    type="tel"
                    placeholder="Enter your Google Pay number"
                    value={paymentSettings.gpay || ''}
                    onChange={(e) => setPaymentSettings({ ...paymentSettings, gpay: e.target.value })}
                    className="bg-white/5 border-white/10 focus:border-purple-500"
                  />
                </div>
              </div>
            )}

            {paymentMethod === 'bank' && (
              <div className="space-y-4 p-4 rounded-xl bg-white/5 border border-white/10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="bank-name">Bank Name</Label>
                    <Input
                      id="bank-name"
                      placeholder="e.g., State Bank of India"
                      value={paymentSettings.bank_name || ''}
                      onChange={(e) => setPaymentSettings({ ...paymentSettings, bank_name: e.target.value })}
                      className="bg-white/5 border-white/10 focus:border-purple-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="account-name">Account Holder Name</Label>
                    <Input
                      id="account-name"
                      placeholder="Name as on bank account"
                      value={paymentSettings.bank_account_name || ''}
                      onChange={(e) => setPaymentSettings({ ...paymentSettings, bank_account_name: e.target.value })}
                      className="bg-white/5 border-white/10 focus:border-purple-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="account-number">Account Number</Label>
                    <Input
                      id="account-number"
                      placeholder="Your bank account number"
                      value={paymentSettings.bank_account_number || ''}
                      onChange={(e) => setPaymentSettings({ ...paymentSettings, bank_account_number: e.target.value })}
                      className="bg-white/5 border-white/10 focus:border-purple-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ifsc">IFSC Code</Label>
                    <Input
                      id="ifsc"
                      placeholder="e.g., SBIN0001234"
                      value={paymentSettings.bank_ifsc || ''}
                      onChange={(e) => setPaymentSettings({ ...paymentSettings, bank_ifsc: e.target.value.toUpperCase() })}
                      className="bg-white/5 border-white/10 focus:border-purple-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {paymentMethod && (
              <Button 
                onClick={handleSavePayment} 
                disabled={savingPayment}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600"
              >
                {savingPayment ? (
                  <Loader className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <CheckCircle className="w-4 h-4 mr-2" />
                )}
                Save Payment Settings
              </Button>
            )}

            {paymentSettings.payment_method && (
              <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/20">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-400" />
                  <p className="text-green-300 font-medium">Payment method configured</p>
                </div>
                <p className="text-sm text-green-200/70 mt-1">
                  {paymentSettings.payment_method === 'phonepe' && `PhonePe: ${paymentSettings.phone_pay}`}
                  {paymentSettings.payment_method === 'gpay' && `Google Pay: ${paymentSettings.gpay}`}
                  {paymentSettings.payment_method === 'bank' && `Bank: ${paymentSettings.bank_name} - ****${paymentSettings.bank_account_number?.slice(-4)}`}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Theme Settings */}
        <div className="rounded-2xl glass-morphism p-6 space-y-6">
          <div className="flex items-center gap-3">
            <Palette className="w-6 h-6 text-purple-400" />
            <h2 className="text-xl font-bold text-white dark:text-white">Appearance</h2>
          </div>
          
          <div className="space-y-4">
            <p className="text-gray-600 dark:text-gray-400 text-sm">Choose your preferred theme</p>
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={() => setTheme('light')}
                className={`p-4 rounded-xl border-2 transition-all ${
                  theme === 'light' 
                    ? 'border-purple-500 bg-purple-500/10' 
                    : 'border-white/10 dark:border-white/10 hover:border-white/30'
                }`}
              >
                <Sun className={`w-8 h-8 mx-auto mb-2 ${theme === 'light' ? 'text-yellow-500' : 'text-gray-400'}`} />
                <p className={`text-sm font-medium ${theme === 'light' ? 'text-purple-400' : 'text-gray-400'}`}>Light</p>
              </button>
              
              <button
                onClick={() => setTheme('dark')}
                className={`p-4 rounded-xl border-2 transition-all ${
                  theme === 'dark' 
                    ? 'border-purple-500 bg-purple-500/10' 
                    : 'border-white/10 dark:border-white/10 hover:border-white/30'
                }`}
              >
                <Moon className={`w-8 h-8 mx-auto mb-2 ${theme === 'dark' ? 'text-purple-400' : 'text-gray-400'}`} />
                <p className={`text-sm font-medium ${theme === 'dark' ? 'text-purple-400' : 'text-gray-400'}`}>Dark</p>
              </button>
              
              <button
                onClick={() => setTheme('system')}
                className={`p-4 rounded-xl border-2 transition-all ${
                  theme === 'system' 
                    ? 'border-purple-500 bg-purple-500/10' 
                    : 'border-white/10 dark:border-white/10 hover:border-white/30'
                }`}
              >
                <div className="w-8 h-8 mx-auto mb-2 rounded-full bg-gradient-to-br from-yellow-400 to-purple-600" />
                <p className={`text-sm font-medium ${theme === 'system' ? 'text-purple-400' : 'text-gray-400'}`}>System</p>
              </button>
            </div>
          </div>
        </div>

        <div className="rounded-2xl glass-morphism p-6 space-y-6">
          <div className="flex items-center gap-3">
            <Bell className="w-6 h-6 text-purple-400" />
            <h2 className="text-xl font-bold text-white dark:text-white">Notifications</h2>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-medium">Email Notifications</p>
                <p className="text-gray-400 text-sm">Receive updates about your releases</p>
              </div>
              <Switch checked={emailNotifications} onCheckedChange={setEmailNotifications} />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-medium">Royalty Alerts</p>
                <p className="text-gray-400 text-sm">Get notified when you receive payments</p>
              </div>
              <Switch checked={royaltyAlerts} onCheckedChange={setRoyaltyAlerts} />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-medium">Marketing Emails</p>
                <p className="text-gray-400 text-sm">Receive tips and promotional content</p>
              </div>
              <Switch checked={marketingEmails} onCheckedChange={setMarketingEmails} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl glass-morphism p-6 space-y-6">
          <div className="flex items-center gap-3">
            <Shield className="w-6 h-6 text-purple-400" />
            <h2 className="text-xl font-bold text-white">Security</h2>
          </div>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="current-password">Current Password</Label>
              <Input id="current-password" type="password" placeholder="••••••••" className="bg-white/5 border-white/10 focus:border-purple-500" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-password">New Password</Label>
              <Input id="new-password" type="password" placeholder="••••••••" className="bg-white/5 border-white/10 focus:border-purple-500" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirm New Password</Label>
              <Input id="confirm-password" type="password" placeholder="••••••••" className="bg-white/5 border-white/10 focus:border-purple-500" />
            </div>
            <Button variant="outline" className="border-white/20">Update Password</Button>
          </div>
        </div>

        <div className="rounded-2xl border border-red-500/30 p-6 space-y-4">
          <h2 className="text-xl font-bold text-red-400">Danger Zone</h2>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-white font-medium">Sign Out</p>
              <p className="text-gray-400 text-sm">Sign out of your account on this device</p>
            </div>
            <Button variant="destructive" onClick={handleLogout} disabled={loading}>
              {loading ? <Loader className="w-4 h-4 mr-2 animate-spin" /> : <LogOut className="w-4 h-4 mr-2" />}
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Settings;
