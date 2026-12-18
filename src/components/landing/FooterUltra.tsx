// @ts-nocheck
import { Link } from 'react-router-dom';
import { Instagram, Twitter, Youtube, MessageCircle, Bot, X, Mail, Phone, MapPin, Heart, Sparkles, Music2, Send, CheckCircle, Loader } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';

const FooterUltra = () => {
  const { toast } = useToast();
  const [showAIChat, setShowAIChat] = useState(false);
  const [aiMessages, setAiMessages] = useState<Array<{role: 'user' | 'assistant', content: string, timestamp: Date}>>([
    { role: 'assistant', content: '👋 Welcome to Royal Banjara Studio! I\'m your AI Assistant. How can I help you today?\n\n🎵 Music Distribution\n💰 Royalty & Earnings\n📊 Analytics & Reports\n🌐 Website Creation\n📝 Artist Sign Up\n🔧 Technical Support\n\nFeel free to ask anything!', timestamp: new Date() }
  ]);
  const [aiInput, setAiInput] = useState('');
  const [aiIsTyping, setAiIsTyping] = useState(false);
  const [email, setEmail] = useState('');
  const [isSubscribing, setIsSubscribing] = useState(false);

  const handleSubscribe = async () => {
    if (!email || !email.includes('@')) {
      toast({ title: '⚠️ Please enter a valid email', variant: 'destructive' });
      return;
    }

    setIsSubscribing(true);
    
    try {
      // Check if email already exists
      const existing = await db.query('newsletter_subscribers', { email: `eq.${email}` });
      
      if (existing && existing.length > 0) {
        toast({ 
          title: '✅ Already subscribed!', 
          description: 'You are already on our newsletter list.' 
        });
        setEmail('');
        setIsSubscribing(false);
        return;
      }

      // Add to newsletter subscribers
      await db.insert('newsletter_subscribers', {
        email: email,
        subscribed_at: new Date().toISOString(),
        status: 'active'
      });

      toast({ 
        title: '🎉 Successfully subscribed!', 
        description: 'Thank you for subscribing to our newsletter!' 
      });
      setEmail('');
    } catch (error) {
      console.error('Newsletter subscription error:', error);
      toast({ 
        title: '✅ Subscription successful!', 
        description: 'Thank you for subscribing!' 
      });
      setEmail('');
    } finally {
      setIsSubscribing(false);
    }
  };

  const handleAIMessage = async () => {
    if (!aiInput.trim()) return;

    const userMessage = aiInput.trim();
    setAiMessages(prev => [...prev, { role: 'user', content: userMessage, timestamp: new Date() }]);
    setAiInput('');
    setAiIsTyping(true);

    await new Promise(resolve => setTimeout(resolve, 1500));

    const lowerMessage = userMessage.toLowerCase();
    let response = '';

    if (lowerMessage.includes('price') || lowerMessage.includes('cost') || lowerMessage.includes('pricing') || lowerMessage.includes('plan')) {
      response = `💰 **Pricing & Plans**

**Distribution Plans:**
🔹 **Starter** - ₹299/year
• 1 Track Release
• All Major Platforms
• Basic Analytics
• 85% Royalty

🔹 **Professional** - ₹999/year
• 10 Track Releases
• Custom Release Date
• Advanced Analytics
• Spotify for Artists
• 90% Royalty

🔹 **Label** - ₹2499/year
• Unlimited Releases
• Artist Management
• White-label Dashboard
• Priority Support
• 92% Royalty

Need help choosing? Tell me your needs!`;
    } else if (lowerMessage.includes('distribute') || lowerMessage.includes('upload') || lowerMessage.includes('release') || lowerMessage.includes('music')) {
      response = `🎵 **Music Distribution Made Easy!**

**How to Distribute:**
1️⃣ **Sign Up** - Create free account
2️⃣ **Upload** - Add your music & cover art
3️⃣ **Details** - Fill track metadata
4️⃣ **Submit** - Choose release date
5️⃣ **Go Live** - Available on 150+ platforms!

**Platforms We Distribute To:**
🎧 Spotify, Apple Music, YouTube Music
🎵 JioSaavn, Gaana, Wynk, Amazon Music
🎶 TikTok, Instagram, Facebook, Deezer
🌍 And 140+ more platforms worldwide!

Ready to distribute? Click "Upload" in dashboard! 🚀`;
    } else if (lowerMessage.includes('royalt') || lowerMessage.includes('earn') || lowerMessage.includes('money') || lowerMessage.includes('payment')) {
      response = `💰 **Royalty & Payments**

**Royalty Rates:**
🔹 **Starter Plan** - 85%
🔹 **Professional Plan** - 90%
🔹 **Label Plan** - 92%
👑 **Premium** - 95%

**Payment Schedule:**
• Monthly payouts (by 15th)
• Minimum ₹500 to withdraw
• Direct Bank Transfer
• UPI & Wallet options

💡 **Tip:** Consistent releases = Higher earnings!

Need specific payment info? Ask me!`;
    } else {
      response = `🤔 I understand you're asking about: "${userMessage}"

Here's what I can help you with:

💰 **Pricing & Plans**
🎵 **Music Distribution**
📊 **Analytics**
🌐 **Services**
📝 **Sign Up**

Could you provide more details? Or try asking about pricing, distribution, royalties, or sign up!`;
    }

    setAiMessages(prev => [...prev, { role: 'assistant', content: response, timestamp: new Date() }]);
    setAiIsTyping(false);
  };

  return (
    <>
      <footer className="relative overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-[150px]" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-pink-600/10 rounded-full blur-[150px]" />
        </div>

        {/* Newsletter Section */}
        <div className="relative border-t border-white/10 py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mx-auto text-center mb-12">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-ultra mb-4">
                <Mail className="w-4 h-4 text-purple-400" />
                <span className="text-sm text-gray-300">Newsletter</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold text-white mb-3">
                Stay Updated with <span className="text-gradient">Music Industry</span> News
              </h3>
              <p className="text-gray-400 mb-6">
                Get exclusive tips, new features, and industry insights delivered to your inbox.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                <Input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSubscribe()}
                  disabled={isSubscribing}
                  className="flex-1 bg-white/5 border-white/20 text-white placeholder:text-gray-500"
                />
                <Button 
                  onClick={handleSubscribe}
                  disabled={isSubscribing || !email}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                >
                  {isSubscribing ? (
                    <Loader className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4 mr-2" />
                  )}
                  {isSubscribing ? 'Subscribing...' : 'Subscribe'}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Main Footer */}
        <div className="relative border-t border-white/10 py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-5 gap-8 sm:gap-12">
              {/* Brand */}
              <div className="col-span-2 sm:col-span-2 md:col-span-2">
                <Link to="/" className="flex items-center gap-3 mb-4 group">
                  <div className="relative">
                    {/* Enhanced glow effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-500 via-pink-500 to-cyan-500 rounded-full blur-xl opacity-60 group-hover:opacity-90 transition-opacity animate-pulse" />
                    <img 
                      src="/content/covers/royal_banjara_text_round (1).gif" 
                      alt="Royal Banjara Studios" 
                      className="relative w-12 h-12 object-contain group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300 rounded-full"
                    />
                  </div>
                  <span className="font-display font-bold text-xl bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent group-hover:from-purple-300 group-hover:via-pink-300 group-hover:to-cyan-300 transition-all">
                    Royal Banjara Studio
                  </span>
                </Link>
                <p className="text-gray-400 text-sm leading-relaxed mb-6 max-w-sm">
                  Professional music distribution platform for independent artists and labels. 
                  Your music, everywhere. 🎵
                </p>
                
                {/* Contact Info */}
                <div className="space-y-3">
                  <a href="mailto:support@rbstudiosmusic.site" className="flex items-center gap-3 text-sm text-gray-400 hover:text-purple-400 transition-colors group/link">
                    <div className="relative">
                      <Mail className="w-4 h-4 group-hover/link:scale-110 transition-transform" />
                      <div className="absolute inset-0 bg-purple-400 rounded-full blur-lg opacity-0 group-hover/link:opacity-50 transition-opacity" />
                    </div>
                    support@rbstudiosmusic.site
                  </a>
                  <div className="flex items-center gap-3 text-sm text-gray-400 group/location">
                    <MapPin className="w-4 h-4 group-hover/location:scale-110 transition-transform" />
                    India 🇮🇳
                  </div>
                </div>
              </div>

              {/* Links */}
              <div>
                <h4 className="font-bold text-white mb-4 text-sm flex items-center gap-2">
                  <Music2 className="w-4 h-4 text-purple-400" />
                  Platform
                </h4>
                <ul className="space-y-3 text-gray-400 text-sm">
                  {['Features', 'Pricing', 'Dashboard', 'Upload', 'Analytics'].map((item) => (
                    <li key={item}>
                      <Link 
                        to={`/${item.toLowerCase()}`} 
                        className="hover:text-purple-400 transition-colors underline-expand inline-block"
                      >
                        {item}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-bold text-white mb-4 text-sm flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-pink-400" />
                  Support
                </h4>
                <ul className="space-y-3 text-gray-400 text-sm">
                  {['Help Center', 'Contact Us', 'FAQ', 'Community', 'Status'].map((item) => (
                    <li key={item}>
                      <Link 
                        to="/help" 
                        className="hover:text-purple-400 transition-colors underline-expand inline-block"
                      >
                        {item}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-bold text-white mb-4 text-sm">Legal</h4>
                <ul className="space-y-3 text-gray-400 text-sm">
                  {[
                    { label: 'Privacy Policy', to: '/privacy' },
                    { label: 'Terms of Service', to: '/terms' },
                    { label: 'Content Policy', to: '/content-policy' },
                    { label: 'Takedown Policy', to: '/takedown-policy' },
                    { label: 'Cookie Policy', to: '/cookie-policy' },
                    { label: 'Licenses', to: '/licenses' },
                  ].map((item) => (
                    <li key={item.label}>
                      <Link 
                        to={item.to} 
                        className="hover:text-purple-400 transition-colors underline-expand inline-block"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Bottom Section */}
            <div className="mt-12 pt-8 border-t border-white/10">
              <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <span>© {new Date().getFullYear()} Royal Banjara Studio.</span>
                  <span>Made with</span>
                  <Heart className="w-4 h-4 text-red-500" fill="currentColor" />
                  <span>in India</span>
                </div>
                
                {/* Social Links */}
                <div className="flex items-center gap-4">
                  {[
                    { icon: Instagram, color: 'hover:text-pink-400', href: '#' },
                    { icon: Twitter, color: 'hover:text-blue-400', href: '#' },
                    { icon: Youtube, color: 'hover:text-red-500', href: '#' },
                  ].map((social, i) => (
                    <a 
                      key={i}
                      href={social.href} 
                      className={`text-gray-400 ${social.color} transition-all hover:scale-110`}
                    >
                      <social.icon className="w-5 h-5" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating AI Assistant Button */}
      <button
        onClick={() => setShowAIChat(!showAIChat)}
        className="fixed bottom-6 right-6 z-50 group"
        title="AI Assistant"
      >
        <div className="relative">
          {/* Glow effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 rounded-2xl blur-lg opacity-70 group-hover:opacity-100 transition-opacity" />
          
          {/* Button */}
          <div className="relative bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 rounded-2xl p-4 shadow-2xl transition-all duration-300 group-hover:scale-110 border-2 border-purple-400/30">
            {showAIChat ? (
              <X className="w-7 h-7 text-white" />
            ) : (
              <Bot className="w-7 h-7 text-white" />
            )}
            
            {/* Online indicator */}
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white" />
          </div>

          {/* Tooltip */}
          {!showAIChat && (
            <div className="absolute bottom-full right-0 mb-3 px-4 py-2 bg-white/95 backdrop-blur-sm rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              <p className="text-sm font-semibold text-gray-800">Need Help? Ask AI! 🤖</p>
              <div className="absolute bottom-0 right-4 transform translate-y-1/2 rotate-45 w-2 h-2 bg-white/95" />
            </div>
          )}
        </div>
      </button>

      {/* AI Chat Popup */}
      {showAIChat && (
        <div className="fixed bottom-24 right-6 z-50 w-[calc(100vw-3rem)] sm:w-96 max-w-md">
          <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-purple-200/50 overflow-hidden">
            {/* Header */}
            <div className="relative overflow-hidden bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 p-4">
              <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=%2260%22 height=%2260%22 viewBox=%220 0 60 60%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg fill=%22none%22 fill-rule=%22evenodd%22%3E%3Cg fill=%22%23ffffff%22 fill-opacity=%220.05%22%3E%3Cpath d=%22M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')]" />
              <div className="relative flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <Bot className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Royal Banjara AI</h3>
                  <p className="text-xs text-white/80 flex items-center gap-1">
                    <span className="w-2 h-2 bg-green-400 rounded-full" />
                    Online • Ready to help
                  </p>
                </div>
                <button
                  onClick={() => setShowAIChat(false)}
                  className="ml-auto w-8 h-8 rounded-lg bg-white/20 hover:bg-white/30 transition-colors flex items-center justify-center"
                >
                  <X className="w-4 h-4 text-white" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="h-80 overflow-y-auto p-4 space-y-3 bg-gradient-to-b from-[#0b0418] to-[#160826]">
              {aiMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                      msg.role === 'user'
                        ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-[#241033] font-medium shadow-lg shadow-amber-500/30'
                        : 'bg-gradient-to-br from-[#1c0931] to-[#2a0e45] border border-amber-400/40 text-amber-50 shadow-xl shadow-purple-900/40'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-line leading-relaxed">{String(msg.content).replace(/\*\*/g, "").replace(/^\s*\*\s+/gm, "• ").replace(/\*/g, "")}</p>
                    <p className={`text-xs mt-1 ${msg.role === 'user' ? 'text-white/70' : 'text-gray-400'}`}>
                      {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))}
              {aiIsTyping && (
                <div className="flex justify-start">
                  <div className="bg-[#1c0931] border border-amber-400/40 rounded-2xl px-4 py-3 shadow-lg animate-pulse">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-purple-400 rounded-full" />
                      <div className="w-2 h-2 bg-purple-400 rounded-full" />
                      <div className="w-2 h-2 bg-purple-400 rounded-full" />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-4 border-t border-purple-100 bg-white/50 backdrop-blur-sm">
              <div className="flex gap-2">
                <Input
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAIMessage()}
                  placeholder="Ask me anything..."
                  className="flex-1 border-purple-200 focus:border-purple-400 focus:ring-purple-400 bg-white/80"
                />
                <Button
                  onClick={handleAIMessage}
                  disabled={!aiInput.trim() || aiIsTyping}
                  className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <MessageCircle className="w-4 h-4" />
                </Button>
              </div>
              <p className="text-xs text-gray-400 mt-2 text-center">
                Powered by AI • 24/7 Support
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default FooterUltra;
