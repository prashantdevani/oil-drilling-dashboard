import React, { useState, useRef } from 'react';
import { IconUpload, IconCheck, IconAlertCircle, IconFile } from '@tabler/icons-react';
import { drillingDataService } from '../../services/api';
import { UploadResponse } from '../../types';

interface FileUploadProps {
  onUploadSuccess: (data: UploadResponse) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onUploadSuccess }) => {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error' | null; message: string }>({
    type: null,
    message: '',
  });
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] ?? null;
    setFile(selected);
    setStatus({ type: null, message: '' });
  };

  const handleUpload = async () => {
    if (!file) {
      setStatus({ type: 'error', message: 'Please select a file to upload' });
      return;
    }
    setUploading(true);
    setStatus({ type: null, message: '' });
    try {
      const response = await drillingDataService.uploadFile(file);
      setStatus({
        type: 'success',
        message: `Uploaded successfully! ${response.dataPoints} data points processed.`,
      });
      onUploadSuccess(response);
      setFile(null);
      if (inputRef.current) inputRef.current.value = '';
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      setStatus({
        type: 'error',
        message: err.response?.data?.error || 'Error uploading file',
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <label className="flex items-center gap-2 px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm text-gray-600 dark:text-gray-300">
        <IconFile size={15} />
        {file ? (
          <span className="max-w-[160px] truncate text-gray-800 dark:text-gray-200">{file.name}</span>
        ) : (
          <span className="text-gray-400">Select Excel file (.xlsx, .xls)</span>
        )}
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls"
          onChange={handleFileChange}
          className="hidden"
        />
      </label>

      <button
        onClick={handleUpload}
        disabled={!file || uploading}
        className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg text-sm font-medium transition-colors"
      >
        <IconUpload size={14} />
        {uploading ? 'Uploading...' : 'Upload'}
      </button>

      {status.type && (
        <div
          className={`flex items-center gap-1.5 text-sm px-2 py-1 rounded ${
            status.type === 'success'
              ? 'text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-900/20'
              : 'text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-900/20'
          }`}
        >
          {status.type === 'success' ? (
            <IconCheck size={14} />
          ) : (
            <IconAlertCircle size={14} />
          )}
          {status.message}
        </div>
      )}
    </div>
  );
};

export default FileUpload;
