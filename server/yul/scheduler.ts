// UCB1 Multi-Armed Bandit Scheduler for Yul Endpoint Maximizer
// Balances exploration of new query combos with exploitation of high-reward ones

export interface ArmConfig {
  kind: "flights" | "instagram";
  payload: Record<string, any>;
  label: string;
}

export class UCB1Bandit {
  private t: number = 0;
  private counts: Map<string, number> = new Map();
  private values: Map<string, number> = new Map();
  private arms: Map<string, ArmConfig>;

  constructor(arms: Record<string, ArmConfig>) {
    this.arms = new Map(Object.entries(arms));
    const armIds = Array.from(this.arms.keys());
    for (const armId of armIds) {
      this.counts.set(armId, 0);
      this.values.set(armId, 0);
    }
  }

  select(): { armId: string; config: ArmConfig } {
    this.t += 1;

    // First, try any unexplored arms
    const entries = Array.from(this.arms.entries());
    for (const [armId, config] of entries) {
      if (this.counts.get(armId) === 0) {
        return { armId, config };
      }
    }

    // UCB1 selection: value + exploration bonus
    let bestArm = "";
    let bestUcb = -Infinity;

    for (const [armId, config] of entries) {
      const n = this.counts.get(armId) || 1;
      const value = this.values.get(armId) || 0;
      const explorationBonus = Math.sqrt((2 * Math.log(this.t)) / n);
      const ucb = value + explorationBonus;

      if (ucb > bestUcb) {
        bestUcb = ucb;
        bestArm = armId;
      }
    }

    return { armId: bestArm, config: this.arms.get(bestArm)! };
  }

  update(armId: string, reward: number): void {
    const n = (this.counts.get(armId) || 0) + 1;
    const oldValue = this.values.get(armId) || 0;
    // Incremental mean update
    const newValue = ((n - 1) / n) * oldValue + (1 / n) * reward;
    this.values.set(armId, newValue);
    this.counts.set(armId, n);
  }

  getStats(): Record<string, { count: number; value: number }> {
    const stats: Record<string, { count: number; value: number }> = {};
    const armIds = Array.from(this.arms.keys());
    for (const armId of armIds) {
      stats[armId] = {
        count: this.counts.get(armId) || 0,
        value: this.values.get(armId) || 0,
      };
    }
    return stats;
  }

  addArm(armId: string, config: ArmConfig): void {
    if (!this.arms.has(armId)) {
      this.arms.set(armId, config);
      this.counts.set(armId, 0);
      this.values.set(armId, 0);
    }
  }

  getArms(): Record<string, ArmConfig> {
    return Object.fromEntries(this.arms);
  }
}

// Default arms configuration for Soft Girl Travels
export function createDefaultArms(): Record<string, ArmConfig> {
  return {
    // Flight search arms - popular routes for luxury travel
    "flights:JFK-MSY:mardi-gras": {
      kind: "flights",
      payload: {
        departure_id: "JFK",
        arrival_id: "MSY",
        outbound_date: "2026-02-13",
        return_date: "2026-02-17",
        currency: "USD",
        hl: "en",
        gl: "us",
      },
      label: "NYC to New Orleans (Mardi Gras)",
    },
    "flights:LAX-HNL:summer": {
      kind: "flights",
      payload: {
        departure_id: "LAX",
        arrival_id: "HNL",
        outbound_date: "2026-06-15",
        return_date: "2026-06-22",
        currency: "USD",
        hl: "en",
        gl: "us",
      },
      label: "LA to Honolulu (Summer)",
    },
    "flights:MIA-AUA:winter": {
      kind: "flights",
      payload: {
        departure_id: "MIA",
        arrival_id: "AUA",
        outbound_date: "2026-01-10",
        return_date: "2026-01-17",
        currency: "USD",
        hl: "en",
        gl: "us",
      },
      label: "Miami to Aruba (Winter Escape)",
    },
    // Instagram hashtag arms - travel inspiration
    "insta:#luxurytravel": {
      kind: "instagram",
      payload: {
        hashtags: ["luxurytravel"],
        resultsType: "posts",
        resultsLimit: 30,
        proxyConfig: { useApifyProxy: true },
      },
      label: "Luxury Travel Posts",
    },
    "insta:#wanderlust": {
      kind: "instagram",
      payload: {
        hashtags: ["wanderlust"],
        resultsType: "posts",
        resultsLimit: 30,
        proxyConfig: { useApifyProxy: true },
      },
      label: "Wanderlust Posts",
    },
    "insta:#beachvibes": {
      kind: "instagram",
      payload: {
        hashtags: ["beachvibes"],
        resultsType: "posts",
        resultsLimit: 30,
        proxyConfig: { useApifyProxy: true },
      },
      label: "Beach Vibes Posts",
    },
  };
}
