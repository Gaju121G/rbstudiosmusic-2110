// @ts-nocheck
import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { MessageCircle, Mail, Phone, HelpCircle, FileQuestion, DollarSign, Music, Settings, Send, CheckCircle, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';
import functions from '@/lib/shared/kliv-functions.js';
import { ticketSubmitToast } from '@/lib/supportReply';

interface Ticket {
  _row_id: number;
  category: string;
  subject: string;
  message: string;
  status: string;
  admin_reply?: string;
  reply_email_sent?: number;
  _created_at: number;
}

const faqs = [
  { question: 'How long does it take for my music to go live?', answer: 'Once approved, your music typically goes live on all platforms within 24-48 hours. Some platforms may take up to 5-7 days for first-time releases.' },
  { question: 'How do I receive my royalties?', answer: 'Royalties are calculated monthly and paid out on the 15th of each month via bank transfer or UPI. Minimum payout threshold is ₹500.' },
  { question: 'Can I change my release date after submission?', answer: 'Yes, you can change your release date up to 7 days before the scheduled date. After that, changes may not be possible.' },
  { question: 'How do I get on editorial playlists?', answer: 'You can pitch your unreleased tracks for playlist consideration through your dashboard. Submit at least 7 days before release.' },
  { question: 'What file formats do you accept?', answer: 'We accept WAV, FLAC, and high-quality MP3 (320kbps) files. For best results, upload uncompressed WAV files at 44.1kHz/16-bit or higher.' },
];

const categories = [
  { icon: Music, label: 'Releases', value: 'releases' },
  { icon: DollarSign, label: 'Payments', value: 'payments' },
  { icon: Settings, label: 'Account', value: 'account' },
  { icon: FileQuestion, label: 'Other', value: 'other' },
];

const Support = () => {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [myEmail, setMyEmail] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const user = await auth.getUser();
        if (user) {
          const userId = user.userUuid || user.uuid;
          if (user.email) setMyEmail(String(user.email));
          // Filter to show only this user's tickets
          const data = await db.query('support_tickets', { 
            _created_by: `eq.${userId}`,
            order: '_created_at.desc' 
          });
          setTickets(data || []);
        }
      } catch (error) {
        console.error('Error fetching tickets:', error);
      }
    };
    fetchTickets();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!category || !subject || !message) {
      toast({ title: 'Missing fields', description: 'Please fill all required fields', variant: 'destructive' });
      return;
    }

    setSubmitting(true);
    let insertError = '';
    let rowId = 0;
    const user = await auth.getUser().catch(() => null);
    const userId = (user?.userUuid || user?.uuid || '') as string;
    const email = (user?.email || '') as string;

    // 1) normal path — seedha save
    try {
      const ins = await db.insert('support_tickets', {
        user_id: userId || '',
        user_email: email || '',
        category,
        subject,
        message,
        status: 'open'
      });
      rowId = Number((ins as { _row_id?: number } | undefined)?._row_id || 0);
    } catch (error) {
      insertError = String((error as Error)?.message || error).slice(0, 160);
    }

    // 2) AUTO-REPLY email + (insert fail hua ho to) server-side save fallback
    let serverOk = false;
    let autoReplySent = false;
    try {
      const r = await functions.post('support-reply', {
        action: 'new-ticket',
        row_id: rowId || undefined,
        category,
        subject,
        message,
        email: email || undefined
      });
      serverOk = !!r?.ok;
      if (r?.row_id) rowId = Number(r.row_id);
      autoReplySent = !!r?.autoReply?.sent;
    } catch (error) {
      if (!insertError) insertError = String((error as Error)?.message || error).slice(0, 160);
    }

    if (!rowId && !serverOk) {
      console.error('Submit error:', insertError);
      toast({
        title: 'Error',
        description: insertError ? `Ticket save nahi hua: ${insertError}` : 'Failed to submit ticket — thodi der baad try karein',
        variant: 'destructive'
      });
      setSubmitting(false);
      return;
    }

    toast({
      title: 'Ticket Submitted!',
      description: ticketSubmitToast(autoReplySent, email)
    });
    setSubmitted(true);

    // Refresh tickets - filter by user
    try {
      const data = await db.query('support_tickets', {
        _created_by: `eq.${userId}`,
        order: '_created_at.desc'
      });
      setTickets(data || []);
    } catch { /* list optional */ }

    setTimeout(() => {
      setSubject('');
      setMessage('');
      setCategory('');
      setSubmitted(false);
    }, 3000);
    setSubmitting(false);
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Help & Support</h1>
          <p className="text-gray-400">Get help with your account and releases</p>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <Card className="glass-morphism border-white/10 hover:bg-white/5 transition-colors cursor-pointer">
            <CardContent className="p-6 text-center">
              <div className="w-14 h-14 rounded-xl bg-purple-500/20 flex items-center justify-center mx-auto mb-4">
                <MessageCircle className="w-7 h-7 text-purple-400" />
              </div>
              <h3 className="font-bold text-white mb-1">WhatsApp</h3>
              <p className="text-sm text-gray-400">Quick support via WhatsApp</p>
              <p className="text-xs text-green-400 mt-2">● Available</p>
            </CardContent>
          </Card>

          <a href="mailto:rbstudiosmusic@proton.me">
            <Card className="glass-morphism border-white/10 hover:bg-white/5 transition-colors cursor-pointer">
              <CardContent className="p-6 text-center">
                <div className="w-14 h-14 rounded-xl bg-pink-500/20 flex items-center justify-center mx-auto mb-4">
                  <Mail className="w-7 h-7 text-pink-400" />
                </div>
                <h3 className="font-bold text-white mb-1">Email Support</h3>
                <p className="text-sm text-gray-400">rbstudiosmusic@proton.me</p>
                <p className="text-xs text-gray-500 mt-2">Response within 24h</p>
              </CardContent>
            </Card>
          </a>

          <Card className="glass-morphism border-white/10 hover:bg-white/5 transition-colors cursor-pointer">
            <CardContent className="p-6 text-center">
              <div className="w-14 h-14 rounded-xl bg-blue-500/20 flex items-center justify-center mx-auto mb-4">
                <Phone className="w-7 h-7 text-blue-400" />
              </div>
              <h3 className="font-bold text-white mb-1">Phone Support</h3>
              <p className="text-sm text-gray-400">Call us directly</p>
              <p className="text-xs text-gray-500 mt-2">Mon-Fri, 10AM-6PM IST</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card className="glass-morphism border-white/10">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <HelpCircle className="w-5 h-5" />
                Submit a Ticket
              </CardTitle>
            </CardHeader>
            <CardContent>
              {submitted ? (
                <div className="text-center py-12">
                  <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-white mb-2">Ticket Submitted!</h3>
                  <p className="text-gray-400" data-testid="support-submitted-note">Hum jawab {myEmail || 'aapke email'} par 24 ghante ke andar bhejenge.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Category</Label>
                    <div className="grid grid-cols-2 gap-2">
                      {categories.map((cat) => (
                        <button key={cat.value} type="button" onClick={() => setCategory(cat.value)}
                          className={`p-3 rounded-lg border text-left flex items-center gap-2 transition-colors ${
                            category === cat.value ? 'bg-purple-500/20 border-purple-500 text-white' : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/30'
                          }`}>
                          <cat.icon className="w-4 h-4" />
                          {cat.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="subject">Subject</Label>
                    <Input id="subject" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Brief description of your issue" className="bg-white/5 border-white/10" required />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="message">Message</Label>
                    <Textarea id="message" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Describe your issue in detail..." className="bg-white/5 border-white/10 min-h-32" required />
                  </div>

                  <Button type="submit" className="w-full bg-gradient-to-r from-purple-600 to-pink-600" disabled={submitting} data-testid="support-submit-btn">
                    {submitting ? <><Clock className="w-4 h-4 mr-2 animate-spin" />Submitting...</> : <><Send className="w-4 h-4 mr-2" />Submit Ticket</>}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>

          <Card className="glass-morphism border-white/10">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <FileQuestion className="w-5 h-5" />
                Frequently Asked Questions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {faqs.map((faq, index) => (
                <div key={`faq-${index}-${faq.question.slice(0, 20)}`} className="p-4 rounded-lg bg-white/5 border border-white/10">
                  <h4 className="font-medium text-white mb-2">{faq.question}</h4>
                  <p className="text-sm text-gray-400">{faq.answer}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {tickets.length > 0 && (
          <Card className="glass-morphism border-white/10">
            <CardHeader>
              <CardTitle className="text-white">Your Recent Tickets</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {tickets.slice(0, 5).map((ticket) => {
                  const answered = ticket.status === 'answered';
                  return (
                  <div key={ticket._row_id} className="p-4 rounded-xl bg-white/5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-white font-medium">{ticket.subject}</p>
                        <p className="text-sm text-gray-400">{ticket.category} • {formatDate(ticket._created_at)}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium flex-shrink-0 ${
                        ticket.status === 'resolved' ? 'bg-green-500/20 text-green-400' :
                        answered ? 'bg-blue-500/20 text-blue-300' :
                        ticket.status === 'open' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-blue-500/20 text-blue-400'
                      }`} data-testid={answered ? 'artist-ticket-answered' : undefined}>
                        {ticket.status.charAt(0).toUpperCase() + ticket.status.slice(1)}
                      </span>
                    </div>
                    {ticket.admin_reply && (
                      <div className="mt-3 p-3 rounded-lg bg-blue-500/10 border border-blue-500/30" data-testid="artist-ticket-reply">
                        <p className="text-[10px] uppercase tracking-wide text-blue-300 mb-1">💬 Studio ka jawab</p>
                        <p className="text-sm text-blue-100">{ticket.admin_reply}</p>
                        {ticket.reply_email_sent ? (
                          <p className="text-[10px] text-gray-500 mt-2">Ye jawab aapke email par bhi bheja gaya hai 📧</p>
                        ) : null}
                      </div>
                    )}
                  </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Support;
