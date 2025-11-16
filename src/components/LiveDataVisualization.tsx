import React from 'react';
import { ModelResult } from '../utils/mockData';
import { BarChart3, PieChart, Settings, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface LiveDataVisualizationProps {
  liveTweets: Array<{
    id: string;
    text: string;
    sentiment: 'positive' | 'negative' | 'neutral';
    confidence: number;
    timestamp: string;
    retweets: number;
    likes: number;
  }>;
  sentimentCounts: {
    positive: number;
    negative: number;
    neutral: number;
  };
  selectedModel: string;
  modelResults: ModelResult[];
}

export const LiveDataVisualization: React.FC<LiveDataVisualizationProps> = ({
  sentimentCounts,
  selectedModel,
  modelResults
}) => {
  const selectedModelData = modelResults.find(m => m.id === selectedModel);

  const ChartContainer: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({
    title,
    icon,
    children
  }) => (
    <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
      <div className="flex items-center space-x-2 mb-4">
        {icon}
        <h3 className="text-xl font-semibold text-white">{title}</h3>
      </div>
      {children}
    </div>
  );

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-white mb-2">Live Data Visualization</h2>
        <p className="text-gray-400">Real-time sentiment analysis and visualization of live Twitter data</p>
      </div>

      {selectedModelData && (
        <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 p-6 rounded-xl border border-blue-500/30">
          <div className="flex items-center space-x-2 mb-4">
            <Settings className="h-5 w-5 text-blue-400" />
            <h3 className="text-lg font-semibold text-white">Live Data Sentiment Distribution</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <div className="text-gray-400">Model Name</div>
              <div className="text-white font-medium">{selectedModelData.modelName}</div>
            </div>
            <div>
              <div className="text-gray-400">Dataset Size</div>
              <div className="text-white font-medium">N/A</div>
            </div>
            <div>
              <div className="text-gray-400">Accuracy</div>
              <div className="text-white font-medium">{selectedModelData.accuracy}%</div>
            </div>
            <div>
              <div className="text-gray-400">Test Split</div>
              <div className="text-white font-medium">{selectedModelData.split}</div>
            </div>
            <div>
              <div className="text-gray-400">Timestamp</div>
              <div className="text-white font-medium">{selectedModelData.trainingDate}</div>
            </div>
            <div>
              <div className="text-gray-400">Live Positive</div>
              <div className="text-green-400 font-medium">{sentimentCounts.positive > 0 ? ((sentimentCounts.positive / (sentimentCounts.positive + sentimentCounts.negative + sentimentCounts.neutral)) * 100).toFixed(1) : 0}%</div>
            </div>
            <div>
              <div className="text-gray-400">Live Negative</div>
              <div className="text-red-400 font-medium">{sentimentCounts.negative > 0 ? ((sentimentCounts.negative / (sentimentCounts.positive + sentimentCounts.negative + sentimentCounts.neutral)) * 100).toFixed(1) : 0}%</div>
            </div>
            <div>
              <div className="text-gray-400">Live Neutral</div>
              <div className="text-gray-400 font-medium">{sentimentCounts.neutral > 0 ? ((sentimentCounts.neutral / (sentimentCounts.positive + sentimentCounts.negative + sentimentCounts.neutral)) * 100).toFixed(1) : 0}%</div>
            </div>
          </div>
        </div>
      )}

      <ChartContainer
        title="Model Metrics Overview"
        icon={<TrendingUp className="h-5 w-5 text-indigo-400" />}
      >
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={selectedModelData ? [{
                name: 'Metrics',
                Accuracy: selectedModelData.accuracy,
                Precision: selectedModelData.precision,
                Recall: selectedModelData.recall,
                'F1-Score': selectedModelData.f1Score
              }] : []}
              margin={{
                top: 20,
                right: 30,
                left: 20,
                bottom: 5,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis
                dataKey="name"
                stroke="#9CA3AF"
                fontSize={12}
              />
              <YAxis
                stroke="#9CA3AF"
                fontSize={12}
                label={{ value: 'Percentage (%)', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1F2937',
                  border: '1px solid #374151',
                  borderRadius: '8px',
                  color: '#F9FAFB'
                }}
                formatter={(value: number, name: string) => [`${value}%`, name]}
              />
              <Legend
                wrapperStyle={{ color: '#9CA3AF' }}
              />
              <Bar dataKey="Accuracy" fill="#10B981" />
              <Bar dataKey="Precision" fill="#06B6D4" />
              <Bar dataKey="Recall" fill="#8B5CF6" />
              <Bar dataKey="F1-Score" fill="#F59E0B" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartContainer>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ChartContainer
          title="Model Accuracy Gauge"
          icon={<PieChart className="h-5 w-5 text-green-400" />}
        >
          <div className="h-64 flex items-center justify-center">
            <div className="relative w-48 h-48">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                {selectedModelData && (
                  <>
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke="#10B981"
                      strokeWidth="20"
                      strokeDasharray={`${selectedModelData.accuracy * 2.51} ${(100 - selectedModelData.accuracy) * 2.51}`}
                      className="transition-all duration-500"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke="#6B7280"
                      strokeWidth="20"
                      strokeDasharray={`${(100 - selectedModelData.accuracy) * 2.51} ${selectedModelData.accuracy * 2.51}`}
                      strokeDashoffset={`${-selectedModelData.accuracy * 2.51}`}
                      className="transition-all duration-500"
                    />
                  </>
                )}
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-2xl font-bold text-white">{selectedModelData?.accuracy || 0}%</div>
                  <div className="text-xs text-gray-400">Accuracy</div>
                </div>
              </div>
            </div>
          </div>
          <div className="flex justify-center space-x-6 mt-4">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-gray-300">Accurate</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
              <span className="text-gray-300">Inaccurate</span>
            </div>
          </div>
        </ChartContainer>

        <ChartContainer
          title="Model Precision Pie Chart"
          icon={<PieChart className="h-5 w-5 text-cyan-400" />}
        >
          <div className="h-64 flex items-center justify-center">
            <div className="relative w-48 h-48">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                {selectedModelData && (
                  <>
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke="#06B6D4"
                      strokeWidth="20"
                      strokeDasharray={`${selectedModelData.precision * 2.51} ${(100 - selectedModelData.precision) * 2.51}`}
                      className="transition-all duration-500"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke="#6B7280"
                      strokeWidth="20"
                      strokeDasharray={`${(100 - selectedModelData.precision) * 2.51} ${selectedModelData.precision * 2.51}`}
                      strokeDashoffset={`${-selectedModelData.precision * 2.51}`}
                      className="transition-all duration-500"
                    />
                  </>
                )}
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-2xl font-bold text-white">{selectedModelData?.precision || 0}%</div>
                  <div className="text-xs text-gray-400">Precision</div>
                </div>
              </div>
            </div>
          </div>
          <div className="flex justify-center space-x-6 mt-4">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-cyan-500 rounded-full"></div>
              <span className="text-gray-300">Precision</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
              <span className="text-gray-300">Remaining</span>
            </div>
          </div>
        </ChartContainer>

        <ChartContainer
          title="Model Recall Bar Chart"
          icon={<BarChart3 className="h-5 w-5 text-purple-400" />}
        >
          <div className="h-64 flex items-end justify-center space-x-8">
            <div className="flex flex-col items-center">
              <div className="w-20 bg-gradient-to-t from-purple-500 to-purple-300 rounded-t mb-2" style={{ height: `${Math.max((selectedModelData?.recall || 0) * 2.5, 20)}px` }}></div>
              <span className="text-xs text-gray-400">Recall</span>
              <span className="text-sm font-bold text-purple-400">{selectedModelData?.recall || 0}%</span>
            </div>
          </div>
          <div className="mt-4 text-center">
            <div className="text-sm text-gray-400">Model Recall Score</div>
          </div>
        </ChartContainer>

        <ChartContainer
          title="Model F1-Score Pie Chart"
          icon={<PieChart className="h-5 w-5 text-yellow-400" />}
        >
          <div className="h-64 flex items-center justify-center">
            <div className="relative w-48 h-48">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                {selectedModelData && (
                  <>
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke="#F59E0B"
                      strokeWidth="20"
                      strokeDasharray={`${selectedModelData.f1Score * 2.51} ${(100 - selectedModelData.f1Score) * 2.51}`}
                      className="transition-all duration-500"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke="#6B7280"
                      strokeWidth="20"
                      strokeDasharray={`${(100 - selectedModelData.f1Score) * 2.51} ${selectedModelData.f1Score * 2.51}`}
                      strokeDashoffset={`${-selectedModelData.f1Score * 2.51}`}
                      className="transition-all duration-500"
                    />
                  </>
                )}
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-2xl font-bold text-white">{selectedModelData?.f1Score || 0}%</div>
                  <div className="text-xs text-gray-400">F1-Score</div>
                </div>
              </div>
            </div>
          </div>
          <div className="flex justify-center space-x-6 mt-4">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <span className="text-gray-300">F1-Score</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
              <span className="text-gray-300">Remaining</span>
            </div>
          </div>
        </ChartContainer>
      </div>

      <ChartContainer
        title="Confusion Matrix Heatmap"
        icon={<BarChart3 className="h-5 w-5 text-red-400" />}
      >
        <div className="h-64 flex items-center justify-center">
          <div className="grid grid-cols-2 gap-2 text-center">
            <div className="bg-green-600 p-4 rounded-lg border border-green-500">
              <div className="text-2xl font-bold text-white">{selectedModelData?.confusionMatrix.tp || 0}</div>
              <div className="text-sm text-gray-200">True Positive</div>
            </div>
            <div className="bg-red-600 p-4 rounded-lg border border-red-500">
              <div className="text-2xl font-bold text-white">{selectedModelData?.confusionMatrix.fp || 0}</div>
              <div className="text-sm text-gray-200">False Positive</div>
            </div>
            <div className="bg-orange-600 p-4 rounded-lg border border-orange-500">
              <div className="text-2xl font-bold text-white">{selectedModelData?.confusionMatrix.fn || 0}</div>
              <div className="text-sm text-gray-200">False Negative</div>
            </div>
            <div className="bg-blue-600 p-4 rounded-lg border border-blue-500">
              <div className="text-2xl font-bold text-white">{selectedModelData?.confusionMatrix.tn || 0}</div>
              <div className="text-sm text-gray-200">True Negative</div>
            </div>
          </div>
        </div>
        <div className="mt-4 text-center">
          <div className="text-sm text-gray-400">Model Confusion Matrix</div>
        </div>
      </ChartContainer>




    </div>
  );
};
