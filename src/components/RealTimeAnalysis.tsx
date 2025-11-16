import React, { useState, useEffect } from 'react';
import { ModelResult, analyzeSentimentWithModel } from '../utils/mockData';
import { Activity, MessageCircle, RefreshCw, TrendingUp, AlertCircle } from 'lucide-react';
import Papa from 'papaparse';

interface RealTimeAnalysisProps {
  modelResults: ModelResult[];
}

interface LiveTweet {
  id: string;
  text: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  confidence: number;
  timestamp: string;
  retweets: number;
  likes: number;
  author_id?: string;
  username?: string;
  created_at?: string;
}

export const RealTimeAnalysis: React.FC<RealTimeAnalysisProps> = ({ modelResults }) => {
  const [isStreaming, setIsStreaming] = useState(false);
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [liveTweets, setLiveTweets] = useState<LiveTweet[]>([]);
  const [sentimentCounts, setSentimentCounts] = useState({
    positive: 0,
    negative: 0,
    neutral: 0
  });
  const [fileName, setFileName] = useState('');
  const [fetchedTweets, setFetchedTweets] = useState<LiveTweet[]>([]);
  const [tweetIds, setTweetIds] = useState<Set<string>>(new Set());

  // Expose data to window for LiveDataVisualization
  interface WindowWithData extends Window {
    liveTweets?: LiveTweet[];
    sentimentCounts?: { positive: number; negative: number; neutral: number };
    selectedModel?: string;
    modelResults?: ModelResult[];
  }

  const windowWithData = window as WindowWithData;
  windowWithData.liveTweets = liveTweets;
  windowWithData.sentimentCounts = sentimentCounts;
  windowWithData.selectedModel = selectedModel;
  windowWithData.modelResults = modelResults;



  // Function to analyze sentiment using trained model
  const analyzeSentiment = (text: string): { sentiment: 'positive' | 'negative' | 'neutral'; confidence: number } => {
    // Use the trained model if available, otherwise fallback to basic analysis
    return analyzeSentimentWithModel(text);
  };



  // Function to generate random tweets for demo
  const generateRandomTweets = (count: number): Array<{
    id: string;
    text: string;
    created_at: string;
    author_id: string;
    username: string;
    public_metrics: { retweet_count: number; like_count: number };
  }> => {
    const sampleTweets = [
      "Just had an amazing coffee at the new cafe downtown! ☕ #coffee #morning",
      "Traffic is terrible today, running late for work 😩 #traffic #morningrush",
      "Excited for the weekend! Planning a hiking trip with friends 🏔️ #weekend #hiking",
      "The weather is perfect today, going for a walk in the park 🌳 #weather #nature",
      "Disappointed with the customer service at that store, won't go back #customerservice #badexperience",
      "Loving the new features in the latest app update! Great work team! 📱 #app #update",
      "Feeling grateful for all the support from my friends and family ❤️ #gratitude #blessed",
      "The food at this restaurant was mediocre at best, not worth the price #food #restaurant",
      "Can't wait to see my favorite band in concert next month! 🎵 #music #concert",
      "Working from home today, productivity is through the roof! 💻 #workfromhome #productivity"
    ];

    const sampleUsernames = [
      "coffeeLover123", "trafficHater", "weekendWarrior", "natureWalker", "customerCare",
      "appUserFan", "gratefulSoul", "foodCritic", "musicFanatic", "remoteWorker"
    ];

    return Array.from({ length: count }, (_, i) => ({
      id: `tweet_${Date.now()}_${i}`,
      text: sampleTweets[Math.floor(Math.random() * sampleTweets.length)],
      created_at: new Date().toISOString(),
      author_id: `user_${Math.floor(Math.random() * 1000)}`,
      username: sampleUsernames[Math.floor(Math.random() * sampleUsernames.length)],
      public_metrics: {
        retweet_count: Math.floor(Math.random() * 100),
        like_count: Math.floor(Math.random() * 500)
      }
    }));
  };

  // Function to download CSV and save to datasets folder
  const downloadCSV = (tweets: LiveTweet[], fileName: string) => {
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10); // YYYY-MM-DD
    const dayStr = now.toLocaleDateString('en-US', { weekday: 'long' }); // Monday, Tuesday, etc.
    const timeStr = now.toTimeString().slice(0, 8); // HH:MM:SS

    const csvData = tweets.map(tweet => ({
      id: tweet.id,
      text: tweet.text,
      sentiment: tweet.sentiment,
      confidence: tweet.confidence,
      timestamp: tweet.timestamp,
      retweets: tweet.retweets,
      likes: tweet.likes,
      author_id: tweet.author_id,
      username: tweet.username,
      created_at: tweet.created_at,
      download_date: dateStr,
      download_day: dayStr,
      download_time: timeStr
    }));
    const csv = Papa.unparse(csvData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `${fileName}_${dateStr}_${dayStr}_${timeStr.replace(/:/g, '-')}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    // Note: In a browser environment, we can't directly write to the file system.
    // The CSV is downloaded to the user's download folder, and they can manually move it to the datasets folder if needed.
    // For server-side implementation, this would need to be handled via an API endpoint.
  };

  useEffect(() => {
    if (isStreaming && selectedModel && modelResults.length > 0) {
      const startTime = Date.now();
      const endTime = startTime + (180 * 1000); // 3 minutes
      let tweetCount = 0;

      const fetchAndAnalyze = async () => {
        try {
          // Generate 50 random tweets per fetch to reach 500 quickly
          const tweets = generateRandomTweets(50);
          const analyzedTweets: LiveTweet[] = tweets
            .filter(tweet => !tweetIds.has(tweet.id)) // Avoid duplicates
            .map((tweet) => {
              const { sentiment, confidence } = analyzeSentiment(tweet.text);
              return {
                id: tweet.id,
                text: tweet.text,
                sentiment,
                confidence,
                timestamp: new Date(tweet.created_at).toLocaleTimeString(),
                retweets: tweet.public_metrics?.retweet_count || 0,
                likes: tweet.public_metrics?.like_count || 0,
                author_id: tweet.author_id,
                username: tweet.username,
                created_at: tweet.created_at
              };
            });

          if (analyzedTweets.length > 0) {
            setTweetIds(prev => new Set([...prev, ...analyzedTweets.map(t => t.id)]));
            setLiveTweets(prev => [...analyzedTweets.slice(0, 10), ...prev.slice(0, 9)]); // Keep only latest 10 in display
            setFetchedTweets(prev => [...prev, ...analyzedTweets]);
          }
          tweetCount += analyzedTweets.length;

          // Update sentiment counts
          const newCounts = { positive: 0, negative: 0, neutral: 0 };
          analyzedTweets.forEach(tweet => {
            newCounts[tweet.sentiment]++;
          });
          setSentimentCounts(prev => ({
            positive: prev.positive + newCounts.positive,
            negative: prev.negative + newCounts.negative,
            neutral: prev.neutral + newCounts.neutral
          }));

          // Download CSV when reaching 500 tweets or at end
          if (tweetCount >= 500 || Date.now() >= endTime) {
            const folderName = fileName || `live_tweets_${new Date().toISOString().slice(0, 10)}`;
            downloadCSV(fetchedTweets, folderName);
            // Attempt to save to datasets folder (browser limitation: this will download to user's download folder)
            // In a production app, this would be handled server-side
            setFetchedTweets([]);
            setIsStreaming(false);
          }
        } catch (error) {
          console.error('Error generating tweets:', error);
          setIsStreaming(false);
        }
      };

      const interval = setInterval(fetchAndAnalyze, 1000); // Fetch every 1 second for quick demo

      return () => clearInterval(interval);
    }
  }, [isStreaming, selectedModel, fileName, fetchedTweets.length, modelResults.length]);

  const toggleStreaming = () => {
    if (!selectedModel) return;
    if (isStreaming) {
      // When stopping, download the fetched tweets if any
      if (fetchedTweets.length > 0) {
        const folderName = fileName || `live_tweets_${new Date().toISOString().slice(0, 10)}`;
        downloadCSV(fetchedTweets, folderName);
        setFetchedTweets([]);
      }
    }
    setIsStreaming(!isStreaming);
    if (!isStreaming) {
      setSentimentCounts({ positive: 0, negative: 0, neutral: 0 });
      setLiveTweets([]);
      setTweetIds(new Set());
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'text-green-400 bg-green-500/20';
      case 'negative': return 'text-red-400 bg-red-500/20';
      default: return 'text-gray-400 bg-gray-500/20';
    }
  };

  const totalAnalyzed = sentimentCounts.positive + sentimentCounts.negative + sentimentCounts.neutral;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-white mb-2">Real-time Analysis</h2>
        <p className="text-gray-400">Analyze live Twitter data with your trained models</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-white flex items-center space-x-2">
                <Activity className="h-5 w-5" />
                <span>Live Stream Control</span>
              </h3>
              <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                isStreaming ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'
              }`}>
                {isStreaming ? 'Live' : 'Stopped'}
              </div>
            </div>

            <div className="mb-4 p-4 bg-blue-500/10 rounded-lg border border-blue-500/20">
              <h4 className="text-lg font-semibold text-blue-400 mb-2">Twitter API Information</h4>
              <div className="text-sm text-gray-300 space-y-1">
                <p><strong>Free/Basic Tier:</strong> Use Recent Search endpoint (GET /2/tweets/search/recent)</p>
                <p><strong>Limits:</strong> Free = 1,500 tweets/month; Basic ($200/month) = 10,000 tweets/month</p>
                <p><strong>Data Age:</strong> Tweets from last 7 days, ~1-2 hours ago at worst</p>
                <p><strong>Example:</strong> Query by keywords like "climate change" for sentiment analysis</p>
                <p><strong>Setup:</strong> Install tweepy (pip install tweepy), use Bearer token</p>
              </div>
            </div>

            <div className="space-y-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">File Name</label>
                <input
                  type="text"
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                  placeholder="Enter file name for CSV download"
                  className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div className="flex space-x-4">
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="flex-1 p-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                  aria-label="Select a trained model"
                >
                  <option value="">Select a trained model</option>
                  {modelResults.map((result) => (
                    <option key={result.id} value={result.id}>
                      {result.modelName} ({result.accuracy}% accuracy)
                    </option>
                  ))}
                </select>
                <button
                  onClick={toggleStreaming}
                  disabled={!selectedModel}
                  className={`px-6 py-3 rounded-lg flex items-center space-x-2 transition-colors ${
                    isStreaming
                      ? 'bg-red-600 hover:bg-red-700 text-white'
                      : 'bg-blue-600 hover:bg-blue-700 text-white disabled:bg-gray-600 disabled:cursor-not-allowed'
                  }`}
                >
                  {isStreaming ? <AlertCircle className="h-4 w-4" /> : <RefreshCw className="h-4 w-4" />}
                  <span>{isStreaming ? 'Stop' : 'Start'} Stream</span>
                </button>
              </div>
            </div>

            {!selectedModel && modelResults.length === 0 && (
              <div className="p-4 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
                <p className="text-yellow-400">Please train a model first before starting real-time analysis.</p>
              </div>
            )}


          </div>

          <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
            <h3 className="text-xl font-semibold text-white mb-4">Live Tweet Feed</h3>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {liveTweets.map((tweet) => (
                <div key={tweet.id} className="bg-gray-700 p-4 rounded-lg">
                  <div className="flex items-start justify-between mb-2">
                    <div className={`px-2 py-1 rounded text-xs font-medium ${getSentimentColor(tweet.sentiment)}`}>
                      {tweet.sentiment.toUpperCase()}
                    </div>
                    <div className="text-xs text-gray-400">{tweet.confidence}% confidence</div>
                  </div>
                  <p className="text-gray-300 mb-3">{tweet.text}</p>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-4 text-gray-400">
                      <span className="flex items-center space-x-1">
                        <MessageCircle className="h-4 w-4" />
                        <span>{tweet.retweets}</span>
                      </span>
                      <span className="flex items-center space-x-1">
                        <TrendingUp className="h-4 w-4" />
                        <span>{tweet.likes}</span>
                      </span>
                    </div>
                    <span className="text-gray-400">{tweet.timestamp}</span>
                  </div>
                </div>
              ))}
              {liveTweets.length === 0 && (
                <div className="text-center py-8 text-gray-400">
                  {isStreaming ? 'Waiting for tweets...' : 'Start streaming to see live analysis'}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
            <h3 className="text-xl font-semibold text-white mb-4">Live Statistics</h3>
            <div className="space-y-4">
              <div className="text-center">
                <div className="text-3xl font-bold text-white">{totalAnalyzed}</div>
                <div className="text-sm text-gray-400">Tweets Analyzed</div>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-gray-300">Positive</span>
                  </div>
                  <span className="font-semibold text-white">{sentimentCounts.positive}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <span className="text-gray-300">Negative</span>
                  </div>
                  <span className="font-semibold text-white">{sentimentCounts.negative}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
                    <span className="text-gray-300">Neutral</span>
                  </div>
                  <span className="font-semibold text-white">{sentimentCounts.neutral}</span>
                </div>
              </div>

              {totalAnalyzed > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-700">
                  <div className="text-sm text-gray-400 mb-2">Sentiment Distribution</div>
                  <div className="grid grid-cols-3 gap-1 h-2 bg-gray-700 rounded">
                    <div
                      className="bg-green-500 rounded-l"
                      style={{ width: `${(sentimentCounts.positive / totalAnalyzed) * 100}%`, height: '8px' }}
                    ></div>
                    <div
                      className="bg-red-500"
                      style={{ width: `${(sentimentCounts.negative / totalAnalyzed) * 100}%`, height: '8px' }}
                    ></div>
                    <div
                      className="bg-gray-500 rounded-r"
                      style={{ width: `${(sentimentCounts.neutral / totalAnalyzed) * 100}%`, height: '8px' }}
                    ></div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {selectedModel && modelResults.length > 0 && (
            <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
              <h3 className="text-xl font-semibold text-white mb-4">Model Details</h3>
              {(() => {
                const model = modelResults.find(r => r.id === selectedModel);
                if (!model) return null;
                return (
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Model:</span>
                      <span className="text-white">{model.modelName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Accuracy:</span>
                      <span className="text-white">{model.accuracy}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Split:</span>
                      <span className="text-white">{model.split}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Explainability:</span>
                      <span className="text-white">{model.explainability}</span>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};