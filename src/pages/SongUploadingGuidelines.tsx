// @ts-nocheck
import { Link } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Music, 
  Upload, 
  CheckCircle, 
  AlertCircle, 
  FileImage, 
  Headphones, 
  Clock, 
  Info, 
  Zap,
  Star,
  Award,
  TrendingUp,
  FolderOpen,
  ArrowRight
} from 'lucide-react';

const SongUploadingGuidelines = () => {
  const guidelines = [
    {
      icon: Upload,
      title: 'Audio File Requirements',
      color: 'blue',
      items: [
        { label: 'Format', value: 'WAV (16-bit, 44.1kHz)', status: 'required' },
        { label: 'Alternative', value: 'FLAC or high-quality MP3 (320kbps)', status: 'info' },
        { label: 'Bit Depth', value: '16-bit or 24-bit', status: 'info' },
        { label: 'Sample Rate', value: '44.1kHz minimum', status: 'required' },
        { label: 'File Size', value: 'Maximum 500MB per file', status: 'info' },
      ]
    },
    {
      icon: FileImage,
      title: 'Cover Art Requirements',
      color: 'purple',
      items: [
        { label: 'Dimensions', value: '3000 x 3000 pixels', status: 'required' },
        { label: 'Format', value: 'JPG or PNG', status: 'required' },
        { label: 'Color Space', value: 'sRGB', status: 'info' },
        { label: 'File Size', value: 'Maximum 15MB', status: 'info' },
        { label: 'Content', value: 'No text, logos, or URLs', status: 'warning' },
      ]
    },
    {
      icon: Info,
      title: 'Track Information',
      color: 'green',
      items: [
        { label: 'Track Title', value: 'Exact spelling and capitalization', status: 'required' },
        { label: 'Artist Name', value: 'Primary artist name (required)', status: 'required' },
        { label: 'Featuring Artists', value: 'All featuring artists listed', status: 'info' },
        { label: 'Genre', value: 'Select most appropriate genre', status: 'required' },
        { label: 'Language', value: 'Track language (e.g., Hindi, English)', status: 'required' },
      ]
    },
    {
      icon: FolderOpen,
      title: 'Credits & Metadata',
      color: 'orange',
      items: [
        { label: 'Composer', value: 'Music composer/director name', status: 'info' },
        { label: 'Lyricist', value: 'Lyricist name (if applicable)', status: 'info' },
        { label: 'Producer', value: 'Producer name (optional)', status: 'info' },
        { label: 'Label', value: 'Record label name (if applicable)', status: 'info' },
        { label: 'ISRC/UPC', value: 'We can generate if you don\'t have', status: 'info' },
      ]
    },
  ];

  const doAndDonts = [
    {
      title: 'DO\'s',
      items: [
        'Use high-quality audio files (WAV preferred)',
        'Provide accurate metadata and credits',
        'Use original cover art (no copyrighted images)',
        'Check spelling of artist and track names',
        'Include all featuring artists',
        'Select correct genre and language',
        'Submit original content only',
        'Test audio quality before uploading',
      ],
      type: 'do'
    },
    {
      title: 'DON\'Ts',
      items: [
        'Upload copyrighted content you don\'t own',
        'Use low-quality MP3s (below 320kbps)',
        'Include text or logos on cover art',
        'Use misleading or fake artist names',
        'Submit explicit content without proper tagging',
        'Upload remixes without permission',
        'Use stock photos or copyrighted images',
        'Submit demo or unfinished versions',
      ],
      type: 'dont'
    }
  ];

  const timeline = [
    { step: 1, title: 'Upload Files', desc: 'Upload audio and cover art', icon: Upload, color: 'blue' },
    { step: 2, title: 'Fill Details', desc: 'Complete track information', icon: Info, color: 'purple' },
    { step: 3, title: 'Submit for Review', desc: 'Send to admin for approval', icon: CheckCircle, color: 'green' },
    { step: 4, title: 'Approval', desc: 'Admin reviews (24-48 hours)', icon: Clock, color: 'yellow' },
    { step: 5, title: 'Go Live', desc: 'Track distributed to DSPs', icon: Music, color: 'pink' },
  ];

  const getColorClasses = (color: string) => {
    const colors = {
      blue: 'from-blue-500/20 to-cyan-500/20 border-blue-500/30',
      purple: 'from-purple-500/20 to-pink-500/20 border-purple-500/30',
      green: 'from-green-500/20 to-emerald-500/20 border-green-500/30',
      orange: 'from-orange-500/20 to-amber-500/20 border-orange-500/30',
      yellow: 'from-yellow-500/20 to-amber-500/20 border-yellow-500/30',
      pink: 'from-pink-500/20 to-rose-500/20 border-pink-500/30',
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };

  const getIconColor = (color: string) => {
    const colors = {
      blue: 'text-blue-400',
      purple: 'text-purple-400',
      green: 'text-green-400',
      orange: 'text-orange-400',
      yellow: 'text-yellow-400',
      pink: 'text-pink-400',
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-10">
        {/* Header */}
        <div className="relative overflow-hidden rounded-2xl p-6 sm:p-8 bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 animate-gradient-x">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-30" />
          
          <div className="relative">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <Upload className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-display font-bold text-white">Song Uploading Guidelines</h1>
                <p className="text-white/80 mt-1">Follow these guidelines for smooth distribution to all platforms</p>
              </div>
            </div>

            <Link to="/dashboard/upload">
              <Button className="bg-white text-purple-600 hover:bg-white/90 shadow-lg font-semibold">
                <Upload className="w-4 h-4 mr-2" />
                Upload Your Song Now
              </Button>
            </Link>
          </div>

          <div className="absolute top-4 right-4 opacity-20">
            <Music className="w-24 h-24 text-white animate-float" />
          </div>
        </div>

        {/* Requirements Grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {guidelines.map((section, index) => (
            <Card 
              key={index} 
              className={`glass-morphism border hover:scale-[1.02] transition-all animate-slideIn ${getColorClasses(section.color)}`}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <CardContent className="p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${getColorClasses(section.color)} flex items-center justify-center`}>
                    <section.icon className={`w-6 h-6 ${getIconColor(section.color)}`} />
                  </div>
                  <h3 className="text-lg font-bold text-white">{section.title}</h3>
                </div>
                <div className="space-y-3">
                  {section.items.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      {item.status === 'required' && <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />}
                      {item.status === 'warning' && <AlertCircle className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />}
                      {item.status === 'info' && <Info className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />}
                      <div className="flex-1">
                        <p className="text-sm text-gray-400">{item.label}</p>
                        <p className="text-sm text-white font-medium">{item.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Do's and Don'ts */}
        <div className="grid md:grid-cols-2 gap-6">
          {doAndDonts.map((section, index) => (
            <Card 
              key={index}
              className={`glass-morphism border ${
                section.type === 'do' 
                  ? 'border-green-500/30 bg-green-500/5' 
                  : 'border-red-500/30 bg-red-500/5'
              } animate-slideIn`}
              style={{ animationDelay: `${index * 50 + 200}ms` }}
            >
              <CardContent className="p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    section.type === 'do' ? 'bg-green-500/20' : 'bg-red-500/20'
                  }`}>
                    {section.type === 'do' ? (
                      <CheckCircle className="w-6 h-6 text-green-400" />
                    ) : (
                      <AlertCircle className="w-6 h-6 text-red-400" />
                    )}
                  </div>
                  <h3 className={`text-lg font-bold ${
                    section.type === 'do' ? 'text-green-400' : 'text-red-400'
                  }`}>{section.title}</h3>
                </div>
                <ul className="space-y-2">
                  {section.items.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm">
                      <span className={
                        section.type === 'do' ? 'text-green-400' : 'text-red-400'
                      }>{section.type === 'do' ? '✓' : '✗'}</span>
                      <span className="text-gray-300">{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Upload Timeline */}
        <Card className="glass-morphism border-white/10 animate-slideIn" style={{ animationDelay: '300ms' }}>
          <CardContent className="p-6">
            <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <Clock className="w-6 h-6 text-purple-400" />
              Upload Process Timeline
            </h3>
            <div className="space-y-4">
              {timeline.map((step, index) => (
                <div key={index} className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${getColorClasses(step.color)} flex items-center justify-center flex-shrink-0`}>
                    <step.icon className={`w-5 h-5 ${getIconColor(step.color)}`} />
                  </div>
                  <div className="flex-1 pb-4">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-gray-500">STEP {step.step}</span>
                      <h4 className="text-lg font-bold text-white">{step.title}</h4>
                    </div>
                    <p className="text-sm text-gray-400">{step.desc}</p>
                  </div>
                  {index < timeline.length - 1 && (
                    <div className="absolute left-5 mt-10 w-0.5 h-12 bg-gradient-to-b from-purple-500 to-transparent" />
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Tips Section */}
        <Card className="glass-morphism border-yellow-500/30 bg-gradient-to-r from-yellow-500/5 to-orange-500/5 animate-slideIn" style={{ animationDelay: '350ms' }}>
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-yellow-500/20 flex items-center justify-center">
                <Star className="w-6 h-6 text-yellow-400" />
              </div>
              <h3 className="text-xl font-bold text-white">Pro Tips for Faster Approval</h3>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="p-4 bg-white/5 rounded-lg">
                <Zap className="w-5 h-5 text-yellow-400 mb-2" />
                <p className="text-sm text-white font-medium">Complete All Fields</p>
                <p className="text-xs text-gray-400 mt-1">Fill in as much information as possible</p>
              </div>
              <div className="p-4 bg-white/5 rounded-lg">
                <Award className="w-5 h-5 text-purple-400 mb-2" />
                <p className="text-sm text-white font-medium">High Quality Files</p>
                <p className="text-xs text-gray-400 mt-1">Use WAV format for best results</p>
              </div>
              <div className="p-4 bg-white/5 rounded-lg">
                <TrendingUp className="w-5 h-5 text-green-400 mb-2" />
                <p className="text-sm text-white font-medium">Original Content</p>
                <p className="text-xs text-gray-400 mt-1">Ensure you own all rights</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* CTA Section */}
        <Card className="glass-morphism border-purple-500/30 bg-gradient-to-r from-purple-500/10 to-pink-500/10 animate-slideIn" style={{ animationDelay: '400ms' }}>
          <CardContent className="p-8 text-center">
            <Music className="w-16 h-16 text-purple-400 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-white mb-2">Ready to Distribute Your Music?</h3>
            <p className="text-gray-400 mb-6">Follow these guidelines and your music will be live on 150+ platforms within 24-48 hours!</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/dashboard/upload">
                <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Now
                </Button>
              </Link>
              <Link to="/dashboard/song-live-dsps">
                <Button variant="outline" className="border-white/20 hover:bg-white/5">
                  <Headphones className="w-4 h-4 mr-2" />
                  View Platforms
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default SongUploadingGuidelines;
