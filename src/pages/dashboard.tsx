  // Helper to format date as '12 Oct 2025'
  function formatDateDMY(dateStr?: string) {
    if (!dateStr) return "-";
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr; // fallback if invalid
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).replace(/ /g, ' ');
  }
import { useFarm } from "@/context/FarmContext";
import Layout from "@/components/Layout";
import { useEffect, useState } from "react";
import axios from "axios";
import {
  CloudSun, Droplets, Users, Sprout, Activity, CheckCircle2, AlertCircle, Cloud, CloudRain, CloudSnow, Wind
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/router";
import CalendarWidget from "@/components/CalendarWidget";

interface DashboardStats {
  total_staff: number;
  total_plants: number;
}

interface RecentActivity {
  date: string;
  activity: string;
}

interface RecentTask {
  task: string;
  priority: string;
  status: string;
  due_date: string;
}

interface MaintenanceInfo {
  last_date: string;
  next_date: string;
}

interface DashboardData {
  stats: DashboardStats;
  recent_activities: RecentActivity[];
  recent_tasks: RecentTask[];
  maintenance: {
    cctv: MaintenanceInfo;
    borewell: MaintenanceInfo;
    water_tank: MaintenanceInfo;
    electricity: MaintenanceInfo;
  };
}

interface WeatherData {
  temp: number;
  feels_like: number;
  humidity: number;
  wind_speed: number;
  precipitation: number;
  weather_code: number;
  city: string;
  is_day: boolean;
}

export default function Dashboard() {
  const { selectedFarm } = useFarm();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "";

  useEffect(() => {
    const fetchData = async () => {
      console.log(selectedFarm);
      if (!selectedFarm?.id) return;

      setLoading(true);
      setError(null);

      try {
        const token = localStorage.getItem("authToken");
        const response = await axios.get(`${API_URL}/api/dashboard/${selectedFarm.id}/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setDashboardData(response.data);
      } catch (err: any) {
        setError(err.response?.data?.error || "Failed to fetch dashboard data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedFarm?.id, API_URL]);

  // Fetch weather data using Open-Meteo API (free, no key required)
  useEffect(() => {
    const fetchWeather = async () => {
      try {
        // Use farm coordinates or default to a location in India
        const lat = selectedFarm?.latitude || 20.2961;
        const lon = selectedFarm?.longitude || 85.8245;

        // Open-Meteo API - completely free, no API key needed
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,is_day&timezone=auto`;

        const response = await axios.get(url);
        const current = response.data.current;

        // Reverse geocoding to get location name from coordinates
        let locationName = selectedFarm?.location || "Loading...";

        if (selectedFarm?.latitude && selectedFarm?.longitude) {
          try {
            const geoResponse = await axios.get(
              `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${selectedFarm.latitude}&longitude=${selectedFarm.longitude}&localityLanguage=en`
            );
            locationName = geoResponse.data.locality || geoResponse.data.city || geoResponse.data.principalSubdivision || selectedFarm?.location || "Unknown Location";
          } catch (geoErr) {
            console.log("Geocoding failed, using farm location:", geoErr);
          }
        }

        setWeatherData({
          temp: Math.round(current.temperature_2m),
          feels_like: Math.round(current.apparent_temperature),
          humidity: current.relative_humidity_2m,
          wind_speed: current.wind_speed_10m,
          precipitation: current.precipitation,
          weather_code: current.weather_code,
          city: locationName,
          is_day: current.is_day === 1,
        });
      } catch (err) {
        console.error("Failed to fetch weather data:", err);
        setWeatherData(null);
      }
    };

    fetchWeather();
    // Refresh weather every 10 minutes
    const interval = setInterval(fetchWeather, 600000);
    return () => clearInterval(interval);
  }, [selectedFarm?.location, selectedFarm?.latitude, selectedFarm?.longitude]);


  if (loading)
    return (
      <Layout title="Dashboard">
        <div className="min-h-screen flex justify-center items-center bg-gray-50">
          <div className="text-center">
            <div className="relative">
              <div className="animate-spin rounded-full h-12 w-12 border-2 border-gray-200 mx-auto"></div>
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-gray-900 absolute top-0 left-1/2 transform -translate-x-1/2"></div>
            </div>
            <p className="mt-4 text-gray-600 text-sm">Loading dashboard...</p>
          </div>
        </div>
      </Layout>
    );

  if (error)
    return (
      <Layout title="Dashboard">
        <div className="p-8">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-red-900">Error Loading Dashboard</h3>
                <p className="mt-1 text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );

  // WMO Weather interpretation codes for Open-Meteo
  const getWeatherInfo = (code: number, isDay: boolean) => {
    const weatherMap: { [key: number]: { desc: string; iconClass: string; gradient: string } } = {
      0: { desc: isDay ? "Clear sky" : "Clear night", iconClass: "sun", gradient: "from-amber-400 to-orange-500" },
      1: { desc: "Mainly clear", iconClass: "sun", gradient: "from-yellow-400 to-amber-500" },
      2: { desc: "Partly cloudy", iconClass: "cloud", gradient: "from-blue-400 to-cyan-500" },
      3: { desc: "Overcast", iconClass: "cloud", gradient: "from-gray-400 to-gray-500" },
      45: { desc: "Foggy", iconClass: "cloud", gradient: "from-gray-300 to-gray-400" },
      48: { desc: "Foggy", iconClass: "cloud", gradient: "from-gray-300 to-gray-400" },
      51: { desc: "Light drizzle", iconClass: "rain", gradient: "from-blue-400 to-blue-600" },
      53: { desc: "Moderate drizzle", iconClass: "rain", gradient: "from-blue-500 to-blue-700" },
      55: { desc: "Dense drizzle", iconClass: "rain", gradient: "from-blue-600 to-blue-800" },
      61: { desc: "Slight rain", iconClass: "rain", gradient: "from-blue-500 to-indigo-600" },
      63: { desc: "Moderate rain", iconClass: "rain", gradient: "from-blue-600 to-indigo-700" },
      65: { desc: "Heavy rain", iconClass: "rain", gradient: "from-blue-700 to-indigo-800" },
      71: { desc: "Slight snow", iconClass: "snow", gradient: "from-cyan-300 to-blue-400" },
      73: { desc: "Moderate snow", iconClass: "snow", gradient: "from-cyan-400 to-blue-500" },
      75: { desc: "Heavy snow", iconClass: "snow", gradient: "from-cyan-500 to-blue-600" },
      80: { desc: "Slight rain showers", iconClass: "rain", gradient: "from-blue-400 to-blue-600" },
      81: { desc: "Moderate rain showers", iconClass: "rain", gradient: "from-blue-500 to-blue-700" },
      82: { desc: "Violent rain showers", iconClass: "rain", gradient: "from-blue-600 to-indigo-800" },
      95: { desc: "Thunderstorm", iconClass: "rain", gradient: "from-purple-600 to-indigo-800" },
      96: { desc: "Thunderstorm with hail", iconClass: "rain", gradient: "from-purple-700 to-indigo-900" },
      99: { desc: "Thunderstorm with hail", iconClass: "rain", gradient: "from-purple-700 to-indigo-900" },
    };

    return weatherMap[code] || { desc: "Unknown", iconClass: "cloud", gradient: "from-gray-400 to-gray-500" };
  };

  const renderWeatherIcon = (iconClass: string) => {
    switch (iconClass) {
      case "sun":
        return <CloudSun className="w-12 h-12" />;
      case "rain":
        return <CloudRain className="w-12 h-12" />;
      case "snow":
        return <CloudSnow className="w-12 h-12" />;
      default:
        return <Cloud className="w-12 h-12" />;
    }
  };

  return (
    <Layout title="Dashboard">
      <div className="min-h-screen bg-gray-50 p-6 space-y-6">

        {/* Header Section with Weather - Clean and Minimal */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left: Welcome Section */}
          <div className="lg:col-span-1 bg-gradient-to-br from-blue-50 to-white rounded-xl border-2 border-blue-200 p-4 hover:border-blue-300 hover:shadow-lg transition-all duration-300">
            <div className="space-y-3">
              <div>
                <h1 className="text-2xl font-semibold text-gray-900 mb-1">
                  {selectedFarm?.name || "Your Farm"}
                </h1>
                <p className="text-xs text-gray-500">
                  {selectedFarm?.city}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <div className="flex items-center gap-2 bg-blue-50 px-2.5 py-1.5 rounded-lg border border-blue-200 shadow-sm">
                  <Users className="w-4 h-4 text-blue-600" />
                  <span className="text-xs font-medium text-gray-700">
                    {dashboardData?.stats.total_staff ?? 0} Staff
                  </span>
                </div>
                <div className="flex items-center gap-2 bg-emerald-50 px-2.5 py-1.5 rounded-lg border border-emerald-200 shadow-sm">
                  <Sprout className="w-4 h-4 text-emerald-600" />
                  <span className="text-xs font-medium text-gray-700">
                    {dashboardData?.stats.total_plants ?? 0} Plants
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Calendar Widget */}
          <div className="lg:col-span-1">
            <CalendarWidget />
          </div>

          {/* Right: Weather Widget - Horizontal Design */}
          <div className="lg:col-span-2">
            {weatherData ? (
              (() => {
                const weather = getWeatherInfo(weatherData.weather_code, weatherData.is_day);
                return (
                  <div className={`relative overflow-hidden bg-gradient-to-r ${weather.gradient} rounded-xl p-5 text-white shadow-lg h-full`}>
                    {/* Decorative background elements */}
                    <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20"></div>
                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full -ml-16 -mb-16"></div>

                    <div className="relative flex items-center justify-between gap-6 h-full">
                      {/* Left: Location and Temperature */}
                      <div className="flex items-center gap-6">
                        <div className="text-white/90">
                          {renderWeatherIcon(weather.iconClass)}
                        </div>
                        <div>
                          <p className="text-white/90 text-sm mb-1">{weather.desc}</p>
                          <p className="text-white/80 text-xs font-medium mb-2">{weatherData.city}</p>
                          <div className="flex items-baseline gap-2">
                            <p className="text-4xl font-bold text-white">{weatherData.temp}°</p>
                            <span className="text-white/70 text-sm">Feels like {weatherData.feels_like}°C</span>
                          </div>
                        </div>
                      </div>

                      {/* Right: Weather Details */}
                      <div className="flex gap-8">
                        <div className="text-center">
                          <Droplets className="w-5 h-5 mx-auto mb-1.5 text-white/80" />
                          <p className="text-xs text-white/70 mb-1">Humidity</p>
                          <p className="text-lg font-semibold text-white">{weatherData.humidity}%</p>
                        </div>
                        <div className="text-center">
                          <Wind className="w-5 h-5 mx-auto mb-1.5 text-white/80" />
                          <p className="text-xs text-white/70 mb-1">Wind</p>
                          <p className="text-lg font-semibold text-white">{weatherData.wind_speed} km/h</p>
                        </div>
                        <div className="text-center">
                          <CloudRain className="w-5 h-5 mx-auto mb-1.5 text-white/80" />
                          <p className="text-xs text-white/70 mb-1">Rain</p>
                          <p className="text-lg font-semibold text-white">{weatherData.precipitation} mm</p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()
            ) : (
              <div className="bg-gray-50 rounded-lg border border-gray-200 p-5 h-full flex items-center">
                <div className="flex items-center gap-3">
                  <CloudSun className="w-8 h-8 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Weather data unavailable</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      Add location to farm details
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Activities & Tasks Section - Clean Design */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Recent Activities */}
          <div className="bg-white rounded-lg border border-emerald-200 overflow-hidden">
            <div className="border-b border-emerald-100 bg-emerald-50/50 p-5">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <Activity className="w-5 h-5 text-emerald-600" />
                    Recent Activities
                  </h2>
                  <p className="text-xs text-gray-500 mt-1">Latest farm operations</p>
                </div>
                <button className="text-sm text-emerald-600 hover:text-emerald-700 font-medium px-3 py-1.5 rounded-md hover:bg-emerald-50 transition-colors" onClick={()=>router.push("/activity")}>
                  View All
                </button>
              </div>
            </div>
            <div className="p-5">
              {(() => {
                const activities = dashboardData?.recent_activities || [];
                const filledData = [...activities];

                // Fill with empty rows to make exactly 5 rows
                while (filledData.length < 5) {
                  filledData.push({ date: '', activity: '' });
                }

                return (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-emerald-50 border-b border-emerald-100">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">Date</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">Activity</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filledData.slice(0, 5).map((item, index) => (
                          <tr
                            key={index}
                            className={`border-b border-gray-100 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}
                          >
                            <td className="px-4 py-3">
                              {item.date ? (
                                <span className="text-sm font-medium text-gray-700">{formatDateDMY(item.date)}</span>
                              ) : (
                                <span className="text-sm text-gray-300">-</span>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              {item.activity ? (
                                <span className="text-sm text-gray-800">{item.activity}</span>
                              ) : (
                                <span className="text-sm text-gray-300">-</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              })()}
            </div>
          </div>

          {/* Recent Tasks */}
          <div className="bg-white rounded-lg border border-blue-200 overflow-hidden">
            <div className="border-b border-blue-100 bg-blue-50/50 p-5">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-blue-600" />
                    Recent Tasks
                  </h2>
                  <p className="text-xs text-gray-500 mt-1">Task progress overview</p>
                </div>
                <button className="text-sm text-blue-600 hover:text-blue-700 font-medium px-3 py-1.5 rounded-md hover:bg-blue-50 transition-colors" onClick={()=>router.push("/tasks")}>
                  View All
                </button>
              </div>
            </div>
            <div className="p-5">
              {(() => {
                const tasks = dashboardData?.recent_tasks || [];
                const filledData = [...tasks];

                // Fill with empty rows to make exactly 5 rows
                while (filledData.length < 5) {
                  filledData.push({ task: '', priority: '', status: '', due_date: '' });
                }

                return (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-blue-50 border-b border-blue-100">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">Task</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">Priority</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filledData.slice(0, 5).map((item, index) => (
                          <tr
                            key={index}
                            className={`border-b border-gray-100 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}
                          >
                            <td className="px-4 py-3">
                              {item.task ? (
                                <span className="text-sm font-medium text-gray-800">{item.task}</span>
                              ) : (
                                <span className="text-sm text-gray-300">-</span>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              {item.priority ? (
                                <span
                                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
                                    item.priority === "High"
                                      ? "bg-rose-100 text-rose-700"
                                      : item.priority === "Medium"
                                      ? "bg-amber-100 text-amber-700"
                                      : "bg-emerald-100 text-emerald-700"
                                  }`}
                                >
                                  {item.priority}
                                </span>
                              ) : (
                                <span className="text-sm text-gray-300">-</span>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              {item.status ? (
                                <span
                                  className={`inline-flex items-center gap-1 font-semibold text-sm ${
                                    item.status === "Completed"
                                      ? "text-emerald-600"
                                      : item.status === "In Progress"
                                      ? "text-blue-600"
                                      : "text-gray-500"
                                  }`}
                                >
                                  {item.status === "Completed" && <CheckCircle2 className="w-4 h-4" />}
                                  {item.status === "In Progress" && <Activity className="w-4 h-4" />}
                                  {item.status}
                                </span>
                              ) : (
                                <span className="text-sm text-gray-300">-</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>

        {/* Maintenance & Info Cards - Clean Grid */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Maintenance & Services
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Alphabetically sorted: Borewell, CCTV, Electricity, Water Tank */}

            <div className="bg-white rounded-lg border border-cyan-200 p-5 hover:border-cyan-300 transition-colors">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-cyan-50 rounded-lg">
                  <Image src="/images/WATER TANK D1.svg" alt="Borewell" width={28} height={28} />
                </div>
                <h4 className="text-sm font-medium text-gray-900">Borewell</h4>
              </div>
              <div className="space-y-2">
                <div>
                  <p className="text-xs text-gray-500">Last Maintenance</p>
                  <p className="text-sm font-medium text-gray-700">
                    {formatDateDMY(dashboardData?.maintenance?.borewell?.last_date)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Next Due On</p>
                  <p className="text-sm font-medium text-cyan-700">
                    {formatDateDMY(dashboardData?.maintenance?.borewell?.next_date)}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-violet-200 p-5 hover:border-violet-300 transition-colors">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-violet-50 rounded-lg">
                  <Image src="/images/CCTV D1.svg" alt="CCTV" width={28} height={28} />
                </div>
                <h4 className="text-sm font-medium text-gray-900">CCTV</h4>
              </div>
              <div className="space-y-2">
                <div>
                  <p className="text-xs text-gray-500">Last Maintenance</p>
                  <p className="text-sm font-medium text-gray-700">
                    {formatDateDMY(dashboardData?.maintenance?.cctv?.last_date)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Next Due On</p>
                  <p className="text-sm font-medium text-violet-700">
                    {formatDateDMY(dashboardData?.maintenance?.cctv?.next_date)}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-orange-200 p-5 hover:border-orange-300 transition-colors">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-orange-50 rounded-lg">
                  <Image src="/images/ELECTRICITY D1.svg" alt="Electricity" width={28} height={28} />
                </div>
                <h4 className="text-sm font-medium text-gray-900">Electricity</h4>
              </div>
              <div className="space-y-2">
                <div>
                  <p className="text-xs text-gray-500">Last Payment</p>
                  <p className="text-sm font-medium text-gray-700">
                    {formatDateDMY(dashboardData?.maintenance?.electricity?.last_date)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Next Due On</p>
                  <p className="text-sm font-medium text-orange-700">
                    {formatDateDMY(dashboardData?.maintenance?.electricity?.next_date)}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-teal-200 p-5 hover:border-teal-300 transition-colors">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-teal-50 rounded-lg">
                  <Image src="/images/WATER TANK D1.svg" alt="Water Tank" width={28} height={28} />
                </div>
                <h4 className="text-sm font-medium text-gray-900">Water Tank</h4>
              </div>
              <div className="space-y-2">
                <div>
                  <p className="text-xs text-gray-500">Last Maintenance</p>
                  <p className="text-sm font-medium text-gray-700">
                    {formatDateDMY(dashboardData?.maintenance?.water_tank?.last_date)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Next Due On</p>
                  <p className="text-sm font-medium text-teal-700">
                    {formatDateDMY(dashboardData?.maintenance?.water_tank?.next_date)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

