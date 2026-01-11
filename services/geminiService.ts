
import { GoogleGenAI, Type } from "@google/genai";
import { Match, MatchStatus, FavoriteItem, NewsArticle } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Simple session-based cache to improve performance and reduce lag
const cache = new Map<string, any>();

const getCachedData = (key: string) => {
  const entry = cache.get(key);
  if (entry && Date.now() - entry.timestamp < 1000 * 60 * 15) { // 15 mins cache
    return entry.data;
  }
  return null;
};

const setCachedData = (key: string, data: any) => {
  cache.set(key, { data, timestamp: Date.now() });
};

export const getMatches = async (date: string): Promise<Match[]> => {
  const cacheKey = `matches_${date}`;
  const cached = getCachedData(cacheKey);
  if (cached) return cached;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: `Search for official football matches on ${date}. 
      Include 10 matches from major leagues (EPL, La Liga, Egyptian League, etc.) and national tournaments.
      CRITICAL: For each team (homeTeam, awayTeam) and league, provide a direct URL to their OFFICIAL high-quality transparent PNG logo (prefer Wikipedia or official database links).
      Return the data in the following Arabic JSON format.`,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              homeTeam: { type: Type.STRING },
              awayTeam: { type: Type.STRING },
              homeLogo: { type: Type.STRING, description: "Official transparent PNG logo URL" },
              awayLogo: { type: Type.STRING, description: "Official transparent PNG logo URL" },
              homeScore: { type: Type.NUMBER },
              awayScore: { type: Type.NUMBER },
              time: { type: Type.STRING },
              status: { type: Type.STRING, description: "مباشر, انتهت, or قادمة" },
              league: { type: Type.STRING },
              leagueLogo: { type: Type.STRING },
              minute: { type: Type.NUMBER }
            },
            required: ["id", "homeTeam", "awayTeam", "homeLogo", "awayLogo", "homeScore", "awayScore", "time", "status", "league"]
          }
        }
      }
    });

    const data = JSON.parse(response.text);
    const results = data.map((m: any) => ({
      ...m,
      date,
      status: m.status === 'مباشر' ? MatchStatus.LIVE : (m.status === 'انتهت' ? MatchStatus.FINISHED : MatchStatus.UPCOMING)
    }));
    
    setCachedData(cacheKey, results);
    return results;
  } catch (error) {
    console.error("Error fetching matches:", error);
    return [];
  }
};

export const getSearchableFavorites = async (): Promise<FavoriteItem[]> => {
  const cacheKey = 'searchable_favorites';
  const cached = getCachedData(cacheKey);
  if (cached) return cached;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: "Search for 20 famous world-class and Egyptian football clubs, leagues, and players. Provide their official high-quality logo/photo URLs and names in Arabic JSON format.",
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              name: { type: Type.STRING },
              type: { type: Type.STRING },
              logo: { type: Type.STRING, description: "Official high-res logo/photo URL" }
            },
            required: ["id", "name", "type", "logo"]
          }
        }
      }
    });
    const data = JSON.parse(response.text);
    setCachedData(cacheKey, data);
    return data;
  } catch (error) {
    return [];
  }
};

export const getMatchDetails = async (match: Match): Promise<Match> => {
  // Details are match-specific, using ID for caching
  const cacheKey = `details_${match.id}`;
  const cached = getCachedData(cacheKey);
  if (cached) return cached;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate realistic match timeline events and detailed statistics for ${match.homeTeam} vs ${match.awayTeam} (Score: ${match.homeScore}-${match.awayScore}). Include goals, cards, and VAR in Arabic JSON.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            events: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  minute: { type: Type.NUMBER },
                  type: { type: Type.STRING },
                  player: { type: Type.STRING },
                  team: { type: Type.STRING },
                  description: { type: Type.STRING }
                }
              }
            },
            stats: {
              type: Type.OBJECT,
              properties: {
                possession: { type: Type.ARRAY, items: { type: Type.NUMBER } },
                shots: { type: Type.ARRAY, items: { type: Type.NUMBER } },
                shotsOnTarget: { type: Type.ARRAY, items: { type: Type.NUMBER } },
                corners: { type: Type.ARRAY, items: { type: Type.NUMBER } },
                fouls: { type: Type.ARRAY, items: { type: Type.NUMBER } }
              }
            }
          }
        }
      }
    });
    const details = JSON.parse(response.text);
    const finalData = { ...match, events: details.events, stats: details.stats };
    setCachedData(cacheKey, finalData);
    return finalData;
  } catch (error) {
    return match;
  }
};

export const getNews = async (): Promise<NewsArticle[]> => {
  const cacheKey = 'news_latest';
  const cached = getCachedData(cacheKey);
  if (cached) return cached;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: "Search for today's top 8 official football news (Egyptian Premier League, Champions League, major transfers). Return titles, high-quality image URLs, and summaries in Arabic JSON.",
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              summary: { type: Type.STRING },
              category: { type: Type.STRING },
              time: { type: Type.STRING },
              image: { type: Type.STRING }
            }
          }
        }
      }
    });
    const data = JSON.parse(response.text);
    setCachedData(cacheKey, data);
    return data;
  } catch (error) {
    return [];
  }
};
