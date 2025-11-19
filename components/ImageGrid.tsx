import React from 'react';
import { ProcessedImage } from '../types';
import { X, RotateCw, MoveLeft, MoveRight, FileImage } from 'lucide-react';

interface ImageGridProps {
  images: ProcessedImage[];
  onRemove: (id: string) => void;
  onRotate: (id: string) => void;
  onMove: (id: string, direction: 'left' | 'right') => void;
}

const ImageGrid: React.FC<ImageGridProps> = ({ images, onRemove, onRotate, onMove }) => {
  if (images.length === 0) return null;

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 w-full">
      {images.map((img, index) => (
        <div 
          key={img.id} 
          className="group relative bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden transition-all hover:shadow-md"
        >
            {/* Header actions */}
            <div className="absolute top-2 right-2 z-10 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                    onClick={(e) => { e.stopPropagation(); onRotate(img.id); }}
                    className="p-1.5 bg-white/90 rounded-full text-slate-700 hover:text-indigo-600 hover:bg-white shadow-sm backdrop-blur-sm"
                    title="Rotate 90°"
                >
                    <RotateCw size={14} />
                </button>
                <button 
                    onClick={(e) => { e.stopPropagation(); onRemove(img.id); }}
                    className="p-1.5 bg-white/90 rounded-full text-slate-700 hover:text-red-600 hover:bg-white shadow-sm backdrop-blur-sm"
                    title="Remove"
                >
                    <X size={14} />
                </button>
            </div>

            {/* Image Preview Container */}
            <div className="aspect-[3/4] w-full bg-slate-100 flex items-center justify-center overflow-hidden p-4 relative">
                <div 
                  className="relative shadow-sm transition-transform duration-300 ease-out"
                  style={{ 
                      transform: `rotate(${img.rotation}deg)`,
                      maxWidth: img.rotation % 180 === 0 ? '100%' : '70%',
                      maxHeight: img.rotation % 180 === 0 ? '100%' : '70%'
                  }}
                >
                    <img 
                        src={img.previewUrl} 
                        alt="Preview" 
                        className="object-contain max-w-full max-h-full rounded-sm"
                    />
                </div>
                {/* Page Number Badge */}
                <div className="absolute bottom-2 right-2 bg-slate-900/70 text-white text-[10px] font-bold px-2 py-0.5 rounded-full backdrop-blur-sm">
                    {index + 1}
                </div>
            </div>

            {/* Footer Info & Order Controls */}
            <div className="p-3 bg-white border-t border-slate-100 flex justify-between items-center">
                <div className="flex items-center gap-2 truncate">
                    <FileImage size={14} className="text-slate-400 flex-shrink-0" />
                    <span className="text-xs text-slate-600 truncate max-w-[80px] font-medium" title={img.file.name}>
                        {img.file.name}
                    </span>
                </div>
                
                <div className="flex items-center gap-1">
                    <button 
                        onClick={() => onMove(img.id, 'left')}
                        disabled={index === 0}
                        className={`p-1 rounded hover:bg-slate-100 ${index === 0 ? 'text-slate-200' : 'text-slate-500 hover:text-indigo-600'}`}
                    >
                        <MoveLeft size={14} />
                    </button>
                    <button 
                        onClick={() => onMove(img.id, 'right')}
                        disabled={index === images.length - 1}
                        className={`p-1 rounded hover:bg-slate-100 ${index === images.length - 1 ? 'text-slate-200' : 'text-slate-500 hover:text-indigo-600'}`}
                    >
                        <MoveRight size={14} />
                    </button>
                </div>
            </div>
        </div>
      ))}
    </div>
  );
};

export default ImageGrid;