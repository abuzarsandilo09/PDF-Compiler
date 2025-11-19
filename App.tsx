import React, { useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { ProcessedImage, PdfSettings, PageSize, PageOrientation } from './types';
import DropArea from './components/DropArea';
import ImageGrid from './components/ImageGrid';
import Controls from './components/Controls';
import { generatePdf } from './services/pdfService';
import { generateSmartMetadata } from './services/geminiService';
import { Layers, Github, AlertCircle } from 'lucide-react';

const App: React.FC = () => {
  const [images, setImages] = useState<ProcessedImage[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [settings, setSettings] = useState<PdfSettings>({
    pageSize: PageSize.A4,
    orientation: PageOrientation.PORTRAIT,
    margin: 10,
    imagesPerPage: 1,
    title: '',
    subject: '',
    filename: 'images.pdf',
  });

  const handleFilesAdded = useCallback((files: File[]) => {
    const newImages: ProcessedImage[] = files.map(file => ({
      id: uuidv4(),
      file,
      previewUrl: URL.createObjectURL(file),
      rotation: 0,
      width: 0,
      height: 0, // Dimensions loaded async ideally, but we rely on render/pdf generation
    }));
    setImages(prev => [...prev, ...newImages]);
    setError(null);
  }, []);

  const handleRemove = (id: string) => {
    setImages(prev => {
      const target = prev.find(img => img.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter(img => img.id !== id);
    });
  };

  const handleRotate = (id: string) => {
    setImages(prev => prev.map(img => 
      img.id === id ? { ...img, rotation: (img.rotation + 90) % 360 } : img
    ));
  };

  const handleMove = (id: string, direction: 'left' | 'right') => {
    setImages(prev => {
      const index = prev.findIndex(img => img.id === id);
      if (index === -1) return prev;
      
      const newIndex = direction === 'left' ? index - 1 : index + 1;
      if (newIndex < 0 || newIndex >= prev.length) return prev;

      const newArr = [...prev];
      [newArr[index], newArr[newIndex]] = [newArr[newIndex], newArr[index]];
      return newArr;
    });
  };

  const handleAutoSuggest = async () => {
    if (images.length === 0) return;
    setIsAnalyzing(true);
    setError(null);
    
    try {
      const files = images.map(img => img.file);
      const result = await generateSmartMetadata(files);
      
      setSettings(prev => ({
        ...prev,
        title: result.title,
        subject: result.subject,
        filename: result.filename.endsWith('.pdf') ? result.filename : `${result.filename}.pdf`,
      }));
    } catch (err) {
      setError("Failed to generate AI suggestions. Check your API key.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      // Tiny timeout to allow UI to update state before blocking thread
      await new Promise(resolve => setTimeout(resolve, 100));
      await generatePdf(images, settings);
    } catch (err) {
      console.error(err);
      setError("Failed to generate PDF. Please try fewer images.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 backdrop-blur-md bg-white/80">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-indigo-200 shadow-lg">
              <Layers size={20} />
            </div>
            <span className="font-bold text-xl text-slate-800 tracking-tight">SnapCompile</span>
          </div>
          
          <a href="#" className="text-slate-400 hover:text-slate-600 transition-colors">
            <Github size={20} />
          </a>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Main Content Area */}
            <div className="lg:col-span-8 space-y-6">
                
                {/* Error Message */}
                {error && (
                    <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 flex items-center gap-3 text-sm">
                        <AlertCircle className="w-5 h-5 flex-shrink-0" />
                        {error}
                    </div>
                )}

                {/* Drop Zone - Show compact if we have images */}
                {images.length === 0 ? (
                    <DropArea onFilesAdded={handleFilesAdded} />
                ) : (
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                                <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md text-sm border border-slate-200">{images.length}</span>
                                Pages to compile
                            </h2>
                            <button 
                                onClick={() => setImages([])}
                                className="text-sm text-red-500 hover:text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors font-medium"
                            >
                                Clear All
                            </button>
                        </div>
                        
                        <ImageGrid 
                            images={images} 
                            onRemove={handleRemove} 
                            onRotate={handleRotate}
                            onMove={handleMove}
                        />
                        
                        {/* Compact Add More */}
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            <DropArea onFilesAdded={handleFilesAdded} isCompact />
                        </div>
                    </div>
                )}
            </div>

            {/* Sidebar Controls */}
            <div className="lg:col-span-4 relative">
                <Controls 
                    settings={settings}
                    onSettingsChange={setSettings}
                    onGenerate={handleGenerate}
                    onAutoSuggest={handleAutoSuggest}
                    isGenerating={isGenerating}
                    isAnalyzing={isAnalyzing}
                    hasImages={images.length > 0}
                />
            </div>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 mt-12">
          <div className="max-w-7xl mx-auto px-4 text-center text-slate-400 text-sm">
              <p>© {new Date().getFullYear()} SnapCompile. Client-side processing only.</p>
          </div>
      </footer>
    </div>
  );
};

export default App;