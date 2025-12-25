import { ContentItem } from '../types';

const API_BASE_URL_10TH_CLASS = 'https://mgpdsjldlj.execute-api.eu-north-1.amazonaws.com/default';
const API_BASE_URL_24_HOURS = 'https://qb9g4d0i8b.execute-api.eu-north-1.amazonaws.com/default';
const API_BASE_URL_BREAKUP_CONFESSION = 'https://6tl72covoe.execute-api.eu-north-1.amazonaws.com/default';
const API_BASE_URL_ACCIDENTAL_MODEL = 'https://t58g6p4aub.execute-api.eu-north-1.amazonaws.com/default';
const API_BASE_URL_LOCAL_CELEBRITY = 'https://ppx8whidwd.execute-api.eu-north-1.amazonaws.com/default';

export interface ApiResponse {
  statusCode?: number;
  body?: string | ContentItem[];
  items?: ContentItem[];
  data?: ContentItem[];
}

/**
 * Fetches the 10th Class and Pregnant series data from the API
 */
/**
 * Helper function to parse API response and map episodes to ContentItem
 */
const parseEpisodesResponse = (data: any, seriesId: string, seriesTitle: string): ContentItem[] => {
  let episodes: any[] = [];
  
  if (Array.isArray(data)) {
    episodes = data;
  } else if (data.episodes && Array.isArray(data.episodes)) {
    episodes = data.episodes;
    if (data.trailer) {
      episodes = [data.trailer, ...episodes];
    }
  } else if (data.items && Array.isArray(data.items)) {
    episodes = data.items;
  } else if (data.data && Array.isArray(data.data)) {
    episodes = data.data;
  } else if (data.body) {
    if (typeof data.body === 'string') {
      try {
        const parsed = JSON.parse(data.body);
        if (parsed.episodes && Array.isArray(parsed.episodes)) {
          episodes = parsed.episodes;
          if (parsed.trailer) {
            episodes = [parsed.trailer, ...episodes];
          }
        } else {
          episodes = Array.isArray(parsed) ? parsed : parsed.items || parsed.data || [];
        }
      } catch (e) {
        console.error('Failed to parse body string:', e);
        episodes = [];
      }
    } else if (Array.isArray(data.body)) {
      episodes = data.body;
    }
  }

  return episodes.map((episode: any, index: number) => {
    let imageUrl: string | undefined = episode.image || episode.thumbnail || episode.poster || episode.cover;
    
    if (!imageUrl && episode.videoUrl) {
      const videoUrl = episode.videoUrl;
      imageUrl = videoUrl.replace('.mp4', '_thumb.jpg') || 
                 videoUrl.replace('.mp4', '.jpg') ||
                 videoUrl.replace('/episode-', '/thumb-episode-').replace('.mp4', '.jpg');
    }
    
    const episodeId = episode.id || 
                     (episode.type === 'trailer' 
                       ? `${seriesId}-trailer` 
                       : `${seriesId}-${episode.type || 'episode'}-${episode.episodeNumber || index}`) ||
                     `${seriesId}-${index}`;
    
    const episodeTitle = episode.title || 
                        (episode.type === 'trailer' 
                          ? 'Trailer' 
                          : `Episode ${episode.episodeNumber || index + 1}`) ||
                        seriesTitle;
    
    const episodeSubtitle = episode.subtitle || 
                           (episode.type === 'episode' 
                             ? `Episode ${episode.episodeNumber}` 
                             : episode.type || '');
    
    if (!imageUrl) {
      imageUrl = `https://via.placeholder.com/400x600/1a1a1a/FFFFFF?text=${encodeURIComponent(episodeTitle)}`;
    }
    
    return {
      id: episodeId,
      title: episodeTitle,
      subtitle: episodeSubtitle,
      image: imageUrl,
      isOriginal: episode.isOriginal ?? true,
      rank: episode.episodeNumber || episode.rank,
      category: episode.type || episode.category || 'series',
      videoUrl: episode.videoUrl,
      seriesId: seriesId, // Add series identifier
    };
  });
};

/**
 * Fetches the 10th Class and Pregnant series data from the API
 * Returns both episodes and series info
 */
export const fetch10thClassAndPregnantSeries = async (): Promise<ContentItem[]> => {
  const apiUrl = `${API_BASE_URL_10TH_CLASS}/get_10th_class_and_pregnant_series`;
  console.log('Fetching from API:', apiUrl);
  
  try {
    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
    });

    console.log('API Response status:', response.status, response.statusText);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('API Error Response:', errorText);
      throw new Error(`API request failed with status ${response.status}: ${errorText}`);
    }

    const contentType = response.headers.get('content-type');
    console.log('Response Content-Type:', contentType);

    let data: any;
    
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      const text = await response.text();
      console.log('Response text:', text);
      try {
        data = JSON.parse(text);
      } catch (e) {
        console.error('Failed to parse response as JSON:', e);
        throw new Error('Invalid JSON response from API');
      }
    }

    console.log('API Response data:', JSON.stringify(data, null, 2));
    
    const mappedItems = parseEpisodesResponse(data, '10th-class', '10th Class and Pregnant');
    
    // Add series metadata to first item if available
    if (mappedItems.length > 0 && data.totalEpisodes) {
      mappedItems[0].seriesInfo = {
        totalEpisodes: data.totalEpisodes,
        season: data.season,
        region: data.region,
      };
    }
    
    console.log('Mapped items:', mappedItems.length);
    return mappedItems;
  } catch (error: any) {
    console.error('Error fetching 10th Class and Pregnant series:', error);
    console.error('Error message:', error?.message);
    console.error('Error stack:', error?.stack);
    throw error;
  }
};

/**
 * Fetches the 24 Hours Romance series data from the API
 * Returns both episodes and series info
 */
export const fetch24HoursRomanceSeries = async (): Promise<ContentItem[]> => {
  const apiUrl = `${API_BASE_URL_24_HOURS}/24_hours_romance`;
  console.log('Fetching from API:', apiUrl);
  
  try {
    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
    });

    console.log('API Response status:', response.status, response.statusText);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('API Error Response:', errorText);
      throw new Error(`API request failed with status ${response.status}: ${errorText}`);
    }

    const contentType = response.headers.get('content-type');
    console.log('Response Content-Type:', contentType);

    let data: any;
    
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      const text = await response.text();
      console.log('Response text:', text);
      try {
        data = JSON.parse(text);
      } catch (e) {
        console.error('Failed to parse response as JSON:', e);
        throw new Error('Invalid JSON response from API');
      }
    }

    console.log('API Response data:', JSON.stringify(data, null, 2));
    
    const mappedItems = parseEpisodesResponse(data, '24-hours-romance', '24 Hours Romance');
    
    // Add series metadata to first item if available
    if (mappedItems.length > 0 && data.totalEpisodes) {
      mappedItems[0].seriesInfo = {
        totalEpisodes: data.totalEpisodes,
        season: data.season,
        region: data.region,
      };
    }
    
    console.log('Mapped items:', mappedItems.length);
    return mappedItems;
  } catch (error: any) {
    console.error('Error fetching 24 Hours Romance series:', error);
    console.error('Error message:', error?.message);
    console.error('Error stack:', error?.stack);
    throw error;
  }
};

/**
 * Fetches the Breakup Confession series data from the API
 * Returns both episodes and series info
 */
export const fetchBreakupConfessionSeries = async (): Promise<ContentItem[]> => {
  const apiUrl = `${API_BASE_URL_BREAKUP_CONFESSION}/Breakup_Confession`;
  console.log('Fetching from API:', apiUrl);
  
  try {
    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
    });

    console.log('API Response status:', response.status, response.statusText);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('API Error Response:', errorText);
      throw new Error(`API request failed with status ${response.status}: ${errorText}`);
    }

    const contentType = response.headers.get('content-type');
    console.log('Response Content-Type:', contentType);

    let data: any;
    
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      const text = await response.text();
      console.log('Response text:', text);
      try {
        data = JSON.parse(text);
      } catch (e) {
        console.error('Failed to parse response as JSON:', e);
        throw new Error('Invalid JSON response from API');
      }
    }

    console.log('API Response data:', JSON.stringify(data, null, 2));
    
    const mappedItems = parseEpisodesResponse(data, 'breakup-confession', 'Breakup Confession');
    
    // Add series metadata to first item if available
    if (mappedItems.length > 0 && data.totalEpisodes) {
      mappedItems[0].seriesInfo = {
        totalEpisodes: data.totalEpisodes,
        season: data.season,
        region: data.region,
      };
    }
    
    console.log('Mapped items:', mappedItems.length);
    return mappedItems;
  } catch (error: any) {
    console.error('Error fetching Breakup Confession series:', error);
    console.error('Error message:', error?.message);
    console.error('Error stack:', error?.stack);
    throw error;
  }
};

/**
 * Fetches the Accidental Model series data from the API
 * Returns both episodes and series info
 */
export const fetchAccidentalModelSeries = async (): Promise<ContentItem[]> => {
  const apiUrl = `${API_BASE_URL_ACCIDENTAL_MODEL}/Accidental_Model`;
  console.log('Fetching from API:', apiUrl);
  
  try {
    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
    });

    console.log('API Response status:', response.status, response.statusText);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('API Error Response:', errorText);
      throw new Error(`API request failed with status ${response.status}: ${errorText}`);
    }

    const contentType = response.headers.get('content-type');
    console.log('Response Content-Type:', contentType);

    let data: any;
    
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      const text = await response.text();
      console.log('Response text:', text);
      try {
        data = JSON.parse(text);
      } catch (e) {
        console.error('Failed to parse response as JSON:', e);
        throw new Error('Invalid JSON response from API');
      }
    }

    console.log('API Response data:', JSON.stringify(data, null, 2));
    
    const mappedItems = parseEpisodesResponse(data, 'accidental-model', 'Accidental Model');
    
    // Add series metadata to first item if available
    if (mappedItems.length > 0 && data.totalEpisodes) {
      mappedItems[0].seriesInfo = {
        totalEpisodes: data.totalEpisodes,
        season: data.season,
        region: data.region,
      };
    }
    
    console.log('Mapped items:', mappedItems.length);
    return mappedItems;
  } catch (error: any) {
    console.error('Error fetching Accidental Model series:', error);
    console.error('Error message:', error?.message);
    console.error('Error stack:', error?.stack);
    throw error;
  }
};

/**
 * Fetches the Local Celebrity series data from the API
 * Returns both episodes and series info
 */
export const fetchLocalCelebritySeries = async (): Promise<ContentItem[]> => {
  const apiUrl = `${API_BASE_URL_LOCAL_CELEBRITY}/Local_Celebrity`;
  console.log('Fetching from API:', apiUrl);
  
  try {
    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
    });

    console.log('API Response status:', response.status, response.statusText);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('API Error Response:', errorText);
      throw new Error(`API request failed with status ${response.status}: ${errorText}`);
    }

    const contentType = response.headers.get('content-type');
    console.log('Response Content-Type:', contentType);

    let data: any;
    
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      const text = await response.text();
      console.log('Response text:', text);
      try {
        data = JSON.parse(text);
      } catch (e) {
        console.error('Failed to parse response as JSON:', e);
        throw new Error('Invalid JSON response from API');
      }
    }

    console.log('API Response data:', JSON.stringify(data, null, 2));
    
    const mappedItems = parseEpisodesResponse(data, 'local-celebrity', 'Local Celebrity');
    
    // Add series metadata to first item if available
    if (mappedItems.length > 0 && data.totalEpisodes) {
      mappedItems[0].seriesInfo = {
        totalEpisodes: data.totalEpisodes,
        season: data.season,
        region: data.region,
      };
    }
    
    console.log('Mapped items:', mappedItems.length);
    return mappedItems;
  } catch (error: any) {
    console.error('Error fetching Local Celebrity series:', error);
    console.error('Error message:', error?.message);
    console.error('Error stack:', error?.stack);
    throw error;
  }
};

/**
 * Fetches all series and mixes them randomly
 */
export const fetchAllSeriesMixed = async (): Promise<ContentItem[]> => {
  try {
    const [tenthClassVideos, romanceVideos, breakupVideos, accidentalModelVideos, localCelebrityVideos] = await Promise.all([
      fetch10thClassAndPregnantSeries().catch(() => []),
      fetch24HoursRomanceSeries().catch(() => []),
      fetchBreakupConfessionSeries().catch(() => []),
      fetchAccidentalModelSeries().catch(() => []),
      fetchLocalCelebritySeries().catch(() => []),
    ]);

    // Combine and shuffle videos randomly
    const allVideos = [...tenthClassVideos, ...romanceVideos, ...breakupVideos, ...accidentalModelVideos, ...localCelebrityVideos];
    
    // Fisher-Yates shuffle algorithm
    for (let i = allVideos.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [allVideos[i], allVideos[j]] = [allVideos[j], allVideos[i]];
    }

    console.log('Mixed videos:', {
      total: allVideos.length,
      tenthClass: tenthClassVideos.length,
      romance: romanceVideos.length,
      breakup: breakupVideos.length,
      accidentalModel: accidentalModelVideos.length,
      localCelebrity: localCelebrityVideos.length,
    });

    return allVideos;
  } catch (error: any) {
    console.error('Error fetching mixed series:', error);
    throw error;
  }
};
