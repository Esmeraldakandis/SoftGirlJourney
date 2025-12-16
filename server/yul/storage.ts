// Storage system for Yul Endpoint Maximizer
// Raw JSON audit trails and normalized data for Scorpia

import * as fs from "fs";
import * as path from "path";

const STORAGE_BASE = "./storage/yul";

// Ensure storage directories exist
function ensureDir(dirPath: string): void {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

// Get date-stamped path
function getDatePath(source: string): string {
  const date = new Date().toISOString().split("T")[0];
  return path.join(STORAGE_BASE, "data", `source=${source}`, `date=${date}`);
}

// Save raw JSON response with provenance
export function saveRawJson(
  source: "serpapi_google_flights" | "apify_instagram",
  runId: string,
  query: Record<string, any>,
  response: any
): string {
  const dirPath = getDatePath(source);
  ensureDir(dirPath);
  
  const filePath = path.join(dirPath, `run=${runId}.json`);
  
  const data = {
    provenance: {
      source,
      run_id: runId,
      query,
      called_at: new Date().toISOString(),
      endpoint: source === "serpapi_google_flights" 
        ? "https://serpapi.com/search?engine=google_flights"
        : "https://api.apify.com/v2/acts/apify~instagram-scraper/run-sync-get-dataset-items",
    },
    response,
  };
  
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  return filePath;
}

// Save normalized data (flights or posts)
export function saveNormalizedData(
  source: "flights" | "instagram_posts",
  runId: string,
  data: any[]
): string {
  const date = new Date().toISOString().split("T")[0];
  const dirPath = path.join(STORAGE_BASE, "normalized", source);
  ensureDir(dirPath);
  
  const filePath = path.join(dirPath, `${date}_${runId}.json`);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  return filePath;
}

// Save decision log for webhook/audit
export interface YulDecision {
  source: string;
  run_id: string;
  arm_id: string;
  query: Record<string, any>;
  reward: number;
  details: string;
  decision?: any;
  called_at: string;
}

const decisionsLog: YulDecision[] = [];

export function logDecision(decision: YulDecision): void {
  decisionsLog.push(decision);
  
  // Also persist to file
  const dirPath = path.join(STORAGE_BASE, "decisions");
  ensureDir(dirPath);
  
  const date = new Date().toISOString().split("T")[0];
  const filePath = path.join(dirPath, `${date}_decisions.json`);
  
  let existing: YulDecision[] = [];
  if (fs.existsSync(filePath)) {
    try {
      existing = JSON.parse(fs.readFileSync(filePath, "utf-8"));
    } catch {
      existing = [];
    }
  }
  
  existing.push(decision);
  fs.writeFileSync(filePath, JSON.stringify(existing, null, 2));
}

export function getRecentDecisions(limit: number = 50): YulDecision[] {
  return decisionsLog.slice(-limit);
}

// Get all decisions from today's file
export function getTodayDecisions(): YulDecision[] {
  const date = new Date().toISOString().split("T")[0];
  const filePath = path.join(STORAGE_BASE, "decisions", `${date}_decisions.json`);
  
  if (!fs.existsSync(filePath)) {
    return [];
  }
  
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf-8"));
  } catch {
    return [];
  }
}

// Bandit state persistence
const BANDIT_STATE_FILE = path.join(STORAGE_BASE, "bandit_state.json");

export interface BanditState {
  t: number;
  counts: Record<string, number>;
  values: Record<string, number>;
  updated_at: string;
}

export function saveBanditState(state: BanditState): void {
  ensureDir(path.dirname(BANDIT_STATE_FILE));
  fs.writeFileSync(BANDIT_STATE_FILE, JSON.stringify(state, null, 2));
}

export function loadBanditState(): BanditState | null {
  if (!fs.existsSync(BANDIT_STATE_FILE)) {
    return null;
  }
  
  try {
    return JSON.parse(fs.readFileSync(BANDIT_STATE_FILE, "utf-8"));
  } catch {
    return null;
  }
}

// Usage tracking
export interface UsageStats {
  date: string;
  serpapi_calls: number;
  apify_calls: number;
  total_reward: number;
  best_flight_deal?: { price: number; route: string };
  top_instagram_post?: { engagement: number; hashtag: string };
}

export function getUsageStats(): UsageStats {
  const date = new Date().toISOString().split("T")[0];
  const decisions = getTodayDecisions();
  
  let serpapiCalls = 0;
  let apifyCalls = 0;
  let totalReward = 0;
  let bestFlightDeal: UsageStats["best_flight_deal"];
  let topInstagramPost: UsageStats["top_instagram_post"];
  
  for (const d of decisions) {
    totalReward += d.reward;
    
    if (d.source === "serpapi_google_flights") {
      serpapiCalls++;
      if (d.decision?.trueTotal && (!bestFlightDeal || d.decision.trueTotal < bestFlightDeal.price)) {
        bestFlightDeal = {
          price: d.decision.trueTotal,
          route: `${d.query.departure_id}-${d.query.arrival_id}`,
        };
      }
    } else if (d.source === "apify_instagram") {
      apifyCalls++;
      if (d.decision?.avgEngagement && (!topInstagramPost || d.decision.avgEngagement > topInstagramPost.engagement)) {
        topInstagramPost = {
          engagement: d.decision.avgEngagement,
          hashtag: d.query.hashtags?.[0] || "unknown",
        };
      }
    }
  }
  
  return {
    date,
    serpapi_calls: serpapiCalls,
    apify_calls: apifyCalls,
    total_reward: totalReward,
    best_flight_deal: bestFlightDeal,
    top_instagram_post: topInstagramPost,
  };
}
