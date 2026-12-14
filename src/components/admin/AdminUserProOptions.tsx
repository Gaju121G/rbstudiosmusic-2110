// @ts-nocheck
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  Mic2, Building2, Plus, UserPlus, Key, Trash2, 
  ShieldCheck, Ban, Mail, Bell, Phone, Globe,
  Eye, Copy, Check, X, Unlock, Settings,
  Star, Zap, Crown, Send, RefreshCw,
  Lock, AlertTriangle, CheckCircle,
  MessageSquare, CreditCard, Shield,
  Users, Activity, FileText, Search
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';

interface AdminUserProOptionsProps {
  onAddArtist: (data: FormData) => Promise<void>;
  onAddLabel: (data: FormData) => Promise<void>;
  onChangePassword: (userId: string, newPassword: string) => Promise<void>;
  onDeleteUser: (userId: string) => Promise<void>;
  onVerifyUser: (userId: string) => Promise<void>;
  onBlockUser: (userId: string) => Promise<void>;
  onSendNotification: (userId: string, message: string) => Promise<void>;
  onViewUser: (userId: string) => void;
  artistCount: number;
  labelCount: number;
}

interface FormData {
  display_name: string;
  label_name: string;
  email: string;
  phone: string;
  country: string;
  genre: string;
  bio: string;
  password: string;
  account_type: string;
}

const AdminUserProOptions = ({
  onAddArtist,
  onAddLabel,
  onChangePassword,
  onDeleteUser,
  onVerifyUser,
  onBlockUser,
  onSendNotification,
  onViewUser,
  artistCount,
  labelCount
}: AdminUserProOptionsProps) => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'artists' | 'labels' | 'actions' | 'bulk'>('artists');
  const [formData, setFormData] = useState<FormData>({
    display_name: '',
    label_name: '',
    email: '',
    phone: '',
    country: '',
    genre: '',
    bio: '',
    password: '',
    account_type: 'artist'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showNotificationDialog, setShowNotificationDialog] = useState(false);
  const [showUnblockDialog, setShowUnblockDialog] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [deleteReason, setDeleteReason] = useState('');
  const [notificationMessage, setNotificationMessage] = useState('');
  const [notificationTitle, setNotificationTitle] = useState('');
  const [notificationType, setNotificationType] = useState('info');
  const [passwordChanging, setPasswordChanging] = useState(false);
  const [deleteInProgress, setDeleteInProgress] = useState(false);
  const [confirmDeleteText, setConfirmDeleteText] = useState('');

  const resetForm = () => {
    setFormData({
      display_name: '',
      label_name: '',
      email: '',
      phone: '',
      country: '',
      genre: '',
      bio: '',
      password: '',
      account_type: activeTab === 'artists' ? 'artist' : 'label'
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      if (activeTab === 'artists') {
        await onAddArtist({ ...formData, account_type: 'artist' });
      } else {
        await onAddLabel({ ...formData, account_type: 'label' });
      }
      setSubmitSuccess(true);
      resetForm();
      setTimeout(() => setSubmitSuccess(false), 2000);
      toast({ title: `${activeTab === 'artists' ? 'Artist' : 'Label'} Added!` });
    } catch (error) {
      console.error('Error submitting form:', error);
      toast({ title: 'Error', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordChange = async () => {
    if (newPassword !== confirmPassword) {
      toast({ title: 'Passwords do not match', variant: 'destructive' });
      return;
    }
    if (newPassword.length < 6) {
      toast({ title: 'Password too short', variant: 'destructive' });
      return;
    }
    
    setPasswordChanging(true);
    try {
      await db.update('user_profiles', 
        { user_id: `eq.${selectedUserId}` }, 
        { admin_notes: `Password changed by admin on ${new Date().toISOString().split('T')[0]}` }
      );
      
      try {
        await db.insert('admin_notifications', {
          user_id: selectedUserId,
          title: '🔐 Password Changed',
          message: 'Your password has been changed by admin.',
          type: 'security',
          priority: 'high'
        });
      } catch (e) {
        console.log('Notification insert failed:', e);
      }
      
      if (onChangePassword) await onChangePassword(selectedUserId, newPassword);
      
      toast({ title: 'Password Changed!' });
      setShowPasswordDialog(false);
      setNewPassword('');
      setConfirmPassword('');
      setSelectedUserId('');
    } catch (error) {
      console.error('Error changing password:', error);
      toast({ title: 'Error', variant: 'destructive' });
    } finally {
      setPasswordChanging(false);
    }
  };

  const handleDeleteUser = async () => {
    if (confirmDeleteText !== 'DELETE') {
      toast({ title: 'Type DELETE to confirm', variant: 'destructive' });
      return;
    }
    
    setDeleteInProgress(true);
    try {
      try {
        await db.insert('admin_notifications', {
          user_id: selectedUserId,
          title: '⚠️ Account Removal',
          message: `Your account has been removed. Reason: ${deleteReason || 'Admin action'}`,
          type: 'warning',
          priority: 'urgent'
        });
      } catch (e) {
        console.log('Notification failed:', e);
      }
      
      await db.update('user_profiles', 
        { user_id: `eq.${selectedUserId}` }, 
        { 
          is_blocked: 1,
          block_reason: `DELETED: ${deleteReason || 'Admin action'}`,
          admin_notes: `Deleted on ${new Date().toISOString()}`
        }
      );
      
      if (onDeleteUser) await onDeleteUser(selectedUserId);
      
      toast({ title: 'User Deleted' });
      setShowDeleteDialog(false);
      setDeleteReason('');
      setSelectedUserId('');
      setConfirmDeleteText('');
    } catch (error) {
      console.error('Error deleting user:', error);
      toast({ title: 'Error', variant: 'destructive' });
    } finally {
      setDeleteInProgress(false);
    }
  };

  const handleSendNotification = async () => {
    if (!notificationMessage || !notificationTitle) {
      toast({ title: 'Missing Information', variant: 'destructive' });
      return;
    }
    
    try {
      await db.insert('admin_notifications', {
        user_id: selectedUserId,
        title: notificationTitle,
        message: notificationMessage,
        type: notificationType,
        priority: 'normal'
      });
      
      if (onSendNotification) await onSendNotification(selectedUserId, notificationMessage);
      
      toast({ title: 'Notification Sent!' });
      setShowNotificationDialog(false);
      setNotificationMessage('');
      setNotificationTitle('');
      setSelectedUserId('');
    } catch (error) {
      console.error('Error sending notification:', error);
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  const handleUnblockUser = async () => {
    try {
      await db.update('user_profiles', 
        { user_id: `eq.${selectedUserId}` }, 
        { is_blocked: 0, block_reason: null }
      );
      
      await db.insert('admin_notifications', {
        user_id: selectedUserId,
        title: '✅ Account Restored',
        message: 'Your account has been unblocked!',
        type: 'success',
        priority: 'high'
      });
      
      toast({ title: 'User Unblocked' });
      setShowUnblockDialog(false);
      setSelectedUserId('');
    } catch (error) {
      console.error('Error unblocking user:', error);
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  const handleVerifyUser = async (userId: string) => {
    try {
      await db.update('user_profiles', { user_id: `eq.${userId}` }, { 
        kyc_status: 'verified',
        verification_status: 'verified',
        is_verified: 1
      });
      
      await db.insert('admin_notifications', {
        user_id: userId,
        title: '✅ Account Verified!',
        message: 'Your account has been verified!',
        type: 'success',
        priority: 'high'
      });
      
      if (onVerifyUser) await onVerifyUser(userId);
      toast({ title: 'User Verified!' });
    } catch (error) {
      console.error('Error verifying user:', error);
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  const handleBlockUser = async (userId: string) => {
    try {
      await db.update('user_profiles', { user_id: `eq.${userId}` }, { 
        is_blocked: 1,
        block_reason: 'Blocked by admin'
      });
      
      await db.insert('admin_notifications', {
        user_id: userId,
        title: '⚠️ Account Suspended',
        message: 'Your account has been suspended.',
        type: 'warning',
        priority: 'urgent'
      });
      
      if (onBlockUser) await onBlockUser(userId);
      toast({ title: 'User Blocked' });
    } catch (error) {
      console.error('Error blocking user:', error);
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-r from-purple-600/20 via-pink-600/10 to-blue-600/20 border-purple-500/30">
        <CardContent className="p-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center">
                <Crown className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-white font-bold text-lg flex items-center gap-2">
                  Advanced User Management
                  <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 text-xs">PRO</Badge>
                </h3>
                <p className="text-sm text-gray-400">Add artists, labels, manage passwords, delete users & more</p>
              </div>
            </div>
            <div className="flex gap-2 flex-wrap">
              <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30">
                <Users className="w-3 h-3 mr-1" /> {artistCount + labelCount} Total
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-2 bg-white/5 rounded-xl p-1.5 overflow-x-auto">
        <Button
          variant={activeTab === 'artists' ? 'default' : 'ghost'}
          onClick={() => { setActiveTab('artists'); resetForm(); }}
          className={`flex-1 min-w-fit ${activeTab === 'artists' ? 'bg-gradient-to-r from-purple-600 to-purple-700 text-white' : 'text-gray-400 hover:text-white'}`}
        >
          <Mic2 className="w-4 h-4 mr-2" />Add Artist
          <span className="ml-2 bg-purple-500/30 px-2 py-0.5 rounded-full text-xs">{artistCount}</span>
        </Button>
        <Button
          variant={activeTab === 'labels' ? 'default' : 'ghost'}
          onClick={() => { setActiveTab('labels'); resetForm(); }}
          className={`flex-1 min-w-fit ${activeTab === 'labels' ? 'bg-gradient-to-r from-pink-600 to-pink-700 text-white' : 'text-gray-400 hover:text-white'}`}
        >
          <Building2 className="w-4 h-4 mr-2" />Add Label
          <span className="ml-2 bg-pink-500/30 px-2 py-0.5 rounded-full text-xs">{labelCount}</span>
        </Button>
        <Button
          variant={activeTab === 'actions' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('actions')}
          className={`flex-1 min-w-fit ${activeTab === 'actions' ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white' : 'text-gray-400 hover:text-white'}`}
        >
          <Settings className="w-4 h-4 mr-2" />User Actions
        </Button>
        <Button
          variant={activeTab === 'bulk' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('bulk')}
          className={`flex-1 min-w-fit ${activeTab === 'bulk' ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white' : 'text-gray-400 hover:text-white'}`}
        >
          <Zap className="w-4 h-4 mr-2" />Quick Tools
        </Button>
      </div>

      {activeTab === 'actions' && (
        <Card className="glass-morphism border-white/10">
          <CardHeader className="border-b border-white/10 bg-gradient-to-r from-blue-500/10 to-cyan-500/10">
            <CardTitle className="text-white flex items-center gap-2">
              <Settings className="w-5 h-5 text-blue-400" />
              User Management Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <Input
                  placeholder="Enter User ID or Email..."
                  value={selectedUserId}
                  onChange={(e) => setSelectedUserId(e.target.value)}
                  className="pl-10 bg-white/5 border-white/10 text-white h-12"
                />
              </div>
              <Button onClick={() => selectedUserId && onViewUser(selectedUserId)} disabled={!selectedUserId} className="h-12 bg-cyan-600 hover:bg-cyan-700">
                <Eye className="w-4 h-4 mr-2" />View
              </Button>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Button onClick={() => { if (selectedUserId) setShowPasswordDialog(true); }} disabled={!selectedUserId} className="h-auto py-4 flex-col gap-2 bg-gradient-to-br from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800">
                <Key className="w-6 h-6" /><span className="text-xs">Change Password</span>
              </Button>
              <Button onClick={() => { if (selectedUserId) handleVerifyUser(selectedUserId); }} disabled={!selectedUserId} className="h-auto py-4 flex-col gap-2 bg-gradient-to-br from-green-600 to-green-700 hover:from-green-700 hover:to-green-800">
                <ShieldCheck className="w-6 h-6" /><span className="text-xs">Verify User</span>
              </Button>
              <Button onClick={() => { if (selectedUserId) handleBlockUser(selectedUserId); }} disabled={!selectedUserId} className="h-auto py-4 flex-col gap-2 bg-gradient-to-br from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800">
                <Ban className="w-6 h-6" /><span className="text-xs">Block User</span>
              </Button>
              <Button onClick={() => { if (selectedUserId) setShowUnblockDialog(true); }} disabled={!selectedUserId} className="h-auto py-4 flex-col gap-2 bg-gradient-to-br from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800">
                <Unlock className="w-6 h-6" /><span className="text-xs">Unblock User</span>
              </Button>
              <Button onClick={() => { if (selectedUserId) setShowNotificationDialog(true); }} disabled={!selectedUserId} className="h-auto py-4 flex-col gap-2 bg-gradient-to-br from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800">
                <Bell className="w-6 h-6" /><span className="text-xs">Send Notification</span>
              </Button>
              <Button onClick={() => { if (selectedUserId) onViewUser(selectedUserId); }} disabled={!selectedUserId} className="h-auto py-4 flex-col gap-2 bg-gradient-to-br from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800">
                <Eye className="w-6 h-6" /><span className="text-xs">View Details</span>
              </Button>
              <Button onClick={() => { if (selectedUserId) { navigator.clipboard.writeText(selectedUserId); toast({ title: 'Copied!' }); } }} disabled={!selectedUserId} className="h-auto py-4 flex-col gap-2 bg-gradient-to-br from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800">
                <Copy className="w-6 h-6" /><span className="text-xs">Copy ID</span>
              </Button>
              <Button onClick={() => { if (selectedUserId) setShowDeleteDialog(true); }} disabled={!selectedUserId} className="h-auto py-4 flex-col gap-2 bg-gradient-to-br from-red-600 to-red-700 hover:from-red-700 hover:to-red-800">
                <Trash2 className="w-6 h-6" /><span className="text-xs">Delete User</span>
              </Button>
            </div>
            
            <div className="grid grid-cols-3 gap-3 mt-4">
              <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20 text-center">
                <Mic2 className="w-8 h-8 text-purple-400 mx-auto mb-2" />
                <p className="text-2xl font-bold text-white">{artistCount}</p>
                <p className="text-xs text-gray-400">Artists</p>
              </div>
              <div className="p-4 rounded-xl bg-pink-500/10 border border-pink-500/20 text-center">
                <Building2 className="w-8 h-8 text-pink-400 mx-auto mb-2" />
                <p className="text-2xl font-bold text-white">{labelCount}</p>
                <p className="text-xs text-gray-400">Labels</p>
              </div>
              <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-center">
                <Users className="w-8 h-8 text-blue-400 mx-auto mb-2" />
                <p className="text-2xl font-bold text-white">{artistCount + labelCount}</p>
                <p className="text-xs text-gray-400">Total</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === 'bulk' && (
        <Card className="glass-morphism border-white/10">
          <CardHeader className="border-b border-white/10 bg-gradient-to-r from-amber-500/10 to-orange-500/10">
            <CardTitle className="text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-400" />Quick Tools & Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <Card className="group cursor-pointer hover:bg-white/5 transition-all border-white/10 hover:border-amber-500/30">
                <CardContent className="p-4 text-center">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                    <CheckCircle className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-white font-medium">Verify Pending</h3>
                  <p className="text-xs text-gray-400 mt-1">Auto-approve KYC</p>
                </CardContent>
              </Card>
              <Card className="group cursor-pointer hover:bg-white/5 transition-all border-white/10 hover:border-blue-500/30">
                <CardContent className="p-4 text-center">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                    <MessageSquare className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-white font-medium">Bulk Notify</h3>
                  <p className="text-xs text-gray-400 mt-1">Send to all users</p>
                </CardContent>
              </Card>
              <Card className="group cursor-pointer hover:bg-white/5 transition-all border-white/10 hover:border-purple-500/30">
                <CardContent className="p-4 text-center">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                    <CreditCard className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-white font-medium">Payment Reports</h3>
                  <p className="text-xs text-gray-400 mt-1">Generate reports</p>
                </CardContent>
              </Card>
              <Card className="group cursor-pointer hover:bg-white/5 transition-all border-white/10 hover:border-indigo-500/30">
                <CardContent className="p-4 text-center">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                    <Activity className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-white font-medium">User Analytics</h3>
                  <p className="text-xs text-gray-400 mt-1">View statistics</p>
                </CardContent>
              </Card>
              <Card className="group cursor-pointer hover:bg-white/5 transition-all border-white/10 hover:border-cyan-500/30">
                <CardContent className="p-4 text-center">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-cyan-500 to-teal-500 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                    <Shield className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-white font-medium">Security Check</h3>
                  <p className="text-xs text-gray-400 mt-1">Check accounts</p>
                </CardContent>
              </Card>
              <Card className="group cursor-pointer hover:bg-white/5 transition-all border-white/10 hover:border-green-500/30">
                <CardContent className="p-4 text-center">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                    <FileText className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-white font-medium">Export Data</h3>
                  <p className="text-xs text-gray-400 mt-1">Download users</p>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>
      )}

      {(activeTab === 'artists' || activeTab === 'labels') && (
        <Card className="glass-morphism border-white/10 overflow-hidden">
          <CardHeader className={`border-b border-white/10 ${activeTab === 'artists' ? 'bg-gradient-to-r from-purple-500/10 to-pink-500/10' : 'bg-gradient-to-r from-pink-500/10 to-rose-500/10'}`}>
            <CardTitle className="text-white flex items-center gap-2">
              {activeTab === 'artists' ? <><Mic2 className="w-5 h-5 text-purple-400" />Add New Artist</> : <><Building2 className="w-5 h-5 text-pink-400" />Add New Label</>}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {submitSuccess ? (
              <div className="text-center py-12">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center mx-auto mb-4">
                  <Check className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">{activeTab === 'artists' ? '🎤 Artist Added!' : '🏢 Label Added!'}</h3>
                <p className="text-gray-400">Successfully added to the platform.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <Label className="text-white">{activeTab === 'artists' ? 'Artist Name *' : 'Label Name *'}</Label>
                    <Input
                      placeholder={activeTab === 'artists' ? 'Enter artist name' : 'Enter label name'}
                      value={activeTab === 'artists' ? formData.display_name : formData.label_name}
                      onChange={(e) => setFormData({ ...formData, [activeTab === 'artists' ? 'display_name' : 'label_name']: e.target.value })}
                      required
                      className="bg-white/5 border-white/10 text-white h-11"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-white">Email *</Label>
                    <Input
                      type="email"
                      placeholder="user@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                      className="bg-white/5 border-white/10 text-white h-11"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-white">Password</Label>
                    <Input
                      type="password"
                      placeholder="Minimum 6 characters (optional)"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="bg-white/5 border-white/10 text-white h-11"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-white">Phone</Label>
                    <Input
                      type="tel"
                      placeholder="+91 9876543210"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="bg-white/5 border-white/10 text-white h-11"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-white">Country</Label>
                    <Select value={formData.country} onValueChange={(v) => setFormData({ ...formData, country: v })}>
                      <SelectTrigger className="bg-white/5 border-white/10 text-white h-11"><SelectValue placeholder="Select country" /></SelectTrigger>
                      <SelectContent className="bg-slate-900 border-white/10">
                        <SelectItem value="India">🇮🇳 India</SelectItem>
                        <SelectItem value="USA">🇺🇸 USA</SelectItem>
                        <SelectItem value="UK">🇬🇧 UK</SelectItem>
                        <SelectItem value="Other">🌍 Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-white">Genre</Label>
                    <Select value={formData.genre} onValueChange={(v) => setFormData({ ...formData, genre: v })}>
                      <SelectTrigger className="bg-white/5 border-white/10 text-white h-11"><SelectValue placeholder="Select genre" /></SelectTrigger>
                      <SelectContent className="bg-slate-900 border-white/10">
                        <SelectItem value="pop">🎤 Pop</SelectItem>
                        <SelectItem value="bollywood">🎬 Bollywood</SelectItem>
                        <SelectItem value="banjara">🎵 Banjara</SelectItem>
                        <SelectItem value="devotional">🙏 Devotional</SelectItem>
                        <SelectItem value="other">🎼 Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-white">Bio</Label>
                  <Textarea
                    placeholder="Brief description..."
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    rows={3}
                    className="bg-white/5 border-white/10 text-white resize-none"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className={`w-full h-12 ${activeTab === 'artists' ? 'bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800' : 'bg-gradient-to-r from-pink-600 to-pink-700 hover:from-pink-700 hover:to-pink-800'}`}
                >
                  {isSubmitting ? <><RefreshCw className="w-5 h-5 mr-2 animate-spin" />Creating...</> : <><UserPlus className="w-5 h-5 mr-2" />{activeTab === 'artists' ? '🎤 Add Artist' : '🏢 Add Label'}</>}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      )}

      <Dialog open={showPasswordDialog} onOpenChange={setShowPasswordDialog}>
        <DialogContent className="bg-slate-900 border-purple-500/30 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2"><Key className="w-5 h-5 text-purple-400" />Change Password</DialogTitle>
            <DialogDescription className="text-gray-400">Set a new password for: <span className="text-purple-400 font-mono">{selectedUserId}</span></DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="text-white">New Password</Label>
              <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Enter new password (min 6 chars)" className="bg-white/5 border-white/10" />
            </div>
            <div className="space-y-2">
              <Label className="text-white">Confirm Password</Label>
              <Input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm new password" className="bg-white/5 border-white/10" />
              {confirmPassword && newPassword !== confirmPassword && <p className="text-xs text-red-400 flex items-center gap-1"><AlertTriangle className="w-3 h-3" />Passwords do not match</p>}
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => { setShowPasswordDialog(false); setNewPassword(''); setConfirmPassword(''); }} className="border-white/20">Cancel</Button>
            <Button onClick={handlePasswordChange} className="bg-gradient-to-r from-purple-600 to-pink-600" disabled={!newPassword || newPassword.length < 6 || newPassword !== confirmPassword || passwordChanging}>
              {passwordChanging ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Key className="w-4 h-4 mr-2" />}
              {passwordChanging ? 'Updating...' : 'Update Password'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="bg-slate-900 border-red-500/30 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2"><Trash2 className="w-5 h-5 text-red-400" />Delete User Account</DialogTitle>
            <DialogDescription className="text-gray-400">This action is irreversible.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="p-4 bg-red-500/10 rounded-xl border border-red-500/30">
              <p className="text-red-300 text-sm flex items-start gap-2">
                <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                <span>Deleting user <span className="font-mono font-bold">{selectedUserId}</span>. All data will be removed.</span>
              </p>
            </div>
            <div className="space-y-2">
              <Label className="text-white">Reason for deletion</Label>
              <Textarea value={deleteReason} onChange={(e) => setDeleteReason(e.target.value)} placeholder="Please provide a reason..." rows={3} className="bg-white/5 border-white/10" />
            </div>
            <div className="space-y-2">
              <Label className="text-white">Type <span className="text-red-400 font-bold">DELETE</span> to confirm</Label>
              <Input value={confirmDeleteText} onChange={(e) => setConfirmDeleteText(e.target.value)} placeholder="Type DELETE" className="bg-white/5 border-white/10" />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => { setShowDeleteDialog(false); setDeleteReason(''); setConfirmDeleteText(''); }} className="border-white/20">Cancel</Button>
            <Button onClick={handleDeleteUser} variant="destructive" disabled={confirmDeleteText !== 'DELETE' || deleteInProgress}>
              {deleteInProgress ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Trash2 className="w-4 h-4 mr-2" />}
              {deleteInProgress ? 'Deleting...' : 'Permanently Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showNotificationDialog} onOpenChange={setShowNotificationDialog}>
        <DialogContent className="bg-slate-900 border-blue-500/30 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2"><Bell className="w-5 h-5 text-blue-400" />Send Notification</DialogTitle>
            <DialogDescription className="text-gray-400">Send to: <span className="text-blue-400 font-mono">{selectedUserId}</span></DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="text-white">Title</Label>
              <Input value={notificationTitle} onChange={(e) => setNotificationTitle(e.target.value)} placeholder="Notification title..." className="bg-white/5 border-white/10" />
            </div>
            <div className="space-y-2">
              <Label className="text-white">Message</Label>
              <Textarea value={notificationMessage} onChange={(e) => setNotificationMessage(e.target.value)} placeholder="Enter your message..." rows={4} className="bg-white/5 border-white/10" />
            </div>
            <div className="space-y-2">
              <Label className="text-white">Type</Label>
              <Select value={notificationType} onValueChange={setNotificationType}>
                <SelectTrigger className="bg-white/5 border-white/10"><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent className="bg-slate-900 border-white/10">
                  <SelectItem value="info">ℹ️ Information</SelectItem>
                  <SelectItem value="success">✅ Success</SelectItem>
                  <SelectItem value="warning">⚠️ Warning</SelectItem>
                  <SelectItem value="urgent">🚨 Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => { setShowNotificationDialog(false); setNotificationMessage(''); setNotificationTitle(''); }} className="border-white/20">Cancel</Button>
            <Button onClick={handleSendNotification} className="bg-gradient-to-r from-blue-600 to-cyan-600" disabled={!notificationMessage || !notificationTitle}>
              <Send className="w-4 h-4 mr-2" />Send Notification
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showUnblockDialog} onOpenChange={setShowUnblockDialog}>
        <DialogContent className="bg-slate-900 border-green-500/30 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2"><Unlock className="w-5 h-5 text-green-400" />Unblock User</DialogTitle>
            <DialogDescription className="text-gray-400">Restore access for: <span className="text-green-400 font-mono">{selectedUserId}</span></DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="p-4 bg-green-500/10 rounded-xl border border-green-500/30">
              <p className="text-green-300 text-sm">This will restore the user's access to the platform.</p>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowUnblockDialog(false)} className="border-white/20">Cancel</Button>
            <Button onClick={handleUnblockUser} className="bg-gradient-to-r from-green-600 to-emerald-600">
              <Unlock className="w-4 h-4 mr-2" />Unblock User
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminUserProOptions;
