// B2B Scraper Clients for Yul LeadShark
// Apify actors for lead generation: Facebook, Google Maps, Upwork, Instagram Following, Skip Trace, Pipeline Labs

const APIFY_TOKEN = process.env.APIFY_TOKEN;

// ============ Types ============

export interface FacebookPostsParams {
  startUrls: string[];
  resultsLimit?: number;
}

export interface GoogleMapsParams {
  searchStringsArray: string[];
  locationQuery: string;
  maxCrawledPlacesPerSearch?: number;
  language?: string;
  includeEmails?: boolean;
  includeWebResults?: boolean;
}

export interface UpworkJobsParams {
  keywords?: string[];
  category?: string;
  jobType?: string;
  experienceLevel?: string;
  budgetMin?: number;
  budgetMax?: number;
  postedWithin?: string;
}

export interface InstagramFollowingParams {
  usernames: string[];
}

export interface SkipTraceParams {
  name?: string[];
  street_citystatezip?: string[];
  phone_number?: string[];
  email?: string[];
}

export interface PipelineLabsParams {
  keywords?: string[];
  jobTitle?: string;
  companyName?: string;
  industry?: string;
  location?: string;
  limit?: number;
}

// ============ Facebook Posts Scraper ============
export async function facebookPostsScraper(params: FacebookPostsParams): Promise<any[]> {
  if (!APIFY_TOKEN) {
    throw new Error("APIFY_TOKEN not configured");
  }

  const url = "https://api.apify.com/v2/acts/apify~facebook-posts-scraper/run-sync-get-dataset-items";
  
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${APIFY_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      startUrls: params.startUrls.map(u => ({ url: u })),
      resultsLimit: params.resultsLimit || 50,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Apify Facebook error: ${response.status} - ${error}`);
  }

  return response.json();
}

// ============ Google Maps (Compass) Scraper ============
export async function googleMapsScraper(params: GoogleMapsParams): Promise<any[]> {
  if (!APIFY_TOKEN) {
    throw new Error("APIFY_TOKEN not configured");
  }

  const url = "https://api.apify.com/v2/acts/compass~crawler-google-places/run-sync-get-dataset-items";
  
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${APIFY_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      searchStringsArray: params.searchStringsArray,
      locationQuery: params.locationQuery,
      maxCrawledPlacesPerSearch: params.maxCrawledPlacesPerSearch || 20,
      language: params.language || "en",
      includeEmails: params.includeEmails !== false,
      includeWebResults: params.includeWebResults !== false,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Apify Google Maps error: ${response.status} - ${error}`);
  }

  return response.json();
}

// ============ Upwork Job Scraper ============
export async function upworkJobsScraper(params: UpworkJobsParams): Promise<any[]> {
  if (!APIFY_TOKEN) {
    throw new Error("APIFY_TOKEN not configured");
  }

  const url = "https://api.apify.com/v2/acts/neatrat~upwork-job-scraper/run-sync-get-dataset-items";
  
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${APIFY_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      keywords: params.keywords || [],
      category: params.category,
      jobType: params.jobType,
      experienceLevel: params.experienceLevel,
      budgetMin: params.budgetMin,
      budgetMax: params.budgetMax,
      postedWithin: params.postedWithin || "24h",
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Apify Upwork error: ${response.status} - ${error}`);
  }

  return response.json();
}

// ============ Instagram Following Scraper ============
export async function instagramFollowingScraper(params: InstagramFollowingParams): Promise<any[]> {
  if (!APIFY_TOKEN) {
    throw new Error("APIFY_TOKEN not configured");
  }

  const url = "https://api.apify.com/v2/acts/louisdeconinck~instagram-following-scraper/run-sync-get-dataset-items";
  
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${APIFY_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      usernames: params.usernames,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Apify Instagram Following error: ${response.status} - ${error}`);
  }

  return response.json();
}

// ============ Skip Trace (ONE API) ============
export async function skipTraceScraper(params: SkipTraceParams): Promise<any[]> {
  if (!APIFY_TOKEN) {
    throw new Error("APIFY_TOKEN not configured");
  }

  const url = "https://api.apify.com/v2/acts/one-api~skip-trace/run-sync-get-dataset-items";
  
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${APIFY_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: params.name || [],
      street_citystatezip: params.street_citystatezip || [],
      phone_number: params.phone_number || [],
      email: params.email || [],
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Apify Skip Trace error: ${response.status} - ${error}`);
  }

  return response.json();
}

// ============ Pipeline Labs Lead Scraper ============
export async function pipelineLabsScraper(params: PipelineLabsParams): Promise<any[]> {
  if (!APIFY_TOKEN) {
    throw new Error("APIFY_TOKEN not configured");
  }

  const url = "https://api.apify.com/v2/acts/pipelinelabs~lead-scraper-apollo-zoominfo-lusha/run-sync-get-dataset-items";
  
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${APIFY_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      keywords: params.keywords || [],
      jobTitle: params.jobTitle,
      companyName: params.companyName,
      industry: params.industry,
      location: params.location,
      limit: params.limit || 100,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Apify Pipeline Labs error: ${response.status} - ${error}`);
  }

  return response.json();
}

// ============ Check API availability ============
export function checkB2bApiKeys(): { apify: boolean } {
  return {
    apify: !!APIFY_TOKEN,
  };
}
