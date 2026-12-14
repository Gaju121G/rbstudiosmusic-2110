// @ts-nocheck
import { Card, CardContent } from '@/components/ui/card';
import AlbumPosterSlider from '@/components/landing/AlbumPosterSlider';

const AdminAlbumPostersPreview = () => {
  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            👁️ Website Live Preview
          </h2>
          <p className="text-gray-400 text-sm mt-1">
            See exactly how poster slider looks on homepage - Real-time preview
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-green-500/20 border border-green-500/30 rounded-full">
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          <span className="text-green-400 text-sm font-medium">Live</span>
        </div>
      </div>

      {/* Preview Container - simulating homepage */}
      <Card className="bg-gradient-to-b from-slate-900 to-slate-950 border-white/10 overflow-hidden">
        <CardContent className="p-0">
          <AlbumPosterSlider />
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card className="bg-blue-500/10 border-blue-500/30">
        <CardContent className="p-4">
          <p className="text-blue-300 text-sm">
            💡 <strong>Tip:</strong> Edit posters in "Album Poster Slider" tab to update this preview in real-time. 
            Changes appear instantly on homepage!
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminAlbumPostersPreview;
