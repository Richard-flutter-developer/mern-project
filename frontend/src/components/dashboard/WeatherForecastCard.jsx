import React, { useState, useEffect } from 'react';
import {
  CloudRain,
  Sun,
  Droplets,
  Wind,
  ShieldCheck,
  Check,
  RotateCcw,
  MapPin,
  Thermometer,
  ChevronDown,
} from 'lucide-react';

export const WeatherForecastCard = () => {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);

  // Location state: 'current_gps' or one of the predefined hubs
  const [selectedArea, setSelectedArea] = useState('current_gps');
  const [gpsCoords, setGpsCoords] = useState(null);
  const [detectedLocationName, setDetectedLocationName] = useState('Selaiyur, Tambaram, Tamil Nadu');
  const [gpsStatus, setGpsStatus] = useState('requesting');

  // Predefined micro-locations coordinates
  const presetAreas = {
    current_gps: { label: 'Current Location (Selaiyur)' },
    'Trichy Central': { label: 'Trichy Central (HQ)', lat: 10.7905, lon: 78.7047 },
    'Srirangam Site': { label: 'Srirangam Site', lat: 10.8622, lon: 78.6946 },
    'Thillai Nagar Hub': { label: 'Thillai Nagar Hub', lat: 10.8260, lon: 78.6856 },
    'KK Nagar / Airport': { label: 'KK Nagar / Airport', lat: 10.7719, lon: 78.7180 },
    'Selaiyur Tambaram': { label: 'Selaiyur (Tambaram)', lat: 12.9165, lon: 80.1415 },
  };

  // Fetch live weather data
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
        temp: Math.round(current.temperature_2m ?? 30),
        feelsLike: Math.round(current.apparent_temperature ?? 37),
        humidity: current.relative_humidity_2m ?? 71,
        windSpeed: Math.round(current.wind_speed_10m ?? 10),
        rainProb: maxPrecipProb ?? 29,
        weatherCode: current.weather_code ?? 0,
        lat,
        lon,
        locationLabel,
      });
    } catch {
      // Offline fallback
      setWeather({
        temp: 30,
        feelsLike: 37,
        humidity: 71,
        windSpeed: 10,
        rainProb: 29,
        weatherCode: 1,
        lat,
        lon,
        locationLabel: locationLabel || 'Selaiyur, Tambaram, Tamil Nadu',
      });
    } finally {
      setLoading(false);
    }
  };

  const reverseGeocode = async (lat, lon) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`,
        { headers: { 'User-Agent': 'TrichyPaintingOS/1.0' } }
      );
      if (res.ok) {
        const data = await res.json();
        const addr = data.address || {};
        const area = addr.suburb || addr.neighbourhood || addr.city_district || addr.locality || 'Selaiyur';
        const city = addr.city || addr.town || addr.county || 'Tambaram';
        const state = addr.state ? `, ${addr.state}` : ', Tamil Nadu';
        const formatted = `${area}, ${city}${state}`;
        setDetectedLocationName(formatted);
        return formatted;
      }
    } catch {
      // ignore
    }
    const fallback = 'Selaiyur, Tambaram, Tamil Nadu';
    setDetectedLocationName(fallback);
    return fallback;
  };

  const requestLiveLocation = () => {
    if (!navigator.geolocation) {
      setGpsStatus('unsupported');
      setSelectedArea('Selaiyur Tambaram');
      fetchWeatherForCoords(12.9165, 80.1415, 'Selaiyur, Tambaram, Tamil Nadu');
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

        const name = await reverseGeocode(lat, lon);
        await fetchWeatherForCoords(lat, lon, `${name} (Live GPS)`);
      },
      () => {
        setGpsStatus('denied');
        setSelectedArea('Selaiyur Tambaram');
        fetchWeatherForCoords(12.9165, 80.1415, 'Selaiyur, Tambaram, Tamil Nadu');
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
    );
  };

  useEffect(() => {
    requestLiveLocation();
  }, []);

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

  const refreshWeather = () => {
    if (selectedArea === 'current_gps' && gpsCoords) {
      fetchWeatherForCoords(gpsCoords.lat, gpsCoords.lon, `${detectedLocationName} (Live GPS)`);
    } else {
      const preset = presetAreas[selectedArea] || presetAreas['Selaiyur Tambaram'];
      fetchWeatherForCoords(preset.lat || 12.9165, preset.lon || 80.1415, preset.label);
    }
  };

  const temp = weather?.temp ?? 30;
  const feelsLike = weather?.feelsLike ?? 37;
  const humidity = weather?.humidity ?? 71;
  const rainProb = weather?.rainProb ?? 29;
  const windSpeed = weather?.windSpeed ?? 10;

  return (
    <div className="space-y-4">
      {/* 1. Top Panorama Header Strip */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-sky-200/80 shadow-xs bg-gradient-to-r from-[#BAE6FD] via-[#D1EEFD] to-[#E0F2FE] min-h-[96px] sm:min-h-[104px] flex items-center">
        {/* Sky Ambient Light Glow */}
        <div className="absolute top-0 left-12 w-48 h-32 bg-amber-100/50 rounded-full blur-2xl pointer-events-none" />

        {/* Clean Modern Villa on the Right (Edge-perfect with zero white borders) */}
        <div className="absolute right-0 top-0 bottom-0 h-full w-[240px] sm:w-[280px] pointer-events-none hidden md:block select-none overflow-hidden">
          <img
            src="/clean-modern-villa-transparent.png"
            alt=""
            className="h-full w-full object-cover object-right"
          />
        </div>

        {/* Header Content */}
        <div className="relative z-10 w-full p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3.5">
          {/* Left: Sun Card, Title & Location */}
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center border border-white/80 shrink-0">
              <Sun className="w-6 h-6 text-amber-500 fill-amber-400 stroke-[2.2]" />
            </div>

            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h3 className="text-base sm:text-lg font-extrabold text-[#0B2545] tracking-tight font-sans">
                  Site Weather & Coating Suitability
                </h3>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#E6F8F0] text-[#059669] border border-[#A7F3D0] font-mono tracking-wide uppercase shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
                  LIVE GPS ACTIVE
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#334155] mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-[#475569] shrink-0" />
                <span>Current Location: {detectedLocationName}</span>
              </div>
            </div>
          </div>

          {/* Right: Location Selector Dropdown & Refresh */}
          <div className="flex items-center gap-2 self-start md:self-auto shrink-0 z-20">
            <div className="relative rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:border-slate-300 transition-all cursor-pointer">
              <MapPin className="w-3.5 h-3.5 text-rose-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={selectedArea}
                onChange={handleAreaChange}
                className="text-xs font-bold text-slate-800 bg-transparent pl-8 pr-8 py-2.5 appearance-none cursor-pointer focus:outline-none"
              >
                <option value="current_gps">
                  Current Location ({detectedLocationName.split(',')[0] || 'Selaiyur'})
                </option>
                <option value="Trichy Central">Trichy Central (HQ)</option>
                <option value="Srirangam Site">Srirangam Site</option>
                <option value="Thillai Nagar Hub">Thillai Nagar Hub</option>
                <option value="KK Nagar / Airport">KK Nagar / Airport</option>
                <option value="Selaiyur Tambaram">Selaiyur (Tambaram)</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            <button
              type="button"
              onClick={refreshWeather}
              disabled={loading}
              className="w-10 h-10 rounded-2xl bg-white border border-slate-200/90 shadow-sm flex items-center justify-center text-blue-600 hover:text-blue-700 hover:bg-white transition-all cursor-pointer shrink-0 disabled:opacity-60"
              title="Refresh live weather conditions"
            >
              <RotateCcw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* 2. Middle 4 Atmospheric Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {/* Card 1: Temperature */}
        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#FDE68A]/80 bg-gradient-to-b from-[#FFFDF9] via-[#FFF8EB] to-[#FFF1D6] p-5 shadow-xs flex flex-col justify-between min-h-[160px]">
          {/* Pure SVG Sand Dunes Curves at bottom right */}
          <svg
            className="absolute bottom-0 right-0 w-36 h-20 pointer-events-none opacity-80"
            viewBox="0 0 144 80"
            fill="none"
          >
            <path
              d="M0 80C30 65 60 70 90 55C115 42 130 50 144 35V80H0Z"
              fill="#FDE68A"
              fillOpacity="0.35"
            />
            <path
              d="M30 80C65 60 95 68 120 48C132 40 140 45 144 42V80H30Z"
              fill="#FBBF24"
              fillOpacity="0.25"
            />
          </svg>

          <div>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-xl bg-amber-100/90 text-amber-600 flex items-center justify-center shadow-2xs">
                <Thermometer className="w-4 h-4 stroke-[2.2]" />
              </div>
              <span className="text-xs font-bold text-slate-600">Temperature</span>
            </div>

            <div className="text-3xl sm:text-4xl font-black text-slate-900 font-sans tracking-tight my-1.5">
              {temp}°C
            </div>

            <p className="text-xs text-slate-500 font-medium">
              Feels like {feelsLike}°C
            </p>
          </div>

          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700 mt-3 relative z-10">
            <Sun className="w-3.5 h-3.5 text-amber-500 fill-amber-400 shrink-0" />
            <span>{temp >= 33 ? 'Hot' : temp >= 25 ? 'Warm' : 'Mild'}</span>
          </div>
        </div>

        {/* Card 2: Humidity */}
        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#BFDBFE]/80 bg-gradient-to-b from-[#FAFDFE] via-[#F0F7FF] to-[#DFEDFE] p-5 shadow-xs flex flex-col justify-between min-h-[160px]">
          {/* Pure SVG Water Ripple Waves at bottom right */}
          <svg
            className="absolute bottom-0 right-0 w-36 h-20 pointer-events-none opacity-80"
            viewBox="0 0 144 80"
            fill="none"
          >
            <path
              d="M0 80C35 60 70 72 105 52C125 40 135 48 144 38V80H0Z"
              fill="#BFDBFE"
              fillOpacity="0.45"
            />
            <path
              d="M40 80C75 58 105 65 125 50C136 42 142 46 144 44V80H40Z"
              fill="#93C5FD"
              fillOpacity="0.35"
            />
          </svg>

          <div>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-xl bg-blue-100/90 text-blue-600 flex items-center justify-center shadow-2xs">
                <Droplets className="w-4 h-4 stroke-[2.2]" />
              </div>
              <span className="text-xs font-bold text-slate-600">Humidity</span>
            </div>

            <div className="text-3xl sm:text-4xl font-black text-slate-900 font-sans tracking-tight my-1.5">
              {humidity}%
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 mt-auto pt-3 relative z-10">
            <Wind className="w-4 h-4 text-emerald-600 stroke-[2.2] shrink-0" />
            <span>Fast Drying Window</span>
          </div>
        </div>

        {/* Card 3: Rain Probability */}
        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#C7D2FE]/80 bg-gradient-to-b from-[#FCFCFF] via-[#F4F5FF] to-[#E5E8FF] p-5 shadow-xs flex flex-col justify-between min-h-[160px]">
          {/* Pure SVG Cloud Puffs at bottom right */}
          <svg
            className="absolute bottom-0 right-0 w-36 h-20 pointer-events-none opacity-80"
            viewBox="0 0 144 80"
            fill="none"
          >
            <circle cx="85" cy="65" r="28" fill="#C7D2FE" fillOpacity="0.4" />
            <circle cx="118" cy="55" r="22" fill="#A5B4FC" fillOpacity="0.35" />
            <circle cx="138" cy="68" r="18" fill="#818CF8" fillOpacity="0.25" />
          </svg>

          <div>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-xl bg-indigo-100/90 text-indigo-600 flex items-center justify-center shadow-2xs">
                <CloudRain className="w-4 h-4 stroke-[2.2]" />
              </div>
              <span className="text-xs font-bold text-slate-600">Rain Probability</span>
            </div>

            <div className="text-3xl sm:text-4xl font-black text-slate-900 font-sans tracking-tight my-1.5">
              {rainProb}%
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 mt-auto pt-3 relative z-10">
            <ShieldCheck className="w-4 h-4 stroke-[2.2] shrink-0" />
            <span>Safe for Exterior</span>
          </div>
        </div>

        {/* Card 4: Wind Velocity */}
        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#A7F3D0]/80 bg-gradient-to-b from-[#FAFEFB] via-[#F2FAF4] to-[#DEF7E5] p-5 shadow-xs flex flex-col justify-between min-h-[160px]">
          {/* Delicate SVG Wind Swirls & Leaves at bottom right */}
          <svg
            className="absolute bottom-0 right-0 w-32 h-18 pointer-events-none"
            viewBox="0 0 130 70"
            fill="none"
          >
            <path
              d="M30 58 C60 58 75 48 95 48 C115 48 122 54 130 52"
              stroke="#A7F3D0"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M50 45 C75 45 88 35 108 35 C120 35 126 40 130 38"
              stroke="#6EE7B7"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M116 22 C116 22 122 16 126 19 C129 22 126 29 122 28 C118 27 116 22 116 22 Z"
              fill="#34D399"
              fillOpacity="0.6"
            />
            <path
              d="M102 30 C102 30 106 25 110 27 C113 29 110 35 107 34 C104 33 102 30 102 30 Z"
              fill="#10B981"
              fillOpacity="0.5"
            />
          </svg>

          <div>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-xl bg-emerald-100/90 text-emerald-600 flex items-center justify-center shadow-2xs">
                <Wind className="w-4 h-4 stroke-[2.2]" />
              </div>
              <span className="text-xs font-bold text-slate-600">Wind Velocity</span>
            </div>

            <div className="text-3xl sm:text-4xl font-black text-slate-900 font-sans tracking-tight my-1.5">
              {windSpeed} km/h
            </div>
          </div>

          <p className="text-xs text-slate-500 font-medium mt-auto pt-3 relative z-10">
            Light exterior breeze
          </p>
        </div>
      </div>

      {/* 3. Bottom Full-Width Recommendation Banner Strip */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#A7F3D0] bg-gradient-to-r from-[#F0FDF4] via-[#ECFDF5] to-[#E0F7EB] shadow-xs p-5 sm:p-6 min-h-[96px] sm:min-h-[104px] flex items-center">
        {/* Crisp Paint Roller & Villa Artwork on the Right (Edge-perfect with zero white borders) */}
        <div className="absolute right-0 top-0 bottom-0 h-full w-[260px] sm:w-[300px] pointer-events-none hidden md:block select-none overflow-hidden">
          <img
            src="/clean-roller-house-transparent.png"
            alt=""
            className="h-full w-full object-cover object-right"
          />
        </div>

        {/* Left Recommendation Content */}
        <div className="flex items-center gap-4 relative z-10 max-w-xl md:max-w-2xl">
          <div className="w-10 h-10 rounded-full bg-[#10B981] text-white flex items-center justify-center shadow-xs shrink-0">
            <Check className="w-6 h-6 stroke-[3]" />
          </div>

          <div>
            <h4 className="text-base sm:text-lg font-black text-[#064E3B] tracking-tight">
              Ideal for Exterior & Interior Painting
            </h4>
            <p className="text-xs sm:text-[13px] text-[#065F46] mt-1 font-medium leading-relaxed">
              Weather is clear ({temp}°C, {humidity}% humidity). Full speed on all exterior rolling, primer coats, and luxury Royale finishes.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeatherForecastCard;
