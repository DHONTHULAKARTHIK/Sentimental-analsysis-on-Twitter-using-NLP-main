import React, { useState, useRef } from 'react';
import { Dataset } from '../utils/mockData';
import { Upload, Database, FileText, Calendar, Trash2 } from 'lucide-react';

interface DatasetManagerProps {
  datasets: Dataset[];
  setDatasets: React.Dispatch<React.SetStateAction<Dataset[]>>;
}

export const DatasetManager: React.FC<DatasetManagerProps> = ({ datasets, setDatasets }) => {
  const [showUpload, setShowUpload] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [newDataset, setNewDataset] = useState({
    name: '',
    description: ''
  });

  const handleAddDataset = () => {
    if (!newDataset.name) return;

    const dataset: Dataset = {
      id: Date.now().toString(),
      name: newDataset.name,
      description: newDataset.description,
      size: Math.floor(Math.random() * 50000) + 10000,
      uploadDate: new Date().toISOString().split('T')[0],
      sentimentDistribution: {
        positive: Math.floor(Math.random() * 40) + 25,
        negative: Math.floor(Math.random() * 40) + 25,
        neutral: Math.floor(Math.random() * 30) + 20
      }
    };

    setDatasets(prev => [...prev, dataset]);
    setNewDataset({ name: '', description: '' });
    setShowUpload(false);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const newDatasets: Dataset[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const fileExtension = file.name.split('.').pop()?.toLowerCase();

      if (fileExtension === 'csv' || fileExtension === 'doc' || fileExtension === 'docx') {
        // Check for duplicate dataset
        const datasetName = file.name.replace(/\.(csv|doc|docx)$/i, '');
        const existingDataset = datasets.find(d => d.name === datasetName) || newDatasets.find(d => d.name === datasetName);
        if (existingDataset) {
          alert(`The dataset "${datasetName}" has already been added.`);
          continue;
        }

        const dataset: Dataset = {
          id: Date.now().toString() + i,
          name: datasetName,
          description: `Uploaded file: ${file.name}`,
          size: Math.floor(file.size / 1024), // Approximate size in KB
          uploadDate: new Date().toISOString().split('T')[0],
          sentimentDistribution: {
            positive: Math.floor(Math.random() * 40) + 25,
            negative: Math.floor(Math.random() * 40) + 25,
            neutral: Math.floor(Math.random() * 30) + 20
          }
        };

        newDatasets.push(dataset);
      } else {
        alert(`File "${file.name}" is not supported. Please upload CSV or Microsoft Word documents (.doc, .docx)`);
      }
    }

    if (newDatasets.length > 0) {
      setDatasets(prev => [...prev, ...newDatasets]);
    }
  };



  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">Dataset Management</h2>
          <p className="text-gray-400">Manage your Twitter datasets for sentiment analysis training</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <Upload className="h-4 w-4" />
            <span>Add Dataset</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.doc,.docx"
            multiple
            onChange={handleFileUpload}
            className="hidden"
            aria-label="Upload CSV or document files"
          />
        </div>
      </div>

      {showUpload && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 p-6 rounded-xl w-full max-w-md border border-gray-700">
            <h3 className="text-xl font-semibold text-white mb-4">Add New Dataset</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Dataset Name</label>
                <input
                  type="text"
                  value={newDataset.name}
                  onChange={(e) => setNewDataset(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                  placeholder="e.g., Twitter Sentiment 2024"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
                <textarea
                  value={newDataset.description}
                  onChange={(e) => setNewDataset(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                  rows={3}
                  placeholder="Brief description of the dataset"
                />
              </div>

            </div>
            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => setShowUpload(false)}
                className="flex-1 bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddDataset}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Add Dataset
              </button>
            </div>
          </div>
        </div>
      )}

      {datasets.length === 0 && (
        <div className="text-center py-12">
          <Database className="h-16 w-16 text-gray-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-300 mb-2">No Datasets Found</h3>
          <p className="text-gray-400">Please upload the datasets to get started with sentiment analysis training.</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {datasets.map((dataset) => (
          <div key={dataset.id} className="bg-gray-800 p-6 rounded-xl border border-gray-700 hover:border-gray-600 transition-colors">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-500/20 rounded-lg">
                  <Database className="h-5 w-5 text-blue-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">{dataset.name}</h3>
                  <p className="text-sm text-gray-400">Local Upload</p>
                </div>
              </div>
              <button
                onClick={() => setDatasets(prev => prev.filter(d => d.id !== dataset.id))}
                className="p-2 text-gray-400 hover:text-red-400 transition-colors"
                title="Remove dataset"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            
            <p className="text-gray-300 text-sm mb-4">{dataset.description}</p>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <FileText className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-400">Size</span>
                </div>
                <span className="text-sm font-medium text-white">{dataset.size.toLocaleString()} tweets</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-400">Uploaded</span>
                </div>
                <span className="text-sm font-medium text-white">{dataset.uploadDate}</span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-gray-700">
              <div className="text-sm font-medium text-gray-300 mb-2">Sentiment Distribution</div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="bg-green-500/20 text-green-400 text-center py-1 rounded">
                  Positive {dataset.sentimentDistribution.positive}%
                </div>
                <div className="bg-red-500/20 text-red-400 text-center py-1 rounded">
                  Negative {dataset.sentimentDistribution.negative}%
                </div>
                <div className="bg-gray-500/20 text-gray-400 text-center py-1 rounded">
                  Neutral {dataset.sentimentDistribution.neutral}%
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};