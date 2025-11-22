
import React, { useState, useCallback } from 'react';
import { UploadIcon } from './Icons';

interface DocumentUploaderProps {
  id: string;
  onFileSelect: (file: File) => void;
  selectedFile: File | null;
  title: string;
}

const DocumentUploader: React.FC<DocumentUploaderProps> = ({ id, onFileSelect, selectedFile, title }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  const handleDragEnter = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  };

  return (
    <div>
      <label
        htmlFor={id}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-lg cursor-pointer transition-colors duration-300
          ${isDragging ? 'border-cyan-400 bg-slate-700' : 'border-slate-600 bg-slate-800 hover:bg-slate-700'}`}
      >
        <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
          <UploadIcon className="w-10 h-10 mb-3 text-slate-400" />
          <p className="mb-2 text-sm text-slate-400">
            <span className="font-semibold">{title}</span> hoặc nhấn để chọn
          </p>
          <p className="text-xs text-slate-500">Bất kỳ loại tài liệu nào</p>
        </div>
        <input id={id} type="file" className="hidden" onChange={handleFileChange} />
      </label>
      {selectedFile && (
        <div className="mt-3 text-sm text-center text-slate-300 bg-slate-700/50 py-2 px-4 rounded-md truncate">
          Đã chọn: <span className="font-medium">{selectedFile.name}</span>
        </div>
      )}
    </div>
  );
};

export default DocumentUploader;
