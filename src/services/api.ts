import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'https://iptv-org.github.io/api';
const CACHE_KEY = 'mayotv_channels_cache';
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 heures
const FAVORITES_KEY = 'mayotv_favorites';

interface Channel {
  id: string;
  name: string;
  logo: string;
  country: string;
  category?: string;
  languages?: string[];
}

interface Stream {
  channel: string;
  url: string;
}

export interface CombinedChannel extends Channel {
  streamUrl: string;
  isFavorite?: boolean;
}

export interface CacheData {
  channels: CombinedChannel[];
  timestamp: number;
}

export interface ApiError {
  message: string;
  code: string;
  retry?: boolean;
}

// Catégories prédéfinies basées sur les noms de chaînes
const categorizeChannel = (name: string): string => {
  const lowerName = name.toLowerCase();
  
  if (lowerName.includes('sport') || lowerName.includes('football') || lowerName.includes('soccer') || 
      lowerName.includes('tennis') || lowerName.includes('basketball') || lowerName.includes('espn')) {
    return 'Sport';
  }
  if (lowerName.includes('news') || lowerName.includes('cnn') || lowerName.includes('bbc') || 
      lowerName.includes('fox') || lowerName.includes('france 24')) {
    return 'News';
  }
  if (lowerName.includes('kids') || lowerName.includes('cartoon') || lowerName.includes('disney') || 
      lowerName.includes('nickelodeon')) {
    return 'Kids';
  }
  if (lowerName.includes('movie') || lowerName.includes('cinema') || lowerName.includes('film')) {
    return 'Movies';
  }
  if (lowerName.includes('music') || lowerName.includes('mtv') || lowerName.includes('vh1')) {
    return 'Music';
  }
  if (lowerName.includes('documentary') || lowerName.includes('discovery') || lowerName.includes('national geographic')) {
    return 'Documentary';
  }
  
  return 'General';
};

// Gestion du cache
const getCachedChannels = async (): Promise<CombinedChannel[] | null> => {
  try {
    const cached = await AsyncStorage.getItem(CACHE_KEY);
    if (cached) {
      const cacheData: CacheData = JSON.parse(cached);
      const now = Date.now();
      
      if (now - cacheData.timestamp < CACHE_DURATION) {
        return cacheData.channels;
      }
    }
    return null;
  } catch (error) {
    console.error('Error reading cache:', error);
    return null;
  }
};

const setCachedChannels = async (channels: CombinedChannel[]): Promise<void> => {
  try {
    const cacheData: CacheData = {
      channels,
      timestamp: Date.now(),
    };
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(cacheData));
  } catch (error) {
    console.error('Error setting cache:', error);
  }
};

// Gestion des favoris
export const getFavorites = async (): Promise<string[]> => {
  try {
    const favorites = await AsyncStorage.getItem(FAVORITES_KEY);
    return favorites ? JSON.parse(favorites) : [];
  } catch (error) {
    console.error('Error reading favorites:', error);
    return [];
  }
};

export const addToFavorites = async (channelId: string): Promise<void> => {
  try {
    const favorites = await getFavorites();
    if (!favorites.includes(channelId)) {
      favorites.push(channelId);
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    }
  } catch (error) {
    console.error('Error adding to favorites:', error);
  }
};

export const removeFromFavorites = async (channelId: string): Promise<void> => {
  try {
    const favorites = await getFavorites();
    const updatedFavorites = favorites.filter(id => id !== channelId);
    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updatedFavorites));
  } catch (error) {
    console.error('Error removing from favorites:', error);
  }
};

// Fonction principale avec retry et gestion d'erreurs
export const fetchChannels = async (useCache: boolean = true): Promise<{ channels: CombinedChannel[], error?: ApiError }> => {
  try {
    // Vérifier le cache d'abord
    if (useCache) {
      const cachedChannels = await getCachedChannels();
      if (cachedChannels) {
        const favorites = await getFavorites();
        const channelsWithFavorites = cachedChannels.map(channel => ({
          ...channel,
          isFavorite: favorites.includes(channel.id),
        }));
        return { channels: channelsWithFavorites };
      }
    }

    // Fetch avec retry
    const fetchWithRetry = async (url: string, retries: number = 3): Promise<any> => {
      for (let i = 0; i < retries; i++) {
        try {
          const response = await axios.get(url, { timeout: 10000 });
          return response;
        } catch (error) {
          if (i === retries - 1) throw error;
          await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
        }
      }
    };

    const [channelsResponse, streamsResponse] = await Promise.all([
      fetchWithRetry(`${API_BASE_URL}/channels.json`),
      fetchWithRetry(`${API_BASE_URL}/streams.json`),
    ]);

    const streamsMap = new Map<string, string>();
    for (const stream of streamsResponse.data) {
      if (stream.channel) {
        streamsMap.set(stream.channel, stream.url);
      }
    }

    const favorites = await getFavorites();
    
    const combinedData = channelsResponse.data
      .map((channel: Channel) => {
        const streamUrl = streamsMap.get(channel.id);
        if (streamUrl) {
          return {
            ...channel,
            streamUrl,
            category: categorizeChannel(channel.name),
            isFavorite: favorites.includes(channel.id),
          };
        }
        return null;
      })
      .filter((c: CombinedChannel | null): c is CombinedChannel => c !== null);

    // Mettre en cache
    await setCachedChannels(combinedData);

    return { channels: combinedData };
  } catch (error: any) {
    console.error('Error fetching channel data:', error);
    
    // Essayer de retourner les données en cache même expirées en cas d'erreur
    const cachedChannels = await getCachedChannels();
    if (cachedChannels) {
      const favorites = await getFavorites();
      const channelsWithFavorites = cachedChannels.map(channel => ({
        ...channel,
        isFavorite: favorites.includes(channel.id),
      }));
      
      return {
        channels: channelsWithFavorites,
        error: {
          message: 'Données en cache utilisées (connexion limitée)',
          code: 'CACHE_FALLBACK',
          retry: true,
        },
      };
    }

    const apiError: ApiError = {
      message: error.code === 'NETWORK_ERROR' ? 
        'Problème de connexion internet' : 
        'Erreur lors du chargement des chaînes',
      code: error.code || 'UNKNOWN_ERROR',
      retry: true,
    };

    return { channels: [], error: apiError };
  }
};

// Fonction pour obtenir les catégories uniques
export const getCategories = (channels: CombinedChannel[]): string[] => {
  const categories = new Set(channels.map(channel => channel.category || 'General'));
  return Array.from(categories).sort();
};

// Fonction pour obtenir les pays uniques
export const getCountries = (channels: CombinedChannel[]): string[] => {
  const countries = new Set(channels.map(channel => channel.country).filter(Boolean));
  return Array.from(countries).sort();
};
