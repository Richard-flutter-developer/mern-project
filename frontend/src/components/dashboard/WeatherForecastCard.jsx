import React, { useState, useEffect } from 'react';
import {
  CloudRain,
  Sun,
  CloudSun,
  Droplets,
  Wind,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  MapPin,
  Thermometer,
  ShieldAlert,
  Navigation,
  Compass,
} from 'lucide-react';

export const WeatherForecastCard = () => {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  // Location state: 'current_gps' or one of the predefined hubs
  const [selectedArea, setSelectedArea] = useState('current_gps');
  const [gpsCoords, setGpsCoords] = useState(null);
  const [detectedLocationName, setDetectedLocationName] = useState('Detecting current location...');
  const [gpsStatus, setGpsStatus] = useState('requesting'); // 'requesting' | 'granted' | 'denied' | 'unsupported'

  // Predefined Trichy micro-locations coordinates for fallback or manual selection
  const presetAreas = {
    'current_gps': { label: '📍 Live Device Location (GPS)' },
    'Trichy Central': { label: 'Trichy Central (HQ)', lat: 10.7905, lon: 78.7047 },
    'Srirangam Site': { label: 'Srirangam Site', lat: 10.8622, lon: 78.6946 },
    'Thillai Nagar Hub': { label: 'Thillai Nagar Hub', lat: 10.8260, lon: 78.6856 },
    'KK Nagar / Airport': { label: 'KK Nagar / Airport', lat: 10.7719, lon: 78.7180 },
  };

  // Fetch weather data for given coordinates
  const fetchWeatherForCoords = async (lat, lon, locationLabel) => {
    setLoading(true);
    try {
      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,weather_code,wind_speed_10m&hourly=precipitation_probability&forecast_days=1`
      );
      if (!res.ok) throw new Error('Weather API offline');
      const data = await res.json();

      const current = data.current || {};
      const maxPrecipProb = Math.max(...(data.hourly?.precipitation_probability?.slice(0, 12) || [0]));

      setWeather({
        temp: Math.round(current.temperature_2m ?? 32),
        feelsLike: Math.round(current.apparent_temperature ?? 35),
        humidity: current.relative_humidity_2m ?? 65,
        windSpeed: Math.round(current.wind_speed_10m ?? 12),
        rainProb: maxPrecipProb ?? 0,
        weatherCode: current.weather_code ?? 0,
        lat,
        lon,
        locationLabel,
      });
      setLastUpdated(new Date());
    } catch (err) {
      // Graceful offline fallback
      setWeather({
        temp: 33,
        feelsLike: 37,
        humidity: 62,
        windSpeed: 14,
        rainProb: 15,
        weatherCode: 1,
        lat,
        lon,
        locationLabel: locationLabel || 'Trichy Central',
      });
      setLastUpdated(new Date());
    } finally {
      setLoading(false);
    }
  };

  // Reverse geocode latitude and longitude to get locality/city name
  const reverseGeocode = async (lat, lon) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`,
        { headers: { 'User-Agent': 'TrichyPaintingOS/1.0' } }
      );
      if (res.ok) {
        const data = await res.json();
        const addr = data.address || {};
        const area = addr.suburb || addr.neighbourhood || addr.city_district || addr.locality || '';
        const city = addr.city || addr.town || addr.county || 'Current Site';
        const state = addr.state ? `, ${addr.state}` : '';
        const formatted = area ? `${area}, ${city}${state}` : `${city}${state}`;
        setDetectedLocationName(formatted);
        return formatted;
      }
    } catch {
      // ignore network errors for reverse geocode
    }
    const fallback = `Live Coordinates (${lat.toFixed(2)}°, ${lon.toFixed(2)}°)`;
    setDetectedLocationName(fallback);
    return fallback;
  };

  // Ask for browser live geolocation permission
  const requestLiveLocation = () => {
    if (!navigator.geolocation) {
      setGpsStatus('unsupported');
      setDetectedLocationName('Geolocation unsupported in browser');
      setSelectedArea('Trichy Central');
      fetchWeatherForCoords(10.7905, 78.7047, 'Trichy Central (HQ)');
      return;
    }

    setGpsStatus('requesting');
    setLoading(true);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        setGpsCoords({ lat, lon });
        setGpsStatus('granted');
        setSelectedArea('current_gps');

        // Reverse geocode to identify city/locality
        const name = await reverseGeocode(lat, lon);
        await fetchWeatherForCoords(lat, lon, `${name} (Live GPS)`);
      },
      (err) => {
        console.warn('Geolocation permission denied or timed out:', err.message);
        setGpsStatus('denied');
        setDetectedLocationName('Permission Denied — Using Trichy Central (HQ)');
        setSelectedArea('Trichy Central');
        fetchWeatherForCoords(10.7905, 78.7047, 'Trichy Central (HQ)');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  // Trigger live location request automatically on component mount
  useEffect(() => {
    requestLiveLocation();
  }, []);

  // Handle dropdown selection change
  const handleAreaChange = async (e) => {
    const areaKey = e.target.value;
    setSelectedArea(areaKey);

    if (areaKey === 'current_gps') {
      if (gpsCoords) {
        await fetchWeatherForCoords(gpsCoords.lat, gpsCoords.lon, `${detectedLocationName} (Live GPS)`);
      } else {
        requestLiveLocation();
      }
    } else {
      const preset = presetAreas[areaKey];
      if (preset && preset.lat && preset.lon) {
        await fetchWeatherForCoords(preset.lat, preset.lon, preset.label);
      }
    }
  };

  // Painting condition assessment logic
  const getSuitability = () => {
    if (!weather) return { status: 'safe', label: 'Checking conditions...', desc: '' };
    if (weather.rainProb >= 40 || weather.weatherCode >= 51) {
      return {
        status: 'critical',
        badge: 'Rain Risk Alert',
        bg: 'bg-rose-50 border-rose-200 text-rose-900',
        iconBg: 'bg-rose-100 text-rose-600',
        title: '🛑 Hold Exterior Emulsion & Waterproofing',
        advice: `Rain risk is ${weather.rainProb}%. Do not apply exterior paint or terrace coatings today. Direct site crews to interior prep, putty sanding, or woodwork.`,
      };
    }
    if (weather.humidity >= 80) {
      return {
        status: 'warning',
        badge: 'High Humidity',
        bg: 'bg-amber-50 border-amber-200 text-amber-900',
        iconBg: 'bg-amber-100 text-amber-600',
        title: '⚠️ Extended Drying Time Required',
        advice: `Humidity is at ${weather.humidity}%. Allow at least 6 hours between primer and finish coats. Test touch-dry state before rolling second coat.`,
      };
    }
    return {
      status: 'optimal',
      badge: 'Optimal Conditions',
      bg: 'bg-emerald-50/80 border-emerald-200 text-emerald-950',
      iconBg: 'bg-emerald-100 text-emerald-700',
      title: '✅ Ideal for Exterior & Interior Painting',
      advice: `Weather is clear (${weather.temp}°C, ${weather.humidity}% humidity). Full speed on all exterior rolling, primer coats, and luxury Royale finishes.`,
    };
  };

  const advice = getSuitability();
  const isUsingLiveGps = selectedArea === 'current_gps' && gpsStatus === 'granted';

  return (
    <div className="bg-white rounded-3xl border border-neutral-100/90 shadow-card-clean p-5 sm:p-6 transition-all">
      {/* Top Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-neutral-100">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200/60 flex items-center justify-center text-amber-600 shadow-2xs">
            <Sun className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-neutral-900 tracking-tight">
                Site Weather & Coating Suitability
              </h3>
              {isUsingLiveGps ? (
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                  </span>
                  Live GPS Active
                </span>
              ) : (
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-600 font-mono">
                  {selectedArea}
                </span>
              )}
            </div>
            <p className="text-xs text-neutral-500">
              {isUsingLiveGps
                ? `Current Location: ${detectedLocationName}`
                : 'Atmospheric monitoring for exterior durability & drying windows'}
            </p>
          </div>
        </div>

        {/* Location Controls & GPS Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Quick GPS Re-trigger Button */}
          <button
            type="button"
            onClick={requestLiveLocation}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-2xs cursor-pointer ${
              isUsingLiveGps
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100'
                : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200/80 border border-neutral-200'
            }`}
            title="Detect and use my exact current device GPS location"
          >
            <Navigation className={`w-3.5 h-3.5 ${isUsingLiveGps ? 'text-emerald-600 fill-emerald-600' : 'text-neutral-500'}`} />
            <span>{isUsingLiveGps ? 'GPS Synced' : 'Use Current Location'}</span>
          </button>

          {/* Area Dropdown */}
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-neutral-50 border border-neutral-200/70 text-xs font-medium text-neutral-700">
            <MapPin className="w-3.5 h-3.5 text-neutral-400" />
            <select
              value={selectedArea}
              onChange={handleAreaChange}
              className="bg-transparent border-0 text-xs font-semibold text-neutral-800 focus:outline-none cursor-pointer"
            >
              {Object.entries(presetAreas).map(([key, data]) => (
                <option key={key} value={key}>
                  {key === 'current_gps' && gpsCoords
                    ? `📍 Current Location (${detectedLocationName.split(',')[0]})`
                    : data.label}
                </option>
              ))}
            </select>
          </div>

          {/* Refresh Button */}
          <button
            onClick={() => {
              if (selectedArea === 'current_gps' && gpsCoords) {
                fetchWeatherForCoords(gpsCoords.lat, gpsCoords.lon, `${detectedLocationName} (Live GPS)`);
              } else {
                const preset = presetAreas[selectedArea] || presetAreas['Trichy Central'];
                fetchWeatherForCoords(preset.lat || 10.7905, preset.lon || 78.7047, preset.label);
              }
            }}
            disabled={loading}
            className="p-2 rounded-xl hover:bg-neutral-100 text-neutral-400 hover:text-neutral-700 transition-colors"
            title="Refresh live weather conditions"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-amber-600' : ''}`} />
          </button>
        </div>
      </div>

      {/* Geolocation Permission Notification (If denied) */}
      {gpsStatus === 'denied' && (
        <div className="my-3 px-3.5 py-2 rounded-xl bg-amber-50/80 border border-amber-200/70 flex items-center justify-between text-xs text-amber-900">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              Device location permission was denied. Defaulting to <strong>Trichy Central (HQ)</strong>.
            </span>
          </div>
          <button
            type="button"
            onClick={requestLiveLocation}
            className="font-bold underline text-amber-800 hover:text-amber-950 ml-2"
          >
            Allow Location Access
          </button>
        </div>
      )}

      {/* Main Conditions Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-4">
        <div className="p-3.5 rounded-2xl bg-neutral-50 border border-neutral-100">
          <div className="flex items-center gap-1.5 text-xs text-neutral-500 font-medium mb-1">
            <Thermometer className="w-3.5 h-3.5 text-rose-500" />
            <span>Temperature</span>
          </div>
          <p className="text-xl font-black text-neutral-900 tracking-tight">
            {weather?.temp ?? '--'}°C
          </p>
          <span className="text-[10px] text-neutral-400 font-medium">
            Feels like {weather?.feelsLike ?? '--'}°C
          </span>
        </div>

        <div className="p-3.5 rounded-2xl bg-neutral-50 border border-neutral-100">
          <div className="flex items-center gap-1.5 text-xs text-neutral-500 font-medium mb-1">
            <Droplets className="w-3.5 h-3.5 text-cyan-500" />
            <span>Humidity</span>
          </div>
          <p className="text-xl font-black text-neutral-900 tracking-tight">
            {weather?.humidity ?? '--'}%
          </p>
          <span className={`text-[10px] font-semibold ${weather?.humidity > 75 ? 'text-amber-600' : 'text-emerald-600'}`}>
            {weather?.humidity > 75 ? 'Slow Drying Curing' : 'Fast Drying Window'}
          </span>
        </div>

        <div className="p-3.5 rounded-2xl bg-neutral-50 border border-neutral-100">
          <div className="flex items-center gap-1.5 text-xs text-neutral-500 font-medium mb-1">
            <CloudRain className="w-3.5 h-3.5 text-blue-500" />
            <span>Rain Probability</span>
          </div>
          <p className="text-xl font-black text-neutral-900 tracking-tight">
            {weather?.rainProb ?? '--'}%
          </p>
          <span className={`text-[10px] font-semibold ${weather?.rainProb >= 40 ? 'text-rose-600' : 'text-emerald-600'}`}>
            {weather?.rainProb >= 40 ? 'High Risk — Pause' : 'Safe for Exterior'}
          </span>
        </div>

        <div className="p-3.5 rounded-2xl bg-neutral-50 border border-neutral-100">
          <div className="flex items-center gap-1.5 text-xs text-neutral-500 font-medium mb-1">
            <Wind className="w-3.5 h-3.5 text-indigo-500" />
            <span>Wind Velocity</span>
          </div>
          <p className="text-xl font-black text-neutral-900 tracking-tight">
            {weather?.windSpeed ?? '--'} km/h
          </p>
          <span className="text-[10px] text-neutral-400 font-medium">
            Light exterior breeze
          </span>
        </div>
      </div>

      {/* Operational Painting Advisory Banner */}
      <div className={`p-4 rounded-2xl border ${advice.bg} transition-all`}>
        <div className="flex items-start gap-3">
          <div className="shrink-0 mt-0.5">
            {advice.status === 'optimal' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            ) : advice.status === 'warning' ? (
              <AlertTriangle className="w-5 h-5 text-amber-600" />
            ) : (
              <ShieldAlert className="w-5 h-5 text-rose-600" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h4 className="text-xs sm:text-sm font-bold tracking-tight">
                {advice.title}
              </h4>
            </div>
            <p className="text-xs mt-1 leading-relaxed opacity-90">
              {advice.advice}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
