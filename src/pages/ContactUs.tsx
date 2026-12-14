// @ts-nocheck
import React, { useState } from 'react';
import { 
  Mail, Phone, MessageSquare, MapPin, Send, Clock, Users, 
  HelpCircle, CheckCircle, AlertCircle
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

const ContactUs = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || !formData.subject || !formData.message) {
      toast.error('Please fill in all fields');
      return;
    }

    // Simulate form submission
    toast.success('Message sent successfully! We\'ll get back to you within 24 hours.');
    setSubmitted(true);
    setFormData({ name: '', email: '', subject: '', message: '' });
    
    setTimeout(() => setSubmitted(false), 5000);
  };

  const contactInfo = [
    {
      icon: Mail,
      title: 'Email Us',
      details: ['support@rbstudiosmusic.site', 'artists@rbstudiosmusic.site'],
      color: 'blue',
      description: 'For general inquiries and support'
    },
    {
      icon: Phone,
      title: 'Call Us',
      details: ['+91 98765 43210', '+91 98765 43211'],
      color: 'green',
      description: 'Mon-Fri, 9:00 AM - 6:00 PM IST'
    },
    {
      icon: MapPin,
      title: 'Visit Us',
      details: ['Royal Banjara Studio HQ', 'Mumbai, Maharashtra, India'],
      color: 'purple',
      description: 'By appointment only'
    },
    {
      icon: MessageSquare,
      title: 'Live Chat',
      details: ['Available 24/7', 'Average response: 5 minutes'],
      color: 'pink',
      description: 'Get instant help'
    },
  ];

  const teamMembers = [
    {
      name: 'Artist Support Team',
      role: 'Distribution & Uploads',
      email: 'artists@rbstudiosmusic.site',
      icon: Users,
      color: 'blue'
    },
    {
      name: 'Technical Support',
      role: 'Technical Issues & Bugs',
      email: 'tech@rbstudiosmusic.site',
      icon: HelpCircle,
      color: 'purple'
    },
    {
      name: 'Payment Team',
      role: 'Royalties & Withdrawals',
      email: 'payments@rbstudiosmusic.site',
      icon: CheckCircle,
      color: 'green'
    },
    {
      name: 'Legal Team',
      role: 'Copyright & Takedowns',
      email: 'legal@rbstudiosmusic.site',
      icon: AlertCircle,
      color: 'red'
    },
  ];

  const faqItems = [
    {
      question: 'How quickly will you respond?',
      answer: 'Email: Within 24 hours | Phone: Immediate | Live Chat: 5 minutes'
    },
    {
      question: 'What information should I include?',
      answer: 'Your account email, issue description, and any relevant screenshots or files'
    },
    {
      question: 'Can I schedule a call?',
      answer: 'Yes! Premium users can schedule dedicated support calls through the dashboard'
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-black">
      {/* Header */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 animate-gradient-x" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.1),transparent)]" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center animate-float">
                <MessageSquare className="w-10 h-10 text-white" />
              </div>
            </div>
            <h1 className="text-4xl sm:text-5xl font-display font-bold text-white mb-4 animate-fade-in">
              Contact Us
            </h1>
            <p className="text-xl text-white/80 max-w-2xl mx-auto">
              Get in touch with our team. We're here to help you succeed!
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Contact Info Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {contactInfo.map((info, index) => (
            <Card
              key={index}
              className="glass-morphism border-white/10 hover:border-white/20 transition-all duration-300 hover:scale-[1.02] animate-slideIn"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <CardContent className="p-6 text-center">
                <div className={`w-14 h-14 mx-auto rounded-xl bg-gradient-to-br from-${info.color}-500/30 to-${info.color}-600/20 flex items-center justify-center mb-4`}>
                  <info.icon className={`w-7 h-7 text-${info.color}-400`} />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{info.title}</h3>
                {info.details.map((detail, i) => (
                  <p key={i} className="text-gray-300 text-sm">{detail}</p>
                ))}
                <p className="text-gray-500 text-xs mt-3">{info.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Contact Form & Team */}
        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          {/* Contact Form */}
          <Card className="glass-morphism border-white/10">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <Send className="w-6 h-6 text-blue-400" />
                Send us a Message
              </h2>
              
              {submitted ? (
                <div className="text-center py-12">
                  <CheckCircle className="w-20 h-20 text-green-400 mx-auto mb-4 animate-bounce" />
                  <h3 className="text-2xl font-bold text-white mb-2">Message Sent!</h3>
                  <p className="text-gray-400">We'll get back to you within 24 hours.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label className="text-sm text-gray-400 mb-2 block">Your Name *</label>
                    <Input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="John Doe"
                      className="bg-white/5 border-white/10"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="text-sm text-gray-400 mb-2 block">Email Address *</label>
                    <Input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="john@example.com"
                      className="bg-white/5 border-white/10"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="text-sm text-gray-400 mb-2 block">Subject *</label>
                    <Input
                      type="text"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      placeholder="How can we help?"
                      className="bg-white/5 border-white/10"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="text-sm text-gray-400 mb-2 block">Message *</label>
                    <Textarea
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Tell us more about your inquiry..."
                      rows={6}
                      className="bg-white/5 border-white/10 resize-none"
                      required
                    />
                  </div>
                  
                  <Button
                    type="submit"
                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Send Message
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>

          {/* Team Contacts */}
          <div className="space-y-6">
            <Card className="glass-morphism border-white/10">
              <CardContent className="p-6">
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                  <Users className="w-6 h-6 text-purple-400" />
                  Contact by Department
                </h2>
                <div className="space-y-4">
                  {teamMembers.map((member, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-4 p-4 bg-white/5 hover:bg-white/10 rounded-xl transition-colors"
                    >
                      <div className={`w-10 h-10 rounded-lg bg-gradient-to-br from-${member.color}-500/30 to-${member.color}-600/20 flex items-center justify-center flex-shrink-0`}>
                        <member.icon className={`w-5 h-5 text-${member.color}-400`} />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-white font-medium">{member.name}</h3>
                        <p className="text-gray-400 text-sm">{member.role}</p>
                        <p className="text-blue-400 text-sm mt-1">{member.email}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Quick FAQ */}
            <Card className="glass-morphism border-white/10">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-yellow-400" />
                  Quick Info
                </h3>
                <div className="space-y-3">
                  {faqItems.map((item, index) => (
                    <div key={index} className="p-3 bg-white/5 rounded-lg">
                      <p className="text-white text-sm font-medium mb-1">{item.question}</p>
                      <p className="text-gray-400 text-xs">{item.answer}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Office Hours & Location */}
        <Card className="glass-morphism border-white/10">
          <CardContent className="p-8">
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-3">
                  <Clock className="w-6 h-6 text-green-400" />
                  Business Hours
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                    <span className="text-gray-400">Monday - Friday</span>
                    <span className="text-white font-medium">9:00 AM - 6:00 PM</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                    <span className="text-gray-400">Saturday</span>
                    <span className="text-white font-medium">10:00 AM - 4:00 PM</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                    <span className="text-gray-400">Sunday</span>
                    <span className="text-gray-500">Closed</span>
                  </div>
                </div>
                <div className="mt-4 p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
                  <p className="text-green-400 text-sm flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    Live chat support available 24/7
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-3">
                  <MapPin className="w-6 h-6 text-red-400" />
                  Our Location
                </h3>
                <div className="space-y-4">
                  <div className="p-4 bg-white/5 rounded-lg">
                    <p className="text-white font-medium mb-2">Royal Banjara Studio Headquarters</p>
                    <p className="text-gray-400 text-sm">
                      123 Music Lane, Andheri West<br />
                      Mumbai, Maharashtra 400058<br />
                      India
                    </p>
                  </div>
                  <div className="p-4 bg-white/5 rounded-lg">
                    <p className="text-gray-400 text-sm mb-2">For courier/postal mail:</p>
                    <p className="text-white text-sm">
                      Royal Banjara Studio Pvt Ltd<br />
                      PO Box 45678, Mumbai 400001
                    </p>
                  </div>
                  <Button className="w-full bg-gradient-to-r from-blue-600 to-purple-600">
                    <MapPin className="w-4 h-4 mr-2" />
                    Get Directions
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ContactUs;
