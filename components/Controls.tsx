import React from 'react';
import { PdfSettings, PageSize, PageOrientation } from '../types';
import { Download, Sparkles, Settings2, FileText, Type, Layout, FileIcon, Grid } from 'lucide-react';

interface ControlsProps {
  settings: PdfSettings;
  onSettingsChange: (settings: PdfSettings) => void;
  onGenerate: () => void;
  onAutoSuggest: () => void;
  isGenerating: boolean;
  isAnalyzing: boolean;
  hasImages: boolean;
}

const Controls: React.FC<ControlsProps> = ({
  settings,
  onSettingsChange,
  onGenerate,
  onAutoSuggest,
  isGenerating,
  isAnalyzing,
  hasImages,
}) => {
  const handleChange = (key: keyof PdfSettings, value: any) => {
    onSettingsChange({ ...settings, [key]: value });
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 h-fit sticky top-6">
      <div className="flex items-center gap-2 mb-6 text-slate-800">
        <Settings2 className="w-5 h-5 text-indigo-600" />
        <h2 className="font-semibold text-lg">PDF Settings</h2>
      </div>

      <div className="space-y-6">
        {/* AI Section */}
        <div className="p-4 bg-gradient-to-br from-indigo-50 to-violet-50 rounded-xl border border-indigo-100">
            <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-indigo-900 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-indigo-500" />
                    AI Assistant
                </h3>
            </div>
            <p className="text-xs text-indigo-700/70 mb-3 leading-relaxed">
                Automatically analyze your images to generate a professional title, subject, and filename.
            </p>
            <button
                onClick={onAutoSuggest}
                disabled={!hasImages || isAnalyzing}
                className="w-full py-2 px-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-medium rounded-lg transition-colors shadow-sm flex items-center justify-center gap-2"
            >
                {isAnalyzing ? (
                    <>
                        <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Analyzing...
                    </>
                ) : (
                    <>
                        <Sparkles className="w-3.5 h-3.5" />
                        Auto-Fill Metadata
                    </>
                )}
            </button>
        </div>

        {/* Document Metadata */}
        <div className="space-y-3">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <FileText className="w-3 h-3" /> Document Info
            </label>
            <div>
                <label className="block text-xs text-slate-600 mb-1">Document Title</label>
                <div className="relative">
                    <Type className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                        type="text"
                        value={settings.title}
                        onChange={(e) => handleChange('title', e.target.value)}
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all placeholder:text-slate-400"
                        placeholder="My Compilation"
                    />
                </div>
            </div>
            <div>
                <label className="block text-xs text-slate-600 mb-1">Filename</label>
                <div className="relative">
                    <FileIcon className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                        type="text"
                        value={settings.filename}
                        onChange={(e) => handleChange('filename', e.target.value)}
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all placeholder:text-slate-400"
                        placeholder="document.pdf"
                    />
                </div>
            </div>
        </div>

        <hr className="border-slate-100" />

        {/* Layout Settings */}
        <div className="space-y-4">
             <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <Layout className="w-3 h-3" /> Layout
            </label>
            
            <div className="grid grid-cols-2 gap-3">
                <div>
                    <label className="block text-xs text-slate-600 mb-1">Size</label>
                    <select
                        value={settings.pageSize}
                        onChange={(e) => handleChange('pageSize', e.target.value)}
                        className="w-full px-2 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 cursor-pointer"
                    >
                        <option value={PageSize.A4}>A4</option>
                        <option value={PageSize.LETTER}>Letter</option>
                        <option value={PageSize.FIT_IMAGE} disabled={settings.imagesPerPage > 1}>Fit Image</option>
                    </select>
                </div>
                <div>
                    <label className="block text-xs text-slate-600 mb-1">Orientation</label>
                    <select
                        value={settings.orientation}
                        onChange={(e) => handleChange('orientation', e.target.value)}
                        className="w-full px-2 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 cursor-pointer"
                    >
                        <option value={PageOrientation.PORTRAIT}>Portrait</option>
                        <option value={PageOrientation.LANDSCAPE}>Landscape</option>
                    </select>
                </div>
            </div>

            <div>
                <label className="block text-xs text-slate-600 mb-1 flex items-center gap-1">
                    <Grid className="w-3 h-3" /> Images per Page
                </label>
                <select
                    value={settings.imagesPerPage}
                    onChange={(e) => handleChange('imagesPerPage', parseInt(e.target.value))}
                    className="w-full px-2 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 cursor-pointer"
                >
                    <option value={1}>1 - Standard</option>
                    <option value={2}>2 - Split (Half Page)</option>
                    <option value={4}>4 - Grid (2x2)</option>
                    <option value={6}>6 - Grid (2x3)</option>
                    <option value={8}>8 - Grid (2x4)</option>
                    <option value={9}>9 - Grid (3x3)</option>
                    <option value={12}>12 - Grid (3x4)</option>
                    <option value={16}>16 - Thumbnails</option>
                </select>
                {settings.imagesPerPage > 1 && (
                    <p className="text-[10px] text-slate-400 mt-1 italic">"Fit Image" size disabled in collage mode.</p>
                )}
            </div>

            <div>
                <label className="block text-xs text-slate-600 mb-1">
                    Margin ({settings.margin}mm)
                </label>
                <input
                    type="range"
                    min="0"
                    max="50"
                    step="5"
                    value={settings.margin}
                    onChange={(e) => handleChange('margin', parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
                <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                    <span>None</span>
                    <span>Standard</span>
                    <span>Wide</span>
                </div>
            </div>
        </div>

        <button
            onClick={onGenerate}
            disabled={!hasImages || isGenerating}
            className="w-full py-3.5 px-4 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-xl font-medium shadow-lg shadow-slate-900/10 transition-all transform active:scale-[0.98] flex items-center justify-center gap-2 mt-4"
        >
            {isGenerating ? (
                 <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Building PDF...</span>
                 </>
            ) : (
                <>
                    <Download className="w-5 h-5" />
                    <span>Download PDF</span>
                </>
            )}
        </button>
      </div>
    </div>
  );
};

export default Controls;