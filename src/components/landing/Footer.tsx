// @ts-nocheck
import { Link } from 'react-router-dom';
import { Instagram, Twitter, Youtube, MessageCircle, Bot, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const Footer = () => {
  const [showAIChat, setShowAIChat] = useState(false);
  const [aiMessages, setAiMessages] = useState<Array<{role: 'user' | 'assistant', content: string, timestamp: Date}>>([
    { role: 'assistant', content: '👋 Welcome to Royal Banjara Studio! I\'m your AI Assistant. How can I help you today?\n\n🎵 Music Distribution\n💰 Royalty & Earnings\n📊 Analytics & Reports\n🌐 Website Creation\n📝 Artist Sign Up\n🔧 Technical Support\n\nFeel free to ask anything!', timestamp: new Date() }
  ]);
  const [aiInput, setAiInput] = useState('');
  const [aiIsTyping, setAiIsTyping] = useState(false);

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

👑 **Premium Features:**
• YouTube Content ID
• TikTok Monetization
• Instagram Music
• Custom Covers
• 95% Royalty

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

**Requirements:**
• Audio: WAV/FLAC (16-bit, 44.1kHz)
• Cover: 3000x3000px JPG/PNG
• Metadata: Complete track info

**Time to Live:**
• Review: 1-3 business days
• Go Live: On your chosen date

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

**Payment Reports:**
📊 Detailed breakdown in dashboard
• Platform-wise earnings
• Stream count analysis
• Territory breakdown
• Payment history

**Tracking:**
• Real-time analytics
• Daily stream updates
• Estimated earnings
• Growth insights

💡 **Tip:** Consistent releases = Higher earnings!

Need specific payment info? Ask me!`;
    } else if (lowerMessage.includes('sign up') || lowerMessage.includes('register') || lowerMessage.includes('account') || lowerMessage.includes('create')) {
      response = `🎯 **Join Royal Banjara Studio!**

**Sign Up Steps:**
1️⃣ Click "Get Started" (top right)
2️⃣ Choose: Artist or Label
3️⃣ Fill basic info
4️⃣ Verify email
5️⃣ Start distributing!

**Account Types:**
🎤 **Artist Account**
• Upload your music
• Track your royalties
• View analytics
• Manage releases

🏢 **Label Account**
• Manage multiple artists
• Dashboard for team
• Advanced analytics
• Artist contracts

**Benefits:**
✅ Free to sign up
✅ No hidden fees
✅ Keep your rights
✅ Transparent reporting
✅ 24/7 support

Ready to start your music journey? 🚀

👉 [Click here to Sign Up](/register)`;
    } else if (lowerMessage.includes('website') || lowerMessage.includes('web')) {
      response = `🌐 **Create Your Artist Website!**

**Website Builder Features:**
✨ Drag & Drop Builder
✨ Custom Domain Support
✨ Built-in Music Player
✨ SEO Optimized
✨ Mobile Friendly
✨ Social Media Integration
✨ Analytics Dashboard
✨ Unlimited Pages

**What You Can Add:**
🎵 Music Player
📸 Photo Gallery
🎬 Videos Section
📝 Blog/News
🛒 Merch Store
📧 Contact Form
🎫 Events Calendar

**Templates:**
• Modern Artist Portfolio
• Band Website
• Music Producer Site
• Record Label Site
• DJ Portfolio

💎 **Premium Features:**
• Custom Domain (.com, .in)
• SSL Certificate
• Remove Branding
• Priority Support

Start building your website today! 🚀`;
    } else if (lowerMessage.includes('help') || lowerMessage.includes('support') || lowerMessage.includes('issue') || lowerMessage.includes('problem')) {
      response = `🔧 **How can I help you?**

I'm your AI Assistant for Royal Banjara Studio. Here's what I can do:

💰 **Financial:**
• Royalty calculations & breakdowns
• Payment status & schedules
• Earnings projections
• Pricing information

🎵 **Distribution:**
• Track submission status
• Platform availability
• Upload guidance
• Content approval

📊 **Analytics:**
• Performance metrics
• Platform comparison
• Growth insights
• Listener demographics

🎤 **Artist Management:**
• Artist sign up info
• Profile setup help
• Performance tracking
• Catalog management

🌐 **Services:**
• Website building
• Song links creation
• Promotion tips
• Contract info

🛠️ **Technical:**
• Account issues
• Dashboard navigation
• Feature explanations
• Troubleshooting

⚡ Just ask your question and I'll help!`;
    } else if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey') || lowerMessage.includes('namaste')) {
      response = `👋 **Hello! Welcome to Royal Banjara Studio!** 🎸

I'm your AI Assistant, here to help you grow your music career!

🤖 **What I can help with:**
• 💰 Royalty & Payments
• 🎵 Distribution Status
• 📊 Analytics & Insights
• 🌐 Website Building
• 📝 Artist Sign Up
• 🔧 Technical Support

💡 **Quick Tips:**
• Ask about pricing plans
• Learn how to distribute
• Check royalty info
• Get website help

What would you like to know? Just ask! 🚀`;
    } else if (lowerMessage.includes('thank') || lowerMessage.includes('thanks') || lowerMessage.includes('bye')) {
      response = `😊 You're welcome! It was great helping you!

🎵 Keep making amazing music and growing your career!

💬 Come back anytime you need help. I'm always here for you!

🚀 **Quick Links:**
• Sign Up: Click "Get Started"
• Pricing: View all plans
• Distribute: Upload your music
• Website: Create your site

🎤 Rock on! 🎸🔥`;
    } else {
      response = `🤔 I understand you're asking about: "${userMessage}"

Here's what I can help you with:

💰 **Pricing & Plans**
   • Distribution plans
   • Royalty rates
   • Payment info

🎵 **Music Distribution**
   • How to upload
   • Platform details
   • Release process

📊 **Analytics**
   • Performance tracking
   • Stream insights
   • Growth metrics

🌐 **Services**
   • Website building
   • Song links
   • Artist accounts

📝 **Sign Up**
   • Account creation
   • Artist vs Label
   • Getting started

Could you provide more details? Or try asking about pricing, distribution, royalties, or sign up!`;
    }

    setAiMessages(prev => [...prev, { role: 'assistant', content: response, timestamp: new Date() }]);
    setAiIsTyping(false);
  };

  return (
    <>
      <footer className="border-t border-white/10 py-10 sm:py-16 relative">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-6 sm:gap-12">
            {/* Brand */}
            <div className="col-span-2 sm:col-span-2 md:col-span-1">
              <Link to="/" className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
                <img 
                  src="/content/brand/rb-logo.png" 
                  alt="Royal Banjara Studios" 
                  className="w-10 sm:w-12 h-10 sm:h-12 object-contain"
                />
                <span className="font-display font-bold text-lg sm:text-xl text-white">Royal Banjara Studios</span>
              </Link>
              <p className="text-gray-400 text-xs sm:text-sm leading-relaxed">
                Professional music distribution platform for independent artists and labels.
              </p>
            </div>

            {/* Links */}
            <div>
              <h4 className="font-bold text-white mb-3 sm:mb-4 text-sm sm:text-base">Platform</h4>
              <ul className="space-y-1.5 sm:space-y-2 text-gray-400 text-xs sm:text-sm">
                <li><Link to="/features" className="hover:text-purple-400 transition-colors">Features</Link></li>
                <li><Link to="/pricing" className="hover:text-purple-400 transition-colors">Pricing</Link></li>
                <li><Link to="/dashboard" className="hover:text-purple-400 transition-colors">Dashboard</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-white mb-3 sm:mb-4 text-sm sm:text-base">Support</h4>
              <ul className="space-y-1.5 sm:space-y-2 text-gray-400 text-xs sm:text-sm">
                <li><Link to="/help" className="hover:text-purple-400 transition-colors">Help Center</Link></li>
                <li><Link to="/contact" className="hover:text-purple-400 transition-colors">Contact Us</Link></li>
                <li><Link to="/help" className="hover:text-purple-400 transition-colors">FAQ</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-white mb-3 sm:mb-4 text-sm sm:text-base">Legal</h4>
              <ul className="space-y-1.5 sm:space-y-2 text-gray-400 text-xs sm:text-sm">
                <li><Link to="/privacy" className="hover:text-purple-400 transition-colors">Privacy Policy</Link></li>
                <li><Link to="/terms" className="hover:text-purple-400 transition-colors">Terms of Service</Link></li>
                <li><Link to="/content-policy" className="hover:text-purple-400 transition-colors">Content Policy</Link></li>
                <li><Link to="/takedown-policy" className="hover:text-purple-400 transition-colors">Takedown Policy</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-8 sm:mt-12 pt-6 sm:pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-3 sm:gap-4">
            <p className="text-gray-400 text-xs sm:text-sm text-center md:text-left">
              © {new Date().getFullYear()} Royal Banjara Studio. All rights reserved.
            </p>
            <div className="flex gap-5 sm:gap-6">
              <a href="#" className="text-gray-400 hover:text-pink-400 transition-colors">
                <Instagram className="w-4 sm:w-5 h-4 sm:h-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-blue-400 transition-colors">
                <Twitter className="w-4 sm:w-5 h-4 sm:h-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-red-400 transition-colors">
                <Youtube className="w-4 sm:w-5 h-4 sm:h-5" />
              </a>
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
          <div className="absolute inset-0 bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 rounded-2xl blur-lg opacity-70 group-hover:opacity-100 transition-opacity animate-pulse-glow" />
          
          {/* Button */}
          <div className="relative bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 rounded-2xl p-4 shadow-2xl transition-all duration-300 group-hover:scale-110 border-2 border-purple-400/30">
            {showAIChat ? (
              <X className="w-7 h-7 text-white animate-bounce-gentle" />
            ) : (
              <Bot className="w-7 h-7 text-white animate-bounce-gentle" />
            )}
            
            {/* Online indicator */}
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-pulse" />
            
            {/* Sparkle effects */}
            <div className="absolute top-0 right-0 w-2 h-2 bg-white rounded-full animate-ping opacity-50" />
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
        <div className="fixed bottom-24 right-6 z-50 w-[calc(100vw-3rem)] sm:w-96 max-w-md animate-scale-in">
          <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-purple-200/50 overflow-hidden">
            {/* Header */}
            <div className="relative overflow-hidden bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 p-4">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-900/40 via-transparent to-indigo-900/40 animate-pulse-slow" />
              <div className="relative flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <Bot className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Royal Banjara AI</h3>
                  <p className="text-xs text-white/80 flex items-center gap-1">
                    <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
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
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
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
                      <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                      <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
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

export default Footer;
