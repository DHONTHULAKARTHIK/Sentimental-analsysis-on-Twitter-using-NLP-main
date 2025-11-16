import React from 'react';
import { Dataset, ModelResult } from '../utils/mockData';
import { Database, Brain, TrendingUp, Target } from 'lucide-react';

interface DashboardProps {
  datasets: Dataset[];
  modelResults: ModelResult[];
}

export const Dashboard: React.FC<DashboardProps> = ({ datasets, modelResults }) => {
  const totalTweets = datasets.reduce((sum, dataset) => sum + dataset.size, 0);
  const avgAccuracy = modelResults.length > 0 
    ? modelResults.reduce((sum, result) => sum + result.accuracy, 0) / modelResults.length 
    : 0;

  const stats = [
    {
      title: 'Total Datasets',
      value: datasets.length.toString(),
      icon: Database,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
    },
    {
      title: 'Total Tweets',
      value: totalTweets.toLocaleString(),
      icon: TrendingUp,
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
    },
    {
      title: 'Models Trained',
      value: modelResults.length.toString(),
      icon: Brain,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10',
    },
    {
      title: 'Avg Accuracy',
      value: `${avgAccuracy.toFixed(1)}%`,
      icon: Target,
      color: 'text-orange-500',
      bgColor: 'bg-orange-500/10',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-white mb-2">Sentiment Analysis Dashboard</h2>
        <p className="text-gray-400">Monitor your Twitter sentiment analysis models and data</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-gray-800 p-6 rounded-xl border border-gray-700 hover:border-gray-600 transition-colors">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm font-medium">{stat.title}</p>
                  <p className="text-2xl font-bold text-white mt-1">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                  <Icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
          <h3 className="text-xl font-semibold text-white mb-4">Recent Datasets</h3>
          <div className="space-y-3">
            {datasets.slice(0, 5).map((dataset, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
                <div>
                  <p className="font-medium text-white">{dataset.name}</p>
                  <p className="text-sm text-gray-400">{dataset.size.toLocaleString()} tweets</p>
                </div>
                <div className={`px-2 py-1 rounded text-xs font-medium ${
                  'bg-green-500/20 text-green-400'
                }`}>
                  Local Upload
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
          <h3 className="text-xl font-semibold text-white mb-4">Model Performance</h3>
          <div className="space-y-3">
            {modelResults.slice(-5).map((result, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
                <div>
                  <p className="font-medium text-white">{result.modelName}</p>
                  <p className="text-sm text-gray-400">{result.split} split • {result.explainability}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-white">{result.accuracy}%</p>
                  <p className="text-xs text-gray-400">Accuracy</p>
                </div>
              </div>
            ))}
            {modelResults.length === 0 && (
              <p className="text-gray-400 text-center py-4">No models trained yet</p>
            )}
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 p-6 rounded-xl border border-blue-500/30">
        <h3 className="text-xl font-semibold text-white mb-2">Getting Started</h3>
        <p className="text-gray-300 mb-4">
          Start by managing your datasets, then train models with different configurations to compare performance.
        </p>
        <div className="flex flex-wrap gap-3">
          <div className="bg-white/10 px-3 py-1 rounded-full text-sm text-gray-300">1. Upload Datasets</div>
          <div className="bg-white/10 px-3 py-1 rounded-full text-sm text-gray-300">2. Train Models</div>
          <div className="bg-white/10 px-3 py-1 rounded-full text-sm text-gray-300">3. Analyze Results</div>
          <div className="bg-white/10 px-3 py-1 rounded-full text-sm text-gray-300">4. Real-time Testing</div>
        </div>
      </div>
    </div>
  );
};