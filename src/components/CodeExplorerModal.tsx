import React, { useState } from 'react';
import { PHP_FILES } from '../data/phpFiles';
import JSZip from 'jszip';
import confetti from 'canvas-confetti';
import { Download, Copy, Check, FileCode, Folder, Database, BookOpen, X, Sparkles } from 'lucide-react';

interface CodeExplorerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CodeExplorerModal: React.FC<CodeExplorerModalProps> = ({ isOpen, onClose }) => {
  const fileKeys = Object.keys(PHP_FILES);
  const [selectedFile, setSelectedFile] = useState<string>('config.php');
  const [copied, setCopied] = useState<boolean>(false);
  const [isZipping, setIsZipping] = useState<boolean>(false);

  if (!isOpen) return null;

  const currentContent = PHP_FILES[selectedFile] || '';

  const handleCopy = () => {
    navigator.clipboard.writeText(currentContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadZip = async () => {
    setIsZipping(true);
    try {
      const zip = new JSZip();
      const folder = zip.folder('roomify');

      // Add all PHP, SQL, CSS, and MD files
      for (const [filePath, content] of Object.entries(PHP_FILES)) {
        folder?.file(filePath, content);
      }

      // Generate zip
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'roomify_xampp_htdocs.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 }
      });
    } catch (err) {
      console.error('Error generating zip:', err);
    } finally {
      setIsZipping(false);
    }
  };

  const getFileIcon = (file: string) => {
    if (file.endsWith('.sql')) return <Database className="w-4 h-4 text-amber-500" />;
    if (file.endsWith('.md')) return <BookOpen className="w-4 h-4 text-emerald-500" />;
    if (file.endsWith('.css')) return <FileCode className="w-4 h-4 text-sky-500" />;
    return <FileCode className="w-4 h-4 text-pink-500" />;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white w-full max-w-6xl h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-pink-200">
        {/* MODAL HEADER */}
        <div className="bg-gradient-to-r from-[#FFF0F5] via-[#FFF8E7] to-[#FEF9C3] px-6 py-4 border-b border-pink-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-pink-100 text-pink-700 flex items-center justify-center font-bold text-xl shadow-sm">
              📁
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-gray-900">Source Code PHP Native (XAMPP Ready)</h3>
                <span className="bg-pink-100 text-pink-800 text-xs font-bold px-2.5 py-0.5 rounded-full border border-pink-300">
                  htdocs/roomify
                </span>
              </div>
              <p className="text-xs text-gray-600">
                17 File lengkap tanpa framework, siap di-extract ke <code className="bg-white/80 px-1 py-0.5 rounded text-pink-700 font-mono">C:/xampp/htdocs/roomify/</code>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadZip}
              disabled={isZipping}
              className="flex items-center gap-2 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-md hover:shadow-lg transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              {isZipping ? 'Membuat ZIP...' : 'Unduh ZIP (XAMPP Ready)'}
            </button>

            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-700 hover:bg-white/60 rounded-xl transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* MODAL BODY */}
        <div className="flex-1 flex overflow-hidden">
          {/* FILE LIST SIDEBAR */}
          <div className="w-72 bg-gray-50 border-r border-gray-200 flex flex-col overflow-y-auto p-3 gap-1">
            <div className="text-[11px] font-bold uppercase text-gray-400 px-3 py-1.5 flex items-center gap-1.5">
              <Folder className="w-3.5 h-3.5" /> Struktur File Roomify
            </div>

            {fileKeys.map((file) => {
              const isSelected = selectedFile === file;
              return (
                <button
                  key={file}
                  onClick={() => setSelectedFile(file)}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-mono text-left transition cursor-pointer ${
                    isSelected
                      ? 'bg-pink-100 text-pink-900 font-bold border border-pink-200 shadow-sm'
                      : 'text-gray-700 hover:bg-gray-200/70'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    {getFileIcon(file)}
                    <span className="truncate">{file}</span>
                  </div>
                  {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-pink-600"></span>}
                </button>
              );
            })}

            <div className="mt-auto pt-4 border-t border-gray-200 p-2">
              <div className="bg-amber-50 rounded-xl p-3 border border-amber-200 text-[11px] text-amber-900 leading-relaxed">
                <span className="font-bold flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Database:
                </span>
                Import file <code className="font-mono font-bold text-amber-800">database.sql</code> di phpMyAdmin untuk mengaktifkan 15 unit dan akun contoh.
              </div>
            </div>
          </div>

          {/* CODE VIEWER */}
          <div className="flex-1 flex flex-col bg-[#1E1E2E] text-gray-200 overflow-hidden font-mono text-xs">
            {/* FILE BAR */}
            <div className="bg-[#181825] px-4 py-2.5 border-b border-gray-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-gray-400">roomify/</span>
                <span className="text-pink-300 font-bold">{selectedFile}</span>
                <span className="text-gray-500 text-[10px] ml-2">
                  ({currentContent.split('\n').length} baris)
                </span>
              </div>

              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 bg-gray-800 hover:bg-gray-700 text-gray-200 px-3 py-1.5 rounded-lg text-xs transition cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Tersalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Salin Kode File</span>
                  </>
                )}
              </button>
            </div>

            {/* CODE CONTENT */}
            <div className="flex-1 overflow-auto p-4 leading-relaxed selection:bg-pink-700 selection:text-white">
              <pre className="text-gray-300 whitespace-pre">
                <code>{currentContent}</code>
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
