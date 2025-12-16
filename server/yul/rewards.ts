// Reward calculation functions for Yul Endpoint Maximizer
// Converts API responses into numerical rewards for the bandit

export interface FlightBookingOption {
  price?: number;
  together?: {
    price?: number;
  };
}

export interface FlightBaggagePrice {
  price?: number;
}

export interface FlightLeg {
  stops?: number;
}

export interface FlightsResponse {
  booking_options?: FlightBookingOption[];
  baggage_prices?: FlightBaggagePrice[];
  selected_flights?: FlightLeg[];
  best_flights?: any[];
  other_flights?: any[];
  price_insights?: {
    lowest_price?: number;
    typical_price_range?: number[];
  };
}

export interface InstagramPost {
  likesCount?: number;
  commentsCount?: number;
  displayUrl?: string;
  caption?: string;
  url?: string;
  id?: string;
}

// Calculate reward for flight search results
// Higher reward = better deal (lower true total cost)
export function rewardFlights(response: FlightsResponse): { reward: number; trueTotal: number; stops: number; details: string } {
  const STOPS_PENALTY = 50; // Penalty per stop

  // Get minimum booking price
  let basePrice = Infinity;
  
  if (response.booking_options && response.booking_options.length > 0) {
    for (const option of response.booking_options) {
      const price = option.together?.price || option.price || Infinity;
      if (price < basePrice) basePrice = price;
    }
  }
  
  // Fallback to best_flights or other_flights pricing
  if (basePrice === Infinity && response.best_flights) {
    for (const flight of response.best_flights) {
      if (flight.price && flight.price < basePrice) {
        basePrice = flight.price;
      }
    }
  }
  
  if (basePrice === Infinity && response.other_flights) {
    for (const flight of response.other_flights) {
      if (flight.price && flight.price < basePrice) {
        basePrice = flight.price;
      }
    }
  }

  // Get minimum baggage price (often included or optional)
  let baggagePrice = 0;
  if (response.baggage_prices && response.baggage_prices.length > 0) {
    const prices = response.baggage_prices.map(b => b.price || 0).filter(p => p > 0);
    if (prices.length > 0) {
      baggagePrice = Math.min(...prices);
    }
  }

  // Calculate stops from selected flights
  let minStops = 0;
  if (response.selected_flights && response.selected_flights.length > 0) {
    minStops = Math.min(...response.selected_flights.map(f => f.stops || 0));
  } else if (response.best_flights && response.best_flights.length > 0) {
    const stops = response.best_flights.map(f => 
      f.flights?.reduce((acc: number, leg: any) => acc + (leg.stops || 0), 0) || 0
    );
    minStops = Math.min(...stops);
  }

  const trueTotal = basePrice + baggagePrice;
  const stopsPenalty = STOPS_PENALTY * minStops;
  
  // Reward is negative cost (higher = better deal)
  const reward = -(trueTotal + stopsPenalty);
  
  const details = basePrice === Infinity 
    ? "No flights found"
    : `$${trueTotal.toFixed(2)} (${minStops} stops)`;

  return { reward, trueTotal, stops: minStops, details };
}

// Calculate reward for Instagram scraper results
// Higher reward = higher engagement content
export function rewardInstagram(posts: InstagramPost[]): { reward: number; avgEngagement: number; postCount: number; details: string } {
  if (!posts || posts.length === 0) {
    return { reward: 0, avgEngagement: 0, postCount: 0, details: "No posts found" };
  }

  let totalEngagement = 0;
  let validPosts = 0;

  for (const post of posts) {
    const likes = post.likesCount || 0;
    const comments = post.commentsCount || 0;
    if (likes > 0 || comments > 0) {
      totalEngagement += likes + comments;
      validPosts++;
    }
  }

  const avgEngagement = validPosts > 0 ? totalEngagement / validPosts : 0;
  
  return {
    reward: avgEngagement,
    avgEngagement,
    postCount: posts.length,
    details: `${posts.length} posts, avg engagement: ${avgEngagement.toFixed(0)}`,
  };
}

// Normalize flight data for storage
export function normalizeFlightData(response: FlightsResponse, query: Record<string, any>): any[] {
  const flights: any[] = [];
  
  const allFlights = [
    ...(response.best_flights || []),
    ...(response.other_flights || []),
  ];

  for (const flight of allFlights) {
    flights.push({
      origin: query.departure_id,
      destination: query.arrival_id,
      outbound_date: query.outbound_date,
      return_date: query.return_date,
      price: flight.price,
      airline: flight.flights?.[0]?.airline || "Unknown",
      stops: flight.flights?.reduce((acc: number, leg: any) => acc + (leg.stops || 0), 0) || 0,
      duration_minutes: flight.total_duration,
      departure_time: flight.flights?.[0]?.departure_airport?.time,
      arrival_time: flight.flights?.[flight.flights.length - 1]?.arrival_airport?.time,
      booking_token: flight.booking_token,
    });
  }

  return flights;
}

// Normalize Instagram data for storage
export function normalizeInstagramData(posts: InstagramPost[]): any[] {
  return posts.map(post => ({
    id: post.id,
    url: post.url,
    display_url: post.displayUrl,
    caption_length: post.caption?.length || 0,
    likes: post.likesCount || 0,
    comments: post.commentsCount || 0,
    engagement: (post.likesCount || 0) + (post.commentsCount || 0),
  }));
}
