import React from 'react';
import { BarChart3, Database, Brain, Activity, TrendingUp, GitCompare, Eye } from 'lucide-react';
import { TabType } from '../App';

interface HeaderProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'dashboard' as TabType, label: 'Dashboard', icon: BarChart3 },
    { id: 'datasets' as TabType, label: 'Datasets', icon: Database },
    { id: 'training' as TabType, label: 'Model Training', icon: Brain },
    { id: 'realtime' as TabType, label: 'Real-time Analysis', icon: Activity },
    { id: 'liveviz' as TabType, label: 'Live Visualization', icon: Eye },
    { id: 'visualization' as TabType, label: 'Trained Visualization', icon: TrendingUp },
    { id: 'comparison' as TabType, label: 'Results Comparison', icon: GitCompare },
  ];

  return (
    <header className="bg-gray-800 shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between py-4">
          <div className="flex items-center space-x-3">
            <BarChart3 className="h-8 w-8 text-blue-500" />
            <h1 className="text-2xl font-bold text-white">Twitter Sentiment Analysis</h1>
          </div>
          <nav className="flex space-x-1">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                  activeTab === id
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden md:inline">{label}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
};