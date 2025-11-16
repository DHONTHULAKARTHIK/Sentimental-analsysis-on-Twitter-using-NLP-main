import React, { useState, useRef } from 'react';
import { ModelResult, getExistingModels } from '../utils/mockData';
import { Award, Info, Upload } from 'lucide-react';
import Papa from 'papaparse';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface ResultsComparisonProps {
  modelResults: ModelResult[];
}

export const ResultsComparison: React.FC<ResultsComparisonProps> = ({ modelResults }) => {
  const [previousData, setPreviousData] = useState<Array<{
    positive: number;
    negative: number;
    neutral: number;
    timestamp: string;
  }>>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Combine user models with existing models
  const existingModels = getExistingModels();
  const allModels = [...modelResults, ...existingModels];

  // Automatically use all models for comparison
  const selectedModelData = allModels;



  const getBestModel = () => {
    if (selectedModelData.length === 0) return null;
    return selectedModelData.reduce((best, current) =>
      current.accuracy > best.accuracy ? current : best
    );
  };

  // Function to handle CSV file upload
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      Papa.parse(file, {
        header: true,
        complete: (results) => {
          const data = results.data as Array<Record<string, unknown>>;
          const sentimentCounts = data.reduce((acc: { positive: number; negative: number; neutral: number }, row) => {
            const sentiment = (row.sentiment as string)?.toLowerCase();
            if (sentiment === 'positive') acc.positive++;
            else if (sentiment === 'negative') acc.negative++;
            else if (sentiment === 'neutral') acc.neutral++;
            return acc;
          }, { positive: 0, negative: 0, neutral: 0 });

          setPreviousData(prev => [...prev, {
            positive: sentimentCounts.positive,
            negative: sentimentCounts.negative,
            neutral: sentimentCounts.neutral,
            timestamp: file.name.split('/').pop()?.split('_')[0] || new Date().toISOString()
          }]);
        },
        error: (error) => {
          console.error('Error parsing CSV:', error);
        }
      });
    }
  };

  // Function to compute sentiment ratios
  const computeRatios = (data: { positive: number; negative: number; neutral: number }) => {
    const total = data.positive + data.negative + data.neutral;
    return {
      positive: total > 0 ? (data.positive / total) * 100 : 0,
      negative: total > 0 ? (data.negative / total) * 100 : 0,
      neutral: total > 0 ? (data.neutral / total) * 100 : 0
    };
  };

  const bestModel = getBestModel();

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-white mb-2">Results Comparison</h2>
        <p className="text-gray-400">Compare performance metrics across different model configurations</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">


          {selectedModelData.length > 0 && (
            <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
              <h3 className="text-xl font-semibold text-white mb-6">Performance Comparison</h3>

              <div className="h-96">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={selectedModelData.map(result => ({
                      name: result.modelName,
                      Accuracy: result.accuracy,
                      Precision: result.precision,
                      Recall: result.recall,
                      'F1-Score': result.f1Score,
                      isExisting: result.isExisting
                    }))}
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
                      angle={-45}
                      textAnchor="end"
                      height={80}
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
            </div>
          )}

          {selectedModelData.length > 0 && (
            <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
              <h3 className="text-xl font-semibold text-white mb-4">Detailed Metrics Comparison</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-600">
                      <th className="text-left py-3 px-4 text-gray-300">Model</th>
                      <th className="text-center py-3 px-4 text-gray-300">Accuracy</th>
                      <th className="text-center py-3 px-4 text-gray-300">Precision</th>
                      <th className="text-center py-3 px-4 text-gray-300">Recall</th>
                      <th className="text-center py-3 px-4 text-gray-300">F1-Score</th>
                      <th className="text-center py-3 px-4 text-gray-300">Split</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedModelData.map((result: ModelResult) => (
                      <tr key={result.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                        <td className="py-3 px-4">
                          <div className="flex items-center space-x-2">
                            <span className="text-white font-medium">{result.modelName}</span>
                            {result.isExisting && (
                              <span className="text-xs bg-gray-500 text-gray-200 px-2 py-1 rounded">Baseline</span>
                            )}
                            {result === bestModel && (
                              <Award className="h-4 w-4 text-yellow-400" />
                            )}
                          </div>
                        </td>
                        <td className="text-center py-3 px-4 text-white">{result.accuracy}%</td>
                        <td className="text-center py-3 px-4 text-white">{result.precision}%</td>
                        <td className="text-center py-3 px-4 text-white">{result.recall}%</td>
                        <td className="text-center py-3 px-4 text-white">{result.f1Score}%</td>
                        <td className="text-center py-3 px-4 text-gray-300">{result.split}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
            <h3 className="text-xl font-semibold text-white mb-4">Results Comparison: Trained Data vs Live Data</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left text-gray-300">
                <thead className="text-xs text-gray-400 uppercase bg-gray-700">
                  <tr>
                    <th className="px-6 py-3">Metric</th>
                    <th className="px-6 py-3">Trained Model</th>
                    <th className="px-6 py-3">Live Data</th>
                    <th className="px-6 py-3">Variation</th>
                  </tr>
                </thead>
                <tbody>
                  {modelResults.length > 0 ? modelResults.map((model, index) => {
                    // Get live data from window object (exposed by RealTimeAnalysis)
                    const sentimentCounts = (window as unknown as { sentimentCounts?: { positive: number; negative: number; neutral: number } }).sentimentCounts || { positive: 0, negative: 0, neutral: 0 };
                    const totalLiveTweets = sentimentCounts.positive + sentimentCounts.negative + sentimentCounts.neutral;

                    // Calculate live data percentages
                    const livePositivePercent = totalLiveTweets > 0 ? (sentimentCounts.positive / totalLiveTweets) * 100 : 0;
                    const liveNegativePercent = totalLiveTweets > 0 ? (sentimentCounts.negative / totalLiveTweets) * 100 : 0;
                    const liveNeutralPercent = totalLiveTweets > 0 ? (sentimentCounts.neutral / totalLiveTweets) * 100 : 0;

                    return (
                      <React.Fragment key={model.id}>
                        <tr className={`${index % 2 === 0 ? 'bg-gray-800' : 'bg-gray-700'} border-b border-gray-600`}>
                          <td className="px-6 py-4 font-medium text-white">{model.modelName}</td>
                          <td className="px-6 py-4" colSpan={3}></td>
                        </tr>
                        <tr className={`${index % 2 === 0 ? 'bg-gray-800' : 'bg-gray-700'} border-b border-gray-600`}>
                          <td className="px-6 py-4 pl-12 text-gray-300">Accuracy</td>
                          <td className="px-6 py-4">{model.accuracy}%</td>
                          <td className="px-6 py-4">{livePositivePercent.toFixed(1)}%</td>
                          <td className="px-6 py-4 text-green-400">
                            {(livePositivePercent - model.accuracy).toFixed(1)}%
                          </td>
                        </tr>
                        <tr className={`${index % 2 === 0 ? 'bg-gray-800' : 'bg-gray-700'} border-b border-gray-600`}>
                          <td className="px-6 py-4 pl-12 text-gray-300">Precision</td>
                          <td className="px-6 py-4">{model.precision}%</td>
                          <td className="px-6 py-4">{liveNegativePercent.toFixed(1)}%</td>
                          <td className="px-6 py-4 text-red-400">
                            {(liveNegativePercent - model.precision).toFixed(1)}%
                          </td>
                        </tr>
                        <tr className={`${index % 2 === 0 ? 'bg-gray-800' : 'bg-gray-700'} border-b border-gray-600`}>
                          <td className="px-6 py-4 pl-12 text-gray-300">Recall</td>
                          <td className="px-6 py-4">{model.recall}%</td>
                          <td className="px-6 py-4">{liveNeutralPercent.toFixed(1)}%</td>
                          <td className="px-6 py-4 text-yellow-400">
                            {(liveNeutralPercent - model.recall).toFixed(1)}%
                          </td>
                        </tr>
                        <tr className={`${index % 2 === 0 ? 'bg-gray-800' : 'bg-gray-700'}`}>
                          <td className="px-6 py-4 pl-12 text-gray-300">F1-Score</td>
                          <td className="px-6 py-4">{model.f1Score}%</td>
                          <td className="px-6 py-4">{totalLiveTweets} tweets</td>
                          <td className="px-6 py-4 text-blue-400">
                            {(totalLiveTweets - model.f1Score).toFixed(1)}%
                          </td>
                        </tr>
                      </React.Fragment>
                    );
                  }) : (
                    <tr>
                      <td colSpan={4} className="px-6 py-8 text-center text-gray-400">
                        No trained models available for comparison
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="mt-4 text-sm text-gray-400">
              <p>The table compares performance metrics across different model configurations, showing variations between trained data and live data analysis. Live data percentages are calculated from real-time sentiment distribution.</p>
            </div>
          </div>

          <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
            <h3 className="text-xl font-semibold text-white mb-4">Comparative Analysis: Previous vs Current Batch</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Previous Batches Loaded:</span>
                <span className="text-white font-medium">{previousData.length}</span>
              </div>

              {previousData.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {previousData.map((batch, idx) => {
                    const ratios = computeRatios(batch);
                    // Get current live data for comparison
                    const currentSentimentCounts = (window as unknown as { sentimentCounts?: { positive: number; negative: number; neutral: number } }).sentimentCounts || { positive: 0, negative: 0, neutral: 0 };
                    const currentRatios = computeRatios(currentSentimentCounts);

                    return (
                      <div key={idx} className="bg-gray-700 p-4 rounded-lg">
                        <div className="text-white font-medium mb-2">Batch {idx + 1} ({batch.timestamp})</div>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between items-center">
                            <span className="text-gray-400">Positive:</span>
                            <div className="flex items-center space-x-2">
                              <span className="text-green-400">{ratios.positive.toFixed(1)}%</span>
                              <span className="text-xs text-gray-500">→</span>
                              <span className="text-blue-400">{currentRatios.positive.toFixed(1)}%</span>
                              <span className={`text-xs ${(currentRatios.positive - ratios.positive) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                ({(currentRatios.positive - ratios.positive).toFixed(1)}%)
                              </span>
                            </div>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-gray-400">Negative:</span>
                            <div className="flex items-center space-x-2">
                              <span className="text-red-400">{ratios.negative.toFixed(1)}%</span>
                              <span className="text-xs text-gray-500">→</span>
                              <span className="text-blue-400">{currentRatios.negative.toFixed(1)}%</span>
                              <span className={`text-xs ${(currentRatios.negative - ratios.negative) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                ({(currentRatios.negative - ratios.negative).toFixed(1)}%)
                              </span>
                            </div>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-gray-400">Neutral:</span>
                            <div className="flex items-center space-x-2">
                              <span className="text-gray-400">{ratios.neutral.toFixed(1)}%</span>
                              <span className="text-xs text-gray-500">→</span>
                              <span className="text-blue-400">{currentRatios.neutral.toFixed(1)}%</span>
                              <span className={`text-xs ${(currentRatios.neutral - ratios.neutral) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                ({(currentRatios.neutral - ratios.neutral).toFixed(1)}%)
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="mt-4">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  onChange={handleFileUpload}
                  className="hidden"
                  aria-label="Upload CSV file for data comparison"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2"
                >
                  <Upload className="h-4 w-4" />
                  <span>Upload Previous CSV</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {bestModel && (
            <div className="bg-gradient-to-b from-yellow-600/20 to-orange-600/20 p-6 rounded-xl border border-yellow-500/30">
              <div className="flex items-center space-x-2 mb-4">
                <Award className="h-6 w-6 text-yellow-400" />
                <h3 className="text-xl font-semibold text-white">Best Performing Model</h3>
              </div>
              <div className="space-y-3">
                <div>
                  <div className="font-medium text-white">{bestModel.modelName}</div>
                  <div className="text-sm text-gray-300">{bestModel.explainability} explainability</div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="bg-white/10 p-2 rounded">
                    <div className="text-gray-300">Accuracy</div>
                    <div className="font-semibold text-white">{bestModel.accuracy}%</div>
                  </div>
                  <div className="bg-white/10 p-2 rounded">
                    <div className="text-gray-300">F1-Score</div>
                    <div className="font-semibold text-white">{bestModel.f1Score}%</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
            <div className="flex items-center space-x-2 mb-4">
              <Info className="h-5 w-5 text-blue-400" />
              <h3 className="text-lg font-semibold text-white">Comparison Insights</h3>
            </div>
            <div className="space-y-3 text-sm">
              <div className="bg-blue-500/10 p-3 rounded-lg border border-blue-500/20">
                <div className="font-medium text-blue-300 mb-1">Train/Test Split Impact</div>
                <div className="text-gray-300">
                  Compare how different data splits (70/30 vs 80/20) affect model performance
                </div>
              </div>
              <div className="bg-green-500/10 p-3 rounded-lg border border-green-500/20">
                <div className="font-medium text-green-300 mb-1">Explainability Methods</div>
                <div className="text-gray-300">
                  LIME vs SHAP performance differences for your specific data
                </div>
              </div>
              <div className="bg-purple-500/10 p-3 rounded-lg border border-purple-500/20">
                <div className="font-medium text-purple-300 mb-1">Model Architecture</div>
                <div className="text-gray-300">
                  Deep learning model comparisons across different architectures
                </div>
              </div>
            </div>
          </div>

          {selectedModelData.length > 0 && (
            <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
              <h3 className="text-lg font-semibold text-white mb-4">Summary Statistics</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-400">Models Compared:</span>
                  <span className="text-white font-medium">{selectedModelData.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Best Accuracy:</span>
                  <span className="text-white font-medium">
                    {Math.max(...selectedModelData.map(r => r.accuracy))}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Avg Accuracy:</span>
                  <span className="text-white font-medium">
                    {Math.round(selectedModelData.reduce((sum, r) => sum + r.accuracy, 0) / selectedModelData.length)}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Accuracy Range:</span>
                  <span className="text-white font-medium">
                    {Math.max(...selectedModelData.map(r => r.accuracy)) -
                     Math.min(...selectedModelData.map(r => r.accuracy))}%
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};