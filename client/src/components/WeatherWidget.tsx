import { useState, useEffect, useRef } from "react";
import { Cloud, MapPin, Plane, Search, X, Wind, Droplets, Clock } from "lucide-react";
import { Input } from "@/components/ui/input";

interface WeatherInfo {
  city: string;
  country: string;
  temp: number;
  conditions: string;
  emoji: string;
  humidity: number;
  windSpeed: number;
  timezone: string;
}

const WMO_EMOJI: Record<number, string> = {
  0: "☀️", 1: "🌤️", 2: "⛅", 3: "☁️",
  45: "🌫️", 48: "🌫️",
  51: "🌦️", 53: "🌦️", 55: "🌧️",
  61: "🌧️", 63: "🌧️", 65: "🌧️",
  71: "❄️", 73: "❄️", 75: "❄️", 77: "❄️",
  80: "🌦️", 81: "🌦️", 82: "🌧️",
  85: "🌨️", 86: "🌨️",
  95: "⛈️", 96: "⛈️", 99: "⛈️",
};

const WMO_LABEL: Record<number, string> = {
  0: "Clear sky", 1: "Mostly clear", 2: "Partly cloudy", 3: "Overcast",
  45: "Foggy", 48: "Icy fog",
  51: "Light drizzle", 53: "Drizzle", 55: "Heavy drizzle",
  61: "Light rain", 63: "Rain", 65: "Heavy rain",
  71: "Light snow", 73: "Snow", 75: "Heavy snow", 77: "Snow grains",
  80: "Showers", 81: "Rain showers", 82: "Heavy showers",
  85: "Snow showers", 86: "Heavy snow showers",
  95: "Thunderstorm", 96: "Thunderstorm", 99: "Thunderstorm",
};

function getEmoji(code: number): string {
  return WMO_EMOJI[code] ?? "🌡️";
}
function getLabel(code: number): string {
  return WMO_LABEL[code] ?? "Unknown";
}

function useLocalTime(timezone: string) {
  const [time, setTime] = useState("");
  useEffect(() => {
    if (!timezone) return;
    const update = () => {
      try {
        setTime(
          new Intl.DateTimeFormat("en-US", {
            timeZone: timezone,
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          }).format(new Date())
        );
      } catch {
        setTime("");
      }
    };
    update();
    const id = setInterval(update, 30000);
    return () => clearInterval(id);
  }, [timezone]);
  return time;
}

function WeatherCard({ label, icon: Icon, weather, loading }: {
  label: string;
  icon: typeof MapPin;
  weather: WeatherInfo | null;
  loading: boolean;
}) {
  const time = useLocalTime(weather?.timezone ?? "");

  if (loading) {
    return (
      <div className="flex items-center gap-3 p-3 rounded-xl bg-white/10 animate-pulse min-h-[60px]">
        <div className="w-10 h-10 rounded-lg bg-white/20" />
        <div className="space-y-1.5 flex-1">
          <div className="h-3 bg-white/20 rounded w-2/3" />
          <div className="h-2.5 bg-white/20 rounded w-1/2" />
        </div>
      </div>
    );
  }

  if (!weather) return null;

  return (
    <div className="p-3 rounded-xl bg-white/10 backdrop-blur-sm">
      <div className="flex items-start gap-2 mb-2">
        <Icon className="w-3.5 h-3.5 text-white/70 mt-0.5 shrink-0" />
        <span className="text-[10px] font-semibold text-white/70 uppercase tracking-wider">{label}</span>
      </div>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-bold text-white leading-tight">{weather.city}</p>
          <p className="text-[11px] text-white/70">{weather.conditions}</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-white">{weather.emoji} {weather.temp}°</p>
          {time && (
            <p className="text-[10px] text-white/60 flex items-center gap-0.5 justify-end">
              <Clock className="w-2.5 h-2.5" />
              {time}
            </p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-3 mt-2 pt-2 border-t border-white/10">
        <span className="text-[10px] text-white/60 flex items-center gap-1">
          <Droplets className="w-2.5 h-2.5" />
          {weather.humidity}%
        </span>
        <span className="text-[10px] text-white/60 flex items-center gap-1">
          <Wind className="w-2.5 h-2.5" />
          {weather.windSpeed} mph
        </span>
      </div>
    </div>
  );
}

async function fetchWeatherByCoords(lat: number, lon: number): Promise<WeatherInfo | null> {
  try {
    const [geoRes, weatherRes] = await Promise.all([
      fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`),
      fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=auto`),
    ]);
    const geo = await geoRes.json();
    const weather = await weatherRes.json();
    const code = weather.current?.weather_code ?? 0;
    const city = geo.address?.city || geo.address?.town || geo.address?.village || geo.address?.county || "Your Location";
    const country = geo.address?.country_code?.toUpperCase() ?? "";
    return {
      city,
      country,
      temp: Math.round(weather.current?.temperature_2m ?? 0),
      conditions: getLabel(code),
      emoji: getEmoji(code),
      humidity: weather.current?.relative_humidity_2m ?? 0,
      windSpeed: Math.round(weather.current?.wind_speed_10m ?? 0),
      timezone: weather.timezone ?? "UTC",
    };
  } catch {
    return null;
  }
}

async function fetchWeatherByCity(city: string): Promise<WeatherInfo | null> {
  try {
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
    );
    const geoData = await geoRes.json();
    const loc = geoData.results?.[0];
    if (!loc) return null;
    const { latitude, longitude, name, country, timezone } = loc;
    const weatherRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=auto`
    );
    const weather = await weatherRes.json();
    const code = weather.current?.weather_code ?? 0;
    return {
      city: name,
      country: country ?? "",
      temp: Math.round(weather.current?.temperature_2m ?? 0),
      conditions: getLabel(code),
      emoji: getEmoji(code),
      humidity: weather.current?.relative_humidity_2m ?? 0,
      windSpeed: Math.round(weather.current?.wind_speed_10m ?? 0),
      timezone: weather.timezone ?? timezone ?? "UTC",
    };
  } catch {
    return null;
  }
}

export function WeatherWidget() {
  const [open, setOpen] = useState(false);
  const [userWeather, setUserWeather] = useState<WeatherInfo | null>(null);
  const [destWeather, setDestWeather] = useState<WeatherInfo | null>(null);
  const [userLoading, setUserLoading] = useState(false);
  const [destLoading, setDestLoading] = useState(false);
  const [destInput, setDestInput] = useState("");
  const [destQuery, setDestQuery] = useState("");
  const [locationError, setLocationError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // IP-based location fallback via backend (avoids CORS + iframe restrictions)
  const fetchIpLocation = async () => {
    try {
      const res = await fetch("/api/my-location");
      const data = await res.json();
      if (data.latitude && data.longitude) {
        const w = await fetchWeatherByCoords(data.latitude, data.longitude);
        if (w) {
          setUserWeather({ ...w, city: data.city || w.city, country: data.country || w.country });
          return true;
        }
      }
    } catch {}
    return false;
  };

  // Auto-fetch user location on mount — browser geolocation first, IP fallback
  useEffect(() => {
    setUserLoading(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const w = await fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude);
          setUserWeather(w);
          setUserLoading(false);
        },
        async () => {
          // Browser denied — silently fall back to IP geolocation
          const ok = await fetchIpLocation();
          if (!ok) setLocationError(true);
          setUserLoading(false);
        },
        { timeout: 5000 }
      );
    } else {
      // No geolocation API — go straight to IP fallback
      fetchIpLocation().then((ok) => {
        if (!ok) setLocationError(true);
        setUserLoading(false);
      });
    }
  }, []);

  // Fetch destination weather when query changes
  useEffect(() => {
    if (!destQuery) return;
    setDestLoading(true);
    fetchWeatherByCity(destQuery).then((w) => {
      setDestWeather(w);
      setDestLoading(false);
    });
  }, [destQuery]);

  const handleDestSearch = () => {
    if (destInput.trim()) setDestQuery(destInput.trim());
  };

  const pillTemp = userWeather?.temp;
  const pillEmoji = userWeather?.emoji ?? "🌤️";

  return (
    <div className="fixed bottom-6 left-4 z-40 flex flex-col items-start gap-2" data-testid="weather-widget">
      {/* Expanded panel */}
      {open && (
        <div className="w-64 bg-gradient-to-br from-primary via-rose-500 to-pink-600 rounded-2xl shadow-2xl p-3 space-y-2.5 animate-in slide-in-from-bottom-4 fade-in duration-200">
          {/* Header */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white/90 uppercase tracking-wider">Live Weather</span>
            <button
              onClick={() => setOpen(false)}
              className="text-white/70 hover:text-white transition-colors"
              data-testid="button-weather-close"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* User location */}
          {(userLoading || userWeather) && (
            <WeatherCard
              label="Your Location"
              icon={MapPin}
              weather={userWeather}
              loading={userLoading}
            />
          )}
          {locationError && !userWeather && !userLoading && (
            <div className="p-2 rounded-xl bg-white/10 text-center">
              <p className="text-[11px] text-white/70 font-medium">Search any city below ↓</p>
              <p className="text-[10px] text-white/50 mt-0.5">Or allow location in your browser</p>
            </div>
          )}

          {/* Destination search */}
          <div>
            <div className="flex items-center gap-1.5 mb-1.5">
              <Plane className="w-3 h-3 text-white/70" />
              <span className="text-[10px] font-semibold text-white/70 uppercase tracking-wider">Check a Destination</span>
            </div>
            <div className="flex gap-1">
              <Input
                ref={inputRef}
                value={destInput}
                onChange={(e) => setDestInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleDestSearch()}
                placeholder="Aruba, Paris, Bali…"
                className="flex-1 h-8 text-xs bg-white/20 border-white/30 text-white placeholder:text-white/50 focus-visible:ring-white/40"
                data-testid="input-weather-destination"
              />
              <button
                onClick={handleDestSearch}
                disabled={!destInput.trim()}
                className="w-8 h-8 rounded-md bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors disabled:opacity-40"
                data-testid="button-weather-search"
              >
                <Search className="w-3.5 h-3.5 text-white" />
              </button>
            </div>
          </div>

          {/* Destination weather */}
          {(destLoading || destWeather) && (
            <WeatherCard
              label={destQuery}
              icon={Plane}
              weather={destWeather}
              loading={destLoading}
            />
          )}
        </div>
      )}

      {/* Pill toggle */}
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 bg-gradient-to-r from-primary to-rose-400 hover:from-primary/90 hover:to-rose-400/90 text-white px-3.5 py-2 rounded-full shadow-lg transition-all hover:scale-105 active:scale-95"
        data-testid="button-weather-toggle"
      >
        <Cloud className="w-4 h-4" />
        {pillTemp !== undefined ? (
          <span className="text-sm font-semibold">{pillEmoji} {pillTemp}°F</span>
        ) : (
          <span className="text-sm font-semibold">Weather</span>
        )}
      </button>
    </div>
  );
}
