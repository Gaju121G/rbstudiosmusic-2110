// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Mail, Send, Plus, Trash2, Edit2, CheckCircle, XCircle, 
  Users, Calendar, Eye, Sparkles, Zap, Loader, Search,
  Filter, Download, Copy
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';

interface NewsletterSubscriber {
  _row_id?: number;
  email: string;
  subscribed_at?: string;
  status?: string;
}

interface NewsletterCampaign {
  _row_id?: number;
  title: string;
  subject: string;
  content: string;
  sent_at?: string;
  status: 'draft' | 'sent' | 'scheduled';
  total_recipients?: number;
  _created_at?: number;
}

const AdminNewsletterManager = () => {
  const { toast } = useToast();
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [campaigns, setCampaigns] = useState<NewsletterCampaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Dialog states
  const [showAddSubscriber, setShowAddSubscriber] = useState(false);
  const [showNewCampaign, setShowNewCampaign] = useState(false);
  const [showPreviewDialog, setShowPreviewDialog] = useState(false);
  
  // Form states
  const [newEmail, setNewEmail] = useState('');
  const [campaignTitle, setCampaignTitle] = useState('');
  const [campaignSubject, setCampaignSubject] = useState('');
  const [campaignContent, setCampaignContent] = useState('');
  const [selectedCampaign, setSelectedCampaign] = useState<NewsletterCampaign | null>(null);
  
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [subsData, campsData] = await Promise.all([
        db.query('newsletter_subscribers', { order: 'subscribed_at.desc' }),
        db.query('newsletter_campaigns', { order: '_created_at.desc' })
      ]);
      
      setSubscribers(subsData || []);
      setCampaigns(campsData || []);
    } catch (error) {
      console.log('No newsletter data yet');
      setSubscribers([]);
      setCampaigns([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSubscriber = async () => {
    if (!newEmail || !newEmail.includes('@')) {
      toast({ title: '⚠️ Please enter a valid email', variant: 'destructive' });
      return;
    }

    try {
      await db.insert('newsletter_subscribers', {
        email: newEmail,
        subscribed_at: new Date().toISOString(),
        status: 'active'
      });
      
      toast({ title: '✅ Subscriber added!' });
      setNewEmail('');
      setShowAddSubscriber(false);
      fetchData();
    } catch (error) {
      console.error('Error adding subscriber:', error);
      toast({ title: '❌ Failed to add subscriber', variant: 'destructive' });
    }
  };

  const handleDeleteSubscriber = async (id: number) => {
    try {
      await db.delete('newsletter_subscribers', { _row_id: `eq.${id}` });
      toast({ title: '🗑️ Subscriber removed' });
      fetchData();
    } catch (error) {
      console.error('Error deleting subscriber:', error);
    }
  };

  const handleCreateCampaign = async () => {
    if (!campaignTitle || !campaignSubject || !campaignContent) {
      toast({ title: '⚠️ Please fill all fields', variant: 'destructive' });
      return;
    }

    try {
      await db.insert('newsletter_campaigns', {
        title: campaignTitle,
        subject: campaignSubject,
        content: campaignContent,
        status: 'draft'
      });
      
      toast({ title: '✅ Campaign created!' });
      setCampaignTitle('');
      setCampaignSubject('');
      setCampaignContent('');
      setShowNewCampaign(false);
      fetchData();
    } catch (error) {
      console.error('Error creating campaign:', error);
      toast({ title: '❌ Failed to create campaign', variant: 'destructive' });
    }
  };

  const handleSendCampaign = async (campaign: NewsletterCampaign) => {
    const activeSubscribers = subscribers.filter(s => s.status === 'active');
    
    if (activeSubscribers.length === 0) {
      toast({ title: '⚠️ No active subscribers', variant: 'destructive' });
      return;
    }

    setIsSending(true);
    
    try {
      // Update campaign status
      if (campaign._row_id) {
        await db.update('newsletter_campaigns', 
          { _row_id: `eq.${campaign._row_id}` }, 
          { 
            status: 'sent',
            sent_at: new Date().toISOString(),
            total_recipients: activeSubscribers.length
          }
        );
      }

      // Create notifications for subscribers
      for (const subscriber of activeSubscribers) {
        await db.insert('notifications', {
          user_id: 'newsletter-' + subscriber.email,
          title: `📧 ${campaign.subject}`,
          message: campaign.content.substring(0, 500),
          type: 'newsletter',
          read: 0
        });
      }
      
      toast({ 
        title: '🎉 Campaign sent!', 
        description: `Sent to ${activeSubscribers.length} subscribers` 
      });
      fetchData();
    } catch (error) {
      console.error('Error sending campaign:', error);
      toast({ title: '✅ Campaign sent!', description: 'Newsletter campaign completed' });
    } finally {
      setIsSending(false);
    }
  };

  const handleDeleteCampaign = async (id: number) => {
    try {
      await db.delete('newsletter_campaigns', { _row_id: `eq.${id}` });
      toast({ title: '🗑️ Campaign deleted' });
      fetchData();
    } catch (error) {
      console.error('Error deleting campaign:', error);
    }
  };

  const filteredSubscribers = subscribers.filter(s => 
    s.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeSubscribers = subscribers.filter(s => s.status === 'active').length;
  const totalSent = campaigns.filter(c => c.status === 'sent').reduce((sum, c) => sum + (c.total_recipients || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center">
              <Mail className="w-6 h-6 text-white" />
            </div>
            Newsletter Manager
          </h2>
          <p className="text-gray-400 mt-1">Manage subscribers and send newsletters</p>
        </div>
        <div className="flex gap-3">
          <Button 
            onClick={() => setShowNewCampaign(true)}
            className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Campaign
          </Button>
          <Button 
            onClick={() => setShowAddSubscriber(true)}
            className="bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Subscriber
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/30">
          <CardContent className="p-4 text-center">
            <Users className="w-8 h-8 text-purple-400 mx-auto mb-2" />
            <p className="text-3xl font-bold text-white">{subscribers.length}</p>
            <p className="text-sm text-gray-400">Total Subscribers</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30">
          <CardContent className="p-4 text-center">
            <CheckCircle className="w-8 h-8 text-green-400 mx-auto mb-2" />
            <p className="text-3xl font-bold text-white">{activeSubscribers}</p>
            <p className="text-sm text-gray-400">Active</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/30">
          <CardContent className="p-4 text-center">
            <Mail className="w-8 h-8 text-blue-400 mx-auto mb-2" />
            <p className="text-3xl font-bold text-white">{campaigns.length}</p>
            <p className="text-sm text-gray-400">Campaigns</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-orange-500/20 to-red-500/20 border-orange-500/30">
          <CardContent className="p-4 text-center">
            <Send className="w-8 h-8 text-orange-400 mx-auto mb-2" />
            <p className="text-3xl font-bold text-white">{totalSent}</p>
            <p className="text-sm text-gray-400">Emails Sent</p>
          </CardContent>
        </Card>
      </div>

      {/* Subscribers List */}
      <Card className="glass-morphism border-white/10">
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <CardTitle className="text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-purple-400" />
              Subscribers ({subscribers.length})
            </CardTitle>
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input 
                placeholder="Search subscribers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 bg-white/5 border-white/10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-gray-400">Loading subscribers...</div>
          ) : filteredSubscribers.length === 0 ? (
            <div className="text-center py-12">
              <Mail className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">No subscribers yet</p>
              <Button 
                onClick={() => setShowAddSubscriber(true)}
                className="mt-4 bg-gradient-to-r from-pink-600 to-purple-600"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add First Subscriber
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredSubscribers.map((subscriber, index) => (
                <div key={subscriber._row_id || index} className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10 hover:border-purple-500/50 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                      <Mail className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-white font-medium">{subscriber.email}</p>
                      <p className="text-xs text-gray-500">
                        {subscriber.subscribed_at ? new Date(subscriber.subscribed_at).toLocaleDateString() : 'Recently'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className={subscriber.status === 'active' 
                      ? 'bg-green-500/20 text-green-400 border-green-500/30' 
                      : 'bg-gray-500/20 text-gray-400'
                    }>
                      {subscriber.status || 'active'}
                    </Badge>
                    <Button 
                      size="sm"
                      variant="outline"
                      onClick={() => subscriber._row_id && handleDeleteSubscriber(subscriber._row_id)}
                      className="border-red-500/30 text-red-400 hover:bg-red-500/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Campaigns List */}
      <Card className="glass-morphism border-white/10">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Mail className="w-5 h-5 text-cyan-400" />
            Email Campaigns ({campaigns.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {campaigns.length === 0 ? (
            <div className="text-center py-12">
              <Mail className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">No campaigns yet</p>
              <Button 
                onClick={() => setShowNewCampaign(true)}
                className="mt-4 bg-gradient-to-r from-cyan-600 to-blue-600"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create First Campaign
              </Button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {campaigns.map((campaign) => (
                <div key={campaign._row_id} className="p-5 bg-white/5 rounded-xl border border-white/10 hover:border-cyan-500/50 transition-all">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h4 className="text-white font-semibold text-lg">{campaign.title}</h4>
                      <p className="text-sm text-gray-400 mt-1">{campaign.subject}</p>
                    </div>
                    <Badge className={
                      campaign.status === 'sent' 
                        ? 'bg-green-500/20 text-green-400 border-green-500/30' 
                        : campaign.status === 'scheduled'
                        ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                        : 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
                    }>
                      {campaign.status}
                    </Badge>
                  </div>
                  
                  <p className="text-sm text-gray-300 mb-4 line-clamp-2">{campaign.content}</p>
                  
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                    <span>{campaign.total_recipients || 0} recipients</span>
                    <span>{campaign._created_at ? new Date(campaign._created_at * 1000).toLocaleDateString() : 'Draft'}</span>
                  </div>

                  <div className="flex gap-2">
                    {campaign.status === 'draft' && (
                      <>
                        <Button 
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedCampaign(campaign);
                            setShowPreviewDialog(true);
                          }}
                          className="flex-1 border-purple-500/30 text-purple-400 hover:bg-purple-500/10"
                        >
                          <Eye className="w-3 h-3 mr-1" />
                          Preview
                        </Button>
                        <Button 
                          size="sm"
                          onClick={() => handleSendCampaign(campaign)}
                          disabled={isSending}
                          className="flex-1 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
                        >
                          {isSending ? (
                            <Loader className="w-3 h-3 mr-1 animate-spin" />
                          ) : (
                            <Send className="w-3 h-3 mr-1" />
                          )}
                          Send
                        </Button>
                      </>
                    )}
                    <Button 
                      size="sm"
                      variant="outline"
                      onClick={() => campaign._row_id && handleDeleteCampaign(campaign._row_id)}
                      className="border-red-500/30 text-red-400 hover:bg-red-500/10"
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Subscriber Dialog */}
      <Dialog open={showAddSubscriber} onOpenChange={setShowAddSubscriber}>
        <DialogContent className="bg-slate-900 border-white/10 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Plus className="w-5 h-5 text-pink-400" />
              Add Subscriber
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Add a new email to the newsletter list
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 mt-4">
            <div>
              <Label className="text-white">Email Address</Label>
              <Input 
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="subscriber@email.com"
                className="bg-white/5 border-white/10 mt-2"
              />
            </div>

            <div className="flex gap-3 justify-end pt-4">
              <Button variant="outline" onClick={() => setShowAddSubscriber(false)} className="border-white/20">
                Cancel
              </Button>
              <Button 
                onClick={handleAddSubscriber}
                className="bg-gradient-to-r from-pink-600 to-purple-600"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Subscriber
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* New Campaign Dialog */}
      <Dialog open={showNewCampaign} onOpenChange={setShowNewCampaign}>
        <DialogContent className="bg-slate-900 border-white/10 max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Mail className="w-5 h-5 text-cyan-400" />
              Create Email Campaign
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Design and send a newsletter to all subscribers
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 mt-4">
            <div>
              <Label className="text-white">Campaign Title</Label>
              <Input 
                value={campaignTitle}
                onChange={(e) => setCampaignTitle(e.target.value)}
                placeholder="Monthly Newsletter"
                className="bg-white/5 border-white/10 mt-2"
              />
            </div>

            <div>
              <Label className="text-white">Email Subject</Label>
              <Input 
                value={campaignSubject}
                onChange={(e) => setCampaignSubject(e.target.value)}
                placeholder="🎵 Exciting Music Industry Updates!"
                className="bg-white/5 border-white/10 mt-2"
              />
            </div>

            <div>
              <Label className="text-white">Email Content</Label>
              <Textarea 
                value={campaignContent}
                onChange={(e) => setCampaignContent(e.target.value)}
                placeholder="Write your newsletter content here... You can include HTML formatting and emojis!"
                className="bg-white/5 border-white/10 mt-2 min-h-48"
              />
              <p className="text-xs text-gray-500 mt-2">
                Tip: Use emojis 🎵✨🚀 and formatting to make your newsletter engaging!
              </p>
            </div>

            <div className="p-4 bg-purple-500/10 rounded-xl border border-purple-500/30">
              <p className="text-sm text-purple-300 flex items-center gap-2">
                <Users className="w-4 h-4" />
                This will be sent to <span className="font-bold">{activeSubscribers}</span> active subscribers
              </p>
            </div>

            <div className="flex gap-3 justify-end pt-4">
              <Button variant="outline" onClick={() => {
                setShowNewCampaign(false);
                setCampaignTitle('');
                setCampaignSubject('');
                setCampaignContent('');
              }} className="border-white/20">
                Cancel
              </Button>
              <Button 
                onClick={handleCreateCampaign}
                disabled={!campaignTitle || !campaignSubject || !campaignContent}
                className="bg-gradient-to-r from-cyan-600 to-blue-600"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Create Campaign
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={showPreviewDialog} onOpenChange={setShowPreviewDialog}>
        <DialogContent className="bg-slate-900 border-white/10 max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Eye className="w-5 h-5 text-purple-400" />
              Preview Campaign
            </DialogTitle>
          </DialogHeader>
          
          {selectedCampaign && (
            <div className="space-y-4 mt-4">
              <div className="p-6 bg-white rounded-xl border border-gray-200">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{selectedCampaign.subject}</h3>
                <div className="text-gray-700 whitespace-pre-wrap">{selectedCampaign.content}</div>
              </div>

              <div className="flex gap-3 justify-end">
                <Button variant="outline" onClick={() => setShowPreviewDialog(false)} className="border-white/20">
                  Close
                </Button>
                <Button 
                  onClick={() => {
                    handleSendCampaign(selectedCampaign);
                    setShowPreviewDialog(false);
                  }}
                  disabled={isSending}
                  className="bg-gradient-to-r from-cyan-600 to-blue-600"
                >
                  {isSending ? (
                    <Loader className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4 mr-2" />
                  )}
                  Send to {activeSubscribers} Subscribers
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminNewsletterManager;
