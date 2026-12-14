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
  Palette, Image, Star, Award, Clock, CheckCircle, Radio
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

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

export default function TrackPDFDownloaderPro({ track, isOpen, onClose }: TrackPDFDownloaderProps) {
  const { toast } = useToast();
  const [generating, setGenerating] = useState(false);
  const [selectedStyle, setSelectedStyle] = useState<'modern' | 'classic' | 'colorful' | 'premium'>('premium');

  const generatePDF = async () => {
    if (!track) return;
    
    setGenerating(true);
    
    try {
      // Dynamic import for jsPDF
      const { default: jsPDF } = await import('jspdf');
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 15;
      let yPos = margin;

      // Style configurations with better colors
      const styles = {
        modern: {
          primary: [147, 51, 234], // Purple
          secondary: [236, 72, 153], // Pink
          accent: [6, 182, 212], // Cyan
          bgGradient: true,
          name: 'Modern Purple'
        },
        classic: {
          primary: [30, 64, 175], // Blue
          secondary: [21, 128, 61], // Green
          accent: [217, 119, 6], // Amber
          bgGradient: false,
          name: 'Classic Blue'
        },
        colorful: {
          primary: [239, 68, 68], // Red
          secondary: [245, 158, 11], // Amber
          accent: [34, 197, 94], // Green
          bgGradient: true,
          name: 'Vibrant Colorful'
        },
        premium: {
          primary: [20, 20, 20], // Dark
          secondary: [255, 215, 0], // Gold
          accent: [192, 192, 192], // Silver
          bgGradient: true,
          name: 'Premium Gold'
        }
      };

      const style = styles[selectedStyle];

      // Background
      if (style.bgGradient) {
        pdf.setFillColor(selectedStyle === 'premium' ? 250 : 252, 250, 255);
        pdf.rect(0, 0, pageWidth, pageHeight, 'F');
      }

      // Header with gradient bar
      pdf.setFillColor(style.primary[0], style.primary[1], style.primary[2]);
      pdf.rect(0, 0, pageWidth, 45, 'F');
      
      // Accent bar
      pdf.setFillColor(style.secondary[0], style.secondary[1], style.secondary[2]);
      pdf.rect(0, 45, pageWidth, 4, 'F');

      // Logo/Title - Clear and readable
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(22);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Royal Banjara Studio', margin, 20);
      
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'normal');
      pdf.text('Official Track Information Document', margin, 30);
      
      pdf.setFontSize(9);
      pdf.setTextColor(220, 220, 220);
      pdf.text('Music Distribution Platform', margin, 36);

      yPos = 58;

      // Track Title Section - Larger, clearer font
      pdf.setTextColor(style.primary[0], style.primary[1], style.primary[2]);
      pdf.setFontSize(18);
      pdf.setFont('helvetica', 'bold');
      
      // Handle long titles with wrapping
      const title = track.title || 'Untitled Track';
      const maxWidth = pageWidth - (margin * 2);
      const titleLines = pdf.splitTextToSize(title, maxWidth);
      pdf.text(titleLines, margin, yPos);
      yPos += (titleLines.length * 8) + 5;

      // Status Badge - More prominent
      const statusColor = track.status === 'live' || track.status === 'approved' ? [34, 197, 94] : 
                          track.status === 'pending' ? [234, 179, 8] : 
                          track.status === 'under_review' ? [59, 130, 246] :
                          [239, 68, 68];
      
      pdf.setFillColor(statusColor[0], statusColor[1], statusColor[2]);
      pdf.roundedRect(margin, yPos - 3, 30, 9, 2, 2, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'bold');
      const statusText = track.status?.toUpperCase().replace('_', ' ') || 'N/A';
      pdf.text(statusText, margin + 15, yPos + 3, { align: 'center' });
      yPos += 12;

      // Divider
      pdf.setDrawColor(style.primary[0], style.primary[1], style.primary[2]);
      pdf.setLineWidth(0.8);
      pdf.line(margin, yPos, pageWidth - margin, yPos);
      yPos += 10;

      // Helper function for info rows - Better spacing and readability
      const addInfoRow = (label: string, value: string, icon: string = '', maxWidth: number = pageWidth - (margin * 2) - 50) => {
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(80, 80, 80);
        pdf.text(`${icon} ${label}:`, margin, yPos);
        
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(40, 40, 40);
        
        // Handle long values with wrapping
        const valueLines = pdf.splitTextToSize(value || 'N/A', maxWidth);
        pdf.text(valueLines, margin + 45, yPos);
        yPos += (valueLines.length * 6) + 4;
      };

      // Helper function for section headers
      const addSectionHeader = (title: string, color: number[], icon: string) => {
        yPos += 5;
        pdf.setTextColor(color[0], color[1], color[2]);
        pdf.setFontSize(13);
        pdf.setFont('helvetica', 'bold');
        pdf.text(`${icon} ${title}`, margin, yPos);
        yPos += 7;
        
        // Underline
        pdf.setDrawColor(color[0], color[1], color[2]);
        pdf.setLineWidth(0.3);
        pdf.line(margin, yPos, pageWidth - margin, yPos);
        yPos += 6;
      };

      // Basic Info Section
      addSectionHeader('Track Information', style.primary, 'Music Details');

      addInfoRow('Track Title', track.title || 'N/A', 'Title:', pageWidth - margin * 2 - 50);
      addInfoRow('Artist Name', track.singer || 'Unknown Artist', 'Artist:', pageWidth - margin * 2 - 50);
      addInfoRow('Album Name', track.album_name || 'Single Release', 'Album:', pageWidth - margin * 2 - 50);
      addInfoRow('Genre', track.genre || 'Not Specified', 'Genre:', pageWidth - margin * 2 - 50);
      addInfoRow('Language', track.language || 'Not Specified', 'Language:', pageWidth - margin * 2 - 50);
      addInfoRow('Record Label', track.label || 'Independent Artist', 'Label:', pageWidth - margin * 2 - 50);

      // Catalog ID - Prominent display (Fixed: Generate from track._row_id only once)
      yPos += 3;
      pdf.setFillColor(style.secondary[0], style.secondary[1], style.secondary[2]);
      pdf.roundedRect(margin, yPos - 2, pageWidth - (margin * 2), 10, 2, 2, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'bold');
      // Fixed: Use only track._row_id for consistent catalog ID
      const catalogId = `RBS-${String(track._row_id).padStart(6, '0')}-${track.title?.substring(0, 3).toUpperCase() || 'UNK'}`;
      pdf.text(`Official Catalog ID: ${catalogId}`, margin + 10, yPos + 5);
      yPos += 13;

      // Statistics Section
      addSectionHeader('Performance Statistics', style.secondary, 'Statistics');

      addInfoRow('Total Streams', (track.streams || 0).toLocaleString('en-IN'), 'Streams:', pageWidth - margin * 2 - 50);
      addInfoRow('Total Earnings', `₹${(track.earnings || 0).toFixed(2)}`, 'Earnings:', pageWidth - margin * 2 - 50);
      addInfoRow('Release Date', track.release_date || 'To Be Announced', 'Release:', pageWidth - margin * 2 - 50);
      addInfoRow('Current Status', track.status?.toUpperCase().replace('_', ' ') || 'PENDING', 'Status:', pageWidth - margin * 2 - 50);

      // Identifiers Section
      addSectionHeader('Unique Identifiers', style.accent, 'Codes');

      addInfoRow('ISRC Code', track.isrc || 'Pending Assignment', 'ISRC:', pageWidth - margin * 2 - 50);
      addInfoRow('UPC/EAN Code', track.upc || 'Pending Assignment', 'UPC:', pageWidth - margin * 2 - 50);

      // Credits Section
      if (track.composer || track.lyricist || track.producer) {
        addSectionHeader('Credits & Contributors', style.primary, 'Credits');

        if (track.composer) addInfoRow('Music Composer', track.composer, 'Composer:', pageWidth - margin * 2 - 50);
        if (track.lyricist) addInfoRow('Lyricist', track.lyricist, 'Lyrics:', pageWidth - margin * 2 - 50);
        if (track.producer) addInfoRow('Music Producer', track.producer, 'Producer:', pageWidth - margin * 2 - 50);
      }

      // AI Content Detection (if applicable)
      if (track.ai_status) {
        addSectionHeader('AI Content Information', [139, 92, 246], 'AI Status');

        const aiStatusText = track.ai_status === 'declared_ai' ? 'Declared as AI Content' :
                            track.ai_status === 'confirmed_ai' ? 'Confirmed AI Generated' :
                            track.ai_status === 'flagged' ? 'Flagged for Review' :
                            track.ai_status === 'cleared' ? 'Human Created - Verified' :
                            track.ai_status?.toUpperCase() || 'NOT SCANNED';
        
        addInfoRow('Content Type', aiStatusText, 'Type:', pageWidth - margin * 2 - 50);
        if (track.ai_platform) {
          addInfoRow('AI Platform Used', track.ai_platform, 'Platform:', pageWidth - margin * 2 - 50);
        }
      }

      // Footer
      const footerY = pageHeight - 35;
      pdf.setDrawColor(style.primary[0], style.primary[1], style.primary[2]);
      pdf.setLineWidth(0.5);
      pdf.line(margin, footerY, pageWidth - margin, footerY);
      
      // Footer content
      const currentDateTime = new Date().toLocaleString('en-IN', { 
        day: '2-digit', 
        month: 'long', 
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });

      pdf.setFontSize(8);
      pdf.setTextColor(100, 100, 100);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Generated: ${currentDateTime}`, margin, footerY + 8);
      
      pdf.text('Official document from Royal Banjara Studio', pageWidth - margin - 65, footerY + 8);
      
      pdf.setFontSize(7);
      pdf.setTextColor(150, 150, 150);
      pdf.text('This is an auto-generated official document. For queries, contact Royal Banjara Studio support.', margin, footerY + 15);
      
      pdf.text('www.royalbanjarastudio.com | Music Distribution Excellence', pageWidth - margin - 75, footerY + 15);

      // Add page number
      pdf.setFontSize(8);
      pdf.setTextColor(120, 120, 120);
      pdf.text('Page 1 of 1', pageWidth / 2, pageHeight - 10, { align: 'center' });

      // Save the PDF
      const fileName = `Track_${track.title?.replace(/[^a-zA-Z0-9]/g, '_') || 'Unknown'}_${track._row_id}.pdf`;
      pdf.save(fileName);

      toast({
        title: 'PDF Generated Successfully!',
        description: `${fileName} has been downloaded with complete track details.`,
      });
      
      onClose();
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast({
        title: 'PDF Generation Failed',
        description: 'Please try again. If problem persists, contact support.',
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
                Professional Track PDF
              </DialogTitle>
              <DialogDescription className="text-gray-400">
                Download complete track information with clear formatting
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
                  <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center overflow-hidden shadow-lg">
                    {track.cover_art ? (
                      <img src={track.cover_art} alt={track.title} className="w-full h-full object-cover" style={{ width: '64px' }} />
                    ) : (
                      <Music className="w-8 h-8 text-white" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-white text-lg truncate">{track.title}</h3>
                    <p className="text-sm text-gray-400 truncate">{track.singer || 'Unknown Artist'}</p>
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      <Badge className={`text-xs ${
                        track.status === 'live' || track.status === 'approved' ? 'bg-green-500/20 text-green-400' : 
                        track.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' : 
                        track.status === 'under_review' ? 'bg-blue-500/20 text-blue-400' :
                        'bg-red-500/20 text-red-400'
                      }`}>
                        {track.status?.replace('_', ' ') || 'Pending'}
                      </Badge>
                      <Badge className="bg-purple-500/20 text-purple-400 text-xs">
                        ID: {track._row_id}
                      </Badge>
                      {track.genre && (
                        <Badge className="bg-pink-500/20 text-pink-400 text-xs">
                          {track.genre}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Style Selection */}
            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                <Palette className="w-4 h-4 text-pink-400" />
                Choose PDF Design Style
              </label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'premium' as const, name: 'Premium Gold', colors: ['from-yellow-500', 'to-amber-500'], icon: Star, desc: 'Luxurious dark & gold' },
                  { id: 'modern' as const, name: 'Modern Purple', colors: ['from-violet-500', 'to-purple-500'], icon: Sparkles, desc: 'Clean & contemporary' },
                  { id: 'classic' as const, name: 'Classic Blue', colors: ['from-blue-500', 'to-cyan-500'], icon: Award, desc: 'Professional traditional' },
                  { id: 'colorful' as const, name: 'Vibrant Mix', colors: ['from-red-500', 'to-orange-500'], icon: Radio, desc: 'Bold & energetic' }
                ].map((style) => {
                  const Icon = style.icon;
                  return (
                    <button
                      key={style.id}
                      onClick={() => setSelectedStyle(style.id)}
                      className={`p-3 rounded-xl border-2 transition-all duration-300 text-left ${
                        selectedStyle === style.id
                          ? `border-yellow-500 bg-gradient-to-br ${style.colors[0]} ${style.colors[1]} bg-opacity-20 shadow-lg`
                          : 'border-white/10 bg-white/5 hover:border-white/30'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${style.colors[0]} ${style.colors[1]} flex items-center justify-center`}>
                          <Icon className="w-4 h-4 text-white" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm text-white font-semibold">{style.name}</p>
                          <p className="text-xs text-gray-400">{style.desc}</p>
                        </div>
                      </div>
                      {selectedStyle === style.id && (
                        <div className="flex items-center gap-1 text-yellow-400 text-xs mt-1">
                          <Check className="w-3 h-3" />
                          Selected
                        </div>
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
                  Complete Information Included:
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: 'Track Title & Artist', icon: '🎵' },
                    { label: 'Album & Genre Details', icon: '💿' },
                    { label: 'Performance Statistics', icon: '📊' },
                    { label: 'Earnings & Revenue', icon: '💰' },
                    { label: 'ISRC & UPC Codes', icon: '🔐' },
                    { label: 'Release Information', icon: '📅' },
                    { label: 'Credits & Contributors', icon: '✍️' },
                    { label: 'AI Content Status', icon: '🤖' },
                    { label: 'Official Catalog ID', icon: '🆔' },
                    { label: 'Timestamp & Verification', icon: '✓' }
                  ].map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs text-gray-400">
                      <span>{item.icon}</span>
                      <span>{item.label}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Features */}
            <Card className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 border-green-500/30">
              <CardContent className="p-4">
                <h4 className="text-sm font-semibold text-white mb-2">✨ PDF Features:</h4>
                <div className="space-y-1 text-xs text-gray-400">
                  <div>• Crystal clear text with proper spacing</div>
                  <div>• Professional formatting & layout</div>
                  <div>• Long text wraps correctly</div>
                  <div>• All track details included</div>
                  <div>• Print-ready quality (A4 size)</div>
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
                Generating PDF...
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
