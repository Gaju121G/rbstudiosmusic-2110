// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { 
  Brain, Music2, Search, Upload, CheckCircle, XCircle, AlertTriangle,
  Zap, Shield, Clock, BarChart3, Activity, Award, Flame, TrendingUp,
  FileAudio, Play, Pause, RefreshCw, Download, Share2, History, Settings
} from 'lucide-react';
import { toast } from 'sonner';

interface ScanResult {
  id: number;
  title: string;
  status: 'original' | 'similar' | 'duplicate';
  similarity?: number;
  matchSource?: string;
  scanDate: string;
}

const AISongCheck = () => {
  const [activeTab, setActiveTab] = useState('scan');
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanResults, setScanResults] = useState<ScanResult[]>([]);
  const [songTitle, setSongTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    // Load mock results
    setScanResults([
      {
        id: 1,
        title: 'Jivit Hain Maar Chuka',
        status: 'original',
        scanDate: '2026-01-15',
      },
      {
        id: 2,
        title: 'Gajanan Ade',
        status: 'original',
        scanDate: '2026-01-10',
      },
    ]);
  }, []);

  const handleStartScan = () => {
    if (!songTitle.trim()) {
      toast.error('Please enter song title');
      return;
    }
    
    setIsScanning(true);
    setScanProgress(0);
    
    const interval = setInterval(() => {
      setScanProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsScanning(false);
          mockScanComplete();
          return 100;
        }
        return prev + 5;
      });
    }, 100);
  };

  const mockScanComplete = () => {
    const newResult: ScanResult = {
      id: Date.now(),
      title: songTitle,
      status: 'original',
      scanDate: new Date().toISOString().split('T')[0],
    };
    setScanResults([newResult, ...scanResults]);
    toast.success('Scan completed! Your song is original.');
  };

  const originalCount = scanResults.filter(r => r.status === 'original').length;
  const similarCount = scanResults.filter(r => r.status === 'similar').length;
  const duplicateCount = scanResults.filter(r => r.status === 'duplicate').length;

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Brain className="w-8 h-8 text-purple-400" />
              AI Song Check
              <span className="text-sm text-gray-400">- Royal Banjara Studio</span>
            </h1>
            <p className="text-gray-400 mt-1">Check your song's originality with AI</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="border-white/20 text-white hover:bg-white/10">
              <History className="w-4 h-4 mr-2" /> View History
            </Button>
            <Button variant="outline" className="border-white/20 text-white hover:bg-white/10">
              <Settings className="w-4 h-4 mr-2" /> Settings
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="glass-morphism border-white/10 hover:border-green-500/30 transition-all">
            <CardContent className="p-5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500/30 to-emerald-500/20 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-green-400" />
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Original</p>
                  <p className="text-2xl font-bold text-white">{originalCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="glass-morphism border-white/10 hover:border-yellow-500/30 transition-all">
            <CardContent className="p-5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-500/30 to-amber-500/20 flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-yellow-400" />
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Similar</p>
                  <p className="text-2xl font-bold text-white">{similarCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="glass-morphism border-white/10 hover:border-red-500/30 transition-all">
            <CardContent className="p-5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500/30 to-rose-500/20 flex items-center justify-center">
                  <XCircle className="w-6 h-6 text-red-400" />
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Duplicate</p>
                  <p className="text-2xl font-bold text-white">{duplicateCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="glass-morphism border-white/10 hover:border-purple-500/30 transition-all">
            <CardContent className="p-5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/30 to-violet-500/20 flex items-center justify-center">
                  <Brain className="w-6 h-6 text-purple-400" />
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Total Scans</p>
                  <p className="text-2xl font-bold text-white">{scanResults.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid grid-cols-2 sm:grid-cols-4 w-full bg-white/5">
            <TabsTrigger value="scan" className="data-[state=active]:bg-purple-500/30">
              <Brain className="w-4 h-4 mr-2" /> New Scan
            </TabsTrigger>
            <TabsTrigger value="results" className="data-[state=active]:bg-blue-500/30">
              <BarChart3 className="w-4 h-4 mr-2" /> Results
            </TabsTrigger>
            <TabsTrigger value="history" className="data-[state=active]:bg-green-500/30">
              <History className="w-4 h-4 mr-2" /> History
            </TabsTrigger>
            <TabsTrigger value="info" className="data-[state=active]:bg-yellow-500/30">
              <Activity className="w-4 h-4 mr-2" /> How It Works
            </TabsTrigger>
          </TabsList>

          {/* New Scan Tab */}
          <TabsContent value="scan" className="space-y-6 mt-6">
            <Card className="glass-morphism border-white/10">
              <CardContent className="p-6">
                <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                  <Zap className="w-5 h-5 text-purple-400" />
                  Upload Song for AI Analysis
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-gray-400 mb-2 block">Song Title *</label>
                    <Input 
                      placeholder="Enter song title"
                      value={songTitle}
                      onChange={(e) => setSongTitle(e.target.value)}
                      className="bg-white/5 border-white/10 text-white placeholder:text-gray-500"
                    />
                  </div>
                  
                  <div>
                    <label className="text-sm text-gray-400 mb-2 block">Artist Name</label>
                    <Input 
                      placeholder="Enter artist name"
                      value={artist}
                      onChange={(e) => setArtist(e.target.value)}
                      className="bg-white/5 border-white/10 text-white placeholder:text-gray-500"
                    />
                  </div>

                  <div>
                    <label className="text-sm text-gray-400 mb-2 block">Upload Audio File</label>
                    <div className="border-2 border-dashed border-white/20 rounded-xl p-8 text-center hover:border-purple-500/50 transition-colors cursor-pointer">
                      <FileAudio className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                      <p className="text-white font-medium mb-2">Drop your audio file here</p>
                      <p className="text-gray-400 text-sm">MP3, WAV, or FLAC (max 50MB)</p>
                      <Button className="mt-4 bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90">
                        <Upload className="w-4 h-4 mr-2" /> Choose File
                      </Button>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm text-gray-400 mb-2 block">Additional Notes</label>
                    <Textarea 
                      placeholder="Any additional information about the song..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="bg-white/5 border-white/10 text-white placeholder:text-gray-500 min-h-[100px]"
                    />
                  </div>

                  {isScanning && (
                    <div className="p-4 rounded-xl bg-white/5 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-white font-medium">AI Analysis in Progress</span>
                        <span className="text-purple-400 font-bold">{scanProgress}%</span>
                      </div>
                      <Progress value={scanProgress} className="bg-white/10" />
                      <p className="text-gray-400 text-sm">Analyzing melody, harmony, and composition...</p>
                    </div>
                  )}

                  <div className="flex gap-4">
                    <Button 
                      onClick={handleStartScan} 
                      disabled={isScanning}
                      className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90"
                    >
                      <Brain className="w-4 h-4 mr-2" /> Start AI Scan
                    </Button>
                    {isScanning && (
                      <Button variant="outline" className="border-white/20 text-white hover:bg-white/10">
                        <RefreshCw className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Info Cards */}
            <div className="grid sm:grid-cols-3 gap-4">
              <Card className="glass-morphism border-green-500/20">
                <CardContent className="p-5">
                  <CheckCircle className="w-8 h-8 text-green-400 mb-3" />
                  <h3 className="text-white font-semibold mb-2">Original</h3>
                  <p className="text-gray-400 text-sm">Your song is unique and doesn't match existing databases.</p>
                </CardContent>
              </Card>
              
              <Card className="glass-morphism border-yellow-500/20">
                <CardContent className="p-5">
                  <AlertTriangle className="w-8 h-8 text-yellow-400 mb-3" />
                  <h3 className="text-white font-semibold mb-2">Similar</h3>
                  <p className="text-gray-400 text-sm">Some elements match existing songs. Review recommended.</p>
                </CardContent>
              </Card>
              
              <Card className="glass-morphism border-red-500/20">
                <CardContent className="p-5">
                  <XCircle className="w-8 h-8 text-red-400 mb-3" />
                  <h3 className="text-white font-semibold mb-2">Duplicate</h3>
                  <p className="text-gray-400 text-sm">High similarity detected. Copyright risk.</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Results Tab */}
          <TabsContent value="results" className="space-y-6 mt-6">
            <div className="grid gap-4">
              {scanResults.map((result) => (
                <Card key={result.id} className="glass-morphism border-white/10 hover:border-white/20 transition-all">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/30 to-pink-500/20 flex items-center justify-center">
                          <Music2 className="w-6 h-6 text-purple-400" />
                        </div>
                        <div>
                          <h3 className="text-white font-semibold">{result.title}</h3>
                          <p className="text-gray-400 text-sm">{result.scanDate}</p>
                        </div>
                      </div>
                      <Badge className={
                        result.status === 'original' ? 'bg-green-500/20 text-green-400 border-0' :
                        result.status === 'similar' ? 'bg-yellow-500/20 text-yellow-400 border-0' :
                        'bg-red-500/20 text-red-400 border-0'
                      }>
                        {result.status.toUpperCase()}
                      </Badge>
                    </div>
                    
                    <div className="flex gap-3">
                      <Button variant="outline" size="sm" className="border-white/20 text-white hover:bg-white/10">
                        <Download className="w-4 h-4 mr-2" /> Report
                      </Button>
                      <Button variant="outline" size="sm" className="border-white/20 text-white hover:bg-white/10">
                        <Share2 className="w-4 h-4 mr-2" /> Share
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history" className="space-y-6 mt-6">
            <Card className="glass-morphism border-white/10">
              <CardContent className="p-12 text-center">
                <History className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">Scan History</h3>
                <p className="text-gray-400">View all your previous AI song checks</p>
                <div className="mt-6 space-y-3">
                  {scanResults.map((result) => (
                    <div key={result.id} className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                      <div className="flex items-center gap-3">
                        <Music2 className="w-5 h-5 text-purple-400" />
                        <span className="text-white">{result.title}</span>
                      </div>
                      <Badge className={
                        result.status === 'original' ? 'bg-green-500/20 text-green-400 border-0' :
                        result.status === 'similar' ? 'bg-yellow-500/20 text-yellow-400 border-0' :
                        'bg-red-500/20 text-red-400 border-0'
                      }>
                        {result.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* How It Works Tab */}
          <TabsContent value="info" className="space-y-6 mt-6">
            <div className="grid sm:grid-cols-2 gap-4">
              <Card className="glass-morphism border-white/10">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500/30 to-pink-500/20 flex items-center justify-center">
                      <span className="text-white font-bold">1</span>
                    </div>
                    <h3 className="text-white font-semibold">Upload Your Song</h3>
                  </div>
                  <p className="text-gray-400 text-sm">Upload MP3, WAV, or FLAC file for analysis.</p>
                </CardContent>
              </Card>
              
              <Card className="glass-morphism border-white/10">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500/30 to-cyan-500/20 flex items-center justify-center">
                      <span className="text-white font-bold">2</span>
                    </div>
                    <h3 className="text-white font-semibold">AI Analysis</h3>
                  </div>
                  <p className="text-gray-400 text-sm">Advanced AI analyzes melody, harmony, and composition.</p>
                </CardContent>
              </Card>
              
              <Card className="glass-morphism border-white/10">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500/30 to-emerald-500/20 flex items-center justify-center">
                      <span className="text-white font-bold">3</span>
                    </div>
                    <h3 className="text-white font-semibold">Database Check</h3>
                  </div>
                  <p className="text-gray-400 text-sm">Compared against millions of songs in global databases.</p>
                </CardContent>
              </Card>
              
              <Card className="glass-morphism border-white/10">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-yellow-500/30 to-orange-500/20 flex items-center justify-center">
                      <span className="text-white font-bold">4</span>
                    </div>
                    <h3 className="text-white font-semibold">Get Results</h3>
                  </div>
                  <p className="text-gray-400 text-sm">Receive detailed report with originality status.</p>
                </CardContent>
              </Card>
            </div>

            <Card className="glass-morphism border-white/10">
              <CardContent className="p-6">
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-green-400" />
                  Why Use AI Song Check?
                </h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-400 mt-1" />
                    <div>
                      <p className="text-white font-medium">Copyright Protection</p>
                      <p className="text-gray-400 text-sm">Prove your song's originality</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-400 mt-1" />
                    <div>
                      <p className="text-white font-medium">Avoid Issues</p>
                      <p className="text-gray-400 text-sm">Prevent copyright claims</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-400 mt-1" />
                    <div>
                      <p className="text-white font-medium">Industry Standard</p>
                      <p className="text-gray-400 text-sm">Professional tools for artists</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-400 mt-1" />
                    <div>
                      <p className="text-white font-medium">Instant Results</p>
                      <p className="text-gray-400 text-sm">Get detailed reports quickly</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default AISongCheck;