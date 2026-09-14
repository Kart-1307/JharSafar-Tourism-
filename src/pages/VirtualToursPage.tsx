import React from 'react';
import { PanoramaViewer } from '../components/PanoramaViewer';
import { Globe, Eye, Compass, Mountain } from 'lucide-react';

export const VirtualToursPage: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          <Globe className="w-6 h-6 text-cyan-400" />
          <span>360° Virtual Tours & Panoramic Exploration</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Explore Jharkhand's majestic natural wonders from anywhere with interactive 360-degree panoramas and VR support.
        </p>
      </div>

      {/* Panorama Viewer Component */}
      <PanoramaViewer />

      {/* Scenic Highlights Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-[#0b1836] border border-white/10 text-xs space-y-2">
          <div className="flex items-center gap-2 text-white font-bold">
            <Eye className="w-4 h-4 text-cyan-400" />
            <span>Magnolia Point (Netarhat)</span>
          </div>
          <p className="text-slate-300 leading-relaxed">
            Perched at 3,700 ft, Magnolia Sunset Point provides unbroken panoramic sightlines across misty valley chasms.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-[#0b1836] border border-white/10 text-xs space-y-2">
          <div className="flex items-center gap-2 text-white font-bold">
            <Mountain className="w-4 h-4 text-emerald-400" />
            <span>Hundru Falls Gorge (Ranchi)</span>
          </div>
          <p className="text-slate-300 leading-relaxed">
            A 322-foot sheer cliff where the Subarnarekha river carves circular rock pools into Precambrian formations.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-[#0b1836] border border-white/10 text-xs space-y-2">
          <div className="flex items-center gap-2 text-white font-bold">
            <Compass className="w-4 h-4 text-amber-400" />
            <span>Patratu Serpentine Valley</span>
          </div>
          <p className="text-slate-300 leading-relaxed">
            World-class scenic highway engineering cutting through dense green ranges down to the serene Patratu dam.
          </p>
        </div>
      </div>
    </div>
  );
};
