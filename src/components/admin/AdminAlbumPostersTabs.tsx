// @ts-nocheck
import { useState } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Edit, Eye } from 'lucide-react';
import AdminAlbumPosters from '@/components/admin/AdminAlbumPosters';
import AdminAlbumPostersPreview from '@/components/admin/AdminAlbumPostersPreview';

const AdminAlbumPostersTabs = () => {
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');

  return (
    <div className="space-y-6">
      {/* Custom Tab Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            🎨 Album Poster Slider Manager
          </h2>
          <p className="text-gray-400 text-sm mt-1">
            Manage homepage posters - Edit & Preview in real-time
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-green-500/20 border border-green-500/30 rounded-full">
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          <span className="text-green-400 text-sm font-medium">Live</span>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'edit' | 'preview')} className="w-full">
        <TabsList className="bg-white/5 border border-white/10 p-1 w-full sm:w-auto">
          <TabsTrigger value="edit" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-pink-600 data-[state=active]:text-white">
            <Edit className="w-4 h-4 mr-2" /> Edit Posters
          </TabsTrigger>
          <TabsTrigger value="preview" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-600 data-[state=active]:to-emerald-600 data-[state=active]:text-white">
            <Eye className="w-4 h-4 mr-2" /> Live Preview
          </TabsTrigger>
        </TabsList>

        <TabsContent value="edit" className="mt-6">
          <AdminAlbumPosters />
        </TabsContent>

        <TabsContent value="preview" className="mt-6">
          <AdminAlbumPostersPreview />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminAlbumPostersTabs;
