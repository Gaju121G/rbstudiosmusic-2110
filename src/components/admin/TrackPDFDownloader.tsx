// @ts-nocheck
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent } from '@/components/ui/card';
import { 
  FileDown, Download, Music, User, Calendar, Hash, Disc3, 
  Play, DollarSign, Globe, Sparkles, Loader2, Check, FileText,
  Palette, Image, Star, Award, Clock, CheckCircle
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { jsPDF } from 'jspdf';

interface Track {
  _row_id: number;
  title: string;
  singer?: string;
  status: string;
  streams?: number;
  earnings?: number;
  cover_art?: string;
  genre?: string;
  album_name?: string;
  isrc?: string;
  upc?: string;
  release_date?: string;
  label?: string;
  composer?: string;
  lyricist?: string;
  producer?: string;
  language?: string;
  _created_at?: number;
  ai_status?: string;
  ai_platform?: string;
}

interface TrackPDFDownloaderProps {
  track: Track | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function TrackPDFDownloader({ track, isOpen, onClose }: TrackPDFDownloaderProps) {
  const { toast } = useToast();
  const [generating, setGenerating] = useState(false);
  const [selectedStyle, setSelectedStyle] = useState<'modern' | 'classic' | 'colorful'>('modern');

  const generatePDF = async () => {
    if (!track) return;
    
    setGenerating(true);
    
    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 20;
      let yPos = margin;

      // Style configurations
      const styles = {
        modern: {
          primary: [147, 51, 234], // Purple
          secondary: [236, 72, 153], // Pink
          accent: [6, 182, 212], // Cyan
          bgGradient: true
        },
        classic: {
          primary: [30, 64, 175], // Blue
          secondary: [21, 128, 61], // Green
          accent: [217, 119, 6], // Amber
          bgGradient: false
        },
        colorful: {
          primary: [239, 68, 68], // Red
          secondary: [245, 158, 11], // Amber
          accent: [34, 197, 94], // Green
          bgGradient: true
        }
      };

      const style = styles[selectedStyle];

      // Background gradient effect
      if (style.bgGradient) {
        pdf.setFillColor(250, 245, 255);
        pdf.rect(0, 0, pageWidth, pageHeight, 'F');
      }

      // Header with gradient bar
      pdf.setFillColor(style.primary[0], style.primary[1], style.primary[2]);
      pdf.rect(0, 0, pageWidth, 40, 'F');
      
      // Accent bar
      pdf.setFillColor(style.secondary[0], style.secondary[1], style.secondary[2]);
      pdf.rect(0, 40, pageWidth, 3, 'F');

      // Logo/Title
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(24);
      pdf.setFont('helvetica', 'bold');
      pdf.text('🎵 Royal Banjara Studio', margin, 25);
      
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'normal');
      pdf.text('Track Information Sheet', margin, 33);

      yPos = 55;

      // Track Title Section
      pdf.setTextColor(style.primary[0], style.primary[1], style.primary[2]);
      pdf.setFontSize(20);
      pdf.setFont('helvetica', 'bold');
      pdf.text(track.title || 'Untitled Track', margin, yPos);
      yPos += 10;

      // Status Badge
      const statusColor = track.status === 'live' ? [34, 197, 94] : track.status === 'pending' ? [234, 179, 8] : [239, 68, 68];
      pdf.setFillColor(statusColor[0], statusColor[1], statusColor[2]);
      pdf.roundedRect(margin, yPos - 4, 25, 8, 2, 2, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(8);
      pdf.text(track.status?.toUpperCase() || 'N/A', margin + 3, yPos + 2);
      yPos += 15;

      // Divider
      pdf.setDrawColor(style.primary[0], style.primary[1], style.primary[2]);
      pdf.setLineWidth(0.5);
      pdf.line(margin, yPos, pageWidth - margin, yPos);
      yPos += 10;

      // Basic Info Section
      pdf.setTextColor(60, 60, 60);
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('📀 Track Details', margin, yPos);
      yPos += 8;

      const addInfoRow = (label: string, value: string, icon: string = '') => {
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(100, 100, 100);
        pdf.text(`${icon} ${label}:`, margin, yPos);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(40, 40, 40);
        pdf.text(value || 'N/A', margin + 45, yPos);
        yPos += 7;
      };

      addInfoRow('Artist', track.singer || 'Unknown', '🎤');
      addInfoRow('Album', track.album_name || 'Single', '💿');
      addInfoRow('Genre', track.genre || 'Unknown', '🎼');
      addInfoRow('Language', track.language || 'Not Specified', '🌐');
      addInfoRow('Label', track.label || 'Independent', '🏢');
      addInfoRow('Catalog ID', `RBS-${track._row_id}`, '🆔');
      
      yPos += 5;

      // Statistics Section
      pdf.setTextColor(style.secondary[0], style.secondary[1], style.secondary[2]);
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('📊 Performance Statistics', margin, yPos);
      yPos += 8;

      addInfoRow('Total Streams', (track.streams || 0).toLocaleString(), '▶️');
      addInfoRow('Total Earnings', `₹${(track.earnings || 0).toFixed(2)}`, '💰');
      addInfoRow('Release Date', track.release_date || 'Pending', '📅');
      
      yPos += 5;

      // Identifiers Section
      pdf.setTextColor(style.accent[0], style.accent[1], style.accent[2]);
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('🔐 Unique Identifiers', margin, yPos);
      yPos += 8;

      addInfoRow('ISRC', track.isrc || 'Pending Assignment', '🎫');
      addInfoRow('UPC', track.upc || 'Pending Assignment', '📦');

      yPos += 5;

      // Credits Section
      if (track.composer || track.lyricist || track.producer) {
        pdf.setTextColor(style.primary[0], style.primary[1], style.primary[2]);
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.text('✍️ Credits', margin, yPos);
        yPos += 8;

        if (track.composer) addInfoRow('Composer', track.composer, '🎹');
        if (track.lyricist) addInfoRow('Lyricist', track.lyricist, '✏️');
        if (track.producer) addInfoRow('Producer', track.producer, '🎧');
        
        yPos += 5;
      }

      // AI Content Detection (if applicable)
      if (track.ai_status) {
        pdf.setTextColor(139, 92, 246);
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.text('🤖 AI Content Detection', margin, yPos);
        yPos += 8;

        addInfoRow('AI Status', track.ai_status?.toUpperCase() || 'Not Scanned', '🔍');
        if (track.ai_platform) addInfoRow('AI Platform', track.ai_platform, '💻');
        yPos += 5;
      }

      // Footer
      yPos = pageHeight - 30;
      pdf.setDrawColor(style.primary[0], style.primary[1], style.primary[2]);
      pdf.setLineWidth(0.5);
      pdf.line(margin, yPos, pageWidth - margin, yPos);
      yPos += 8;

      pdf.setFontSize(9);
      pdf.setTextColor(120, 120, 120);
      pdf.text(`Generated on: ${new Date().toLocaleDateString('en-IN', { 
        day: '2-digit', 
        month: 'long', 
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })}`, margin, yPos);
      
      pdf.text('© Royal Banjara Studio - Music Distribution Platform', pageWidth - margin - 75, yPos);

      yPos += 5;
      pdf.setFontSize(8);
      pdf.text('This document is auto-generated and serves as an official track information sheet.', margin, yPos);

      // Save the PDF
      const fileName = `Track_${track.title?.replace(/[^a-zA-Z0-9]/g, '_') || 'Unknown'}_${track._row_id}.pdf`;
      pdf.save(fileName);

      toast({
        title: '✅ PDF Downloaded Successfully!',
        description: `${fileName} has been saved to your downloads.`
      });
      
      onClose();
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast({
        title: '❌ PDF Generation Failed',
        description: 'Please try again.',
        variant: 'destructive'
      });
    }
    
    setGenerating(false);
  };

  if (!track) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900 border-purple-500/30">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 shadow-xl shadow-purple-500/30">
              <FileDown className="w-8 h-8 text-white" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent">
                Download Track PDF
              </DialogTitle>
              <DialogDescription className="text-gray-400">
                Generate a professional PDF document
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh]">
          <div className="space-y-4 py-4">
            {/* Track Preview */}
            <Card className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 border-purple-500/30">
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center overflow-hidden">
                    {track.cover_art ? (
                      <img src={track.cover_art} alt={track.title} className="w-full h-full object-cover" />
                    ) : (
                      <Music className="w-8 h-8 text-white" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-white text-lg">{track.title}</h3>
                    <p className="text-sm text-gray-400">{track.singer || 'Unknown Artist'}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge className={`text-xs ${
                        track.status === 'live' ? 'bg-green-500/20 text-green-400' : 
                        track.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' : 
                        'bg-red-500/20 text-red-400'
                      }`}>
                        {track.status}
                      </Badge>
                      <Badge className="bg-purple-500/20 text-purple-400 text-xs">
                        ID: {track._row_id}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Style Selection */}
            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                <Palette className="w-4 h-4 text-pink-400" />
                Choose PDF Style
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'modern', name: 'Modern', colors: ['from-violet-500', 'to-purple-500'], icon: Sparkles },
                  { id: 'classic', name: 'Classic', colors: ['from-blue-500', 'to-cyan-500'], icon: Award },
                  { id: 'colorful', name: 'Colorful', colors: ['from-red-500', 'to-orange-500'], icon: Star }
                ].map((style) => {
                  const Icon = style.icon;
                  return (
                    <button
                      key={style.id}
                      onClick={() => setSelectedStyle(style.id as 'modern' | 'classic' | 'colorful')}
                      className={`p-4 rounded-xl border-2 transition-all duration-300 ${
                        selectedStyle === style.id
                          ? `border-purple-500 bg-gradient-to-br ${style.colors[0]} ${style.colors[1]} bg-opacity-20`
                          : 'border-white/10 bg-white/5 hover:border-white/30'
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${style.colors[0]} ${style.colors[1]} flex items-center justify-center mx-auto mb-2`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <p className="text-sm text-white font-medium">{style.name}</p>
                      {selectedStyle === style.id && (
                        <Check className="w-4 h-4 text-green-400 mx-auto mt-1" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* What's Included */}
            <Card className="bg-white/5 border-white/10">
              <CardContent className="p-4">
                <h4 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-cyan-400" />
                  PDF Will Include:
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    'Track Information',
                    'Artist Details',
                    'Performance Stats',
                    'ISRC & UPC Codes',
                    'Release Date',
                    'Credits',
                    'Earnings Data',
                    'AI Detection Status'
                  ].map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs text-gray-400">
                      <CheckCircle className="w-3 h-3 text-green-400" />
                      {item}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </ScrollArea>

        <DialogFooter className="gap-2 pt-4 border-t border-purple-500/20">
          <Button variant="outline" onClick={onClose} className="border-white/20">
            Cancel
          </Button>
          <Button
            onClick={generatePDF}
            disabled={generating}
            className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 shadow-lg shadow-purple-500/30"
          >
            {generating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Download className="w-4 h-4 mr-2" />
                Download PDF
                <Sparkles className="w-4 h-4 ml-2" />
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
