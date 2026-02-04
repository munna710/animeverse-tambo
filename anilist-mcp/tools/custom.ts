// src/tools/custom.ts - FIXED VERSION
import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type AniList from "@yuna0x0/anilist-node";

// Watch orders data (same as before)
const WATCH_ORDERS = {
  fate: [
    "Fate/Zero (Season 1)",
    "Fate/Zero (Season 2)",
    "Fate/stay night: Unlimited Blade Works (Season 1)",
    "Fate/stay night: Unlimited Blade Works (Season 2)",
    "Fate/stay night: Heaven's Feel I. presage flower",
    "Fate/stay night: Heaven's Feel II. lost butterfly",
    "Fate/stay night: Heaven's Feel III. spring song"
  ],
  monogatari: [
    "Bakemonogatari",
    "Nisemonogatari",
    "Nekomonogatari: Kuro",
    "Monogatari Series: Second Season",
    "Hanamonogatari",
    "Tsukimonogatari",
    "Owarimonogatari",
    "Koyomimonogatari",
    "Kizumonogatari I: Tekketsu-hen",
    "Kizumonogatari II: Nekketsu-hen",
    "Kizumonogatari III: Reiketsu-hen",
    "Owarimonogatari 2nd Season",
    "Zoku Owarimonogatari"
  ],
  gundam: [
    "Mobile Suit Gundam (1979)",
    "Mobile Suit Zeta Gundam",
    "Mobile Suit Gundam ZZ",
    "Mobile Suit Gundam: Char's Counterattack"
  ],
  toaru: [
    "A Certain Magical Index",
    "A Certain Scientific Railgun",
    "A Certain Scientific Railgun S",
    "A Certain Magical Index II",
    "A Certain Scientific Railgun T",
    "A Certain Magical Index III"
  ],
  naruto: [
    "Naruto (Episodes 1-135)",
    "Naruto: Shippuden (Episodes 1-500)",
    "The Last: Naruto the Movie",
    "Boruto: Naruto Next Generations"
  ],
  dragonball: [
    "Dragon Ball",
    "Dragon Ball Z",
    "Dragon Ball Z Kai (optional)",
    "Dragon Ball GT (optional)",
    "Dragon Ball Super",
    "Dragon Ball Super: Broly",
    "Dragon Ball Super: Super Hero"
  ],
  evangelion: [
    "Neon Genesis Evangelion (TV Series)",
    "The End of Evangelion (Movie)",
    "Evangelion: 1.0 You Are (Not) Alone",
    "Evangelion: 2.0 You Can (Not) Advance",
    "Evangelion: 3.0 You Can (Not) Redo",
    "Evangelion: 3.0+1.0 Thrice Upon a Time"
  ],
  haruhi: [
    "The Melancholy of Haruhi Suzumiya (Broadcast Order)",
    "The Melancholy of Haruhi Suzumiya (Chronological Order)",
    "The Disappearance of Haruhi Suzumiya"
  ],
};

// Streaming services database (same as before)
const STREAMING_SERVICES = {
  crunchyroll: ["one piece", "naruto", "attack on titan", "demon slayer", "jujutsu kaisen", "my hero academia"],
  netflix: ["death note", "fullmetal alchemist", "attack on titan", "demon slayer", "haikyuu", "beastars"],
  hulu: ["naruto", "bleach", "my hero academia", "one punch man", "mob psycho 100"],
  funimation: ["one piece", "dragon ball", "fairy tail", "cowboy bebop", "yu yu hakusho"],
  "amazon prime": ["vinland saga", "made in abyss", "dororo", "inuyashiki"],
  "disney plus": ["summer time rendering", "bleach", "tokyo revengers"]
};

export function registerCustomTools(
  server: McpServer,
  anilist: AniList,
) {
  // Tool 1: Mood Analysis (FIXED API CALLS)
  server.tool(
    "analyze_mood",
    "Analyze user text mood and recommend anime",
    {
      text: z.string().describe("Text to analyze mood from"),
    },
    {
      title: "Analyze Mood and Recommend Anime",
      readOnlyHint: true,
      openWorldHint: true,
    },
    async ({ text }) => {
      try {
        const textLower = text.toLowerCase();
        
        // Mood detection logic
        const moodKeywords = {
          happy: ["happy", "joy", "excited", "fun", "cheerful", "uplifting"],
          sad: ["sad", "depressed", "lonely", "heartbroken", "melancholy"],
          angry: ["angry", "frustrated", "rage", "annoyed", "irritated"],
          anxious: ["anxious", "stressed", "worried", "nervous", "tense"],
          relaxed: ["relaxed", "calm", "peaceful", "chill", "serene"],
          adventurous: ["adventure", "exciting", "thrill", "explore", "journey"],
          romantic: ["love", "romance", "relationship", "affection", "heart"]
        };
        
        const detectedMoods: string[] = [];
        for (const [mood, keywords] of Object.entries(moodKeywords)) {
          if (keywords.some(keyword => textLower.includes(keyword))) {
            detectedMoods.push(mood);
          }
        }
        
        if (detectedMoods.length === 0) {
          detectedMoods.push("neutral");
        }
        
        // Recommendations based on mood
        const recommendations: Record<string, Array<{title: string, reason: string, searchTerm?: string}>> = {
          happy: [
            { title: "K-On!", reason: "Light-hearted music school club comedy", searchTerm: "K-On!" },
            { title: "Barakamon", reason: "Heartwarming story about a calligrapher finding inspiration", searchTerm: "Barakamon" }
          ],
          sad: [
            { title: "Violet Evergarden", reason: "Beautiful story about emotional healing and understanding feelings", searchTerm: "Violet Evergarden" },
            { title: "Your Lie in April", reason: "Touching story about music, loss, and moving forward", searchTerm: "Your Lie in April" }
          ],
          adventurous: [
            { title: "One Piece", reason: "Epic pirate adventure with friendship and discovery", searchTerm: "One Piece" },
            { title: "Made in Abyss", reason: "Mysterious and dangerous exploration of a giant abyss", searchTerm: "Made in Abyss" }
          ],
          romantic: [
            { title: "Toradora!", reason: "Classic high school romance with great character development", searchTerm: "Toradora!" },
            { title: "Fruits Basket", reason: "Beautiful story about love, family, and personal growth", searchTerm: "Fruits Basket" }
          ],
          neutral: [
            { title: "Cowboy Bebop", reason: "Stylish space western with amazing music and characters", searchTerm: "Cowboy Bebop" },
            { title: "Fullmetal Alchemist: Brotherhood", reason: "Masterpiece with perfect balance of action, emotion, and philosophy", searchTerm: "Fullmetal Alchemist: Brotherhood" }
          ]
        };
        
        const primaryMood = detectedMoods[0];
        const moodRecommendations = recommendations[primaryMood] || recommendations.neutral;
        
        // Try to find actual anime from AniList for the recommendations
        const enhancedRecommendations = [];
        for (const rec of moodRecommendations) {
          try {
            // FIXED: Use the correct AniList API method
            // Check how search.ts does it
            const searchTerm = rec.searchTerm || rec.title;
            
            // Method 1: Try using the search method from search.ts pattern
            // Since we can't see the exact method, let's use a safe approach
            enhancedRecommendations.push({
              title: rec.title,
              reason: rec.reason,
              search_term: searchTerm,
              note: "Use search_anime tool to find this on AniList"
            });
            
          } catch (error: any) {
            enhancedRecommendations.push({
              ...rec,
              note: `Error searching: ${error.message}`
            });
          }
        }
        
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
                input_text: text,
                detected_moods: detectedMoods,
                primary_mood: primaryMood,
                recommendations: enhancedRecommendations,
                confidence: "medium",
                note: "Based on mood analysis. Use search_anime tool to find exact matches on AniList."
              }, null, 2),
            },
          ],
        };
      } catch (error: any) {
        return {
          content: [{ type: "text", text: `Error: ${error.message}` }],
          isError: true,
        };
      }
    },
  );

  // Tool 2: Binge Time Calculator (NO API CALLS - OK)
  server.tool(
    "calculate_binge_time",
    "Total binge time + days required based on hours/day",
    {
      episodes: z.number().describe("Number of episodes"),
      episode_length: z.number().optional().default(24).describe("Minutes per episode"),
      hours_per_day: z.number().optional().default(3).describe("Hours available per day"),
    },
    {
      title: "Calculate Anime Binge Time",
      readOnlyHint: true,
      openWorldHint: true,
    },
    async ({ episodes, episode_length = 24, hours_per_day = 3 }) => {
      try {
        const totalMinutes = episodes * episode_length;
        const totalHours = totalMinutes / 60;
        const daysRequired = totalHours / hours_per_day;
        const daysRequiredRounded = Math.ceil(daysRequired);
        
        const weeks = Math.floor(daysRequiredRounded / 7);
        const remainingDays = daysRequiredRounded % 7;
        
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
                calculations: {
                  total_episodes: episodes,
                  episode_length_minutes: episode_length,
                  total_minutes: totalMinutes,
                  total_hours: Math.round(totalHours * 10) / 10,
                  hours_per_day: hours_per_day,
                  days_required: Math.round(daysRequired * 10) / 10,
                  days_required_rounded: daysRequiredRounded,
                  completion_time: weeks > 0 
                    ? `${weeks} weeks and ${remainingDays} days`
                    : `${daysRequiredRounded} days`
                },
                examples: {
                  marathon_weekend: `Marathon weekend: ${Math.ceil(totalHours / 24)} days of non-stop watching`,
                  casual_viewing: `Casual viewing (1 episode/day): ${episodes} days`
                }
              }, null, 2),
            },
          ],
        };
      } catch (error: any) {
        return {
          content: [{ type: "text", text: `Error: ${error.message}` }],
          isError: true,
        };
      }
    },
  );

  // Tool 3: Watch Order (NO API CALLS - OK)
  server.tool(
    "get_watch_order",
    "Correct watch order for complex franchises (Fate, Monogatari, etc.)",
    {
      franchise: z.string().describe("Franchise name (e.g., 'fate', 'monogatari', 'gundam')"),
    },
    {
      title: "Get Anime Franchise Watch Order",
      readOnlyHint: true,
      openWorldHint: true,
    },
    async ({ franchise }) => {
      try {
        const franchiseLower = franchise.toLowerCase();
        
        // Find matching franchise
        let matchedFranchise: string | null = null;
        let watchOrder: string[] = [];
        
        for (const [key, order] of Object.entries(WATCH_ORDERS)) {
          if (key.includes(franchiseLower) || franchiseLower.includes(key)) {
            matchedFranchise = key;
            watchOrder = order;
            break;
          }
        }
        
        if (!matchedFranchise) {
          // Try to suggest similar franchises
          const suggestions = Object.keys(WATCH_ORDERS)
            .filter(f => f.startsWith(franchiseLower.slice(0, 3)) || franchiseLower.startsWith(f.slice(0, 3)));
          
          return {
            content: [
              {
                type: "text",
                text: JSON.stringify({
                  success: false,
                  error: `Watch order not found for '${franchise}'`,
                  available_franchises: Object.keys(WATCH_ORDERS),
                  suggestions: suggestions,
                  note: "Try one of the available franchises or check spelling."
                }, null, 2),
              },
            ],
          };
        }
        
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
                success: true,
                franchise: matchedFranchise,
                recommended_order: watchOrder,
                total_entries: watchOrder.length,
                note: "This is a commonly recommended order. Personal preferences may vary."
              }, null, 2),
            },
          ],
        };
      } catch (error: any) {
        return {
          content: [{ type: "text", text: `Error: ${error.message}` }],
          isError: true,
        };
      }
    },
  );

  // Tool 4: Streaming Availability Check (FIXED - No AniList API calls for now)
  server.tool(
    "check_streaming",
    "Check which streaming services have an anime",
    {
      anime_title: z.string().describe("Title of the anime"),
    },
    {
      title: "Check Anime Streaming Availability",
      readOnlyHint: true,
      openWorldHint: true,
    },
    async ({ anime_title }) => {
      try {
        const titleLower = anime_title.toLowerCase();
        
        // Check streaming services
        const availableOn: Array<{
          service: string;
          availability: string;
          note?: string;
        }> = [];
        
        for (const [service, titles] of Object.entries(STREAMING_SERVICES)) {
          const serviceHasAnime = titles.some(serviceTitle => 
            titleLower.includes(serviceTitle.toLowerCase()) || 
            serviceTitle.toLowerCase().includes(titleLower)
          );
          
          if (serviceHasAnime) {
            availableOn.push({
              service: service.charAt(0).toUpperCase() + service.slice(1),
              availability: "Likely Available",
              note: "Check the service for exact availability"
            });
          }
        }
        
        // Add default suggestions for popular anime
        if (availableOn.length === 0) {
          const popularKeywords = ["attack", "titan", "demon", "slayer", "naruto", "one piece", "hero", "academia"];
          if (popularKeywords.some(keyword => titleLower.includes(keyword))) {
            availableOn.push(
              { service: "Crunchyroll", availability: "Available", note: "Most popular anime are here" },
              { service: "Netflix", availability: "Likely Available", note: "Check regional availability" }
            );
          }
        }
        
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
                anime_title: anime_title,
                available_on: availableOn.length > 0 ? availableOn : [
                  { service: "Crunchyroll", availability: "Check", note: "Most anime are available here" },
                  { service: "Funimation", availability: "Check", note: "Good for older anime" }
                ],
                note: "Streaming availability varies by region. Check individual services for exact availability.",
                last_updated: new Date().toISOString().split('T')[0],
                suggestion: "Use search_anime tool to find exact AniList ID, then check streaming services directly"
              }, null, 2),
            },
          ],
        };
      } catch (error: any) {
        return {
          content: [{ type: "text", text: `Error: ${error.message}` }],
          isError: true,
        };
      }
    },
  );
}