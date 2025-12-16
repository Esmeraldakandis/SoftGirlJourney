// Yul Orchestrator - Main coordination for Endpoint Maximizer
// Runs bandit selection, executes API calls, calculates rewards, logs decisions

import { randomUUID } from "crypto";
import { UCB1Bandit, createDefaultArms, ArmConfig } from "./scheduler";
import { googleFlights, instagramScraperSync, checkApiKeys, GoogleFlightsParams } from "./clients";
import { rewardFlights, rewardInstagram, normalizeFlightData, normalizeInstagramData } from "./rewards";
import { saveRawJson, saveNormalizedData, logDecision, YulDecision, getUsageStats, getTodayDecisions } from "./storage";

// Webhook delivery (optional ERP integration)
const WEBHOOK_URL = process.env.YUL_WEBHOOK_URL;

async function deliverWebhook(decision: YulDecision): Promise<void> {
  if (!WEBHOOK_URL) return;
  
  try {
    await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(decision),
    });
  } catch (error) {
    console.error("Webhook delivery failed:", error);
  }
}

// Generate UUID
function generateRunId(): string {
  return randomUUID();
}

// Global bandit instance (persists across requests)
let bandit: UCB1Bandit | null = null;

export function getBandit(): UCB1Bandit {
  if (!bandit) {
    bandit = new UCB1Bandit(createDefaultArms());
  }
  return bandit;
}

// Reset bandit with new arms configuration
export function resetBandit(arms?: Record<string, ArmConfig>): void {
  bandit = new UCB1Bandit(arms || createDefaultArms());
}

// Execute a single bandit iteration
export async function runBanditStep(): Promise<YulDecision> {
  const b = getBandit();
  const { armId, config } = b.select();
  const runId = generateRunId();
  
  try {
    let reward: number;
    let details: string;
    let decision: any;
    
    if (config.kind === "flights") {
      const response = await googleFlights(config.payload as GoogleFlightsParams);
      saveRawJson("serpapi_google_flights", runId, config.payload, response);
      
      const flightReward = rewardFlights(response);
      reward = flightReward.reward;
      details = flightReward.details;
      decision = {
        trueTotal: flightReward.trueTotal,
        stops: flightReward.stops,
        bestFlights: response.best_flights?.slice(0, 3),
      };
      
      // Normalize and save flight data
      const normalized = normalizeFlightData(response, config.payload);
      if (normalized.length > 0) {
        saveNormalizedData("flights", runId, normalized);
      }
    } else {
      const posts = await instagramScraperSync(config.payload);
      saveRawJson("apify_instagram", runId, config.payload, posts);
      
      const instaReward = rewardInstagram(posts);
      reward = instaReward.reward;
      details = instaReward.details;
      decision = {
        avgEngagement: instaReward.avgEngagement,
        postCount: instaReward.postCount,
        topPosts: posts.slice(0, 5).map((p: any) => ({
          url: p.url,
          likes: p.likesCount,
          comments: p.commentsCount,
        })),
      };
      
      // Normalize and save Instagram data
      const normalized = normalizeInstagramData(posts);
      if (normalized.length > 0) {
        saveNormalizedData("instagram_posts", runId, normalized);
      }
    }
    
    b.update(armId, reward);
    
    const yulDecision: YulDecision = {
      source: config.kind === "flights" ? "serpapi_google_flights" : "apify_instagram",
      run_id: runId,
      arm_id: armId,
      query: config.payload,
      reward,
      details,
      decision,
      called_at: new Date().toISOString(),
    };
    
    logDecision(yulDecision);
    await deliverWebhook(yulDecision);
    
    return yulDecision;
    
  } catch (error: any) {
    // Penalize failed arms slightly
    b.update(armId, -0.1);
    
    const errorDecision: YulDecision = {
      source: config.kind === "flights" ? "serpapi_google_flights" : "apify_instagram",
      run_id: runId,
      arm_id: armId,
      query: config.payload,
      reward: -0.1,
      details: `Error: ${error.message}`,
      called_at: new Date().toISOString(),
    };
    
    logDecision(errorDecision);
    return errorDecision;
  }
}

// Run multiple bandit iterations
export async function runBanditBatch(iterations: number = 5): Promise<YulDecision[]> {
  const results: YulDecision[] = [];
  
  for (let i = 0; i < iterations; i++) {
    const decision = await runBanditStep();
    results.push(decision);
    
    // Small delay between calls to respect rate limits
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  return results;
}

// Direct flight search (bypasses bandit)
export async function searchFlights(params: {
  departure_id: string;
  arrival_id: string;
  outbound_date: string;
  return_date?: string;
  currency?: string;
}): Promise<any> {
  const runId = generateRunId();
  
  const query = {
    departure_id: params.departure_id,
    arrival_id: params.arrival_id,
    outbound_date: params.outbound_date,
    return_date: params.return_date,
    currency: params.currency || "USD",
    hl: "en",
    gl: "us",
  };
  
  const response = await googleFlights(query);
  saveRawJson("serpapi_google_flights", runId, query, response);
  
  const rewardInfo = rewardFlights(response);
  const normalized = normalizeFlightData(response, query);
  
  return {
    run_id: runId,
    query,
    reward: rewardInfo,
    flights: normalized,
    raw: {
      best_flights: response.best_flights,
      other_flights: response.other_flights?.slice(0, 10),
      price_insights: response.price_insights,
    },
  };
}

// Direct Instagram search (bypasses bandit)
export async function searchInstagram(params: {
  hashtags?: string[];
  profiles?: string[];
  limit?: number;
}): Promise<any> {
  const runId = generateRunId();
  
  const query = {
    hashtags: params.hashtags || [],
    profiles: params.profiles || [],
    resultsType: "posts" as const,
    resultsLimit: params.limit || 30,
    proxyConfig: { useApifyProxy: true },
  };
  
  const posts = await instagramScraperSync(query);
  saveRawJson("apify_instagram", runId, query, posts);
  
  const rewardInfo = rewardInstagram(posts);
  const normalized = normalizeInstagramData(posts);
  
  return {
    run_id: runId,
    query,
    reward: rewardInfo,
    posts: normalized,
    raw_posts: posts.slice(0, 10),
  };
}

// Get orchestrator status
export function getOrchestratorStatus(): {
  api_keys: { serpapi: boolean; apify: boolean };
  bandit_stats: Record<string, { count: number; value: number }>;
  usage: ReturnType<typeof getUsageStats>;
  recent_decisions: YulDecision[];
} {
  return {
    api_keys: checkApiKeys(),
    bandit_stats: getBandit().getStats(),
    usage: getUsageStats(),
    recent_decisions: getTodayDecisions().slice(-10),
  };
}

// Add custom arm to bandit
export function addCustomArm(armId: string, config: ArmConfig): void {
  getBandit().addArm(armId, config);
}

// Execute a specific arm by ID (for ZDW scheduled execution)
export async function executeArm(armId: string): Promise<YulDecision> {
  const b = getBandit();
  const arms = b.getArms();
  const config = arms[armId];
  
  if (!config) {
    throw new Error(`Unknown arm: ${armId}`);
  }
  
  const runId = generateRunId();
  
  try {
    let reward: number;
    let details: string;
    let decision: any;
    
    if (config.kind === "flights") {
      const response = await googleFlights(config.payload as GoogleFlightsParams);
      saveRawJson("serpapi_google_flights", runId, config.payload, response);
      
      const flightReward = rewardFlights(response);
      reward = flightReward.reward;
      details = flightReward.details;
      decision = {
        trueTotal: flightReward.trueTotal,
        stops: flightReward.stops,
        bestFlights: response.best_flights?.slice(0, 3),
      };
      
      const normalized = normalizeFlightData(response, config.payload);
      if (normalized.length > 0) {
        saveNormalizedData("flights", runId, normalized);
      }
    } else {
      const posts = await instagramScraperSync(config.payload);
      saveRawJson("apify_instagram", runId, config.payload, posts);
      
      const instaReward = rewardInstagram(posts);
      reward = instaReward.reward;
      details = instaReward.details;
      decision = {
        avgEngagement: instaReward.avgEngagement,
        postCount: instaReward.postCount,
        topPosts: posts.slice(0, 5).map((p: any) => ({
          url: p.url,
          likes: p.likesCount,
          comments: p.commentsCount,
        })),
      };
      
      const normalized = normalizeInstagramData(posts);
      if (normalized.length > 0) {
        saveNormalizedData("instagram_posts", runId, normalized);
      }
    }
    
    b.update(armId, reward);
    
    const yulDecision: YulDecision = {
      source: config.kind === "flights" ? "serpapi_google_flights" : "apify_instagram",
      run_id: runId,
      arm_id: armId,
      query: config.payload,
      reward,
      details,
      decision,
      called_at: new Date().toISOString(),
    };
    
    logDecision(yulDecision);
    await deliverWebhook(yulDecision);
    
    return yulDecision;
    
  } catch (error: any) {
    b.update(armId, -0.1);
    
    const errorDecision: YulDecision = {
      source: config.kind === "flights" ? "serpapi_google_flights" : "apify_instagram",
      run_id: runId,
      arm_id: armId,
      query: config.payload,
      reward: -0.1,
      details: `Error: ${error.message}`,
      called_at: new Date().toISOString(),
    };
    
    logDecision(errorDecision);
    return errorDecision;
  }
}
