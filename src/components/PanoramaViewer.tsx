import React, { useState, useRef, useEffect } from 'react';
import { Compass, RotateCw, ZoomIn, ZoomOut, Maximize2, Sparkles, MapPin } from 'lucide-react';

interface PanoramaScene {
  id: string;
  name: string;
  location: string;
  description: string;
  image: string;
  fov?: number;
}

const SCENES: PanoramaScene[] = [
  {
    id: 'netarhat_sunset',
    name: 'Magnolia Sunset Point',
    location: 'Netarhat, Latehar',
    description: '3,700-ft high ridge overlooking the Chotanagpur valleys with glowing crimson sunset horizons.',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=2000&q=80'
  },
  {
    id: 'hundru_falls',
    name: 'Hundru Falls Gorge',
    location: 'Ranchi',
    description: 'A 322-foot plunging cascade surrounded by Precambrian rocky gorges and Subarnarekha riverbed.',
    image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=2000&q=80'
  },
  {
    id: 'patratu_valley',
    name: 'Patratu Sinuous Valley & Dam',
    location: 'Ramgarh',
    description: 'Serpentine hairpin bends carved through emerald hills leading into the sparkling Patratu Dam reservoir.',
    image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=2000&q=80'
  },
  {
    id: 'betla_forest',
    name: 'Betla Sal Canopy & Ancient Fort',
    location: 'Palamu Tiger Reserve',
    description: 'Dense deciduous sal and bamboo forests hiding 16th-century Chero dynasty twin brick forts.',
    image: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=2000&q=80'
  }
];

export const PanoramaViewer: React.FC = () => {
  const [activeScene, setActiveScene] = useState<PanoramaScene>(SCENES[0]);
  const [yaw, setYaw] = useState<number>(0);
  const [pitch, setPitch] = useState<number>(0);
  const [zoom, setZoom] = useState<number>(1);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [autoRotate, setAutoRotate] = useState(true);

  const containerRef = useRef<HTMLDivElement>(null);
  const animFrameRef = useRef<number | null>(null);

  // Auto-rotation effect
  useEffect(() => {
    if (!autoRotate || isDragging) return;

    const step = () => {
      setYaw((prev) => (prev + 0.12) % 360);
      animFrameRef.current = requestAnimationFrame(step);
    };
    animFrameRef.current = requestAnimationFrame(step);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [autoRotate, isDragging]);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const deltaX = e.clientX - dragStart.x;
    const deltaY = e.clientY - dragStart.y;
    setYaw((prev) => (prev - deltaX * 0.3 + 360) % 360);
    setPitch((prev) => Math.max(-45, Math.min(45, prev + deltaY * 0.2)));
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleResetView = () => {
    setYaw(0);
    setPitch(0);
    setZoom(1);
    setAutoRotate(true);
  };

  return (
    <div className="bg-[#0b1836] border border-white/10 rounded-2xl p-5 shadow-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Compass className="w-5 h-5 text-blue-400" />
            <span>360° Virtual Tours & VR Panorama</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Immersive 360° panoramas of Jharkhand's natural wonders. Click and drag to look around.
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setAutoRotate(!autoRotate)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all flex items-center gap-1.5 ${
              autoRotate
                ? 'bg-blue-600/20 border-blue-500/40 text-blue-300'
                : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
            }`}
          >
            <RotateCw className={`w-3.5 h-3.5 ${autoRotate ? 'animate-spin' : ''}`} />
            <span>Auto-Orbit</span>
          </button>

          <button
            onClick={handleResetView}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 transition-colors"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Scene Selector Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-3 scrollbar-none">
        {SCENES.map((scene) => (
          <button
            key={scene.id}
            onClick={() => {
              setActiveScene(scene);
              handleResetView();
            }}
            className={`px-3 py-1.5 rounded-xl text-xs whitespace-nowrap font-semibold border transition-all flex items-center gap-1.5 cursor-pointer ${
              activeScene.id === scene.id
                ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-600/30'
                : 'bg-white/[0.03] text-slate-300 hover:text-white border-white/10 hover:bg-white/[0.08]'
            }`}
          >
            <MapPin className="w-3 h-3 text-emerald-400" />
            <span>{scene.name}</span>
          </button>
        ))}
      </div>

      {/* Panorama Canvas Container */}
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className="relative w-full h-[400px] md:h-[460px] rounded-xl overflow-hidden cursor-grab active:cursor-grabbing select-none border border-white/10 bg-black"
      >
        {/* Dynamic 360 panoramic viewport background with pitch & yaw transforms */}
        <div
          className="absolute inset-0 transition-transform duration-75 ease-out"
          style={{
            backgroundImage: `url('${activeScene.image}')`,
            backgroundSize: `${280 * zoom}% auto`,
            backgroundPosition: `${yaw * 3.5}px ${pitch * 2 + 50}%`,
            backgroundRepeat: 'repeat-x'
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30 pointer-events-none" />

        {/* Overlay Badges */}
        <div className="absolute top-4 left-4 z-10 flex flex-col gap-1 pointer-events-none">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-black/60 backdrop-blur-md border border-white/15 text-xs font-semibold text-white">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>{activeScene.name}</span>
            <span className="text-slate-400">• {activeScene.location}</span>
          </div>
          <p className="text-[11px] text-slate-300 max-w-sm mt-1 drop-shadow-md">
            {activeScene.description}
          </p>
        </div>

        {/* Compass Heading Indicator */}
        <div className="absolute top-4 right-4 z-10 flex items-center gap-2 bg-black/60 backdrop-blur-md border border-white/15 px-3 py-1 rounded-lg text-xs text-white">
          <Compass className="w-3.5 h-3.5 text-blue-400" />
          <span className="font-mono">{Math.round(yaw)}° {yaw < 90 ? 'N' : yaw < 180 ? 'E' : yaw < 270 ? 'S' : 'W'}</span>
        </div>

        {/* Zoom & Quick Controls in Viewport */}
        <div className="absolute bottom-4 right-4 z-10 flex items-center gap-1 bg-black/70 backdrop-blur-md border border-white/15 p-1 rounded-xl">
          <button
            onClick={() => setZoom((z) => Math.min(2.5, z + 0.2))}
            title="Zoom In"
            className="p-2 text-slate-300 hover:text-white rounded-lg hover:bg-white/10"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => setZoom((z) => Math.max(0.8, z - 0.2))}
            title="Zoom Out"
            className="p-2 text-slate-300 hover:text-white rounded-lg hover:bg-white/10"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              if (containerRef.current?.requestFullscreen) {
                containerRef.current.requestFullscreen();
              }
            }}
            title="Fullscreen VR Mode"
            className="p-2 text-slate-300 hover:text-white rounded-lg hover:bg-white/10"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>

        {/* Interaction Hint */}
        <div className="absolute bottom-4 left-4 z-10 pointer-events-none text-[11px] text-slate-300 bg-black/50 px-2.5 py-1 rounded-md border border-white/10 backdrop-blur-sm">
          🖱️ Drag mouse horizontally/vertically to pan 360°
        </div>
      </div>
    </div>
  );
};
