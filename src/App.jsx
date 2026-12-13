import { useEffect, useState } from 'react';
import EasterEgg from './components/EasterEgg';
import PrintPortfolio from './components/PrintPortfolio';
import LiquidLanding from './components/liquid/LiquidLanding';
import { exportPdfDirectly, PDF_CACHE_VERSION } from './data/personal';
import { Download, ExternalLink, X, Palette, Printer, Shield, Layers } from 'lucide-react';
import './print.css';

export default function App() {
  const [tab, setTab] = useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const urlTab = params.get('tab') || params.get('persona');
      if (urlTab === 'dev' || urlTab === 'code') return 'dev';
      if (urlTab === 'creative' || urlTab === 'design') return 'creative';
      const saved = localStorage.getItem('kv-portfolio-tab');
      if (saved === 'dev') return 'dev';
      if (saved === 'creative') return 'creative';
    }
    return 'creative';
  });

  const handleTabChange = (newTab) => {
    setTab(newTab);
    if (typeof window !== 'undefined') {
      localStorage.setItem('kv-portfolio-tab', newTab);
    }
  };
  const [easterEggOpen, setEasterEggOpen] = useState(false);
  const [showPrintPreview, setShowPrintPreview] = useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return params.get('cv') === 'true' || params.get('preview') === 'true' || params.has('cv');
    }
    return false;
  });
  const [pdfMode, setPdfMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const modeParam = params.get('mode');
      if (modeParam === 'it' || modeParam === 'dev' || modeParam === 'security') return 'it';
      if (modeParam === 'print' || modeParam === 'white') return 'print';
      if (modeParam === 'design' || modeParam === 'creative') return 'design';
      if (modeParam === 'all' || modeParam === 'full') return 'all';
    }
    return tab === 'creative' ? 'design' : 'it';
  });
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfStatusText, setPdfStatusText] = useState('');

  const activePdfFilename =
    pdfMode === 'design'
      ? 'Khoa_Vo_Creative_AI_Lead_CV.pdf'
      : pdfMode === 'print'
      ? 'Khoa_Vo_Creative_AI_Lead_CV_Print.pdf'
      : pdfMode === 'it'
      ? 'Khoa_Vo_Security_Architect_CV.pdf'
      : 'Khoa_Vo_Full_Portfolio_CV.pdf';

  const activePdfUrl = `/${activePdfFilename}?v=${PDF_CACHE_VERSION}`;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.classList.add('dark');
    document.documentElement.classList.remove('light');
    try {
      localStorage.setItem('kv-portfolio-theme', 'dark');
    } catch {
      // ignore storage access issues
    }
  }, []);

  // Listen for open-pdf-preview event from downloadCV()
  useEffect(() => {
    const handleOpenPdf = (e) => {
      const targetMode = e?.detail?.mode || (tab === 'creative' ? 'design' : 'it');
      setPdfMode(targetMode);
      setShowPrintPreview(true);
    };

    window.addEventListener('open-pdf-preview', handleOpenPdf);
    return () => window.removeEventListener('open-pdf-preview', handleOpenPdf);
  }, [tab]);

  const handleOpenPdfModal = (mode) => {
    setPdfMode(mode || (tab === 'creative' ? 'design' : 'it'));
    setShowPrintPreview(true);
  };

  const handleDownloadPdf = async () => {
    const title =
      pdfMode === 'design'
        ? 'Khoa Vo - AI Creative Manager Portfolio & CV'
        : pdfMode === 'print'
        ? 'Khoa Vo - AI Creative Manager Portfolio & CV (Print Edition)'
        : pdfMode === 'all'
        ? 'Khoa Vo - Full Portfolio CV'
        : 'Khoa Vo - IT Systems & Security Architect Portfolio CV';

    await exportPdfDirectly(
      (loading, status) => {
        setIsGeneratingPdf(loading);
        setPdfStatusText(status || '');
      },
      { title, filename: activePdfFilename, mode: pdfMode }
    );
  };

  return (
    <>
      <LiquidLanding
        tab={tab}
        setTab={handleTabChange}
        onOpenPdf={handleOpenPdfModal}
        onEasterEgg={() => setEasterEggOpen(true)}
      />

      <EasterEgg open={easterEggOpen} onClose={() => setEasterEggOpen(false)} />

      {/* Live PDF Preview Overlay */}
      {showPrintPreview && (
        <div className="pdf-preview-backdrop fixed inset-0 z-[200] bg-black/90 backdrop-blur-xl flex flex-col">
          {/* Top Bar (Hidden on paper) */}
          <div className="no-print bg-[#0A0D0C]/95 text-white border-b border-white/10 shrink-0 z-[210] shadow-2xl backdrop-blur-md">
            <div className="max-w-7xl mx-auto p-2 sm:p-3.5 flex flex-col md:flex-row items-center justify-between gap-2.5 sm:gap-3">
              {/* Left: Document Title + Live Badge + Mobile Close */}
              <div className="flex items-center justify-between w-full md:w-auto gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#1B4DFF] shrink-0" />
                  <span className="font-mono font-bold text-xs sm:text-sm text-white truncate tracking-wide">
                    {pdfMode === 'it' && 'IT SYSTEMS & SECURITY PORTFOLIO CV'}
                    {pdfMode === 'design' && 'CREATIVE MANAGER & AI PORTFOLIO CV'}
                    {pdfMode === 'print' && 'CREATIVE PORTFOLIO CV · PRINT EDITION'}
                    {pdfMode === 'all' && 'FULL DUAL-TRACK PORTFOLIO CV'}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-white/70 font-mono shrink-0">
                    {pdfMode === 'it' && '6p · White A4 Print'}
                    {pdfMode === 'design' && '12p · 16:9 Behance'}
                    {pdfMode === 'print' && '12p · White Paper Print'}
                    {pdfMode === 'all' && '18p · Dual-Track'}
                  </span>
                </div>

                {/* Mobile Close Button (Top-Right) */}
                <button
                  onClick={() => setShowPrintPreview(false)}
                  className="md:hidden w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 flex items-center justify-center text-white transition-all cursor-pointer shrink-0"
                  title="Close preview"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Right: Mode Switcher & Actions */}
              <div className="flex items-center justify-between md:justify-end gap-2 sm:gap-3 w-full md:w-auto flex-wrap sm:flex-nowrap">
                {/* Interactive Mode Switcher */}
                <div className="flex items-center bg-black/80 p-0.5 sm:p-1 rounded-full border border-white/15 shadow-inner">
                  <button
                    onClick={() => setPdfMode('design')}
                    className={`px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      pdfMode === 'design'
                        ? 'bg-white text-black shadow-md'
                        : 'text-white/70 hover:text-white'
                    }`}
                  >
                    <Palette size={12} />
                    <span>Creative</span>
                    <span className="text-[9px] opacity-70 hidden sm:inline">(12p)</span>
                  </button>
                  <button
                    onClick={() => setPdfMode('print')}
                    className={`px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      pdfMode === 'print'
                        ? 'bg-white text-black shadow-md'
                        : 'text-white/70 hover:text-white'
                    }`}
                    title="Ink-saving white paper edition for laser & office printing"
                  >
                    <Printer size={12} />
                    <span>Print</span>
                    <span className="text-[9px] opacity-70 hidden sm:inline">(White)</span>
                  </button>
                  <button
                    onClick={() => setPdfMode('it')}
                    className={`px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      pdfMode === 'it'
                        ? 'bg-white text-black shadow-md'
                        : 'text-white/70 hover:text-white'
                    }`}
                  >
                    <Shield size={12} />
                    <span>IT</span>
                    <span className="text-[9px] opacity-70 hidden sm:inline">(6p)</span>
                  </button>
                  <button
                    onClick={() => setPdfMode('all')}
                    className={`px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      pdfMode === 'all'
                        ? 'bg-white text-black shadow-md'
                        : 'text-white/70 hover:text-white'
                    }`}
                  >
                    <Layers size={12} />
                    <span>Full</span>
                    <span className="text-[9px] opacity-70 hidden sm:inline">(18p)</span>
                  </button>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <button
                    onClick={handleDownloadPdf}
                    disabled={isGeneratingPdf}
                    className="bg-white hover:bg-white/90 active:scale-95 text-black text-[11px] sm:text-xs font-mono font-extrabold shadow-md py-1.5 sm:py-2 px-3 sm:px-4 rounded-full transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1.5 shrink-0"
                    title="Download white A4 printable vector PDF"
                  >
                    <Download size={13} className="shrink-0" />
                    <span>{pdfStatusText || (isGeneratingPdf ? 'Downloading...' : 'Download PDF')}</span>
                  </button>
                  <a
                    href={activePdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="liquid-glass hover:bg-white/10 active:scale-95 text-white/90 hover:text-white text-[11px] sm:text-xs font-mono font-bold py-1.5 sm:py-2 px-2.5 sm:px-3.5 rounded-full transition-all border border-white/15 flex items-center gap-1.5 shrink-0"
                    title="Open PDF in a dedicated browser tab"
                  >
                    <ExternalLink size={13} className="shrink-0" />
                    <span className="hidden xs:inline">Open in Tab</span>
                  </a>
                  <button
                    onClick={() => setShowPrintPreview(false)}
                    className="hidden md:inline-flex liquid-glass px-3.5 py-2 text-white/80 hover:text-white rounded-full text-xs font-mono font-semibold transition-all border border-white/15 cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Native Embedded PDF Preview */}
          <div className="flex-1 min-h-0 bg-[#141519] flex flex-col">
            <iframe
              key={activePdfUrl}
              src={`${activePdfUrl}#view=FitH`}
              title={activePdfFilename}
              className="w-full h-full border-0 flex-1 bg-[#141519]"
            />
          </div>
        </div>
      )}

      {/* Fallback Standalone Print Container: strictly hidden on screen, active only for @media print */}
      {!showPrintPreview && (
        <div className="standalone-print-mount hidden print:block" aria-hidden="true">
          <div className="printable-cv-area">
            <PrintPortfolio mode={tab === 'creative' ? 'design' : 'it'} />
          </div>
        </div>
      )}
    </>
  );
}
