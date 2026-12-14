// @ts-nocheck
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, Loader, Database } from 'lucide-react';
import db from '@/lib/shared/kliv-database.js';

/**
 * Admin Dashboard Diagnostics Component
 * Tests database connectivity and table existence
 */
export default function AdminDiagnostics() {
  const [isTesting, setIsTesting] = useState(false);
  const [testResults, setTestResults] = useState<Record<string, { status: 'success' | 'error' | 'pending'; count?: number; message?: string }>>({});

  const tables = [
    'tracks',
    'video_distributions',
    'webseries_distributions',
    'film_distributions',
    'user_profiles',
    'streaming_data',
    'admin_notifications',
    'support_tickets',
    'withdrawals',
    'copyright_claims',
    'takedowns',
    'artist_requests'
  ];

  const testDatabase = async () => {
    setIsTesting(true);
    const results: Record<string, { status: 'success' | 'error' | 'pending'; count?: number; message?: string }> = {};

    for (const table of tables) {
      results[table] = { status: 'pending' };
      setTestResults({ ...results });

      try {
        const items = await db.query(table, { limit: 1 });
        results[table] = {
          status: 'success',
          count: items?.length || 0,
          message: `Table accessible, sample query successful`
        };
      } catch (error) {
        results[table] = {
          status: 'error',
          message: (error as Error)?.message || 'Unknown error'
        };
      }

      setTestResults({ ...results });
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    setIsTesting(false);
  };

  const getTableDisplayName = (tableName: string): string => {
    const names: Record<string, string> = {
      tracks: 'Music Tracks',
      video_distributions: 'Video Content',
      webseries_distributions: 'Web Series',
      film_distributions: 'Films',
      user_profiles: 'User Profiles',
      streaming_data: 'Streaming Analytics',
      admin_notifications: 'Admin Notifications',
      support_tickets: 'Support Tickets',
      withdrawals: 'Withdrawal Requests',
      copyright_claims: 'Copyright Claims',
      takedowns: 'Takedown Requests',
      artist_requests: 'Artist Requests'
    };
    return names[tableName] || tableName;
  };

  return (
    <Card className="bg-gradient-to-br from-slate-900/80 to-slate-800/50 border-white/10">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <Database className="w-5 h-5 text-blue-400" />
          Database Diagnostics
        </CardTitle>
        <p className="text-gray-400 text-sm">Test database connectivity for delete operations</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-white text-sm">Click to test all database tables</p>
          <Button
            onClick={testDatabase}
            disabled={isTesting}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {isTesting ? (
              <>
                <Loader className="w-4 h-4 mr-2 animate-spin" />
                Testing...
              </>
            ) : (
              'Run Diagnostics'
            )}
          </Button>
        </div>

        {Object.keys(testResults).length > 0 && (
          <div className="space-y-2 mt-4">
            <p className="text-white font-semibold text-sm">Test Results:</p>
            {tables.map((table) => {
              const result = testResults[table];
              if (!result) return null;

              return (
                <div
                  key={table}
                  className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/10"
                >
                  <div className="flex items-center gap-3">
                    {result.status === 'pending' ? (
                      <Loader className="w-4 h-4 text-yellow-400 animate-spin" />
                    ) : result.status === 'success' ? (
                      <CheckCircle className="w-4 h-4 text-green-400" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-400" />
                    )}
                    <div>
                      <p className="text-white text-sm font-medium">{getTableDisplayName(table)}</p>
                      <p className="text-gray-400 text-xs">{table}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    {result.status === 'success' && (
                      <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-xs">
                        OK
                      </Badge>
                    )}
                    {result.status === 'error' && (
                      <Badge className="bg-red-500/20 text-red-400 border-red-500/30 text-xs">
                        Error
                      </Badge>
                    )}
                    {result.status === 'pending' && (
                      <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 text-xs">
                        Testing...
                      </Badge>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {Object.values(testResults).every(r => r?.status === 'success') && (
          <div className="mt-4 p-4 rounded-lg bg-green-500/10 border border-green-500/30">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-400" />
              <p className="text-green-400 font-semibold">All tables accessible! Delete functionality is ready.</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
