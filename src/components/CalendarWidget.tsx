import { useEffect, useState } from "react";
import { Calendar } from "lucide-react";

export default function CalendarWidget() {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const monthNames = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ];

  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  const day = currentTime.getDate();
  const month = monthNames[currentTime.getMonth()];
  const year = currentTime.getFullYear();
  const dayName = dayNames[currentTime.getDay()];

  // Convert to 12-hour format
  const hours24 = currentTime.getHours();
  const hours12 = hours24 % 12 || 12;
  const ampm = hours24 >= 12 ? 'PM' : 'AM';
  const hours = hours12.toString().padStart(2, '0');
  const minutes = currentTime.getMinutes().toString().padStart(2, '0');
  const seconds = currentTime.getSeconds().toString().padStart(2, '0');

  return (
    <div className="bg-gradient-to-br from-emerald-50 to-white rounded-xl border-2 border-emerald-200 p-4 hover:border-emerald-300 hover:shadow-lg transition-all duration-300">
      {/* Calendar Display */}
      <div className="flex flex-col items-center justify-center space-y-2">
        {/* Day Display */}
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <p className="text-5xl font-bold text-emerald-600 leading-none">{day}</p>
            <div className="absolute -bottom-0.5 left-0 right-0 h-0.5 bg-emerald-300 rounded-full"></div>
          </div>
          <div className="flex flex-col justify-center">
            <p className="text-xs font-semibold text-emerald-700">{month} {year}</p>
            <p className="text-xs text-gray-600 font-medium">{dayName}</p>
          </div>
        </div>

        {/* Time Display */}
        <div className="w-full border-t border-emerald-100 pt-2">
          <div className="flex items-center justify-center gap-0.5 bg-white rounded-lg py-1.5 px-2 shadow-sm">
            <span className="text-2xl font-bold text-gray-800 tabular-nums">{hours}</span>
            <span className="text-2xl font-bold text-emerald-600 animate-pulse">:</span>
            <span className="text-2xl font-bold text-gray-800 tabular-nums">{minutes}</span>
            <span className="text-2xl font-bold text-emerald-600 animate-pulse">:</span>
            <span className="text-2xl font-bold text-gray-800 tabular-nums">{seconds}</span>
            <span className="text-sm font-bold text-emerald-600 ml-1.5 self-end mb-0.5">{ampm}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
