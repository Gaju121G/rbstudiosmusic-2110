// @ts-nocheck
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Mail, Send, ExternalLink, Smartphone, Copy, Check, 
  Sparkles, Zap, Globe, ArrowRight, MessageSquare,
  Inbox, Chrome, Apple, Phone, QrCode, Link2, Share2,
  AlertCircle, CheckCircle, XCircle
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface GmailEmailSenderProps {
  recipientEmail: string;
  recipientName: string;
  subject: string;
  body: string;
  onClose: () => void;
  isOpen: boolean;
}

export default function GmailEmailSender({
  recipientEmail,
  recipientName,
  subject,
  body,
  onClose,
  isOpen
}: GmailEmailSenderProps) {
  const { toast } = useToast();
  const [copied, setCopied] = useState<string | null>(null);

  const encodedSubject = encodeURIComponent(subject);
  const encodedBody = encodeURIComponent(body);

  // Different email app URLs
  const gmailWebUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${recipientEmail}&su=${encodedSubject}&body=${encodedBody}`;
  const gmailAppUrl = `googlegmail:///co?to=${recipientEmail}&subject=${encodedSubject}&body=${encodedBody}`;
  const mailtoUrl = `mailto:${recipientEmail}?subject=${encodedSubject}&body=${encodedBody}`;
  const outlookUrl = `https://outlook.live.com/mail/0/deeplink/compose?to=${recipientEmail}&subject=${encodedSubject}&body=${encodedBody}`;
  const yahooUrl = `https://compose.mail.yahoo.com/?to=${recipientEmail}&subject=${encodedSubject}&body=${encodedBody}`;

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(type);
      toast({ title: '✅ Copied!', description: `${type} copied to clipboard` });
      setTimeout(() => setCopied(null), 2000);
    } catch (error) {
      toast({ title: 'Copy failed', variant: 'destructive' });
    }
  };

  const openEmailApp = (url: string, appName: string) => {
    window.open(url, '_blank');
    toast({
      title: `📧 Opening ${appName}`,
      description: 'Compose your email and send!'
    });
  };

  const emailApps = [
    {
      name: 'Gmail Web',
      icon: Mail,
      url: gmailWebUrl,
      color: 'from-red-500 to-red-600',
      description: 'Open in Gmail browser',
      badge: '🌐 Web'
    },
    {
      name: 'Gmail App',
      icon: Smartphone,
      url: gmailAppUrl,
      color: 'from-red-500 to-pink-500',
      description: 'Open in Gmail mobile app',
      badge: '📱 Mobile'
    },
    {
      name: 'Default Email',
      icon: Inbox,
      url: mailtoUrl,
      color: 'from-blue-500 to-cyan-500',
      description: 'Open default email client',
      badge: '💻 Default'
    },
    {
      name: 'Outlook',
      icon: Mail,
      url: outlookUrl,
      color: 'from-blue-600 to-blue-700',
      description: 'Open in Outlook web',
      badge: '📮 Outlook'
    },
    {
      name: 'Yahoo Mail',
      icon: Mail,
      url: yahooUrl,
      color: 'from-purple-500 to-purple-600',
      description: 'Open in Yahoo Mail',
      badge: '📬 Yahoo'
    }
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900 border-purple-500/30 max-h-[90vh] overflow-hidden">
        <DialogHeader className="border-b border-purple-500/20 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-gradient-to-br from-red-500 to-pink-600 shadow-xl shadow-red-500/30 animate-pulse">
              <Mail className="w-8 h-8 text-white" />
            </div>
            <div>
              <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-red-400 via-pink-400 to-purple-400 bg-clip-text text-transparent flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-yellow-400 animate-pulse" />
                Send Email via App
              </DialogTitle>
              <DialogDescription className="text-gray-400">
                Choose your preferred email app to send this message
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh] pr-4">
          <div className="space-y-6 py-4">
            {/* Recipient Info Card */}
            <Card className="bg-gradient-to-r from-blue-500/10 via-cyan-500/10 to-purple-500/10 border-blue-500/30">
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                    <span className="text-xl font-bold text-white">
                      {recipientName.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-white">{recipientName}</p>
                    <p className="text-sm text-gray-400 flex items-center gap-2">
                      <Mail className="w-3 h-3" />
                      {recipientEmail}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(recipientEmail, 'Email')}
                    className="border-white/20"
                  >
                    {copied === 'Email' ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Subject Preview */}
            <div className="space-y-2">
              <Label className="text-gray-300 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-purple-400" />
                Subject
              </Label>
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                <p className="text-white text-sm truncate flex-1">{subject}</p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(subject, 'Subject')}
                  className="ml-2"
                >
                  {copied === 'Subject' ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
            </div>

            {/* Body Preview */}
            <div className="space-y-2">
              <Label className="text-gray-300 flex items-center gap-2">
                <Mail className="w-4 h-4 text-cyan-400" />
                Message Preview
              </Label>
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 max-h-32 overflow-y-auto">
                <pre className="text-white text-xs whitespace-pre-wrap font-sans">{body.substring(0, 300)}...</pre>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyToClipboard(body, 'Body')}
                className="border-white/20 w-full"
              >
                {copied === 'Body' ? <Check className="w-4 h-4 text-green-400 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
                Copy Full Message
              </Button>
            </div>

            {/* Email App Options */}
            <div className="space-y-3">
              <Label className="text-gray-300 flex items-center gap-2">
                <Zap className="w-4 h-4 text-yellow-400 animate-pulse" />
                Choose Email App
              </Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {emailApps.map((app, idx) => {
                  const Icon = app.icon;
                  return (
                    <button
                      key={idx}
                      onClick={() => openEmailApp(app.url, app.name)}
                      className={`group relative overflow-hidden p-4 rounded-xl bg-gradient-to-br ${app.color} hover:scale-105 transition-all duration-300 text-left shadow-lg`}
                    >
                      <div className="absolute top-0 right-0 bg-white/10 px-2 py-1 rounded-bl-lg text-xs text-white/80">
                        {app.badge}
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                          <Icon className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <p className="font-semibold text-white">{app.name}</p>
                          <p className="text-xs text-white/70">{app.description}</p>
                        </div>
                        <ExternalLink className="w-5 h-5 text-white/50 ml-auto group-hover:text-white transition-colors" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Actions */}
            <Card className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 border-green-500/30">
              <CardContent className="p-4">
                <div className="flex items-center gap-3 mb-3">
                  <CheckCircle className="w-5 h-5 text-green-400" />
                  <p className="font-medium text-white">Quick Copy Options</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(`To: ${recipientEmail}\nSubject: ${subject}\n\n${body}`, 'All')}
                    className="border-green-500/30 hover:bg-green-500/20"
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    Copy All
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (navigator.share) {
                        navigator.share({
                          title: subject,
                          text: body,
                        });
                      } else {
                        copyToClipboard(body, 'Message');
                      }
                    }}
                    className="border-blue-500/30 hover:bg-blue-500/20"
                  >
                    <Share2 className="w-4 h-4 mr-2" />
                    Share
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Info Note */}
            <div className="flex items-start gap-3 p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/30">
              <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-gray-300">
                <p className="font-medium text-yellow-400 mb-1">Note:</p>
                <p>Gmail Web & Mobile app options work best. If one doesn't work, try another option or copy the message and paste manually.</p>
              </div>
            </div>
          </div>
        </ScrollArea>

        <DialogFooter className="border-t border-purple-500/20 pt-4 gap-2">
          <Button variant="outline" onClick={onClose} className="border-white/20">
            Close
          </Button>
          <Button 
            onClick={() => openEmailApp(gmailWebUrl, 'Gmail')}
            className="bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 shadow-lg shadow-red-500/30"
          >
            <Mail className="w-4 h-4 mr-2" />
            Open Gmail Now
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
