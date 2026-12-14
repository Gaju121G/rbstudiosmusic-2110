// @ts-nocheck
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Ban, Shield, AlertTriangle, Search, Trash2, Check, X, Unlock } from 'lucide-react';
import { toast } from 'sonner';
import db from '@/lib/shared/kliv-database.js';

interface IPBlock {
  _row_id: number;
  ip_address: string;
  block_reason?: string;
  blocked_by?: string;
  is_active: number;
  notes?: string;
  _created_at: number;
  _created_by: string;
}

const AdminIPBlockManager = () => {
  const [ipBlocks, setIpBlocks] = useState<IPBlock[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newIp, setNewIp] = useState('');
  const [newReason, setNewReason] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all');

  useEffect(() => {
    fetchIPBlocks();
  }, [filter]);

  const fetchIPBlocks = async () => {
    try {
      setLoading(true);
      const filters: string[] = [];
      if (filter === 'active') filters.push('is_active=eq.1');
      if (filter === 'inactive') filters.push('is_active=eq.0');

      const { data } = await db.query('ip_blocks', filters.length > 0 ? filters.join('&') : undefined);
      setIpBlocks(data || []);
    } catch (error) {
      console.error('Error fetching IP blocks:', error);
      toast.error('Failed to load IP blocks');
    } finally {
      setLoading(false);
    }
  };

  const handleAddBlock = async () => {
    if (!newIp.trim()) {
      toast.error('Please enter an IP address');
      return;
    }

    // Basic IP validation
    const ipRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
    if (!ipRegex.test(newIp.trim())) {
      toast.error('Please enter a valid IP address');
      return;
    }

    try {
      await db.insert('ip_blocks', {
        ip_address: newIp.trim(),
        block_reason: newReason.trim() || 'Blocked by administrator',
        notes: newNotes.trim(),
        is_active: 1
      });

      toast.success(`IP ${newIp} has been blocked`);
      setNewIp('');
      setNewReason('');
      setNewNotes('');
      setShowAddForm(false);
      fetchIPBlocks();
    } catch (error) {
      console.error('Error adding IP block:', error);
      toast.error('Failed to block IP address');
    }
  };

  const handleToggleBlock = async (rowId: number, currentStatus: number) => {
    try {
      await db.update('ip_blocks', { _row_id: `eq.${rowId}` }, {
        is_active: currentStatus ? 0 : 1
      });

      toast.success(currentStatus ? 'IP unblocked' : 'IP blocked');
      fetchIPBlocks();
    } catch (error) {
      console.error('Error toggling IP block:', error);
      toast.error('Failed to update IP block');
    }
  };

  const handleDeleteBlock = async (rowId: number) => {
    if (!confirm('Are you sure you want to delete this IP block?')) {
      return;
    }

    try {
      await db.delete('ip_blocks', { _row_id: `eq.${rowId}` });
      toast.success('IP block deleted');
      fetchIPBlocks();
    } catch (error) {
      console.error('Error deleting IP block:', error);
      toast.error('Failed to delete IP block');
    }
  };

  const filteredBlocks = ipBlocks.filter(block =>
    block.ip_address.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (block.block_reason && block.block_reason.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (block.notes && block.notes.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const activeCount = ipBlocks.filter(b => b.is_active).length;
  const inactiveCount = ipBlocks.length - activeCount;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold mb-2">IP Block Management</h2>
        <p className="text-muted-foreground">Manage blocked IP addresses across all browsers and devices</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-l-4 border-l-purple-500">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Total Blocked</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{ipBlocks.length}</div>
            <p className="text-sm text-muted-foreground">IP addresses</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Active Blocks</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-500">{activeCount}</div>
            <p className="text-sm text-muted-foreground">Currently blocking</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Inactive Blocks</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-500">{inactiveCount}</div>
            <p className="text-sm text-muted-foreground">Previously blocked</p>
          </CardContent>
        </Card>
      </div>

      {/* Add New Block Form */}
      {showAddForm && (
        <Card className="border-purple-500">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Ban className="w-5 h-5" />
              Block New IP Address
            </CardTitle>
            <CardDescription>Enter the IP address you want to block from accessing the platform</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">IP Address *</label>
              <Input
                placeholder="192.168.1.1"
                value={newIp}
                onChange={(e) => setNewIp(e.target.value)}
                className="font-mono"
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Block Reason *</label>
              <Input
                placeholder="e.g., Multiple violation attempts, Spam, etc."
                value={newReason}
                onChange={(e) => setNewReason(e.target.value)}
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Notes (Optional)</label>
              <Textarea
                placeholder="Additional notes about this block..."
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                rows={3}
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={handleAddBlock} className="flex-1">
                <Check className="w-4 h-4 mr-2" />
                Block IP Address
              </Button>
              <Button variant="outline" onClick={() => setShowAddForm(false)}>
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by IP, reason, or notes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            variant={filter === 'all' ? 'default' : 'outline'}
            onClick={() => setFilter('all')}
            size="sm"
          >
            All ({ipBlocks.length})
          </Button>
          <Button
            variant={filter === 'active' ? 'default' : 'outline'}
            onClick={() => setFilter('active')}
            size="sm"
          >
            Active ({activeCount})
          </Button>
          <Button
            variant={filter === 'inactive' ? 'default' : 'outline'}
            onClick={() => setFilter('inactive')}
            size="sm"
          >
            Inactive ({inactiveCount})
          </Button>
        </div>

        <Button onClick={() => setShowAddForm(!showAddForm)} className="whitespace-nowrap">
          <Ban className="w-4 h-4 mr-2" />
          Block New IP
        </Button>
      </div>

      {/* IP Blocks List */}
      {loading ? (
        <Card>
          <CardContent className="py-8">
            <div className="text-center text-muted-foreground">Loading IP blocks...</div>
          </CardContent>
        </Card>
      ) : filteredBlocks.length === 0 ? (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            {searchTerm ? 'No IP blocks found matching your search.' : 'No IP blocks found. Block an IP address to get started.'}
          </AlertDescription>
        </Alert>
      ) : (
        <div className="space-y-3">
          {filteredBlocks.map((block) => (
            <Card key={block._row_id} className={`${block.is_active ? 'border-l-4 border-l-red-500' : 'border-l-4 border-l-green-500'}`}>
              <CardContent className="py-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <Shield className={`w-4 h-4 ${block.is_active ? 'text-red-500' : 'text-green-500'}`} />
                      <span className="font-mono font-semibold">{block.ip_address}</span>
                      <Badge variant={block.is_active ? 'destructive' : 'secondary'}>
                        {block.is_active ? 'Blocked' : 'Unblocked'}
                      </Badge>
                    </div>

                    {block.block_reason && (
                      <p className="text-sm text-muted-foreground mb-1">
                        <span className="font-medium">Reason:</span> {block.block_reason}
                      </p>
                    )}

                    {block.notes && (
                      <p className="text-sm text-muted-foreground mb-2">
                        <span className="font-medium">Notes:</span> {block.notes}
                      </p>
                    )}

                    <p className="text-xs text-muted-foreground">
                      Added on {new Date(block._created_at * 1000).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggleBlock(block._row_id, block.is_active)}
                    >
                      {block.is_active ? <Unlock className="w-4 h-4" /> : <Ban className="w-4 h-4" />}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteBlock(block._row_id)}
                      className="text-red-500 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminIPBlockManager;
