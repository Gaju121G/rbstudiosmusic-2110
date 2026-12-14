// @ts-nocheck
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Switch } from '@/components/ui/switch';
import {
  Share2,
  Instagram,
  Facebook,
  Youtube,
  Twitter,
  Settings,
  Users,
  BarChart3,
  TrendingUp,
  Eye,
  Heart,
  MessageCircle,
  Send,
  Calendar,
  Clock,
  Globe,
  Link2,
  Crown,
  Star,
  Zap,
  Shield,
  CheckCircle,
  XCircle,
  AlertCircle,
  Sparkles,
  Image,
  Video,
  Music,
  Hash,
  Target,
  Flame
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const AdminSocialMediaManager = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [animatedValue, setAnimatedValue] = useState(0);

  // Animated counter effect
  useEffect(() => {
    const interval = setInterval(() => {
      setAnimatedValue(prev => (prev < 100 ? prev + 1 : prev));
    }, 20);
    return () => clearInterval(interval);
  }, []);

  const platformStats = [
    { 
      platform: 'Instagram', 
      icon: Instagram, 
      color: 'from-pink-500 to-purple-600',
      followers: '15.2K',
      posts: 234,
      engagement: '8.5%',
      growth: '+12%'
    },
    { 
      platform: 'Facebook', 
      icon: Facebook, 
      color: 'from-blue-600 to-blue-700',
      followers: '8.9K',
      posts: 189,
      engagement: '5.2%',
      growth: '+8%'
    },
    { 
      platform: 'YouTube', 
      icon: Youtube, 
      color: 'from-red-500 to-red-600',
      followers: '25.4K',
      posts: 78,
      engagement: '12.1%',
      growth: '+18%'
    },
    { 
      platform: 'Twitter', 
      icon: Twitter, 
      color: 'from-gray-700 to-black',
      followers: '4.5K',
      posts: 456,
      engagement: '3.8%',
      growth: '+5%'
    },
  ];

  const recentActivity = [
    { id: 1, user: 'Artist Name', action: 'Posted on Instagram', time: '5 min ago', status: 'success' },
    { id: 2, user: 'Label User', action: 'Scheduled YouTube post', time: '15 min ago', status: 'pending' },
    { id: 3, user: 'New Artist', action: 'Facebook share failed', time: '1 hour ago', status: 'failed' },
    { id: 4, user: 'Top Artist', action: 'Twitter thread posted', time: '2 hours ago', status: 'success' },
  ];

  const topPosts = [
    { id: 1, title: 'New Album Release', platform: 'Instagram', engagement: '5.2K', type: 'Image' },
    { id: 2, title: 'Behind The Scenes', platform: 'YouTube', engagement: '12K', type: 'Video' },
    { id: 3, title: 'Tour Announcement', platform: 'Facebook', engagement: '3.8K', type: 'Post' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl p-6 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.3),transparent_50%)]" />
        </div>
        <div className="relative z-10">
          <h2 className="text-2xl md:text-3xl font-bold text-white flex items-center gap-3">
            <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
              <Share2 className="w-8 h-8" />
            </div>
            Social Media Manager
          </h2>
          <p className="text-white/80 mt-2">Monitor and manage all social media activities</p>
          
          <div className="flex items-center gap-4 mt-4">
            <Badge className="bg-white/20 text-white border-0 px-4 py-1.5">
              <Globe className="w-4 h-4 mr-2" />
              @rbstudios_music_distribution
            </Badge>
            <Badge className="bg-green-400/80 text-black border-0 px-3 py-1.5">
              <CheckCircle className="w-4 h-4 mr-1" />
              All Connected
            </Badge>
          </div>
        </div>
      </div>

      {/* Platform Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {platformStats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.platform} className="relative overflow-hidden border-0 shadow-xl hover:shadow-2xl transition-all hover:scale-105">
              <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-90`} />
              <CardContent className="relative p-5 text-white">
                <div className="flex items-center justify-between mb-3">
                  <div className="p-2 bg-white/20 rounded-xl">
                    <Icon className="w-6 h-6" />
                  </div>
                  <Badge className="bg-white/20 text-white border-0 text-xs">
                    {stat.growth}
                  </Badge>
                </div>
                <h3 className="text-2xl font-bold">{stat.followers}</h3>
                <p className="text-white/70 text-sm">Followers</p>
                <div className="mt-3 pt-3 border-t border-white/20 flex items-center justify-between text-sm">
                  <span>{stat.posts} posts</span>
                  <span>{stat.engagement} engagement</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900/50 dark:to-pink-900/50 p-2 rounded-xl">
          <TabsTrigger value="overview" className="data-[state=active]:bg-white rounded-lg">
            <BarChart3 className="w-4 h-4 mr-2" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="activity" className="data-[state=active]:bg-white rounded-lg">
            <Zap className="w-4 h-4 mr-2" />
            Activity
          </TabsTrigger>
          <TabsTrigger value="settings" className="data-[state=active]:bg-white rounded-lg">
            <Settings className="w-4 h-4 mr-2" />
            Settings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Performing Posts */}
            <Card className="border-purple-200 dark:border-purple-800">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-purple-700 dark:text-purple-300">
                  <Flame className="w-5 h-5" />
                  Top Performing Posts
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {topPosts.map((post, index) => (
                    <div key={post.id} className="flex items-center gap-4 p-3 rounded-xl bg-gray-50 dark:bg-gray-800">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-sm">{post.title}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-xs">{post.platform}</Badge>
                          <Badge variant="secondary" className="text-xs">{post.type}</Badge>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-purple-600">{post.engagement}</p>
                        <p className="text-xs text-gray-500">engagement</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card className="border-orange-200 dark:border-orange-800">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-orange-700 dark:text-orange-300">
                  <TrendingUp className="w-5 h-5" />
                  Quick Stats
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-200 dark:border-purple-800">
                    <Eye className="w-8 h-8 text-purple-500 mb-2" />
                    <p className="text-2xl font-bold">125K</p>
                    <p className="text-sm text-gray-500">Total Reach</p>
                  </div>
                  <div className="p-4 rounded-xl bg-gradient-to-br from-pink-500/10 to-orange-500/10 border border-pink-200 dark:border-pink-800">
                    <Heart className="w-8 h-8 text-pink-500 mb-2" />
                    <p className="text-2xl font-bold">18.5K</p>
                    <p className="text-sm text-gray-500">Total Likes</p>
                  </div>
                  <div className="p-4 rounded-xl bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-200 dark:border-blue-800">
                    <MessageCircle className="w-8 h-8 text-blue-500 mb-2" />
                    <p className="text-2xl font-bold">3.2K</p>
                    <p className="text-sm text-gray-500">Comments</p>
                  </div>
                  <div className="p-4 rounded-xl bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-200 dark:border-green-800">
                    <Share2 className="w-8 h-8 text-green-500 mb-2" />
                    <p className="text-2xl font-bold">5.8K</p>
                    <p className="text-sm text-gray-500">Shares</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="activity" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                <div className="space-y-4">
                  {recentActivity.map((activity) => (
                    <div key={activity.id} className="flex items-center gap-4 p-4 rounded-xl border border-gray-200 dark:border-gray-700">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        activity.status === 'success' ? 'bg-green-100 text-green-600' :
                        activity.status === 'failed' ? 'bg-red-100 text-red-600' :
                        'bg-yellow-100 text-yellow-600'
                      }`}>
                        {activity.status === 'success' ? <CheckCircle className="w-5 h-5" /> :
                         activity.status === 'failed' ? <XCircle className="w-5 h-5" /> :
                         <Clock className="w-5 h-5" />}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold">{activity.user}</p>
                        <p className="text-sm text-gray-500">{activity.action}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-500">{activity.time}</p>
                        <Badge variant={
                          activity.status === 'success' ? 'default' :
                          activity.status === 'failed' ? 'destructive' : 'secondary'
                        } className="mt-1 capitalize">
                          {activity.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Social Media Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Default Company Tag */}
              <div className="space-y-2">
                <Label>Default Company Tag</Label>
                <Input defaultValue="@rbstudios_music_distribution" />
                <p className="text-sm text-gray-500">This tag will be added to all posts automatically</p>
              </div>

              {/* Auto-post Settings */}
              <div className="space-y-4">
                <h4 className="font-semibold">Auto-Post Settings</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-800">
                    <div className="flex items-center gap-3">
                      <Instagram className="w-5 h-5 text-pink-500" />
                      <span>Instagram Auto-Post</span>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-800">
                    <div className="flex items-center gap-3">
                      <Facebook className="w-5 h-5 text-blue-600" />
                      <span>Facebook Auto-Post</span>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-800">
                    <div className="flex items-center gap-3">
                      <Youtube className="w-5 h-5 text-red-500" />
                      <span>YouTube Auto-Post</span>
                    </div>
                    <Switch />
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-800">
                    <div className="flex items-center gap-3">
                      <Twitter className="w-5 h-5 text-gray-700" />
                      <span>Twitter Auto-Post</span>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </div>
              </div>

              <Button className="bg-gradient-to-r from-purple-600 to-pink-600 text-white">
                Save Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminSocialMediaManager;
