import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, CheckCircle, AlertCircle, X, Plus } from 'lucide-react';
import { cn } from '../lib/utils';
import { uploadSOW } from '../lib/api';
import { LoadingSpinner } from './LoadingSpinner';
import type { UploadResponse } from '../types';

interface UploadFormProps {
  onUploadComplete?: (response: UploadResponse) => void;
}

export function UploadForm({ onUploadComplete }: UploadFormProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<UploadResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0];
    setIsUploading(true);
    setError(null);
    setUploadResult(null);

    try {
      const response = await uploadSOW(file);
      setUploadResult(response);
      onUploadComplete?.(response);
      
      // Auto-reset after 3 seconds to allow another upload
      setTimeout(() => {
        setUploadResult(null);
      }, 5000);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to upload file';
      setError(errorMessage);
    } finally {
      setIsUploading(false);
    }
  }, [onUploadComplete]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
    disabled: isUploading,
  });

  const clearResult = () => {
    setUploadResult(null);
    setError(null);
  };

  const resetForNewUpload = () => {
    setUploadResult(null);
    setError(null);
  };

  return (
    <div className="space-y-6">
      {/* Success State - Show brief summary then allow new upload */}
      {uploadResult ? (
        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle className="h-6 w-6 text-green-600" />
            <h3 className="text-lg font-semibold text-green-800">Upload Successful!</h3>
            <button onClick={clearResult} className="ml-auto text-green-600 hover:text-green-800">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <h4 className="font-medium text-gray-900 mb-2">Contract Details</h4>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-gray-500">SOW Number:</dt>
                  <dd className="font-medium text-gray-900">{uploadResult.sow.sow_number}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Client:</dt>
                  <dd className="font-medium text-gray-900">{uploadResult.sow.client_name || 'Extracting...'}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Status:</dt>
                  <dd className="font-medium text-gray-900">{uploadResult.sow.status}</dd>
                </div>
              </dl>
            </div>

            {uploadResult.extraction && (
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <h4 className="font-medium text-gray-900 mb-2">Extracted Fields</h4>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Start Date:</dt>
                    <dd className="font-medium text-gray-900">{uploadResult.extraction.effectiveStartDate || '-'}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-500">End Date:</dt>
                    <dd className="font-medium text-gray-900">{uploadResult.extraction.effectiveEndDate || '-'}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Engagement:</dt>
                    <dd className="font-medium text-gray-900">{uploadResult.extraction.minimumEngagementMonths || '-'} months</dd>
                  </div>
                </dl>
              </div>
            )}
          </div>

          <button
            onClick={resetForNewUpload}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            <Plus className="h-5 w-5" />
            Upload Another Contract
          </button>
        </div>
      ) : (
        <>
          {/* Drop Zone */}
          <div
            {...getRootProps()}
            className={cn(
              'border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors',
              isDragActive
                ? 'border-primary-500 bg-primary-50'
                : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50',
              isUploading && 'pointer-events-none opacity-50'
            )}
          >
            <input {...getInputProps()} />
            
            {isUploading ? (
              <div className="flex flex-col items-center">
                <LoadingSpinner size="lg" />
                <p className="mt-4 text-lg font-medium text-gray-700">Processing PDF...</p>
                <p className="mt-1 text-sm text-gray-500">Extracting contract information with AI</p>
              </div>
            ) : (
              <>
                <Upload className="mx-auto h-12 w-12 text-gray-400" />
                <p className="mt-4 text-lg font-medium text-gray-700">
                  {isDragActive ? 'Drop your PDF here' : 'Drag & drop a PDF file here'}
                </p>
                <p className="mt-1 text-sm text-gray-500">or click to select a file</p>
                <p className="mt-2 text-xs text-gray-400">Maximum file size: 10MB</p>
              </>
            )}
          </div>

          {/* Error State */}
          {error && (
            <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-medium text-red-800">Upload Failed</p>
                <p className="text-sm text-red-600">{error}</p>
              </div>
              <button onClick={clearResult} className="text-red-500 hover:text-red-700">
                <X className="h-5 w-5" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
