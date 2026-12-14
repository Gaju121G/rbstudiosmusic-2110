// @ts-nocheck
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  Bell,
  Megaphone,
  Calendar,
  FileText,
  ExternalLink,
  Download,
  AlertCircle,
  CheckCircle,
  Info,
  AlertTriangle,
  Sparkles,
  Crown,
  Star,
  Zap,
  Globe,
  Mail,
  X,
  ChevronRight,
  Pin,
  Clock
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';

interface User {
  user_id: string;
}

interface Notice {
  _row_id: number;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'urgent' | 'success';
  priority: 'low' | 'medium' | 'high';
  link?: string;
  link_text?: string;
  pdf_url?: string;
  is_pinned?: number;
  _created_at?: number;
  expires_at?: number;
  target_type?: 'all' | 'artists' | 'labels';
}

interface NoticeBoardProps {
  userType?: 'artist' | 'label';
}

const NoticeBoard = ({ userType = 'label' }: NoticeBoardProps) => {
  const { toast } = useToast();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [selectedNotice, setSelectedNotice] = useState<Notice | null>(null);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [readIds, setReadIds] = useState<Set<number>>(new Set());
  const [animationActive, setAnimationActive] = useState(true);

  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    fetchNotices();
    getCurrentUser();
  }, []);

  const getCurrentUser = async () => {
    try {
      const user = await auth.getUser();
      setCurrentUser(user);
    } catch (error) {
      console.error('Error getting current user:', error);
    }
  };

  const fetchNotices = async () => {
    try {
      // Fetch from database
      const allNotices = await db.query('notices', {
        order: '_created_at.desc'
      }) || [];

      // Filter notices for user type and expiry
      const now = Math.floor(Date.now() / 1000); // Convert to seconds for Unix timestamp
      const filteredNotices = allNotices.filter((notice: Notice) => 
        (notice.target_type === 'all' || notice.target_type === userType) &&
        (!notice.expires_at || notice.expires_at > now)
      );

      // Sort: pinned first, then by date
      const sortedNotices = filteredNotices.sort((a: Notice, b: Notice) => {
        if (a.is_pinned && !b.is_pinned) return -1;
        if (!a.is_pinned && b.is_pinned) return 1;
        return (b._created_at || 0) - (a._created_at || 0);
      });

      setNotices(sortedNotices);

      // Real unread count — notice_reads table se
      try {
        const user = await auth.getUser();
        const uid = user?.userUuid || user?.uuid;
        if (uid) {
          const reads = (await db.query('notice_reads', { user_id: `eq.${uid}` })) || [];
          const readSet = new Set(reads.map((r) => Number((r as { notice_id?: number }).notice_id) || 0));
          setReadIds(readSet);
          setUnreadCount(sortedNotices.filter((n) => !readSet.has(n._row_id)).length);
        } else {
          setUnreadCount(sortedNotices.length);
        }
      } catch {
        setUnreadCount(sortedNotices.length);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error fetching notices:', error);
      setLoading(false);
    }
  };

  const getNoticeIcon = (type: Notice['type']) => {
    switch (type) {
      case 'urgent':
        return <AlertCircle className="w-6 h-6 text-red-500 animate-pulse" />;
      case 'warning':
        return <AlertTriangle className="w-6 h-6 text-orange-500" />;
      case 'success':
        return <CheckCircle className="w-6 h-6 text-green-500" />;
      default:
        return <Info className="w-6 h-6 text-blue-500" />;
    }
  };

  const getNoticeGradient = (type: Notice['type'], priority: Notice['priority']) => {
    if (priority === 'high' || type === 'urgent') {
      return 'from-red-500/10 to-orange-500/10 border-red-500/30';
    }
    if (type === 'success') {
      return 'from-green-500/10 to-emerald-500/10 border-green-500/30';
    }
    if (type === 'warning') {
      return 'from-yellow-500/10 to-orange-500/10 border-yellow-500/30';
    }
    return 'from-blue-500/10 to-cyan-500/10 border-blue-500/30';
  };

  const getPriorityBadge = (priority: Notice['priority']) => {
    switch (priority) {
      case 'high':
        return <Badge className="bg-red-500/20 text-red-400 border-red-500/30 animate-pulse">
          <Zap className="w-3 h-3 mr-1" /> Urgent
        </Badge>;
      case 'medium':
        return <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
          <Star className="w-3 h-3 mr-1" /> Important
        </Badge>;
      default:
        return <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30">
          <Info className="w-3 h-3 mr-1" /> Info
        </Badge>;
    }
  };

  const handleOpenNotice = (notice: Notice) => {
    setSelectedNotice(notice);
    if (!readIds.has(notice._row_id)) {
      setReadIds((prev) => new Set(prev).add(notice._row_id));
      setUnreadCount((c) => Math.max(0, c - 1));
      auth.getUser().then((user) => {
        const uid = user?.userUuid || user?.uuid;
        if (!uid) return;
        db.insert('notice_reads', { notice_id: notice._row_id, user_id: uid, read_at: Math.floor(Date.now() / 1000) }).catch(() => {});
      });
    }
  };

  const formatDate = (timestamp?: number) => {
    if (!timestamp) return 'N/A';
    const date = new Date(timestamp * 1000); // Convert Unix timestamp to ms
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1a0b2e] via-[#2a1050] to-[#12071f] p-4 sm:p-6 border border-amber-400/30 shadow-2xl shadow-purple-900/30">
        <div className="absolute -top-16 -right-10 w-56 h-56 rounded-full bg-amber-400/20 blur-3xl" />
        <div className="absolute -bottom-20 -left-10 w-56 h-56 rounded-full bg-fuchsia-500/20 blur-3xl" />
        <div className="relative z-10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div className="relative shrink-0">
              <div className="absolute inset-0 bg-amber-400/40 rounded-2xl blur-lg animate-pulse" />
              <div className="relative w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-amber-300 to-yellow-600 flex items-center justify-center shadow-lg">
                <Megaphone className="w-6 h-6 sm:w-8 sm:h-8 text-[#2a1050]" />
              </div>
              {unreadCount > 0 && (
                <div className="absolute -top-2 -right-2 min-w-6 h-6 px-1 bg-red-500 rounded-full flex items-center justify-center border-2 border-[#1a0b2e] shadow-lg">
                  <span className="text-white text-xs font-bold">{unreadCount}</span>
                </div>
              )}
            </div>
            <div className="min-w-0">
              <h2 className="text-xl sm:text-3xl font-extrabold bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-200 bg-clip-text text-transparent flex items-center gap-2">
                Notice Board
                <Sparkles className="w-5 h-5 text-amber-300 animate-pulse shrink-0" />
              </h2>
              <p className="text-purple-200/80 text-xs sm:text-sm mt-0.5">
                {unreadCount} new {unreadCount === 1 ? 'notice' : 'notices'} · {notices.length} total
              </p>
            </div>
          </div>
          <Badge className="hidden sm:flex bg-amber-400/15 text-amber-300 border border-amber-400/40 px-4 py-2 shrink-0">
            <Crown className="w-4 h-4 mr-1" />
            Royal Banjara Studio
          </Badge>
        </div>
      </div>

      {/* Notices List — scrollable, poora text dikhta hai */}
      {loading ? (
        <Card className="border-purple-200 dark:border-purple-800">
          <CardContent className="p-12 text-center">
            <Bell className="w-12 h-12 text-purple-400 mx-auto mb-4 animate-spin" />
            <p className="text-gray-500">Loading notices...</p>
          </CardContent>
        </Card>
      ) : notices.length === 0 ? (
        <Card className="border-purple-200 dark:border-purple-800">
          <CardContent className="p-12 text-center">
            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-600 mb-2">No Notices</h3>
            <p className="text-gray-500">You're all caught up! No new notices at the moment.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="notice-scroll max-h-[70vh] sm:max-h-[520px] overflow-y-auto pr-2 -mr-2">
          <div className="grid gap-4">
          {notices.map((notice, index) => (
            <Card
              key={notice._row_id}
              className={`group relative overflow-hidden cursor-pointer rounded-2xl border bg-gradient-to-br backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl active:scale-[0.99] ${getNoticeGradient(notice.type, notice.priority)} ${
                notice.is_pinned ? 'ring-2 ring-amber-400/60' : ''
              }`}
              style={{
                animation: `fadeInUp 0.5s ease-out ${index * 0.1}s both`
              }}
              onClick={() => handleOpenNotice(notice)}
            >
              {notice.is_pinned && (
                <div className="absolute top-4 right-4 z-10">
                  <Pin className="w-5 h-5 text-purple-500 animate-pulse" />
                </div>
              )}

              <CardContent className="p-3.5 sm:p-5">
                <div className="flex gap-3 sm:gap-4">
                  {/* Icon */}
                  <div className="flex-shrink-0">
                    <div className={`w-11 h-11 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br ${
                      notice.type === 'urgent' ? 'from-red-500 to-orange-500' :
                      notice.type === 'warning' ? 'from-yellow-500 to-orange-500' :
                      notice.type === 'success' ? 'from-green-500 to-emerald-500' :
                      'from-blue-500 to-cyan-500'
                    } flex items-center justify-center shadow-lg`}>
                      {getNoticeIcon(notice.type)}
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-1.5 sm:gap-2 mb-2 pr-6">
                      <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors flex items-center gap-2 flex-wrap">
                        {notice.title}
                        {!readIds.has(notice._row_id) && (
                          <span className="text-[10px] font-bold bg-gradient-to-r from-purple-500 to-pink-500 text-white px-1.5 py-0.5 rounded-full flex-shrink-0">NEW</span>
                        )}
                      </h3>
                      {getPriorityBadge(notice.priority)}
                    </div>

                    <p className="text-gray-600 dark:text-gray-400 text-sm whitespace-pre-wrap leading-relaxed mb-3">
                      {notice.message}
                    </p>

                    {/* Footer */}
                    <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {formatDate(notice._created_at)}
                      </span>
                      {notice.expires_at && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          Expires: {formatDate(notice.expires_at)}
                        </span>
                      )}
                      {(notice.link || notice.pdf_url) && (
                        <span className="flex items-center gap-1 text-purple-600 dark:text-purple-400 font-medium">
                          Click to view
                          <ChevronRight className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Arrow */}
                  <div className="flex-shrink-0 self-center hidden sm:block">
                    <ChevronRight className="w-6 h-6 text-gray-400 group-hover:text-purple-500 group-hover:translate-x-1 transition-all" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          </div>
        </div>
      )}

      {/* Scroll hint */}
      {!loading && notices.length > 2 && (
        <p className="text-center text-xs text-gray-500 flex items-center justify-center gap-1">
          <ChevronRight className="w-3 h-3 rotate-90" /> Scroll karke saare notices padhein <ChevronRight className="w-3 h-3 -rotate-90" />
        </p>
      )}

      {/* Notice Detail Dialog */}
      <Dialog open={!!selectedNotice} onOpenChange={() => setSelectedNotice(null)}>
        <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border-amber-400/30">
          {selectedNotice && (
            <>
              <DialogHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      {getNoticeIcon(selectedNotice.type)}
                      {getPriorityBadge(selectedNotice.priority)}
                      {selectedNotice.is_pinned && (
                        <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30">
                          <Pin className="w-3 h-3 mr-1" /> Pinned
                        </Badge>
                      )}
                    </div>
                    <DialogTitle className="text-2xl">{selectedNotice.title}</DialogTitle>
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-6 mt-4">
                {/* Message */}
                <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800">
                  <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                    {selectedNotice.message}
                  </p>
                </div>

                {/* Metadata */}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-800">
                    <p className="text-gray-500 mb-1">Posted Date</p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {formatDate(selectedNotice._created_at)}
                    </p>
                  </div>
                  {selectedNotice.expires_at && (
                    <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-800">
                      <p className="text-gray-500 mb-1">Expires On</p>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {new Date(selectedNotice.expires_at).toLocaleDateString('en-US', { 
                          weekday: 'short', 
                          month: 'short', 
                          day: 'numeric' 
                        })}
                      </p>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-3">
                  {selectedNotice.link && (
                    <Button 
                      asChild
                      className="flex-1 min-w-[200px] bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                    >
                      <a href={selectedNotice.link} className="flex items-center justify-center gap-2">
                        <ExternalLink className="w-4 h-4" />
                        {selectedNotice.link_text || 'Open Link'}
                      </a>
                    </Button>
                  )}
                  
                  {selectedNotice.pdf_url && (
                    <>
                      <Button 
                        asChild
                        variant="outline"
                        className="flex-1 min-w-[200px] border-purple-300 text-purple-600 hover:bg-purple-50"
                      >
                        <a href={selectedNotice.pdf_url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2">
                          <FileText className="w-4 h-4" />
                          View PDF
                        </a>
                      </Button>
                      <Button 
                        asChild
                        variant="outline"
                        className="flex-1 min-w-[200px] border-green-300 text-green-600 hover:bg-green-50"
                      >
                        <a href={selectedNotice.pdf_url} download className="flex items-center justify-center gap-2">
                          <Download className="w-4 h-4" />
                          Download PDF
                        </a>
                      </Button>
                    </>
                  )}
                </div>

                {/* Close Button */}
                <Button 
                  variant="outline" 
                  onClick={() => setSelectedNotice(null)}
                  className="w-full"
                >
                  Close Notice
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .notice-scroll::-webkit-scrollbar {
          width: 6px;
        }
        .notice-scroll::-webkit-scrollbar-track {
          background: rgba(168, 85, 247, 0.08);
          border-radius: 8px;
        }
        .notice-scroll::-webkit-scrollbar-thumb {
          background: linear-gradient(to bottom, #a855f7, #ec4899);
          border-radius: 8px;
        }
        .notice-scroll {
          scrollbar-width: thin;
          scrollbar-color: #a855f7 rgba(168, 85, 247, 0.08);
          -webkit-overflow-scrolling: touch;
          scroll-snap-type: y proximity;
        }
        .notice-scroll > div > div {
          scroll-snap-align: start;
        }
      `}</style>
    </div>
  );
};

export default NoticeBoard;
