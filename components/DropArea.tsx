import React, { useRef, useState } from 'react';
import { Upload, ImagePlus } from 'lucide-react';

interface DropAreaProps {
  onFilesAdded: (files: File[]) => void;
  isCompact?: boolean;
}

const DropArea: React.FC<DropAreaProps> = ({ onFilesAdded, isCompact = false }) => {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const imageFiles = Array.from(e.dataTransfer.files).filter((file: File) => file.type.startsWith('image/'));
      onFilesAdded(imageFiles);
    }
  };

  const handleClick = () => {
    inputRef.current?.click();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const imageFiles = Array.from(e.target.files).filter((file: File) => file.type.startsWith('image/'));
      onFilesAdded(imageFiles);
    }
    // Reset input to allow selecting same files again if needed
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  if (isCompact) {
    return (
      <div 
        onClick={handleClick}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          border-2 border-dashed rounded-xl cursor-pointer transition-all duration-200 flex flex-col items-center justify-center p-4 h-full min-h-[160px]
          ${isDragging 
            ? 'border-indigo-500 bg-indigo-50' 
            : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50 bg-white'}
        `}
      >
        <input 
            type="file" 
            multiple 
            accept="image/*" 
            ref={inputRef} 
            className="hidden" 
            onChange={handleInputChange}
        />
        <ImagePlus className={`w-8 h-8 mb-2 ${isDragging ? 'text-indigo-600' : 'text-slate-400'}`} />
        <p className="text-sm text-center font-medium text-slate-600">Add more images</p>
      </div>
    );
  }

  return (
    <div 
      onClick={handleClick}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`
        w-full border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-300 flex flex-col items-center justify-center py-20 px-4
        ${isDragging 
          ? 'border-indigo-500 bg-indigo-50 shadow-inner scale-[0.99]' 
          : 'border-slate-300 hover:border-indigo-400 hover:bg-white bg-slate-50/50'}
      `}
    >
      <input 
        type="file" 
        multiple 
        accept="image/*" 
        ref={inputRef} 
        className="hidden" 
        onChange={handleInputChange}
      />
      <div className={`p-4 rounded-full bg-white shadow-sm mb-4 ${isDragging ? 'text-indigo-600' : 'text-slate-700'}`}>
        <Upload className="w-8 h-8" />
      </div>
      <h3 className="text-xl font-semibold text-slate-800 mb-2">Drop images here</h3>
      <p className="text-slate-500 text-center max-w-md">
        Support for JPG, PNG, WEBP, and GIF. <br/>
        <span className="text-sm text-slate-400">Click to browse files</span>
      </p>
    </div>
  );
};

export default DropArea;