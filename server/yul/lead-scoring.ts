// Lead Scoring Engine for Yul LeadShark
// Computes lead scores based on ICP fit, contactability, intent, network, and compliance

export interface LeadScoreInput {
  email?: string | null;
  phone?: string | null;
  linkedin?: string | null;
  emailStatus?: string | null;
  industry?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  intentSignal?: string | null;
  intentValue?: number | null;
  networkDiscovered?: boolean;
  isPublicData?: boolean;
  companySize?: string | null;
}

export interface LeadScoreResult {
  totalScore: number;
  icpScore: number;
  contactabilityScore: number;
  intentScore: number;
  networkScore: number;
  complianceScore: number;
  tier: "hot" | "warm" | "cold" | "disqualified";
}

// Target industries for travel agency B2B partnerships
const TARGET_INDUSTRIES = [
  "travel", "tourism", "hospitality", "hotels", "airlines",
  "luxury", "events", "weddings", "corporate", "wellness",
  "spa", "resort", "concierge", "transportation", "entertainment"
];

// Target locations (US focus initially)
const TARGET_STATES = [
  "CA", "NY", "FL", "TX", "IL", "NV", "AZ", "CO", "WA", "MA"
];

export function calculateLeadScore(input: LeadScoreInput): LeadScoreResult {
  let icpScore = 0;
  let contactabilityScore = 0;
  let intentScore = 0;
  let networkScore = 0;
  let complianceScore = 10; // Start with full compliance (public data assumption)

  // ============ ICP Fit (0-30) ============
  // Industry match
  if (input.industry) {
    const industryLower = input.industry.toLowerCase();
    const industryMatch = TARGET_INDUSTRIES.some(t => industryLower.includes(t));
    if (industryMatch) {
      icpScore += 15;
    } else {
      icpScore += 5; // Partial credit for any industry
    }
  }

  // Location match
  if (input.state && TARGET_STATES.includes(input.state.toUpperCase())) {
    icpScore += 10;
  } else if (input.country === "US" || input.country === "USA" || input.country === "United States") {
    icpScore += 5;
  }

  // Company size bonus (enterprise = higher value)
  if (input.companySize) {
    const size = input.companySize.toLowerCase();
    if (size.includes("enterprise") || size.includes("1000+") || size.includes("large")) {
      icpScore += 5;
    } else if (size.includes("mid") || size.includes("100-")) {
      icpScore += 3;
    }
  }

  // ============ Contactability (0-25) ============
  // Email presence and verification
  if (input.email) {
    contactabilityScore += 10;
    if (input.emailStatus === "verified") {
      contactabilityScore += 8;
    } else if (input.emailStatus === "unverified") {
      contactabilityScore += 3;
    }
    // Penalty for bounced
    if (input.emailStatus === "bounced") {
      contactabilityScore -= 5;
    }
  }

  // Phone presence
  if (input.phone) {
    contactabilityScore += 5;
  }

  // LinkedIn presence
  if (input.linkedin) {
    contactabilityScore += 2;
  }

  // ============ Intent (0-25) ============
  if (input.intentSignal) {
    const signal = input.intentSignal.toLowerCase();
    
    // High intent signals
    if (signal.includes("recent") || signal.includes("active") || signal.includes("post")) {
      intentScore += 15;
    }
    
    // Job posting = high intent for service leads
    if (signal.includes("job") || signal.includes("hiring")) {
      intentScore += 20;
    }
    
    // Engagement signals
    if (signal.includes("engagement") || signal.includes("interaction")) {
      intentScore += 10;
    }
  }

  // Intent value (0-1 scale from social engagement)
  if (input.intentValue && input.intentValue > 0) {
    intentScore += Math.min(10, Math.round(input.intentValue * 10));
  }

  // ============ Network Lift (0-10) ============
  if (input.networkDiscovered) {
    networkScore = 10;
  }

  // ============ Compliance Risk (0-10) ============
  // Already starts at 10, subtract for risks
  if (!input.isPublicData) {
    complianceScore -= 5;
  }

  // Cap scores at their maximums
  icpScore = Math.min(30, Math.max(0, icpScore));
  contactabilityScore = Math.min(25, Math.max(0, contactabilityScore));
  intentScore = Math.min(25, Math.max(0, intentScore));
  networkScore = Math.min(10, Math.max(0, networkScore));
  complianceScore = Math.min(10, Math.max(0, complianceScore));

  const totalScore = icpScore + contactabilityScore + intentScore + networkScore + complianceScore;

  // Determine tier
  let tier: "hot" | "warm" | "cold" | "disqualified";
  if (complianceScore < 5) {
    tier = "disqualified";
  } else if (totalScore >= 70) {
    tier = "hot";
  } else if (totalScore >= 45) {
    tier = "warm";
  } else {
    tier = "cold";
  }

  return {
    totalScore,
    icpScore,
    contactabilityScore,
    intentScore,
    networkScore,
    complianceScore,
    tier,
  };
}

// Calculate reward for different sources
export interface SourceRewardInput {
  source: "google_maps" | "facebook" | "upwork" | "instagram" | "skip_trace" | "pipeline_labs";
  leadsWithVerifiedEmail: number;
  leadsWithPhone: number;
  bounceRate: number;
  reactions?: number;
  comments?: number;
  recencyDays?: number;
  freshJobsCount?: number;
  avgFeePotential?: number;
  uniqueBusinessesDiscovered?: number;
  enrichedPercentage?: number;
  linkedinUrls?: number;
}

export function calculateSourceReward(input: SourceRewardInput): number {
  switch (input.source) {
    case "google_maps":
      return input.leadsWithVerifiedEmail + (0.5 * input.leadsWithPhone) - (input.bounceRate * 10);

    case "facebook":
      const recencyFactor = input.recencyDays ? Math.max(0, 1 - (input.recencyDays / 30)) : 0.5;
      return ((input.reactions || 0) * 0.1 + (input.comments || 0) * 0.5) * recencyFactor;

    case "upwork":
      return (input.freshJobsCount || 0) * (input.avgFeePotential || 100) / 100;

    case "instagram":
      return input.uniqueBusinessesDiscovered || 0;

    case "skip_trace":
      return (input.enrichedPercentage || 0) / 10;

    case "pipeline_labs":
      return input.leadsWithVerifiedEmail + (0.3 * (input.linkedinUrls || 0));

    default:
      return 0;
  }
}
