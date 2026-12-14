// @ts-nocheck
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';
import {
  FileText, Plus, Send, CheckCircle, Clock, AlertTriangle, Loader,
  Sparkles, Star, Bell, AlertCircle, Eye, Trash2, Edit, Users,
  ChevronRight, RefreshCw, FileSignature, PenTool, Award, Copy,
  ClipboardList, Zap, Crown, X, ExternalLink, Download, Library
} from 'lucide-react';
import FormTemplates from './FormTemplates';

interface LabelForm {
  _row_id: number;
  form_id: string;
  form_name: string;
  form_type: string;
  description?: string;
  fields?: string;
  is_required: number;
  is_important: number;
  target_users?: string;
  status: string;
  _created_at?: string;
}

interface FormSubmission {
  _row_id: number;
  form_id: string;
  user_id: string;
  form_data?: string;
  status: string;
  admin_review?: string;
  reviewed_at?: string;
  _created_at?: string;
}

interface UserProfile {
  _row_id: number;
  user_id: string;
  display_name?: string;
  label_name?: string;
  email?: string;
  account_type?: string;
}

export default function AdminFormsManager() {
  const { toast } = useToast();
  const [forms, setForms] = useState<LabelForm[]>([]);
  const [submissions, setSubmissions] = useState<FormSubmission[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showSubmissionsDialog, setShowSubmissionsDialog] = useState(false);
  const [selectedForm, setSelectedForm] = useState<LabelForm | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Form creation states
  const [formName, setFormName] = useState('');
  const [formType, setFormType] = useState('general');
  const [formDescription, setFormDescription] = useState('');
  const [isRequired, setIsRequired] = useState(false);
  const [isImportant, setIsImportant] = useState(false);
  const [targetUsers, setTargetUsers] = useState('all');
  const [showTemplatesDialog, setShowTemplatesDialog] = useState(false);
  const [customFields, setCustomFields] = useState<string>('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch all forms
      const formsData = await db.query('label_forms', {
        order: '_created_at.desc'
      });
      setForms(formsData || []);

      // Fetch all submissions
      const submissionsData = await db.query('form_submissions', {
        order: '_created_at.desc'
      });
      setSubmissions(submissionsData || []);

      // Fetch users
      const usersData = await db.query('user_profiles', {
        order: 'display_name.asc'
      });
      setUsers(usersData || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateFormId = () => {
    return `FORM-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
  };

  const handleCreateForm = async () => {
    if (!formName.trim()) {
      toast({
        title: '⚠️ Form Name Required',
        description: 'Please enter a form name',
        variant: 'destructive'
      });
      return;
    }

    setSubmitting(true);
    try {
      const defaultFields = customFields || JSON.stringify([
        { id: 'name', label: 'Full Name', type: 'text', required: true, placeholder: 'Enter your full name' },
        { id: 'email', label: 'Email Address', type: 'email', required: true, placeholder: 'Enter your email' },
        { id: 'phone', label: 'Phone Number', type: 'phone', required: false, placeholder: 'Enter phone number' },
        { id: 'message', label: 'Additional Information', type: 'textarea', required: false, placeholder: 'Any additional details...' }
      ]);

      await db.insert('label_forms', {
        form_id: generateFormId(),
        form_name: formName,
        form_type: formType,
        description: formDescription || null,
        fields: defaultFields,
        is_required: isRequired ? 1 : 0,
        is_important: isImportant ? 1 : 0,
        target_users: targetUsers,
        status: 'active'
      });

      // If important, send notifications to all users
      if (isImportant && targetUsers === 'all') {
        for (const user of users) {
          try {
            await db.insert('form_notifications', {
              form_id: generateFormId(),
              user_id: user.user_id,
              is_read: 0,
              is_completed: 0
            });
          } catch (e) {
            console.log('Notification creation failed for user:', user.user_id);
          }
        }
      }

      toast({
        title: '✅ Form Created!',
        description: 'The form has been created and sent to users'
      });

      setShowCreateDialog(false);
      resetForm();
      fetchData();
    } catch (error) {
      console.error('Error creating form:', error);
      toast({
        title: '❌ Creation Failed',
        description: 'Failed to create form. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormName('');
    setFormType('general');
    setFormDescription('');
    setIsRequired(false);
    setIsImportant(false);
    setTargetUsers('all');
    setCustomFields('');
  };

  const handleToggleStatus = async (form: LabelForm) => {
    try {
      await db.update('label_forms', 
        { _row_id: `eq.${form._row_id}` },
        { status: form.status === 'active' ? 'inactive' : 'active' }
      );
      toast({
        title: '✅ Status Updated',
        description: `Form is now ${form.status === 'active' ? 'inactive' : 'active'}`
      });
      fetchData();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const [showReviewDialog, setShowReviewDialog] = useState(false);
  const [reviewingSubmission, setReviewingSubmission] = useState<FormSubmission | null>(null);
  const [reviewAction, setReviewAction] = useState<'approved' | 'rejected' | 'under_review'>('approved');
  const [reviewReason, setReviewReason] = useState('');

  const handleReviewSubmission = async (submission: FormSubmission, status: string, review: string) => {
    try {
      await db.update('form_submissions',
        { _row_id: `eq.${submission._row_id}` },
        { status, admin_review: review, reviewed_at: new Date().toISOString() }
      );
      toast({
        title: status === 'approved' ? '✅ Submission Approved' : status === 'rejected' ? '❌ Submission Rejected' : '🔍 Marked Under Review',
        description: `Submission has been ${status}`
      });
      setShowReviewDialog(false);
      setReviewingSubmission(null);
      setReviewReason('');
      fetchData();
    } catch (error) {
      console.error('Error reviewing submission:', error);
      toast({
        title: '❌ Error',
        description: 'Failed to update submission status',
        variant: 'destructive'
      });
    }
  };

  const openReviewDialog = (submission: FormSubmission, action: 'approved' | 'rejected' | 'under_review') => {
    setReviewingSubmission(submission);
    setReviewAction(action);
    setReviewReason('');
    setShowReviewDialog(true);
  };

  const getSubmissionsForForm = (formId: string) => {
    return submissions.filter(s => s.form_id === formId);
  };

  const getUserName = (userId: string) => {
    const user = users.find(u => u.user_id === userId);
    return user?.display_name || user?.label_name || user?.email || 'Unknown User';
  };

  const getFormTypeColor = (type: string) => {
    switch (type) {
      case 'kyc': return 'from-blue-500 to-cyan-500';
      case 'agreement': return 'from-purple-500 to-pink-500';
      case 'tax': return 'from-green-500 to-emerald-500';
      case 'profile': return 'from-yellow-500 to-orange-500';
      case 'verification': return 'from-indigo-500 to-violet-500';
      default: return 'from-gray-500 to-slate-500';
    }
  };

  if (loading) {
    return (
      <Card className="bg-gradient-to-br from-purple-500/10 via-slate-900/50 to-slate-900 border-purple-500/20">
        <CardContent className="flex items-center justify-center py-20">
          <Loader className="w-8 h-8 text-purple-400 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <div className="space-y-6 animate-fadeIn">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/30">
              <FileText className="w-7 h-7 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                Forms Manager
                <Sparkles className="w-5 h-5 text-yellow-400 animate-pulse" />
              </h2>
              <p className="text-gray-400 text-sm">Create and manage forms for labels</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={fetchData} className="border-white/20 text-white hover:bg-white/10">
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
            <Button onClick={() => setShowTemplatesDialog(true)} variant="outline" className="border-purple-500/50 text-purple-400 hover:bg-purple-500/10">
              <Library className="w-4 h-4 mr-2" />
              Templates
            </Button>
            <Button onClick={() => setShowCreateDialog(true)} className="bg-gradient-to-r from-purple-500 to-indigo-500 text-white">
              <Plus className="w-4 h-4 mr-2" />
              Create Form
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/10 border-blue-500/30">
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-bold text-blue-400">{forms.length}</p>
              <p className="text-gray-400 text-sm">Total Forms</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/10 border-green-500/30">
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-bold text-green-400">{forms.filter(f => f.status === 'active').length}</p>
              <p className="text-gray-400 text-sm">Active Forms</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/10 border-yellow-500/30">
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-bold text-yellow-400">{submissions.length}</p>
              <p className="text-gray-400 text-sm">Submissions</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-red-500/20 to-pink-500/10 border-red-500/30">
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-bold text-red-400">{forms.filter(f => f.is_important).length}</p>
              <p className="text-gray-400 text-sm">Important</p>
            </CardContent>
          </Card>
        </div>

        {/* Forms List */}
        <Card className="bg-gradient-to-br from-slate-900/80 to-slate-800/50 border-white/10">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-purple-400" />
              All Forms
            </CardTitle>
          </CardHeader>
          <CardContent>
            {forms.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">No forms created yet</p>
                <Button onClick={() => setShowCreateDialog(true)} className="mt-4 bg-purple-500 text-white">
                  <Plus className="w-4 h-4 mr-2" />
                  Create First Form
                </Button>
              </div>
            ) : (
              <ScrollArea className="h-[400px]">
                <div className="space-y-3">
                  {forms.map((form, index) => {
                    const formSubmissions = getSubmissionsForForm(form.form_id);
                    return (
                      <div
                        key={form._row_id}
                        className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-purple-500/30 transition-all animate-slideIn"
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${getFormTypeColor(form.form_type)} flex items-center justify-center`}>
                              <FileText className="w-6 h-6 text-white" />
                            </div>
                            <div>
                              <h4 className="text-white font-semibold flex items-center gap-2">
                                {form.form_name}
                                {form.is_important === 1 && (
                                  <Badge className="bg-red-500 text-white text-xs">Important</Badge>
                                )}
                              </h4>
                              <p className="text-gray-400 text-sm">{form.description || form.form_type}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge className="bg-purple-500/20 text-purple-400 text-xs">{form.form_type}</Badge>
                                <span className="text-gray-500 text-xs">ID: {form.form_id}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={`${form.status === 'active' ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'}`}>
                              {form.status}
                            </Badge>
                            <Badge className="bg-blue-500/20 text-blue-400">
                              {formSubmissions.length} submissions
                            </Badge>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => { setSelectedForm(form); setShowSubmissionsDialog(true); }}
                              className="text-white hover:bg-white/10"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleToggleStatus(form)}
                              className="text-white hover:bg-white/10"
                            >
                              {form.status === 'active' ? <X className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Templates Dialog */}
      <Dialog open={showTemplatesDialog} onOpenChange={setShowTemplatesDialog}>
        <DialogContent className="bg-gradient-to-br from-slate-900 via-purple-900/10 to-slate-900 border-purple-500/30 max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center">
                <Library className="w-6 h-6 text-white" />
              </div>
              Form Templates Library
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Choose from ready-to-use templates to create forms quickly
            </DialogDescription>
          </DialogHeader>

          <FormTemplates 
            onSelectTemplate={(template) => {
              setFormName(template.name);
              setFormType(template.type);
              setFormDescription(template.description);
              setCustomFields(JSON.stringify(template.fields));
              setShowTemplatesDialog(false);
              setShowCreateDialog(true);
            }} 
          />
        </DialogContent>
      </Dialog>

      {/* Create Form Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="bg-gradient-to-br from-slate-900 via-purple-900/10 to-slate-900 border-purple-500/30 max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
                <Plus className="w-6 h-6 text-white" />
              </div>
              Create New Form
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Create a form to send to artists and labels
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            <div>
              <Label className="text-white">Form Name *</Label>
              <Input
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="e.g., KYC Verification Form"
                className="bg-white/5 border-white/20 text-white mt-1"
              />
            </div>

            <div>
              <Label className="text-white">Form Type</Label>
              <Select value={formType} onValueChange={setFormType}>
                <SelectTrigger className="bg-white/5 border-white/20 text-white mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-white/20">
                  <SelectItem value="general" className="text-white">General</SelectItem>
                  <SelectItem value="kyc" className="text-white">KYC Verification</SelectItem>
                  <SelectItem value="agreement" className="text-white">Agreement/Contract</SelectItem>
                  <SelectItem value="tax" className="text-white">Tax Information</SelectItem>
                  <SelectItem value="profile" className="text-white">Profile Update</SelectItem>
                  <SelectItem value="verification" className="text-white">Account Verification</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-white">Description</Label>
              <Textarea
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                placeholder="Describe what this form is for..."
                className="bg-white/5 border-white/20 text-white mt-1"
              />
            </div>

            <div>
              <Label className="text-white">Target Users</Label>
              <Select value={targetUsers} onValueChange={setTargetUsers}>
                <SelectTrigger className="bg-white/5 border-white/20 text-white mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-white/20">
                  <SelectItem value="all" className="text-white">All Users</SelectItem>
                  <SelectItem value="labels" className="text-white">Labels Only</SelectItem>
                  <SelectItem value="artists" className="text-white">Artists Only</SelectItem>
                  <SelectItem value="selected" className="text-white">Selected Users</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {targetUsers === 'selected' && (
              <div>
                <Label className="text-white">Select Users</Label>
                <div className="mt-2 p-3 rounded-lg bg-white/5 border border-white/10 max-h-40 overflow-y-auto">
                  {users.length === 0 ? (
                    <p className="text-gray-400 text-sm">No users available</p>
                  ) : (
                    <div className="space-y-2">
                      {users.map((user) => (
                        <div key={user._row_id} className="flex items-center gap-2 p-2 rounded hover:bg-white/10 transition-colors">
                          <input
                            type="checkbox"
                            id={`user-${user._row_id}`}
                            className="w-4 h-4 rounded border-gray-600 bg-white/5 text-purple-500 focus:ring-purple-500"
                            onChange={(e) => {
                              // Handle user selection
                              console.log('Selected user:', user.user_id);
                            }}
                          />
                          <label htmlFor={`user-${user._row_id}`} className="flex-1 text-sm text-white cursor-pointer">
                            <div className="font-medium">{user.display_name || user.label_name || 'Unknown'}</div>
                            <div className="text-xs text-gray-400 flex items-center gap-1">
                              <span>{user.account_type === 'label' ? '🏢' : '🎤'}</span>
                              <span>{user.email}</span>
                            </div>
                          </label>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between p-3 rounded-lg bg-white/5">
              <div>
                <p className="text-white font-medium">Required Form</p>
                <p className="text-gray-400 text-sm">Users must complete this form</p>
              </div>
              <Switch checked={isRequired} onCheckedChange={setIsRequired} />
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-red-500/10 border border-red-500/20">
              <div>
                <p className="text-white font-medium flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-400" />
                  Mark as Important
                </p>
                <p className="text-gray-400 text-sm">Block dashboard until completed</p>
              </div>
              <Switch checked={isImportant} onCheckedChange={setIsImportant} />
            </div>
          </div>

          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setShowCreateDialog(false)} className="border-white/20 text-white">
              Cancel
            </Button>
            <Button onClick={handleCreateForm} disabled={submitting} className="bg-gradient-to-r from-purple-500 to-indigo-500 text-white">
              {submitting ? (
                <>
                  <Loader className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Create & Send
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Submissions Dialog */}
      <Dialog open={showSubmissionsDialog} onOpenChange={setShowSubmissionsDialog}>
        <DialogContent className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 border-white/20 max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-3">
              <Eye className="w-5 h-5 text-blue-400" />
              Submissions for: {selectedForm?.form_name}
            </DialogTitle>
          </DialogHeader>

          <ScrollArea className="max-h-[60vh]">
            <div className="space-y-3 mt-4">
              {selectedForm && getSubmissionsForForm(selectedForm.form_id).length === 0 ? (
                <p className="text-gray-400 text-center py-8">No submissions yet</p>
              ) : (
                selectedForm && getSubmissionsForForm(selectedForm.form_id).map((sub) => {
                  let formData = {};
                  try {
                    formData = JSON.parse(sub.form_data || '{}');
                  } catch {
                    formData = {};
                  }
                  
                  return (
                    <div key={sub._row_id} className="p-4 rounded-xl bg-white/5 border border-white/10">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h4 className="text-white font-semibold">{getUserName(sub.user_id)}</h4>
                          <p className="text-gray-400 text-xs">
                            Submitted: {new Date(sub._created_at || '').toLocaleString()}
                          </p>
                        </div>
                        <Badge className={`${
                          sub.status === 'approved' ? 'bg-green-500/20 text-green-400' :
                          sub.status === 'rejected' ? 'bg-red-500/20 text-red-400' :
                          'bg-yellow-500/20 text-yellow-400'
                        }`}>
                          {sub.status}
                        </Badge>
                      </div>

                      <div className="p-3 rounded-lg bg-white/5 mb-3">
                        <p className="text-gray-400 text-xs mb-2">Form Data:</p>
                        <div className="space-y-1">
                          {Object.entries(formData).map(([key, value]) => (
                            <div key={key} className="flex justify-between text-sm">
                              <span className="text-gray-400">{key}:</span>
                              <span className="text-white">{String(value)}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Action Buttons - Always show for pending/submitted/under_review statuses */}
                      {(sub.status === 'submitted' || sub.status === 'pending' || sub.status === 'under_review') && (
                        <div className="flex items-center gap-2 flex-wrap mt-3 p-3 bg-gradient-to-r from-white/5 to-white/10 rounded-lg border border-white/10">
                          <span className="text-xs text-gray-400 mr-2 font-medium">Actions:</span>
                          {sub.status !== 'approved' && (
                            <Button
                              size="sm"
                              onClick={() => openReviewDialog(sub, 'approved')}
                              className="bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700 shadow-lg shadow-green-500/20 transition-all hover:scale-105"
                            >
                              <CheckCircle className="w-4 h-4 mr-1" />
                              Approve
                            </Button>
                          )}
                          {sub.status !== 'under_review' && (
                            <Button
                              size="sm"
                              onClick={() => openReviewDialog(sub, 'under_review')}
                              className="bg-gradient-to-r from-blue-500 to-cyan-600 text-white hover:from-blue-600 hover:to-cyan-700 shadow-lg shadow-blue-500/20 transition-all hover:scale-105"
                            >
                              <Clock className="w-4 h-4 mr-1" />
                              Under Review
                            </Button>
                          )}
                          {sub.status !== 'rejected' && (
                            <Button
                              size="sm"
                              onClick={() => openReviewDialog(sub, 'rejected')}
                              className="bg-gradient-to-r from-red-500 to-rose-600 text-white hover:from-red-600 hover:to-rose-700 shadow-lg shadow-red-500/20 transition-all hover:scale-105"
                            >
                              <X className="w-4 h-4 mr-1" />
                              Reject
                            </Button>
                          )}
                        </div>
                      )}
                      {/* Show status badge for approved/rejected with option to change */}
                      {(sub.status === 'approved' || sub.status === 'rejected') && (
                        <div className="flex items-center gap-2 flex-wrap mt-3 p-3 bg-gradient-to-r from-white/5 to-white/10 rounded-lg border border-white/10">
                          <span className="text-xs text-gray-400 mr-2 font-medium">Change Status:</span>
                          {sub.status !== 'approved' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openReviewDialog(sub, 'approved')}
                              className="border-green-500/30 text-green-400 hover:bg-green-500/10 transition-all hover:scale-105"
                            >
                              <CheckCircle className="w-4 h-4 mr-1" />
                              Approve
                            </Button>
                          )}
                          {sub.status !== 'under_review' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openReviewDialog(sub, 'under_review')}
                              className="border-blue-500/30 text-blue-400 hover:bg-blue-500/10 transition-all hover:scale-105"
                            >
                              <Clock className="w-4 h-4 mr-1" />
                              Under Review
                            </Button>
                          )}
                          {sub.status !== 'rejected' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openReviewDialog(sub, 'rejected')}
                              className="border-red-500/30 text-red-400 hover:bg-red-500/10 transition-all hover:scale-105"
                            >
                              <X className="w-4 h-4 mr-1" />
                              Reject
                            </Button>
                          )}
                        </div>
                      )}

                      {sub.admin_review && (
                        <p className="text-gray-300 text-sm mt-2 p-2 bg-white/5 rounded">
                          Admin Review: {sub.admin_review}
                        </p>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </ScrollArea>

          <DialogFooter>
            <Button onClick={() => setShowSubmissionsDialog(false)} className="bg-white/10 text-white hover:bg-white/20">
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Review Submission Dialog */}
      <Dialog open={showReviewDialog} onOpenChange={setShowReviewDialog}>
        <DialogContent className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 border-white/20 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-3">
              {reviewAction === 'approved' && <CheckCircle className="w-5 h-5 text-green-400" />}
              {reviewAction === 'rejected' && <X className="w-5 h-5 text-red-400" />}
              {reviewAction === 'under_review' && <Clock className="w-5 h-5 text-blue-400" />}
              {reviewAction === 'approved' ? 'Approve Submission' : reviewAction === 'rejected' ? 'Reject Submission' : 'Mark Under Review'}
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              {reviewAction === 'approved' 
                ? 'Approve this submission and add optional notes.'
                : reviewAction === 'rejected'
                ? 'Reject this submission and provide a reason.'
                : 'Mark this submission as under review.'
              }
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            {reviewingSubmission && (
              <div className="p-3 rounded-lg bg-white/5 border border-white/10">
                <p className="text-white font-medium">{getUserName(reviewingSubmission.user_id)}</p>
                <p className="text-gray-400 text-xs">Submitted: {new Date(reviewingSubmission._created_at || '').toLocaleString()}</p>
              </div>
            )}

            <div>
              <Label className="text-white">
                {reviewAction === 'rejected' ? 'Rejection Reason *' : 'Admin Notes (Optional)'}
              </Label>
              <Textarea
                value={reviewReason}
                onChange={(e) => setReviewReason(e.target.value)}
                placeholder={
                  reviewAction === 'approved' 
                    ? 'Add optional notes about this approval...'
                    : reviewAction === 'rejected'
                    ? 'Please provide a reason for rejection...'
                    : 'Add notes about what needs to be reviewed...'
                }
                className="bg-white/5 border-white/20 text-white mt-1 min-h-[100px]"
              />
            </div>

            {reviewAction === 'rejected' && !reviewReason.trim() && (
              <p className="text-red-400 text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                Please provide a reason for rejection
              </p>
            )}
          </div>

          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setShowReviewDialog(false)} className="border-white/20 text-white">
              Cancel
            </Button>
            <Button 
              onClick={() => {
                if (reviewingSubmission) {
                  if (reviewAction === 'rejected' && !reviewReason.trim()) {
                    toast({
                      title: '⚠️ Reason Required',
                      description: 'Please provide a reason for rejection',
                      variant: 'destructive'
                    });
                    return;
                  }
                  handleReviewSubmission(
                    reviewingSubmission, 
                    reviewAction, 
                    reviewReason || (reviewAction === 'approved' ? 'Approved by admin' : reviewAction === 'under_review' ? 'Under admin review' : 'Rejected by admin')
                  );
                }
              }}
              className={`${
                reviewAction === 'approved' ? 'bg-green-500 hover:bg-green-600' :
                reviewAction === 'rejected' ? 'bg-red-500 hover:bg-red-600' :
                'bg-blue-500 hover:bg-blue-600'
              } text-white`}
            >
              {reviewAction === 'approved' && <><CheckCircle className="w-4 h-4 mr-2" />Approve</>}
              {reviewAction === 'rejected' && <><X className="w-4 h-4 mr-2" />Reject</>}
              {reviewAction === 'under_review' && <><Clock className="w-4 h-4 mr-2" />Mark Under Review</>}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(-10px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .animate-slideIn {
          animation: slideIn 0.3s ease-out forwards;
        }
      `}</style>
    </>
  );
}
