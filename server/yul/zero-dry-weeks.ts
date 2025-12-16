// Zero Dry Weeks Policy Implementation
// Ensures Yul never has idle weeks - always discovering deals

import { UCB1Bandit, ArmConfig } from "./scheduler";

// Configuration for Zero Dry Weeks policy
export interface ZDWConfig {
  dailyQuotas: {
    flights: number;      // Min flights/day (default: 20)
    instagram: number;    // Min Instagram/day (default: 20)
  };
  explorationRatio: number;        // % of calls for exploration (default: 0.3)
  rewardThresholds: {
    flights: number;               // Threshold for arm health (default: -500)
    instagram: number;             // Threshold for arm health (default: 5)
  };
  rollingWindowDays: number;       // Days for rolling average (default: 7)
  cooldownMinutes: number;         // Cooldown on failing arms (default: 60)
}

export const DEFAULT_ZDW_CONFIG: ZDWConfig = {
  dailyQuotas: {
    flights: 20,
    instagram: 20,
  },
  explorationRatio: 0.3,
  rewardThresholds: {
    flights: -500,
    instagram: 5,
  },
  rollingWindowDays: 7,
  cooldownMinutes: 60,
};

// Daily execution plan
export interface DailyPlan {
  date: string;                    // YYYY-MM-DD
  allocations: {
    category: "flights" | "instagram";
    armId: string;
    isExploration: boolean;
    scheduledTime?: string;
    executed: boolean;
    reward?: number;
  }[];
  quotasMet: { flights: boolean; instagram: boolean };
  createdAt: string;
  updatedAt: string;
}

// Run ledger entry for audit
export interface RunLedgerEntry {
  id: string;
  timestamp: string;
  category: "flights" | "instagram";
  armId: string;
  isExploration: boolean;
  success: boolean;
  reward: number;
  details: string;
  latencyMs: number;
}

// Arm health tracking
export interface ArmHealth {
  armId: string;
  category: "flights" | "instagram";
  rollingRewards: number[];        // Last N rewards
  avgReward: number;
  lastCallTime: string;
  consecutiveFailures: number;
  isCoolingDown: boolean;
  cooldownUntil?: string;
}

// State container for Zero Dry Weeks system
export interface ZDWState {
  config: ZDWConfig;
  weeklyPlans: DailyPlan[];        // 7-day lookahead
  runLedger: RunLedgerEntry[];     // Execution history
  armHealth: Map<string, ArmHealth>;
  lastPlanGeneration: string;
  totalCallsToday: { flights: number; instagram: number };
  explorationsToday: { flights: number; instagram: number };
}

// Initialize state
let zdwState: ZDWState = {
  config: DEFAULT_ZDW_CONFIG,
  weeklyPlans: [],
  runLedger: [],
  armHealth: new Map(),
  lastPlanGeneration: "",
  totalCallsToday: { flights: 0, instagram: 0 },
  explorationsToday: { flights: 0, instagram: 0 },
};

// Get current date string
function getDateString(date: Date = new Date()): string {
  return date.toISOString().split("T")[0];
}

// Helper to convert arm record to array format
interface ArmWithStats {
  id: string;
  config: ArmConfig;
  count: number;
  value: number;
}

// Generate a 7-day plan based on current arms and quotas
export function generateWeeklyPlan(bandit: UCB1Bandit, config: ZDWConfig = DEFAULT_ZDW_CONFIG): DailyPlan[] {
  const plans: DailyPlan[] = [];
  const today = new Date();
  
  // Get arms and stats from bandit
  const armsRecord = bandit.getArms();
  const stats = bandit.getStats();
  
  // Convert to array with stats
  const allArms: ArmWithStats[] = Object.entries(armsRecord).map(([id, armConfig]) => ({
    id,
    config: armConfig,
    count: stats[id]?.count || 0,
    value: stats[id]?.value || 0,
  }));
  
  for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
    const planDate = new Date(today);
    planDate.setDate(planDate.getDate() + dayOffset);
    const dateStr = getDateString(planDate);
    
    const dailyPlan: DailyPlan = {
      date: dateStr,
      allocations: [],
      quotasMet: { flights: false, instagram: false },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    // Get arms by category
    const flightArms = allArms.filter(a => a.config.kind === "flights");
    const instagramArms = allArms.filter(a => a.config.kind === "instagram");
    
    // Allocate flight calls
    const flightExplorations = Math.ceil(config.dailyQuotas.flights * config.explorationRatio);
    const flightExploitations = config.dailyQuotas.flights - flightExplorations;
    
    // Add exploitation calls (best arms by value)
    const sortedFlightArms = [...flightArms].sort((a, b) => b.value - a.value);
    for (let i = 0; i < flightExploitations; i++) {
      const arm = sortedFlightArms[i % sortedFlightArms.length];
      if (arm) {
        dailyPlan.allocations.push({
          category: "flights",
          armId: arm.id,
          isExploration: false,
          executed: false,
        });
      }
    }
    
    // Add exploration calls (least-tried arms by count)
    const leastTriedFlightArms = [...flightArms].sort((a, b) => a.count - b.count);
    for (let i = 0; i < flightExplorations; i++) {
      const arm = leastTriedFlightArms[i % leastTriedFlightArms.length];
      if (arm) {
        dailyPlan.allocations.push({
          category: "flights",
          armId: arm.id,
          isExploration: true,
          executed: false,
        });
      }
    }
    
    // Allocate Instagram calls
    const instaExplorations = Math.ceil(config.dailyQuotas.instagram * config.explorationRatio);
    const instaExploitations = config.dailyQuotas.instagram - instaExplorations;
    
    const sortedInstaArms = [...instagramArms].sort((a, b) => b.value - a.value);
    for (let i = 0; i < instaExploitations; i++) {
      const arm = sortedInstaArms[i % sortedInstaArms.length];
      if (arm) {
        dailyPlan.allocations.push({
          category: "instagram",
          armId: arm.id,
          isExploration: false,
          executed: false,
        });
      }
    }
    
    const leastTriedInstaArms = [...instagramArms].sort((a, b) => a.count - b.count);
    for (let i = 0; i < instaExplorations; i++) {
      const arm = leastTriedInstaArms[i % leastTriedInstaArms.length];
      if (arm) {
        dailyPlan.allocations.push({
          category: "instagram",
          armId: arm.id,
          isExploration: true,
          executed: false,
        });
      }
    }
    
    plans.push(dailyPlan);
  }
  
  zdwState.weeklyPlans = plans;
  zdwState.lastPlanGeneration = new Date().toISOString();
  
  return plans;
}

// Get next allocation to execute for today
export function getNextAllocation(): DailyPlan["allocations"][0] | null {
  const today = getDateString();
  const todayPlan = zdwState.weeklyPlans.find(p => p.date === today);
  
  if (!todayPlan) return null;
  
  // Find first unexecuted allocation
  const nextAllocation = todayPlan.allocations.find(a => !a.executed);
  
  // Check if arm is cooling down
  if (nextAllocation) {
    const health = zdwState.armHealth.get(nextAllocation.armId);
    if (health?.isCoolingDown && health.cooldownUntil) {
      const cooldownEnd = new Date(health.cooldownUntil);
      if (new Date() < cooldownEnd) {
        // Skip this arm, find another
        const alternateAllocation = todayPlan.allocations.find(a => 
          !a.executed && 
          a.category === nextAllocation.category &&
          !zdwState.armHealth.get(a.armId)?.isCoolingDown
        );
        return alternateAllocation || null;
      }
    }
  }
  
  return nextAllocation || null;
}

// Record execution result
export function recordExecution(
  allocation: DailyPlan["allocations"][0],
  success: boolean,
  reward: number,
  details: string,
  latencyMs: number
): void {
  const today = getDateString();
  const todayPlan = zdwState.weeklyPlans.find(p => p.date === today);
  
  if (todayPlan) {
    // Mark allocation as executed
    const alloc = todayPlan.allocations.find(a => 
      a.armId === allocation.armId && 
      a.category === allocation.category &&
      !a.executed
    );
    if (alloc) {
      alloc.executed = true;
      alloc.reward = reward;
    }
    
    // Update quota tracking
    const category = allocation.category;
    const executed = todayPlan.allocations.filter(a => a.executed && a.category === category).length;
    const quota = zdwState.config.dailyQuotas[category];
    todayPlan.quotasMet[category] = executed >= quota;
    todayPlan.updatedAt = new Date().toISOString();
  }
  
  // Update counters
  zdwState.totalCallsToday[allocation.category]++;
  if (allocation.isExploration) {
    zdwState.explorationsToday[allocation.category]++;
  }
  
  // Add to run ledger
  const ledgerEntry: RunLedgerEntry = {
    id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date().toISOString(),
    category: allocation.category,
    armId: allocation.armId,
    isExploration: allocation.isExploration,
    success,
    reward,
    details,
    latencyMs,
  };
  zdwState.runLedger.push(ledgerEntry);
  
  // Keep ledger to last 1000 entries
  if (zdwState.runLedger.length > 1000) {
    zdwState.runLedger = zdwState.runLedger.slice(-1000);
  }
  
  // Update arm health
  updateArmHealth(allocation.armId, allocation.category, success, reward);
}

// Update arm health tracking
function updateArmHealth(
  armId: string,
  category: "flights" | "instagram",
  success: boolean,
  reward: number
): void {
  let health = zdwState.armHealth.get(armId);
  
  if (!health) {
    health = {
      armId,
      category,
      rollingRewards: [],
      avgReward: 0,
      lastCallTime: new Date().toISOString(),
      consecutiveFailures: 0,
      isCoolingDown: false,
    };
  }
  
  // Update rolling rewards
  health.rollingRewards.push(reward);
  if (health.rollingRewards.length > zdwState.config.rollingWindowDays * 3) {
    health.rollingRewards.shift();
  }
  
  // Calculate average
  health.avgReward = health.rollingRewards.reduce((a, b) => a + b, 0) / health.rollingRewards.length;
  health.lastCallTime = new Date().toISOString();
  
  // Track failures
  if (!success) {
    health.consecutiveFailures++;
    if (health.consecutiveFailures >= 3) {
      health.isCoolingDown = true;
      const cooldownEnd = new Date();
      cooldownEnd.setMinutes(cooldownEnd.getMinutes() + zdwState.config.cooldownMinutes);
      health.cooldownUntil = cooldownEnd.toISOString();
    }
  } else {
    health.consecutiveFailures = 0;
    health.isCoolingDown = false;
    health.cooldownUntil = undefined;
  }
  
  zdwState.armHealth.set(armId, health);
}

// Check if any arms need injection (below threshold)
export function checkArmHealth(): { 
  needsInjection: boolean; 
  lowPerformingArms: ArmHealth[];
  category?: "flights" | "instagram";
} {
  const lowPerformers: ArmHealth[] = [];
  
  const healthEntries = Array.from(zdwState.armHealth.entries());
  for (const [, health] of healthEntries) {
    const threshold = zdwState.config.rewardThresholds[health.category as "flights" | "instagram"];
    if (health.avgReward < threshold && health.rollingRewards.length >= 3) {
      lowPerformers.push(health);
    }
  }
  
  if (lowPerformers.length === 0) {
    return { needsInjection: false, lowPerformingArms: [] };
  }
  
  // Determine which category needs help most
  const flightLow = lowPerformers.filter(h => h.category === "flights");
  const instaLow = lowPerformers.filter(h => h.category === "instagram");
  
  const category = flightLow.length >= instaLow.length ? "flights" : "instagram";
  
  return {
    needsInjection: true,
    lowPerformingArms: lowPerformers,
    category,
  };
}

// New arm template for injection
export interface NewArmTemplate {
  id: string;
  config: ArmConfig;
}

// Generate new arms for injection
export function generateNewArms(category: "flights" | "instagram", count: number = 3): NewArmTemplate[] {
  const newArms: NewArmTemplate[] = [];
  
  if (category === "flights") {
    // Popular travel routes for soft girl demographic
    const routes = [
      { from: "JFK", to: "CDG" },   // NYC to Paris
      { from: "LAX", to: "NRT" },   // LA to Tokyo
      { from: "MIA", to: "CUN" },   // Miami to Cancun
      { from: "ORD", to: "LHR" },   // Chicago to London
      { from: "ATL", to: "AMS" },   // Atlanta to Amsterdam
      { from: "SFO", to: "FCO" },   // SF to Rome
      { from: "BOS", to: "BCN" },   // Boston to Barcelona
      { from: "DEN", to: "HNL" },   // Denver to Honolulu
      { from: "SEA", to: "ICN" },   // Seattle to Seoul
      { from: "DFW", to: "DUB" },   // Dallas to Dublin
    ];
    
    // Add date variations (2-4 weeks out)
    for (let i = 0; i < Math.min(count, routes.length); i++) {
      const route = routes[i];
      const outboundDate = new Date();
      outboundDate.setDate(outboundDate.getDate() + 14 + Math.floor(Math.random() * 30));
      const returnDate = new Date(outboundDate);
      returnDate.setDate(returnDate.getDate() + 7);
      const dateStr = outboundDate.toISOString().split("T")[0];
      
      newArms.push({
        id: `flights:${route.from}-${route.to}:${dateStr}`,
        config: {
          kind: "flights",
          payload: {
            departure_id: route.from,
            arrival_id: route.to,
            outbound_date: outboundDate.toISOString().split("T")[0],
            return_date: returnDate.toISOString().split("T")[0],
            currency: "USD",
            hl: "en",
            gl: "us",
          },
          label: `${route.from} to ${route.to} (Auto-generated)`,
        },
      });
    }
  } else {
    // Trending travel hashtags
    const hashtags = [
      "travelgram",
      "instatravel",
      "travelblogger",
      "traveltheworld",
      "beautifuldestinations",
      "passportready",
      "jetset",
      "luxurylifestyle",
      "vacationmode",
      "travelphotography",
    ];
    
    for (let i = 0; i < Math.min(count, hashtags.length); i++) {
      const hashtag = hashtags[i];
      newArms.push({
        id: `insta:#${hashtag}`,
        config: {
          kind: "instagram",
          payload: {
            hashtags: [hashtag],
            resultsType: "posts",
            resultsLimit: 30,
            proxyConfig: { useApifyProxy: true },
          },
          label: `#${hashtag} Posts (Auto-generated)`,
        },
      });
    }
  }
  
  return newArms;
}

// Get execution stats for dashboard
export function getExecutionStats(): {
  today: { flights: number; instagram: number; explorations: number };
  weeklyProgress: { day: string; completed: number; total: number }[];
  armHealthSummary: { healthy: number; warning: number; cooldown: number };
  quotaStatus: { flights: { current: number; target: number }; instagram: { current: number; target: number } };
} {
  const today = getDateString();
  const todayPlan = zdwState.weeklyPlans.find(p => p.date === today);
  
  // Today's stats
  const todayStats = {
    flights: zdwState.totalCallsToday.flights,
    instagram: zdwState.totalCallsToday.instagram,
    explorations: zdwState.explorationsToday.flights + zdwState.explorationsToday.instagram,
  };
  
  // Weekly progress
  const weeklyProgress = zdwState.weeklyPlans.map(plan => ({
    day: plan.date,
    completed: plan.allocations.filter(a => a.executed).length,
    total: plan.allocations.length,
  }));
  
  // Arm health summary
  let healthy = 0, warning = 0, cooldown = 0;
  const allHealthEntries = Array.from(zdwState.armHealth.entries());
  for (const [, health] of allHealthEntries) {
    if (health.isCoolingDown) {
      cooldown++;
    } else if (health.avgReward < zdwState.config.rewardThresholds[health.category as "flights" | "instagram"]) {
      warning++;
    } else {
      healthy++;
    }
  }
  
  // Quota status
  const quotaStatus = {
    flights: {
      current: zdwState.totalCallsToday.flights,
      target: zdwState.config.dailyQuotas.flights,
    },
    instagram: {
      current: zdwState.totalCallsToday.instagram,
      target: zdwState.config.dailyQuotas.instagram,
    },
  };
  
  return { today: todayStats, weeklyProgress, armHealthSummary: { healthy, warning, cooldown }, quotaStatus };
}

// Reset daily counters (call at midnight)
export function resetDailyCounters(): void {
  zdwState.totalCallsToday = { flights: 0, instagram: 0 };
  zdwState.explorationsToday = { flights: 0, instagram: 0 };
}

// Get/set config
export function getConfig(): ZDWConfig {
  return zdwState.config;
}

export function updateConfig(config: Partial<ZDWConfig>): void {
  zdwState.config = { ...zdwState.config, ...config };
}

// Get run ledger
export function getRunLedger(limit: number = 50): RunLedgerEntry[] {
  return zdwState.runLedger.slice(-limit);
}

// Export state for persistence
export function exportState(): ZDWState {
  return {
    ...zdwState,
    armHealth: new Map(zdwState.armHealth),
  };
}

// Import state from persistence
export function importState(state: Partial<ZDWState>): void {
  if (state.config) zdwState.config = state.config;
  if (state.weeklyPlans) zdwState.weeklyPlans = state.weeklyPlans;
  if (state.runLedger) zdwState.runLedger = state.runLedger;
  if (state.armHealth) {
    zdwState.armHealth = state.armHealth instanceof Map 
      ? state.armHealth 
      : new Map(Object.entries(state.armHealth as any));
  }
  if (state.lastPlanGeneration) zdwState.lastPlanGeneration = state.lastPlanGeneration;
  if (state.totalCallsToday) zdwState.totalCallsToday = state.totalCallsToday;
  if (state.explorationsToday) zdwState.explorationsToday = state.explorationsToday;
}
