// API Clients for Yul Endpoint Maximizer
// SerpAPI Google Flights and Apify Instagram Scraper

const SERPAPI_KEY = process.env.SERPAPI_KEY;
const APIFY_TOKEN = process.env.APIFY_TOKEN;

export interface GoogleFlightsParams {
  departure_id: string;
  arrival_id: string;
  outbound_date: string;
  return_date?: string;
  currency?: string;
  hl?: string;
  gl?: string;
  type?: number; // 1=round-trip, 2=one-way
  travel_class?: number; // 1=economy, 2=premium economy, 3=business, 4=first
  adults?: number;
  children?: number;
  deep_search?: boolean;
}

export interface InstagramScraperParams {
  hashtags?: string[];
  profiles?: string[];
  locations?: string[];
  resultsType?: "posts" | "comments" | "details";
  resultsLimit?: number;
  proxyConfig?: { useApifyProxy: boolean };
}

// Common airport codes for validation hints
const AIRPORT_EXAMPLES: Record<string, string> = {
  "new york": "JFK, LGA, EWR",
  "newark": "EWR",
  "new jersey": "EWR, TTN",
  "los angeles": "LAX, BUR, SNA",
  "chicago": "ORD, MDW",
  "miami": "MIA, FLL",
  "san francisco": "SFO, OAK, SJC",
  "atlanta": "ATL",
  "boston": "BOS",
  "seattle": "SEA",
  "denver": "DEN",
  "las vegas": "LAS",
  "orlando": "MCO",
  "dallas": "DFW, DAL",
  "houston": "IAH, HOU",
  "phoenix": "PHX",
  "honolulu": "HNL",
  "maui": "OGG",
  "aruba": "AUA",
  "rio": "GIG, SDU",
};

// Validate IATA airport code format
function validateAirportCode(code: string, fieldName: string): void {
  const trimmed = code.trim().toUpperCase();
  
  // Check for 3-letter uppercase pattern or /m/ Google Maps ID
  if (/^[A-Z]{3}$/.test(trimmed)) {
    return; // Valid IATA code
  }
  if (trimmed.startsWith("/M/")) {
    return; // Valid Google Maps location ID
  }
  
  // Check if it's a common city name and suggest the code
  const lower = code.toLowerCase().trim();
  const suggestion = AIRPORT_EXAMPLES[lower];
  
  if (suggestion) {
    throw new Error(`"${code}" is a city name. Use airport code instead: ${suggestion}`);
  }
  
  throw new Error(`"${code}" is not a valid airport code for ${fieldName}. Use 3-letter IATA codes like JFK, LAX, EWR, etc.`);
}

// SerpAPI Google Flights Client
export async function googleFlights(params: GoogleFlightsParams): Promise<any> {
  if (!SERPAPI_KEY) {
    throw new Error("SERPAPI_KEY not configured");
  }

  // Validate airport codes before making API call
  validateAirportCode(params.departure_id, "departure");
  validateAirportCode(params.arrival_id, "arrival");

  const queryParams = new URLSearchParams({
    engine: "google_flights",
    api_key: SERPAPI_KEY,
    departure_id: params.departure_id,
    arrival_id: params.arrival_id,
    outbound_date: params.outbound_date,
    currency: params.currency || "USD",
    hl: params.hl || "en",
    gl: params.gl || "us",
  });

  if (params.return_date) {
    queryParams.set("return_date", params.return_date);
    queryParams.set("type", "1"); // Round-trip
  } else {
    queryParams.set("type", "2"); // One-way
  }

  if (params.travel_class) {
    queryParams.set("travel_class", params.travel_class.toString());
  }
  if (params.adults) {
    queryParams.set("adults", params.adults.toString());
  }
  if (params.children) {
    queryParams.set("children", params.children.toString());
  }
  if (params.deep_search) {
    queryParams.set("deep_search", "true");
  }

  const url = `https://serpapi.com/search?${queryParams.toString()}`;
  
  const response = await fetch(url, {
    method: "GET",
    headers: { "Accept": "application/json" },
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`SerpAPI error: ${response.status} - ${error}`);
  }

  return response.json();
}

// Apify Instagram Scraper Client (sync mode with dataset items)
export async function instagramScraperSync(params: InstagramScraperParams): Promise<any[]> {
  if (!APIFY_TOKEN) {
    throw new Error("APIFY_TOKEN not configured");
  }

  const url = "https://api.apify.com/v2/acts/apify~instagram-scraper/run-sync-get-dataset-items";
  
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${APIFY_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      hashtags: params.hashtags || [],
      usernames: params.profiles || [],
      locations: params.locations || [],
      resultsType: params.resultsType || "posts",
      resultsLimit: params.resultsLimit || 30,
      proxyConfig: params.proxyConfig || { useApifyProxy: true },
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Apify error: ${response.status} - ${error}`);
  }

  return response.json();
}

// Apify Instagram Scraper Client (async mode - returns run info)
export async function instagramScraperAsync(params: InstagramScraperParams): Promise<{ runId: string; status: string }> {
  if (!APIFY_TOKEN) {
    throw new Error("APIFY_TOKEN not configured");
  }

  const url = "https://api.apify.com/v2/acts/apify~instagram-scraper/runs";
  
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${APIFY_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      hashtags: params.hashtags || [],
      usernames: params.profiles || [],
      resultsType: params.resultsType || "posts",
      resultsLimit: params.resultsLimit || 30,
      proxyConfig: params.proxyConfig || { useApifyProxy: true },
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Apify error: ${response.status} - ${error}`);
  }

  const data = await response.json();
  return { runId: data.data?.id, status: data.data?.status };
}

// Get dataset items from an Apify run
export async function getApifyDatasetItems(datasetId: string): Promise<any[]> {
  if (!APIFY_TOKEN) {
    throw new Error("APIFY_TOKEN not configured");
  }

  const url = `https://api.apify.com/v2/datasets/${datasetId}/items`;
  
  const response = await fetch(url, {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${APIFY_TOKEN}`,
    },
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Apify error: ${response.status} - ${error}`);
  }

  return response.json();
}

// Check API keys availability
export function checkApiKeys(): { serpapi: boolean; apify: boolean } {
  return {
    serpapi: !!SERPAPI_KEY,
    apify: !!APIFY_TOKEN,
  };
}
