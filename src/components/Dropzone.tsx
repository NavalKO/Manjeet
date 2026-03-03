import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, CheckCircle2, XCircle, Database, Sparkles } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface DropzoneProps {
  onFilesSelected: (pdf: File | null, excel: File | null) => void;
  pdfFile: File | null;
  excelFile: File | null;
}

export const Dropzone: React.FC<DropzoneProps> = ({ onFilesSelected, pdfFile, excelFile }) => {
  const onDropPdf = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      onFilesSelected(acceptedFiles[0], excelFile);
    }
  }, [excelFile, onFilesSelected]);

  const onDropExcel = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      onFilesSelected(pdfFile, acceptedFiles[0]);
    }
  }, [pdfFile, onFilesSelected]);

  const { getRootProps: getPdfProps, getInputProps: getPdfInputProps, isDragActive: isPdfActive } = useDropzone({
    onDrop: onDropPdf,
    accept: { 'application/pdf': ['.pdf'] },
    multiple: false
  });

  const { getRootProps: getExcelProps, getInputProps: getExcelInputProps, isDragActive: isExcelActive } = useDropzone({
    onDrop: onDropExcel,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls']
    },
    multiple: false
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl mx-auto">
      {/* PDF Dropzone */}
      <div
        {...getPdfProps()}
        className={cn(
          "relative group cursor-pointer rounded-2xl border-2 border-dashed p-12 transition-all duration-300 ease-in-out flex flex-col items-center justify-center gap-4",
          isPdfActive ? "border-shipsy-blue bg-shipsy-blue/5" : "border-zinc-200 hover:border-shipsy-blue/30 bg-white",
          pdfFile && "border-emerald-500 bg-emerald-50/50"
        )}
      >
        <input {...getPdfInputProps()} />
        <div className={cn(
          "w-16 h-16 rounded-full flex items-center justify-center transition-colors",
          pdfFile ? "bg-emerald-100 text-emerald-600" : "bg-zinc-100 text-zinc-400 group-hover:bg-shipsy-blue/10 group-hover:text-shipsy-blue"
        )}>
          {pdfFile ? <CheckCircle2 size={32} /> : <FileText size={32} />}
        </div>
        <div className="text-center">
          <p className="font-medium text-zinc-900">
            {pdfFile ? pdfFile.name : "Upload Invoice PDF"}
          </p>
          <p className="text-sm text-zinc-500 mt-1">
            {pdfFile ? "File ready for processing" : "Drag & drop or click to browse"}
          </p>
        </div>
        {pdfFile && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onFilesSelected(null, excelFile);
            }}
            className="absolute top-4 right-4 text-zinc-400 hover:text-red-500 transition-colors"
          >
            <XCircle size={20} />
          </button>
        )}
      </div>

      {/* Excel Dropzone (Reference Only) */}
      <div
        {...getExcelProps()}
        className={cn(
          "relative group cursor-pointer rounded-2xl border-2 border-dashed p-12 transition-all duration-300 ease-in-out flex flex-col items-center justify-center gap-4",
          isExcelActive ? "border-shipsy-blue bg-shipsy-blue/5" : "border-zinc-200 hover:border-shipsy-blue/30 bg-white",
          excelFile && "border-emerald-500 bg-emerald-50/50"
        )}
      >
        <input {...getExcelInputProps()} />
        <div className={cn(
          "w-16 h-16 rounded-full flex items-center justify-center transition-colors",
          excelFile ? "bg-emerald-100 text-emerald-600" : "bg-zinc-100 text-zinc-400 group-hover:bg-shipsy-blue/10 group-hover:text-shipsy-blue"
        )}>
          {excelFile ? <CheckCircle2 size={32} /> : <Database size={32} />}
        </div>
        <div className="text-center">
          <p className="font-medium text-zinc-900">
            {excelFile ? excelFile.name : "Upload Transactional Data"}
          </p>
          <p className="text-sm text-zinc-500 mt-1">
            {excelFile ? "Reference file attached" : "Supports all File Formats "}
          </p>
        </div>
        {excelFile && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onFilesSelected(pdfFile, null);
            }}
            className="absolute top-4 right-4 text-zinc-400 hover:text-red-500 transition-colors"
          >
            <XCircle size={20} />
          </button>
        )}
      </div>
    </div>
  );
};
