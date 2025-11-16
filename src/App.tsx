import { useState } from 'react';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { DatasetManager } from './components/DatasetManager';
import { ModelTraining } from './components/ModelTraining';
import { RealTimeAnalysis } from './components/RealTimeAnalysis';
import { LiveDataVisualization } from './components/LiveDataVisualization';
import { Visualization } from './components/Visualization';
import { ResultsComparison } from './components/ResultsComparison';
import { ModelResult, Dataset } from './utils/mockData';

interface LiveTweet {
  id: string;
  text: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  confidence: number;
  timestamp: string;
  retweets: number;
  likes: number;
  author_id?: string;
  created_at?: string;
}

export type TabType = 'dashboard' | 'datasets' | 'training' | 'realtime' | 'liveviz' | 'visualization' | 'comparison';

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [modelResults, setModelResults] = useState<ModelResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Removed mock data initialization to allow user uploads

  const addModelResult = (result: ModelResult) => {
    setModelResults(prev => [...prev, result]);
  };

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard datasets={datasets} modelResults={modelResults} />;
      case 'datasets':
        return <DatasetManager datasets={datasets} setDatasets={setDatasets} />;
      case 'training':
        return <ModelTraining datasets={datasets} onModelTrained={addModelResult} setIsLoading={setIsLoading} />;
      case 'realtime':
        return <RealTimeAnalysis modelResults={modelResults} />;
      case 'liveviz':
        return <LiveDataVisualization
          liveTweets={(window as unknown as { liveTweets?: LiveTweet[] }).liveTweets || []}
          sentimentCounts={(window as unknown as { sentimentCounts?: { positive: number; negative: number; neutral: number } }).sentimentCounts || { positive: 0, negative: 0, neutral: 0 }}
          selectedModel={(window as unknown as { selectedModel?: string }).selectedModel || ''}
          modelResults={modelResults}
        />;
      case 'visualization':
        return <Visualization datasets={datasets} modelResults={modelResults} />;
      case 'comparison':
        return <ResultsComparison modelResults={modelResults} />;
      default:
        return <Dashboard datasets={datasets} modelResults={modelResults} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-900">
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="container mx-auto px-4 py-8">
        {isLoading && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg flex items-center space-x-3">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="text-gray-700">Training model...</span>
            </div>
          </div>
        )}
        {renderActiveTab()}
      </main>
    </div>
  );
}

export default App;