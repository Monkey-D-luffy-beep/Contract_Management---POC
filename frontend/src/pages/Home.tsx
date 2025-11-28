import { useState } from 'react';
import { Link } from 'react-router-dom';
import { UploadForm } from '../components/UploadForm';
import { CheckCircle, ArrowRight } from 'lucide-react';
import type { UploadResponse } from '../types';

export function HomePage() {
  const [recentUploads, setRecentUploads] = useState<UploadResponse[]>([]);

  const handleUploadComplete = (response: UploadResponse) => {
    console.log('Upload complete:', response);
    setRecentUploads(prev => [response, ...prev].slice(0, 5)); // Keep last 5
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Upload Contract Document</h1>
        <p className="mt-2 text-gray-600">
          Upload a Statement of Work PDF to automatically extract and track key information
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <UploadForm onUploadComplete={handleUploadComplete} />
      </div>

      {/* Recent Uploads */}
      {recentUploads.length > 0 && (
        <div className="mt-6 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recently Uploaded</h2>
            <Link 
              to="/dashboard"
              className="text-sm text-primary-600 hover:text-primary-700 inline-flex items-center gap-1"
            >
              View All <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="space-y-3">
            {recentUploads.map((upload, index) => (
              <Link
                key={index}
                to={`/sow/${upload.sow.id}`}
                className="flex items-center gap-3 p-3 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
              >
                <CheckCircle className="h-5 w-5 text-green-600" />
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{upload.sow.sow_number}</p>
                  <p className="text-sm text-gray-600">{upload.sow.client_name}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-gray-400" />
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-blue-900 mb-3">What gets extracted?</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div className="bg-white rounded-lg p-3">
            <span className="font-medium text-gray-900">SOW Number</span>
            <p className="text-gray-500">Sequential ID</p>
          </div>
          <div className="bg-white rounded-lg p-3">
            <span className="font-medium text-gray-900">Client Name</span>
            <p className="text-gray-500">Company name</p>
          </div>
          <div className="bg-white rounded-lg p-3">
            <span className="font-medium text-gray-900">Dates</span>
            <p className="text-gray-500">Start & End dates</p>
          </div>
          <div className="bg-white rounded-lg p-3">
            <span className="font-medium text-gray-900">Hourly Rates</span>
            <p className="text-gray-500">Per profile</p>
          </div>
          <div className="bg-white rounded-lg p-3">
            <span className="font-medium text-gray-900">Scope</span>
            <p className="text-gray-500">Work description</p>
          </div>
          <div className="bg-white rounded-lg p-3">
            <span className="font-medium text-gray-900">Engagement</span>
            <p className="text-gray-500">Duration (months)</p>
          </div>
          <div className="bg-white rounded-lg p-3">
            <span className="font-medium text-gray-900">Min Hours</span>
            <p className="text-gray-500">Daily minimum</p>
          </div>
          <div className="bg-white rounded-lg p-3">
            <span className="font-medium text-gray-900">Working Days</span>
            <p className="text-gray-500">Per month</p>
          </div>
        </div>
      </div>
    </div>
  );
}
