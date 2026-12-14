// @ts-nocheck
import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Calendar, MapPin, Clock, Users, Music, Star, Ticket, TrendingUp, Loader } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';

interface Event {
  _row_id: number;
  title: string;
  event_date: string;
  event_time?: string;
  location?: string;
  event_type?: string;
  expected_attendees?: number;
  actual_attendees?: number;
  image_emoji?: string;
  description?: string;
}

interface Interest {
  event_id: number;
}

const todayStr = () => new Date().toISOString().split('T')[0];

const MusicEvents = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState<Event[]>([]);
  const [interests, setInterests] = useState<Set<number>>(new Set());
  const [busyId, setBusyId] = useState<number | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const user = await auth.getUser();
        if (!user) return;
        const uid = user.userUuid || user.uuid;

        const [eventsData, myInterests] = await Promise.all([
          db.query<Event>('music_events', { order: 'event_date.asc' }),
          db.query<Interest>('event_interests', { user_id: `eq.${uid}` }),
        ]);
        setEvents(eventsData || []);
        setInterests(new Set((myInterests || []).map((i) => Number(i.event_id))));
      } catch (e) {
        console.error('Error loading events:', e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const toggleInterest = async (event: Event) => {
    const user = await auth.getUser();
    const uid = user?.userUuid || user?.uuid;
    if (!uid) return;

    setBusyId(event._row_id);
    try {
      if (interests.has(event._row_id)) {
        await db.delete('event_interests', { event_id: `eq.${event._row_id}`, user_id: `eq.${uid}` });
        setInterests((prev) => {
          const next = new Set(prev);
          next.delete(event._row_id);
          return next;
        });
        toast({ title: 'Interest removed' });
      } else {
        await db.insert('event_interests', { event_id: event._row_id, user_id: uid });
        setInterests((prev) => new Set(prev).add(event._row_id));
        toast({ title: '✨ Marked as interested!', description: 'Aapko is event ke baare mein notify kiya jayega.' });
      }
    } catch (e) {
      console.error('Error updating interest:', e);
      toast({ title: 'Kuch galat ho gaya, dobara try karein', variant: 'destructive' });
    } finally {
      setBusyId(null);
    }
  };

  const today = todayStr();
  const upcoming = events.filter((e) => e.event_date >= today);
  const past = events.filter((e) => e.event_date < today).sort((a, b) => (a.event_date < b.event_date ? 1 : -1));
  const totalExpected = upcoming.reduce((s, e) => s + (e.expected_attendees || 0), 0);

  const formatDate = (d: string) =>
    new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="rounded-2xl bg-gradient-to-r from-purple-900/40 via-violet-900/30 to-indigo-900/40 border border-purple-500/20 p-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
              <Calendar className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Music Events</h1>
              <p className="text-gray-400">Shows, concerts & live performances</p>
            </div>
            <Badge className="ml-auto bg-green-500/20 text-green-400 border-green-500/30">REAL DATA</Badge>
          </div>
        </div>

        {loading ? (
          <div className="py-16 text-center">
            <Loader className="w-8 h-8 text-purple-400 animate-spin mx-auto" />
            <p className="text-gray-400 mt-3 text-sm">Events load ho rahe hain...</p>
          </div>
        ) : (
          <>
            {/* Real Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { icon: Calendar, label: 'Upcoming', value: upcoming.length, color: 'text-purple-400' },
                { icon: Users, label: 'Expected Audience', value: totalExpected.toLocaleString(), color: 'text-blue-400' },
                { icon: Ticket, label: 'Events Done', value: past.length, color: 'text-green-400' },
                { icon: Star, label: 'My Interests', value: interests.size, color: 'text-yellow-400' },
              ].map((stat) => (
                <div key={stat.label} className="rounded-xl bg-white/5 border border-white/10 p-4 text-center">
                  <stat.icon className={`w-6 h-6 ${stat.color} mx-auto mb-2`} />
                  <p className="text-2xl font-bold text-white">{stat.value}</p>
                  <p className="text-xs text-gray-400">{stat.label}</p>
                </div>
              ))}
            </div>

            {/* Upcoming Events */}
            <div className="rounded-2xl bg-gray-900/50 border border-white/10 p-6">
              <div className="flex items-center gap-2 mb-4">
                <Music className="w-5 h-5 text-purple-400" />
                <h2 className="text-lg font-bold text-white">Upcoming Events</h2>
              </div>
              {upcoming.length === 0 ? (
                <p className="text-gray-400 text-sm text-center py-6">Abhi koi upcoming event nahi hai. Naye events yahan aayenge.</p>
              ) : (
                <div className="space-y-4">
                  {upcoming.map((event) => (
                    <div key={event._row_id} className="flex items-start gap-4 p-4 rounded-xl bg-white/5 border border-white/10 hover:border-purple-500/30 transition-all">
                      <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center text-2xl flex-shrink-0">
                        {event.image_emoji || '🎵'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <h3 className="text-white font-medium">{event.title}</h3>
                          <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30 text-[10px]">{event.event_type}</Badge>
                        </div>
                        {event.description && <p className="text-xs text-gray-400 mb-2">{event.description}</p>}
                        <div className="flex flex-wrap gap-3 text-xs text-gray-400">
                          <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {formatDate(event.event_date)}</span>
                          {event.event_time && <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {event.event_time}</span>}
                          {event.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {event.location}</span>}
                          {!!event.expected_attendees && <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {event.expected_attendees}+ expected</span>}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        disabled={busyId === event._row_id}
                        onClick={() => toggleInterest(event)}
                        className={interests.has(event._row_id)
                          ? 'bg-purple-500 text-white hover:bg-purple-600'
                          : 'bg-white/10 text-white hover:bg-white/20'
                        }
                      >
                        <Star className="w-4 h-4 mr-1" />
                        {busyId === event._row_id ? '...' : interests.has(event._row_id) ? 'Interested' : 'Mark Interest'}
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Past Events */}
            <div className="rounded-2xl bg-white/5 border border-white/10 p-6">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-5 h-5 text-green-400" />
                <h2 className="text-lg font-bold text-white">Past Events</h2>
              </div>
              {past.length === 0 ? (
                <p className="text-gray-400 text-sm text-center py-6">Koi past event record nahi mila.</p>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {past.map((event) => (
                    <div key={event._row_id} className="p-4 rounded-xl bg-white/5 border border-white/10">
                      <h3 className="text-white font-medium">{event.title}</h3>
                      <p className="text-xs text-gray-400 mt-1">{formatDate(event.event_date)} • {event.location}</p>
                      <div className="flex items-center justify-between mt-3">
                        <span className="text-xs text-gray-400"><Users className="w-3 h-3 inline mr-1" />{(event.actual_attendees || event.expected_attendees || 0)} attended</span>
                        <Badge className="bg-gray-500/20 text-gray-400 border-gray-500/30 text-[10px]">{event.event_type}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default MusicEvents;
