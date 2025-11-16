import React, { useState, useMemo } from 'react';
import { Dataset, ModelResult } from '../utils/mockData';
import { TrendingUp, BarChart3, PieChart, Settings } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart as RechartsPieChart, Cell, LineChart, Line, Pie } from 'recharts';

interface VisualizationProps {
  datasets: Dataset[];
  modelResults: ModelResult[];
}

export const Visualization: React.FC<VisualizationProps> = ({ datasets, modelResults }) => {
  const [selectedTimeRange, setSelectedTimeRange] = useState('7d');

  // Generate mock time series data
  const timeSeriesData = useMemo(() => {
    const days = selectedTimeRange === '7d' ? 7 : selectedTimeRange === '30d' ? 30 : 90;
    const data = [];
    const now = new Date();
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      
      data.push({
        date: date.toLocaleDateString(),
        retweets: Math.floor(Math.random() * 1000) + 200,
        positivePercentage: Math.floor(Math.random() * 30) + 35,
        negativePercentage: Math.floor(Math.random() * 25) + 15,
        neutralPercentage: Math.floor(Math.random() * 20) + 30,
        volume: Math.floor(Math.random() * 5000) + 1000
      });
    }
    
    return data;
  }, [selectedTimeRange]);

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
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">Trained Data Visualization</h2>
          <p className="text-gray-400">Historical analysis of model performance, confusion matrices, and accuracy trends</p>
        </div>
        <div className="flex space-x-3">
          <select
            value={selectedTimeRange}
            onChange={(e) => setSelectedTimeRange(e.target.value)}
            className="bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:border-blue-500 focus:outline-none"
            aria-label="Select time range"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
        </div>
      </div>

      {modelResults.length > 0 && (
        <div className="bg-gradient-to-r from-purple-600/20 to-pink-600/20 p-6 rounded-xl border border-purple-500/30">
          <div className="flex items-center space-x-2 mb-4">
            <Settings className="h-5 w-5 text-purple-400" />
            <h3 className="text-lg font-semibold text-white">Configuration Tracking</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {modelResults.slice(-3).map((model) => (
              <div key={model.id} className="bg-white/10 p-4 rounded-lg">
                <div className="text-white font-medium mb-2">{model.modelName}</div>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Dataset Size:</span>
                    <span className="text-white">N/A</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Accuracy:</span>
                    <span className="text-white">{model.accuracy}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Test Split:</span>
                    <span className="text-white">{model.split}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Timestamp:</span>
                    <span className="text-white">{model.trainingDate}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {modelResults.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <ChartContainer
            title="Sentiment Distribution (Pie Chart)"
            icon={<PieChart className="h-5 w-5 text-green-400" />}
          >
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <Pie
                    data={[
                      { name: 'Positive', value: 33, fill: '#10B981' },
                      { name: 'Neutral', value: 33, fill: '#6B7280' },
                      { name: 'Negative', value: 34, fill: '#EF4444' }
                    ]}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {[
                      { name: 'Positive', value: 33, fill: '#10B981' },
                      { name: 'Neutral', value: 33, fill: '#6B7280' },
                      { name: 'Negative', value: 34, fill: '#EF4444' }
                    ].map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1F2937',
                      border: '1px solid #374151',
                      borderRadius: '8px',
                      color: '#F9FAFB'
                    }}
                    formatter={(value: number) => [`${value}%`, 'Percentage']}
                  />
                  <Legend
                    wrapperStyle={{ color: '#9CA3AF' }}
                  />
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>
          </ChartContainer>

          <ChartContainer
            title="Sentiment Trend Over Time (Line Chart)"
            icon={<TrendingUp className="h-5 w-5 text-blue-400" />}
          >
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={timeSeriesData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis
                    dataKey="date"
                    stroke="#9CA3AF"
                    fontSize={12}
                    tickFormatter={(value) => {
                      const date = new Date(value);
                      return `${date.getMonth() + 1}/${date.getDate()}`;
                    }}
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
                    labelFormatter={(value) => `Date: ${value}`}
                    formatter={(value: number, name: string) => [`${value}%`, name]}
                  />
                  <Legend
                    wrapperStyle={{ color: '#9CA3AF' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="positivePercentage"
                    stroke="#10B981"
                    strokeWidth={3}
                    name="Positive"
                    dot={{ fill: '#10B981', strokeWidth: 2, r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="neutralPercentage"
                    stroke="#6B7280"
                    strokeWidth={3}
                    name="Neutral"
                    dot={{ fill: '#6B7280', strokeWidth: 2, r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="negativePercentage"
                    stroke="#EF4444"
                    strokeWidth={3}
                    name="Negative"
                    dot={{ fill: '#EF4444', strokeWidth: 2, r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </ChartContainer>
        </div>
      ) : (
        <div className="bg-gray-800 p-8 rounded-xl border border-gray-700 text-center">
          <div className="text-gray-400 mb-2">No trained models available</div>
          <div className="text-sm text-gray-500">Train a model first to view historical visualization data</div>
        </div>
      )}

      {modelResults.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <ChartContainer
            title="Model Performance Metrics Trends"
            icon={<TrendingUp className="h-5 w-5 text-indigo-400" />}
          >
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={modelResults.slice(0, 5).map((model) => ({
                  name: model.modelName.length > 8 ? model.modelName.substring(0, 8) + '...' : model.modelName,
                  Accuracy: model.accuracy,
                  Precision: model.precision,
                  Recall: model.recall,
                  'F1-Score': model.f1Score
                }))}>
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
                  <Line
                    type="monotone"
                    dataKey="Accuracy"
                    stroke="#10B981"
                    strokeWidth={3}
                    name="Accuracy"
                    dot={{ fill: '#10B981', strokeWidth: 2, r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="Precision"
                    stroke="#06B6D4"
                    strokeWidth={3}
                    name="Precision"
                    dot={{ fill: '#06B6D4', strokeWidth: 2, r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="Recall"
                    stroke="#8B5CF6"
                    strokeWidth={3}
                    name="Recall"
                    dot={{ fill: '#8B5CF6', strokeWidth: 2, r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="F1-Score"
                    stroke="#F59E0B"
                    strokeWidth={3}
                    name="F1-Score"
                    dot={{ fill: '#F59E0B', strokeWidth: 2, r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </ChartContainer>

          <ChartContainer
            title="Dataset Distribution"
            icon={<PieChart className="h-5 w-5 text-purple-400" />}
          >
            <div className="h-48 flex items-center justify-center">
              <div className="relative w-32 h-32">
                {datasets.length > 0 ? (
                  <>
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                      {datasets.map((dataset, index) => {
                        const total = datasets.reduce((sum, d) => sum + d.size, 0);
                        const percentage = (dataset.size / total) * 100;
                        const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

                        return (
                          <circle
                            key={index}
                            cx="50"
                            cy="50"
                            r="40"
                            fill="none"
                            stroke={colors[index % colors.length]}
                            strokeWidth="8"
                            strokeDasharray={`${percentage * 2.51} ${(100 - percentage) * 2.51}`}
                            strokeDashoffset={`${-index * 62.8}`}
                            className="transition-all duration-300 hover:stroke-width-10"
                          />
                        );
                      })}
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <div className="text-xl font-bold text-white">{datasets.length}</div>
                        <div className="text-xs text-gray-400">Datasets</div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center text-gray-400">No datasets available</div>
                )}
              </div>
            </div>
            <div className="space-y-2">
              {datasets.slice(0, 5).map((dataset, index) => {
                const colors = ['bg-blue-500', 'bg-green-500', 'bg-yellow-500', 'bg-red-500', 'bg-purple-500'];
                return (
                  <div key={index} className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-2">
                      <div className={`w-3 h-3 rounded ${colors[index % colors.length]}`} />
                      <span className="text-gray-300 truncate">{dataset.name}</span>
                    </div>
                    <span className="text-gray-400">{dataset.size.toLocaleString()}</span>
                  </div>
                );
              })}
            </div>
          </ChartContainer>

          <ChartContainer
            title="Keyword Frequency by Sentiment (Bar Chart)"
            icon={<BarChart3 className="h-5 w-5 text-cyan-400" />}
          >
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={[
                    { keyword: 'Great', Positive: 85, Negative: 15 },
                    { keyword: 'Good', Positive: 70, Negative: 30 },
                    { keyword: 'Bad', Positive: 20, Negative: 80 },
                    { keyword: 'Terrible', Positive: 10, Negative: 90 },
                    { keyword: 'Amazing', Positive: 95, Negative: 5 }
                  ]}
                  margin={{
                    top: 20,
                    right: 30,
                    left: 20,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis
                    dataKey="keyword"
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
                  <Bar dataKey="Positive" fill="#10B981" />
                  <Bar dataKey="Negative" fill="#EF4444" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartContainer>
        </div>
      ) : (
        <div className="bg-gray-800 p-8 rounded-xl border border-gray-700 text-center">
          <div className="text-gray-400 mb-2">No trained models available</div>
          <div className="text-sm text-gray-500">Train a model first to view historical visualization data</div>
        </div>
      )}



      <div className="bg-gradient-to-r from-purple-600/20 to-pink-600/20 p-6 rounded-xl border border-purple-500/30">
        <h3 className="text-xl font-semibold text-white mb-2">Visualization Insights</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
          <div className="bg-white/10 p-3 rounded-lg">
            <div className="font-medium text-white mb-1">Temporal Patterns</div>
            <div className="text-gray-300">Track sentiment changes over time periods</div>
          </div>
          <div className="bg-white/10 p-3 rounded-lg">
            <div className="font-medium text-white mb-1">Engagement Metrics</div>
            <div className="text-gray-300">Monitor retweet patterns and volume trends</div>
          </div>
          <div className="bg-white/10 p-3 rounded-lg">
            <div className="font-medium text-white mb-1">Model Comparison</div>
            <div className="text-gray-300">Compare accuracy across different model configurations</div>
          </div>
        </div>
      </div>
    </div>
  );
};