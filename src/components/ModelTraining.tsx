import React, { useState } from 'react';
import { Dataset, ModelResult } from '../utils/mockData';
import { Brain, Settings, CheckCircle, AlertTriangle } from 'lucide-react';

interface ModelTrainingProps {
  datasets: Dataset[];
  onModelTrained: (result: ModelResult) => void;
  setIsLoading: (loading: boolean) => void;
}

export const ModelTraining: React.FC<ModelTrainingProps> = ({ datasets, onModelTrained, setIsLoading }) => {
  const [selectedDatasets, setSelectedDatasets] = useState<string[]>([]);
  const [trainedDatasets, setTrainedDatasets] = useState<Set<string>>(new Set());
  const [config, setConfig] = useState({
    split: '70/30' as '70/30' | '80/20',
    model: 'BERT',
    explainability: 'LIME' as 'LIME' | 'SHAP'
  });

  const handleDatasetToggle = (datasetId: string) => {
    setSelectedDatasets(prev => 
      prev.includes(datasetId) 
        ? prev.filter(id => id !== datasetId)
        : [...prev, datasetId]
    );
  };

  const handleTrainModel = async () => {
    if (selectedDatasets.length < 3) {
      alert('Please select at least 3 datasets to train an accurate model.');
      return;
    }

    setIsLoading(true);
    
    // Simulate training time
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    const accuracy = Math.floor(Math.random() * 15) + 80; // 80-95% accuracy
    const precision = Math.floor(Math.random() * 10) + 85;
    const recall = Math.floor(Math.random() * 10) + 82;
    const f1Score = Math.floor(Math.random() * 10) + 83;

    const result: ModelResult = {
      id: Date.now().toString(),
      modelName: `${config.model}_${config.split.replace('/', '_')}_${config.explainability}`,
      accuracy,
      precision,
      recall,
      f1Score,
      split: config.split,
      explainability: config.explainability,
      datasetsUsed: selectedDatasets.length,
      trainingDate: new Date().toISOString().split('T')[0],
      confusionMatrix: {
        tp: Math.floor(Math.random() * 500) + 800,
        fp: Math.floor(Math.random() * 100) + 50,
        tn: Math.floor(Math.random() * 500) + 750,
        fn: Math.floor(Math.random() * 100) + 40
      }
    };

    onModelTrained(result);
    setIsLoading(false);
    setSelectedDatasets([]);
    // Mark selected datasets as trained
    setTrainedDatasets(prev => new Set([...prev, ...selectedDatasets]));
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-white mb-2">Model Training</h2>
        <p className="text-gray-400">Train deep learning models for sentiment analysis with LIME/SHAP explainability</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
            <h3 className="text-xl font-semibold text-white mb-4 flex items-center space-x-2">
              <Settings className="h-5 w-5" />
              <span>Training Configuration</span>
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Train/Test Split</label>
                <div className="grid grid-cols-2 gap-3">
                  {['70/30', '80/20'].map(split => (
                    <button
                      key={split}
                      onClick={() => setConfig(prev => ({ ...prev, split: split as '70/30' | '80/20' }))}
                      className={`p-3 rounded-lg border transition-colors ${
                        config.split === split
                          ? 'bg-blue-600 border-blue-500 text-white'
                          : 'bg-gray-700 border-gray-600 text-gray-300 hover:border-gray-500'
                      }`}
                    >
                      {split}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Model Type</label>
                <select
                  value={config.model}
                  onChange={(e) => setConfig(prev => ({ ...prev, model: e.target.value }))}
                  className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                  aria-label="Select model type"
                >
                  <option value="BERT">BERT</option>
                  <option value="LSTM">LSTM</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Explainability Method</label>
                <div className="grid grid-cols-2 gap-3">
                  {['LIME', 'SHAP'].map(method => (
                    <button
                      key={method}
                      onClick={() => setConfig(prev => ({ ...prev, explainability: method as 'LIME' | 'SHAP' }))}
                      className={`p-3 rounded-lg border transition-colors ${
                        config.explainability === method
                          ? 'bg-green-600 border-green-500 text-white'
                          : 'bg-gray-700 border-gray-600 text-gray-300 hover:border-gray-500'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 bg-blue-500/10 rounded-lg border border-blue-500/20">
              <h4 className="font-medium text-blue-300 mb-2">Explainability Comparison</h4>
              <div className="text-sm text-gray-300 space-y-1">
                <p><strong>LIME:</strong> Better for local explanations, faster computation</p>
                <p><strong>SHAP:</strong> More accurate global explanations, comprehensive feature importance</p>
              </div>
            </div>
          </div>

          <button
            onClick={handleTrainModel}
            disabled={selectedDatasets.length < 3}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-600 disabled:to-gray-600 text-white px-6 py-3 rounded-lg flex items-center justify-center space-x-2 transition-colors disabled:cursor-not-allowed"
          >
            <Brain className="h-5 w-5" />
            <span>Train Model</span>
          </button>
        </div>

        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
          <h3 className="text-xl font-semibold text-white mb-4">Select Datasets (Minimum 3)</h3>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {datasets.map((dataset) => (
              <div key={dataset.id} className="flex items-center space-x-3 p-3 bg-gray-700 rounded-lg">
                <input
                  type="checkbox"
                  checked={selectedDatasets.includes(dataset.id)}
                  onChange={() => handleDatasetToggle(dataset.id)}
                  className="w-4 h-4 text-blue-600 bg-gray-600 border-gray-500 rounded focus:ring-blue-500"
                  aria-label={`Select ${dataset.name} dataset`}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-white truncate">{dataset.name}</p>
                    <span className="text-sm text-gray-400">{dataset.size.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-400">Local Upload</p>
                    {trainedDatasets.has(dataset.id) && (
                      <span className="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded">
                        Data Trained
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-4 p-3 bg-gray-700 rounded-lg">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-400">Selected datasets:</span>
              <span className="text-white font-medium">{selectedDatasets.length}</span>
            </div>
            {selectedDatasets.length < 3 && selectedDatasets.length > 0 && (
              <div className="flex items-center space-x-2 mt-2 text-yellow-400">
                <AlertTriangle className="h-4 w-4" />
                <span className="text-sm">Please train at least 3 datasets to get accurate results</span>
              </div>
            )}
            {selectedDatasets.length >= 3 && (
              <div className="flex items-center space-x-2 mt-2 text-green-400">
                <CheckCircle className="h-4 w-4" />
                <span className="text-sm">Ready to train</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};