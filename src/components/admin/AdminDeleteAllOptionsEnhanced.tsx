// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';
import {
  Trash2, Music, Users, Video, FileText, AlertTriangle, Loader,
  ShieldAlert, Sparkles, Zap, Flame, Radio, Crown, RefreshCw,
  CheckCircle, XCircle, Archive, Database, Mic, Film, Tv, BarChart3,
  Ticket, Wallet, Bell, MessageSquare, Shield, Clock, Eye, Lock,
  FileX, UserX, VideoOff, Inbox, Receipt, Activity, Bomb
} from 'lucide-react';

interface DeleteOption {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  table: string;
  gradient: string;
  count: number;
  dangerLevel: 'low' | 'medium' | 'high' | 'critical';
  confirmText: string;
  filter?: Record<string, string>;
}

interface AdminDeleteAllOptionsEnhancedProps {
  stats: {
    totalTracks: number;
    totalUsers: number;
    pendingTracks: number;
    liveTracks: number;
    rejectedTracks: number;
    totalVideos?: number;
    totalTickets?: number;
    totalWithdrawals?: number;
    totalNotifications?: number;
    totalWebseries?: number;
    totalFilms?: number;
    totalStreaming?: number;
    totalCopyrightClaims?: number;
    totalTakedowns?: number;
    totalRequests?: number;
  };
  onRefresh: () => void;
}

export default function AdminDeleteAllOptionsEnhanced({ stats, onRefresh }: AdminDeleteAllOptionsEnhancedProps) {
  const { toast } = useToast();
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [selectedOption, setSelectedOption] = useState<DeleteOption | null>(null);
  const [confirmInput, setConfirmInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [understandRisk, setUnderstandRisk] = useState(false);
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [deleteProgress, setDeleteProgress] = useState(0);
  const [deletedCount, setDeletedCount] = useState(0);
  const [showSuccessAnimation, setShowSuccessAnimation] = useState(false);

  const deleteOptions: DeleteOption[] = [
    {
      id: 'all-tracks',
      title: 'All Tracks',
      description: 'Remove all music tracks',
      icon: Music,
      table: 'tracks',
      gradient: 'from-red-500 via-rose-500 to-pink-500',
      count: stats.totalTracks || 0,
      dangerLevel: 'critical',
      confirmText: 'DELETE ALL TRACKS'
    },
    {
      id: 'pending-tracks',
      title: 'Pending Tracks',
      description: 'Remove pending submissions',
      icon: Clock,
      table: 'tracks',
      gradient: 'from-orange-500 via-amber-500 to-yellow-500',
      count: stats.pendingTracks || 0,
      dangerLevel: 'medium',
      confirmText: 'DELETE PENDING',
      filter: { status: 'eq.pending' }
    },
    {
      id: 'rejected-tracks',
      title: 'Rejected Tracks',
      description: 'Clean up rejected tracks',
      icon: XCircle,
      table: 'tracks',
      gradient: 'from-gray-500 via-slate-500 to-zinc-500',
      count: stats.rejectedTracks || 0,
      dangerLevel: 'low',
      confirmText: 'DELETE REJECTED',
      filter: { status: 'eq.rejected' }
    },
    {
      id: 'all-videos',
      title: 'All Videos',
      description: 'Remove all video content',
      icon: Video,
      table: 'video_distributions',
      gradient: 'from-purple-500 via-violet-500 to-indigo-500',
      count: stats.totalVideos || 0,
      dangerLevel: 'critical',
      confirmText: 'DELETE VIDEOS'
    },
    {
      id: 'all-users',
      title: 'All User Profiles',
      description: 'Remove user profiles',
      icon: Users,
      table: 'user_profiles',
      gradient: 'from-cyan-500 via-teal-500 to-emerald-500',
      count: stats.totalUsers || 0,
      dangerLevel: 'critical',
      confirmText: 'DELETE USERS'
    },
    {
      id: 'webseries',
      title: 'Web Series',
      description: 'Remove web series content',
      icon: Tv,
      table: 'webseries_distributions',
      gradient: 'from-blue-500 via-sky-500 to-cyan-500',
      count: stats.totalWebseries || 0,
      dangerLevel: 'high',
      confirmText: 'DELETE SERIES'
    },
    {
      id: 'films',
      title: 'Films',
      description: 'Remove film distributions',
      icon: Film,
      table: 'film_distributions',
      gradient: 'from-amber-500 via-yellow-500 to-lime-500',
      count: stats.totalFilms || 0,
      dangerLevel: 'high',
      confirmText: 'DELETE FILMS'
    },
    {
      id: 'streaming-data',
      title: 'Streaming Data',
      description: 'Clear streaming analytics',
      icon: BarChart3,
      table: 'streaming_data',
      gradient: 'from-green-500 via-emerald-500 to-teal-500',
      count: stats.totalStreaming || 0,
      dangerLevel: 'high',
      confirmText: 'DELETE STREAMS'
    },
    {
      id: 'notifications',
      title: 'Notifications',
      description: 'Clear all notifications',
      icon: Bell,
      table: 'admin_notifications',
      gradient: 'from-pink-500 via-fuchsia-500 to-purple-500',
      count: stats.totalNotifications || 0,
      dangerLevel: 'low',
      confirmText: 'DELETE NOTIFS'
    },
    {
      id: 'support-tickets',
      title: 'Support Tickets',
      description: 'Clear all support tickets',
      icon: MessageSquare,
      table: 'support_tickets',
      gradient: 'from-indigo-500 via-blue-500 to-sky-500',
      count: stats.totalTickets || 0,
      dangerLevel: 'medium',
      confirmText: 'DELETE TICKETS'
    },
    {
      id: 'withdrawals',
      title: 'Withdrawals',
      description: 'Clear withdrawal history',
      icon: Wallet,
      table: 'withdrawals',
      gradient: 'from-emerald-500 via-green-500 to-lime-500',
      count: stats.totalWithdrawals || 0,
      dangerLevel: 'high',
      confirmText: 'DELETE WITHDRAWS'
    },
    {
      id: 'copyright-claims',
      title: 'Copyright Claims',
      description: 'Clear copyright claims',
      icon: Shield,
      table: 'copyright_claims',
      gradient: 'from-rose-500 via-red-500 to-orange-500',
      count: stats.totalCopyrightClaims || 0,
      dangerLevel: 'medium',
      confirmText: 'DELETE CLAIMS'
    },
    {
      id: 'takedowns',
      title: 'Takedown Requests',
      description: 'Clear takedown requests',
      icon: FileX,
      table: 'takedowns',
      gradient: 'from-slate-500 via-gray-500 to-zinc-500',
      count: stats.totalTakedowns || 0,
      dangerLevel: 'medium',
      confirmText: 'DELETE TAKEDOWNS'
    },
    {
      id: 'artist-requests',
      title: 'Artist Requests',
      description: 'Clear all artist requests',
      icon: Inbox,
      table: 'artist_requests',
      gradient: 'from-teal-500 via-cyan-500 to-sky-500',
      count: stats.totalRequests || 0,
      dangerLevel: 'low',
      confirmText: 'DELETE REQUESTS'
    },
    {
      id: 'all-uploads',
      title: 'All Media Uploads',
      description: 'Delete tracks + videos + films',
      icon: Bomb,
      table: 'all_uploads',
      gradient: 'from-red-600 via-red-500 to-orange-500',
      count: (stats.totalTracks || 0) + (stats.totalVideos || 0) + (stats.totalFilms || 0),
      dangerLevel: 'critical',
      confirmText: 'DELETE ALL MEDIA'
    }
  ];

  const handleDeleteClick = (option: DeleteOption) => {
    setSelectedOption(option);
    setConfirmInput('');
    setUnderstandRisk(false);
    setDeleteProgress(0);
    setDeletedCount(0);
    setShowConfirmDialog(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedOption || confirmInput !== selectedOption.confirmText || !understandRisk) {
      toast({
        title: '⚠️ Confirmation Required',
        description: 'Please type the confirmation text and check the checkbox',
        variant: 'destructive'
      });
      return;
    }

    setIsProcessing(true);
    setDeleteProgress(0);
    setDeletedCount(0);

    try {
      let totalDeleted = 0;

      const deleteFromTable = async (tableName: string, filter?: Record<string, string>) => {
        try {
          const items = await db.query(tableName, filter || {});
          if (!items || items.length === 0) return 0;
          
          const total = items.length;
          let deleted = 0;
          
          for (const item of items) {
            try {
              await db.delete(tableName, { _row_id: `eq.${item._row_id}` });
              deleted++;
              totalDeleted++;
              setDeletedCount(totalDeleted);
              setDeleteProgress(Math.round((deleted / total) * 100));
            } catch (e) {
              console.log(`Failed to delete item ${item._row_id} from ${tableName}:`, e);
            }
          }
          return deleted;
        } catch (e) {
          console.log(`Table ${tableName} not found or error:`, e);
          return 0;
        }
      };

      if (selectedOption.id === 'all-uploads') {
        // Delete from multiple tables
        await deleteFromTable('tracks');
        await deleteFromTable('video_distributions');
        await deleteFromTable('webseries_distributions');
        await deleteFromTable('film_distributions');
      } else {
        await deleteFromTable(selectedOption.table, selectedOption.filter);
      }

      setShowSuccessAnimation(true);
      setTimeout(() => setShowSuccessAnimation(false), 2000);

      toast({
        title: '✅ Delete Successful',
        description: `Successfully removed ${totalDeleted} items`,
      });

      setShowConfirmDialog(false);
      onRefresh();
    } catch (error) {
      console.error('Delete error:', error);
      toast({
        title: '❌ Delete Failed',
        description: 'An error occurred while deleting',
        variant: 'destructive'
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const getDangerBadge = (level: string) => {
    switch (level) {
      case 'low':
        return <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-[10px]">Low Risk</Badge>;
      case 'medium':
        return <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 text-[10px]">Medium</Badge>;
      case 'high':
        return <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30 text-[10px]">High Risk</Badge>;
      case 'critical':
        return <Badge className="bg-red-500/20 text-red-400 border-red-500/30 animate-pulse text-[10px]">⚠️ Critical</Badge>;
      default:
        return null;
    }
  };

  return (
    <>
      <Card className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-red-900/10 to-slate-900 border-red-500/20">
        {/* Animated background effects */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-r from-red-500/5 via-orange-500/5 to-yellow-500/5 animate-pulse" />
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 animate-gradient-x" />
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-red-500/10 rounded-full blur-3xl animate-blob" />
          <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-orange-500/10 rounded-full blur-3xl animate-blob animation-delay-2000" />
        </div>

        <CardHeader className="relative z-10 pb-3">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-red-500 via-orange-500 to-yellow-500 flex items-center justify-center shadow-lg shadow-red-500/30 animate-pulse">
                <ShieldAlert className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
              </div>
              <div>
                <CardTitle className="text-lg sm:text-2xl font-bold text-white flex items-center gap-2">
                  Delete All Options
                  <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-400 animate-spin" style={{ animationDuration: '3s' }} />
                </CardTitle>
                <p className="text-gray-400 text-xs sm:text-sm mt-0.5">⚠️ Admin only - Use with extreme caution</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge className="bg-gradient-to-r from-red-500/20 to-orange-500/20 text-red-400 border-red-500/30 animate-bounce">
                <Flame className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                Danger Zone
              </Badge>
              <Button
                variant="outline"
                size="sm"
                onClick={onRefresh}
                className="border-white/20 hover:bg-white/10 text-white"
              >
                <RefreshCw className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="relative z-10">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 sm:gap-3">
            {deleteOptions.map((option, index) => {
              const Icon = option.icon;
              const isHovered = hoveredCard === option.id;

              return (
                <button
                  key={option.id}
                  onClick={() => handleDeleteClick(option)}
                  onMouseEnter={() => setHoveredCard(option.id)}
                  onMouseLeave={() => setHoveredCard(null)}
                  className="group relative animate-fade-in"
                  style={{ animationDelay: `${index * 30}ms` }}
                >
                  <div className={`relative overflow-hidden rounded-xl border transition-all duration-500 ${
                    isHovered
                      ? `border-transparent shadow-2xl scale-105 bg-gradient-to-br ${option.gradient}`
                      : 'border-white/10 bg-white/5 hover:border-white/20'
                  }`}>
                    {/* Shine effect */}
                    <div className={`absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                    
                    <div className="relative p-3 sm:p-4">
                      {/* Icon */}
                      <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center mx-auto mb-2 transition-all duration-300 ${
                        isHovered ? 'scale-110 rotate-6' : 'scale-100'
                      }`}>
                        <div className={`w-full h-full rounded-xl bg-gradient-to-br ${option.gradient} flex items-center justify-center shadow-lg relative overflow-hidden`}>
                          <Icon className={`w-5 h-5 sm:w-6 sm:h-6 text-white relative z-10 ${isHovered ? 'animate-bounce' : ''}`} />
                        </div>
                      </div>

                      {/* Count */}
                      <div className="flex justify-center mb-1">
                        <Badge className={`bg-gradient-to-r ${option.gradient} text-white text-xs px-2 py-0.5 font-bold shadow-lg ${option.count > 0 ? 'animate-pulse' : ''}`}>
                          {option.count}
                        </Badge>
                      </div>

                      {/* Danger level */}
                      <div className="flex justify-center mb-1">
                        {getDangerBadge(option.dangerLevel)}
                      </div>

                      {/* Title */}
                      <p className={`text-xs sm:text-sm font-bold mb-0.5 transition-colors ${isHovered ? 'text-white' : 'text-white'}`}>
                        {option.title}
                      </p>
                      <p className={`text-[10px] sm:text-xs transition-colors line-clamp-1 ${isHovered ? 'text-white/80' : 'text-gray-400'}`}>
                        {option.description}
                      </p>

                      {/* Delete button on hover */}
                      <div className={`mt-2 flex justify-center transition-all duration-300 ${
                        isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
                      }`}>
                        <div className="px-2 py-1 rounded-full bg-white/20 flex items-center gap-1 backdrop-blur-sm">
                          <Trash2 className="w-3 h-3 text-white" />
                          <span className="text-white text-[10px] font-medium">Delete</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Glow effect */}
                  {isHovered && (
                    <div className={`absolute -inset-1 bg-gradient-to-br ${option.gradient} opacity-20 blur-xl -z-10 rounded-2xl animate-pulse`} />
                  )}
                </button>
              );
            })}
          </div>

          {/* Warning Banner */}
          <div className="mt-4 p-3 sm:p-4 rounded-xl bg-gradient-to-r from-red-500/10 via-orange-500/10 to-yellow-500/10 border border-red-500/20">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-gradient-to-br from-red-500/20 to-orange-500/20 flex items-center justify-center animate-pulse flex-shrink-0">
                <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 text-red-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-red-400 font-semibold text-xs sm:text-sm">⚠️ Warning: Permanent Actions</p>
                <p className="text-gray-400 text-[10px] sm:text-xs mt-0.5">
                  Deleted data cannot be recovered. Make sure you have backups before proceeding.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent className="bg-gradient-to-br from-slate-900 via-red-900/20 to-slate-900 border-red-500/30 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-3">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${selectedOption?.gradient || 'from-red-500 to-orange-500'} flex items-center justify-center ${isProcessing ? 'animate-spin' : 'animate-pulse'}`}>
                {selectedOption && <selectedOption.icon className="w-6 h-6 text-white" />}
              </div>
              <div>
                <span className="block">{selectedOption?.title}</span>
                <span className="text-sm text-gray-400 font-normal">{selectedOption?.count} items will be deleted</span>
              </div>
            </DialogTitle>
            <DialogDescription className="text-gray-400 mt-4">
              <div className="space-y-4">
                {/* Danger Badge */}
                <div className="flex justify-center">
                  {selectedOption && getDangerBadge(selectedOption.dangerLevel)}
                </div>

                {/* Progress Bar during deletion */}
                {isProcessing && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400">Deleting...</span>
                      <span className="text-red-400 font-mono">{deletedCount} deleted</span>
                    </div>
                    <Progress value={deleteProgress} className="h-2 bg-red-500/20" />
                  </div>
                )}

                {/* Warning */}
                {!isProcessing && (
                  <>
                    <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30">
                      <div className="flex items-center gap-2 mb-2">
                        <AlertTriangle className="w-5 h-5 text-red-400" />
                        <span className="text-red-400 font-semibold">This action is irreversible!</span>
                      </div>
                      <p className="text-xs text-gray-400">
                        All {selectedOption?.count || 0} items will be permanently deleted from the database.
                      </p>
                    </div>

                    {/* Confirmation Input */}
                    <div className="space-y-2">
                      <Label className="text-white text-sm">
                        Type <span className="font-mono text-red-400 bg-red-500/10 px-2 py-0.5 rounded">{selectedOption?.confirmText}</span> to confirm:
                      </Label>
                      <Input
                        value={confirmInput}
                        onChange={(e) => setConfirmInput(e.target.value)}
                        placeholder="Type confirmation text..."
                        className="bg-white/5 border-white/20 text-white font-mono"
                      />
                    </div>

                    {/* Checkbox */}
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="understand-risk"
                        checked={understandRisk}
                        onCheckedChange={(checked) => setUnderstandRisk(checked as boolean)}
                        className="border-red-500/50 data-[state=checked]:bg-red-500"
                      />
                      <label htmlFor="understand-risk" className="text-sm text-gray-400 cursor-pointer">
                        I understand this action cannot be undone
                      </label>
                    </div>
                  </>
                )}
              </div>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 mt-4">
            <Button
              variant="outline"
              onClick={() => setShowConfirmDialog(false)}
              className="border-white/20 text-white hover:bg-white/10"
              disabled={isProcessing}
            >
              <XCircle className="w-4 h-4 mr-2" />
              Cancel
            </Button>
            <Button
              onClick={handleConfirmDelete}
              disabled={confirmInput !== selectedOption?.confirmText || !understandRisk || isProcessing}
              className={`bg-gradient-to-r ${selectedOption?.gradient || 'from-red-500 to-orange-500'} text-white border-0 hover:opacity-90 disabled:opacity-50`}
            >
              {isProcessing ? (
                <>
                  <Loader className="w-4 h-4 mr-2 animate-spin" />
                  Deleting... {deleteProgress}%
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Confirm Delete
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Success Animation Overlay */}
      {showSuccessAnimation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
          <div className="bg-green-500/90 text-white px-8 py-4 rounded-2xl shadow-2xl animate-bounce">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-8 h-8" />
              <span className="text-xl font-bold">Deleted Successfully!</span>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes gradient-x {
          0%, 100% { transform: translateX(-100%); }
          50% { transform: translateX(100%); }
        }
        .animate-gradient-x {
          animation: gradient-x 3s ease infinite;
        }
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(20px, -30px) scale(1.1); }
          50% { transform: translate(-20px, 20px) scale(0.9); }
          75% { transform: translate(30px, 10px) scale(1.05); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out forwards;
        }
      `}</style>
    </>
  );
}
