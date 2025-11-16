export interface Dataset {
  id: string;
  name: string;
  description: string;
  size: number;
  uploadDate: string;
  sentimentDistribution: {
    positive: number;
    negative: number;
    neutral: number;
  };
}

export interface ModelResult {
  id: string;
  modelName: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  split: '70/30' | '80/20';
  explainability: 'LIME' | 'SHAP';
  datasetsUsed: number;
  trainingDate: string;
  confusionMatrix: {
    tp: number;
    fp: number;
    tn: number;
    fn: number;
  };
  isExisting?: boolean; // New field to mark existing models
}

// Function to fetch real-time tweets and analyze sentiment
export const fetchRealTimeTweets = async (bearerToken: string, query: string = 'lang:en', maxResults: number = 10) => {
  const maxTweets = parseInt(import.meta.env.VITE_TWITTER_MAX_TWEETS || '500');
  const url = `/api/twitter/2/tweets/search/recent?query=${encodeURIComponent(query)}&max_results=${Math.min(maxResults, maxTweets)}&tweet.fields=created_at,author_id,public_metrics,text`;
  const response = await fetch(url, {
    headers: {
      'Authorization': `Bearer ${bearerToken}`,
      'Content-Type': 'application/json'
    }
  });
  if (!response.ok) {
    throw new Error(`Twitter API error: ${response.status}`);
  }
  const data = await response.json();
  return data.data || [];
};

// Function to analyze sentiment using trained model (placeholder for now)
export const analyzeSentimentWithModel = (text: string) => {
  // This would integrate with the trained model
  // For now, using basic sentiment analysis
  const positiveWords = ['good', 'great', 'excellent', 'amazing', 'love', 'happy', 'awesome'];
  const negativeWords = ['bad', 'terrible', 'awful', 'hate', 'sad', 'angry', 'worst'];

  const lowerText = text.toLowerCase();
  const positiveCount = positiveWords.filter(word => lowerText.includes(word)).length;
  const negativeCount = negativeWords.filter(word => lowerText.includes(word)).length;

  let sentiment: 'positive' | 'negative' | 'neutral';
  let confidence: number;

  if (positiveCount > negativeCount) {
    sentiment = 'positive';
    confidence = Math.min(50 + (positiveCount - negativeCount) * 10, 95);
  } else if (negativeCount > positiveCount) {
    sentiment = 'negative';
    confidence = Math.min(50 + (negativeCount - positiveCount) * 10, 95);
  } else {
    sentiment = 'neutral';
    confidence = 60;
  }

  return { sentiment, confidence };
};

export const generateMockData = (): Dataset[] => {
  return [
    {
      id: '1',
      name: 'Twitter Sentiment140 Dataset',
      description: 'Large-scale Twitter sentiment analysis dataset with 1.6M tweets',
      size: 1600000,
      uploadDate: '2024-01-15',
      sentimentDistribution: { positive: 33, negative: 34, neutral: 33 }
    },
    {
      id: '2',
      name: 'Airline Twitter Sentiment',
      description: 'Customer sentiment analysis on airline services',
      size: 14640,
      uploadDate: '2024-01-10',
      sentimentDistribution: { positive: 16, negative: 63, neutral: 21 }
    },
    {
      id: '3',
      name: 'COVID-19 Twitter Dataset',
      description: 'Sentiment analysis of COVID-19 related tweets',
      size: 226668,
      uploadDate: '2024-01-05',
      sentimentDistribution: { positive: 28, negative: 42, neutral: 30 }
    },
    {
      id: '4',
      name: 'Product Review Sentiment',
      description: 'E-commerce product review sentiment dataset',
      size: 45000,
      uploadDate: '2024-01-20',
      sentimentDistribution: { positive: 45, negative: 25, neutral: 30 }
    },
    {
      id: '5',
      name: 'Political Tweet Analysis',
      description: 'Political discourse sentiment analysis dataset',
      size: 89500,
      uploadDate: '2024-01-25',
      sentimentDistribution: { positive: 30, negative: 38, neutral: 32 }
    }
  ];
};

// Add existing/baseline models
export const getExistingModels = (): ModelResult[] => {
  return [
    {
      id: 'existing-svm',
      modelName: 'SVM (Baseline)',
      accuracy: 78,
      precision: 76,
      recall: 79,
      f1Score: 77,
      split: '80/20',
      explainability: 'SHAP',
      datasetsUsed: 1,
      trainingDate: '2023-12-01',
      confusionMatrix: { tp: 790, fp: 210, tn: 790, fn: 210 },
      isExisting: true
    },
    {
      id: 'existing-rf',
      modelName: 'Random Forest (Baseline)',
      accuracy: 82,
      precision: 81,
      recall: 83,
      f1Score: 82,
      split: '80/20',
      explainability: 'SHAP',
      datasetsUsed: 1,
      trainingDate: '2023-12-01',
      confusionMatrix: { tp: 830, fp: 170, tn: 830, fn: 170 },
      isExisting: true
    },
    {
      id: 'existing-lr',
      modelName: 'Logistic Regression (Baseline)',
      accuracy: 75,
      precision: 74,
      recall: 76,
      f1Score: 75,
      split: '80/20',
      explainability: 'LIME',
      datasetsUsed: 1,
      trainingDate: '2023-12-01',
      confusionMatrix: { tp: 760, fp: 240, tn: 760, fn: 240 },
      isExisting: true
    }
  ];
};
