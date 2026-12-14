// @ts-nocheck
import { Card, CardContent } from '@/components/ui/card';
import { 
  FileX, AlertOctagon, Music, Shield, CheckCircle, XCircle, 
  Ban, Copyright, Flag, Eye
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';

const ContentPolicy = () => {
  const lastUpdated = 'January 27, 2026';

  const prohibitedContent = [
    {
      icon: Ban,
      title: 'Strictly Prohibited Content',
      color: 'red',
      items: [
        {
          type: 'Copyright Infringement',
          description: 'Uploading content you don\'t own or have rights to distribute',
          examples: ['Unofficial remixes', 'Unauthorized covers', 'Sample-based music without clearance', 'Beat leases without proper license']
        },
        {
          type: 'Hate Speech & Discrimination',
          description: 'Content promoting hatred or violence against protected groups',
          examples: ['Racial slurs or epithets', 'Content targeting religion, caste, or gender', 'Promotion of extremist ideologies']
        },
        {
          type: 'Illegal Activities',
          description: 'Content that promotes or facilitates illegal acts',
          examples: ['Drug manufacturing or use', 'Violence or terrorist activities', 'Financial fraud or scams', 'Human trafficking']
        },
        {
          type: 'Explicit Content Without Proper Labeling',
          description: 'Adult content must be marked with explicit tag',
          examples: ['Sexual content without EXPLICIT tag', 'Violent or graphic content without warning', 'Profanity in genres that restrict it']
        }
      ]
    },
    {
      icon: AlertOctagon,
      title: 'Content That May Be Rejected',
      color: 'orange',
      items: [
        {
          type: 'Misleading Metadata',
          description: 'Providing false information about the content',
          examples: ['Fake artist names', 'Misleading song titles', 'Incorrect genre tagging', 'Fake popularity through bot streams']
        },
        {
          type: 'Poor Audio Quality',
          description: 'Audio that doesn\'t meet technical standards',
          examples: ['Low bitrate MP3 (below 320kbps)', 'Excessive clipping or distortion', 'Wrong sample rate or bit depth', 'Presence of watermarks']
        },
        {
          type: 'Inappropriate Artwork',
          description: 'Cover art that violates platform guidelines',
          examples: ['Nudity or sexual content', 'Violence or gore', 'Trademarked logos without permission', 'Celebrity images without rights', 'Political or controversial imagery']
        },
        {
          type: 'Duplicate Submissions',
          description: 'Submitting the same release multiple times',
          examples: ['Releasing identical content under different titles', 'Submitting to multiple distributors simultaneously', 'Spam submissions']
        }
      ]
    }
  ];

  const guidelines = [
    {
      icon: Music,
      title: 'Audio Quality Standards',
      color: 'blue',
      points: [
        { label: 'Format', value: 'WAV (16-bit or 24-bit) or FLAC (recommended)' },
        { label: 'Minimum', value: 'MP3 320kbps, 44.1kHz, 16-bit' },
        { label: 'Sample Rate', value: '44.1kHz or 48kHz only' },
        { label: 'File Size', value: 'Maximum 200MB per track' },
        { label: 'Duration', value: 'Minimum 30 seconds, Maximum 15 minutes' },
        { label: 'Quality', value: 'No clipping, distortion, or encoding artifacts' }
      ]
    },
    {
      icon: Eye,
      title: 'Artwork Guidelines',
      color: 'purple',
      points: [
        { label: 'Dimensions', value: '3000 x 3000 pixels minimum' },
        { label: 'Format', value: 'JPG or PNG only' },
        { label: 'File Size', value: 'Maximum 15MB' },
        { label: 'Content', value: 'No text, logos, or URLs on cover art' },
        { label: 'Quality', value: 'High resolution, no compression artifacts' },
        { label: 'Copyright', value: 'You must own or have rights to use the image' }
      ]
    },
    {
      icon: FileX,
      title: 'Metadata Requirements',
      color: 'teal',
      points: [
        { label: 'Title', value: 'Accurate song title, no misleading information' },
        { label: 'Artist Name', value: 'Primary artist name, formatted correctly' },
        { label: 'Genre', value: 'Select most appropriate genre for the music' },
        { label: 'Language', value: 'Correct language of lyrics/vocals' },
        { label: 'Featuring', value: 'List all featured artists properly' },
        { label: 'ISRC/UPC', value: 'Provide if previously assigned' }
      ]
    },
    {
      icon: Shield,
      title: 'Copyright Compliance',
      color: 'green',
      points: [
        { label: 'Ownership', value: 'You must own the sound recording copyright' },
        { label: 'Composition', value: 'You must control composition rights or have license' },
        { label: 'Samples', value: 'All samples must be cleared before submission' },
        { label: 'Covers', value: 'Mechanical license required for cover songs' },
        { label: 'Remixes', value: 'Permission from original rights holder needed' },
        { label: 'Public Domain', value: 'Verify if content is truly public domain' }
      ]
    }
  ];

  const consequences = [
    {
      icon: XCircle,
      title: 'Content Removal',
      description: 'Violating content will be removed from all platforms without notice'
    },
    {
      icon: Ban,
      title: 'Account Suspension',
      description: 'Repeated violations may result in temporary or permanent suspension'
    },
    {
      icon: Copyright,
      title: 'Legal Action',
      description: 'Copyright infringement may lead to legal consequences and liability for damages'
    },
    {
      icon: Flag,
      title: 'Flagging',
      description: 'DSPs may flag your account, affecting future releases'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-black">
      {/* Header */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-red-600 via-orange-600 to-yellow-600 animate-gradient-x" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.1),transparent)]" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center animate-float">
                <Shield className="w-10 h-10 text-white" />
              </div>
            </div>
            <h1 className="text-4xl sm:text-5xl font-display font-bold text-white mb-4 animate-fade-in">
              Content Policy
            </h1>
            <p className="text-xl text-white/80 max-w-2xl mx-auto">
              Guidelines for acceptable content and standards on our platform.
            </p>
            <Badge className="mt-6 bg-white/20 text-white border-0">
              Last Updated: {lastUpdated}
            </Badge>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Warning Banner */}
        <Card className="glass-morphism border-red-500/30 mb-8">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <AlertOctagon className="w-6 h-6 text-red-400 flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-xl font-bold text-white mb-2">Content Standards Enforcement</h2>
                <p className="text-gray-300 leading-relaxed">
                  Royal Banjara Studio maintains strict content standards to comply with platform policies and legal requirements. 
                  Content violating these policies will be rejected or removed, and accounts may be suspended for repeated violations. 
                  Please review these guidelines carefully before uploading.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Prohibited Content */}
        {prohibitedContent.map((section, sectionIndex) => (
          <Card
            key={sectionIndex}
            className="glass-morphism border-white/10 mb-6 overflow-hidden animate-slideIn"
            style={{ animationDelay: `${sectionIndex * 100}ms` }}
          >
            <div className="p-6 border-b border-white/10 bg-red-500/10">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br from-${section.color}-500/30 to-${section.color}-600/20 flex items-center justify-center`}>
                  <section.icon className={`w-6 h-6 text-${section.color}-400`} />
                </div>
                <h2 className="text-2xl font-bold text-white">{section.title}</h2>
                <Badge className="bg-red-500/20 text-red-400 border-red-500/30">
                  Zero Tolerance
                </Badge>
              </div>
            </div>
            <div className="p-6 grid md:grid-cols-2 gap-6">
              {section.items.map((item, itemIndex) => (
                <div key={itemIndex} className="p-5 bg-white/5 rounded-xl border border-red-500/20">
                  <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                    <XCircle className="w-5 h-5 text-red-400" />
                    {item.type}
                  </h3>
                  <p className="text-gray-400 text-sm mb-3">{item.description}</p>
                  <div className="space-y-1">
                    <p className="text-xs text-gray-500 font-medium">Examples:</p>
                    {item.examples.map((example, exIndex) => (
                      <p key={exIndex} className="text-gray-300 text-xs flex items-start gap-2">
                        <span className="text-red-400">✗</span>
                        {example}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        ))}

        {/* Content Guidelines */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {guidelines.map((guideline, index) => (
            <Card
              key={index}
              className="glass-morphism border-white/10 animate-slideIn"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="p-6 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg bg-gradient-to-br from-${guideline.color}-500/30 to-${guideline.color}-600/20 flex items-center justify-center`}>
                    <guideline.icon className={`w-5 h-5 text-${guideline.color}-400`} />
                  </div>
                  <h3 className="text-xl font-bold text-white">{guideline.title}</h3>
                </div>
              </div>
              <div className="p-6 space-y-3">
                {guideline.points.map((point, pointIndex) => (
                  <div key={pointIndex} className="flex justify-between items-start">
                    <span className="text-gray-400 text-sm">{point.label}:</span>
                    <span className="text-white text-sm text-right max-w-[60%]">{point.value}</span>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>

        {/* Consequences */}
        <Card className="glass-morphism border-white/10 mb-8">
          <CardContent className="p-8">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              <AlertOctagon className="w-7 h-7 text-red-400" />
              Consequences of Violations
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {consequences.map((consequence, index) => (
                <div key={index} className="text-center p-6 bg-white/5 rounded-xl border border-red-500/20">
                  <consequence.icon className="w-10 h-10 text-red-400 mx-auto mb-4" />
                  <h3 className="text-white font-bold mb-2">{consequence.title}</h3>
                  <p className="text-gray-400 text-sm">{consequence.description}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Links */}
        <div className="grid sm:grid-cols-3 gap-4 mb-8">
          <Link to="/privacy" className="glass-morphism border-white/10 hover:border-white/20 p-6 rounded-xl transition-all hover:scale-[1.02]">
            <h3 className="text-white font-medium mb-2">Privacy Policy</h3>
            <p className="text-gray-400 text-sm">How we handle your data</p>
          </Link>
          <Link to="/terms" className="glass-morphism border-white/10 hover:border-white/20 p-6 rounded-xl transition-all hover:scale-[1.02]">
            <h3 className="text-white font-medium mb-2">Terms of Service</h3>
            <p className="text-gray-400 text-sm">Service terms and conditions</p>
          </Link>
          <Link to="/contact" className="glass-morphism border-white/10 hover:border-white/20 p-6 rounded-xl transition-all hover:scale-[1.02]">
            <h3 className="text-white font-medium mb-2">Contact Us</h3>
            <p className="text-gray-400 text-sm">Get legal assistance</p>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ContentPolicy;
