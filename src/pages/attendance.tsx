import React, { useEffect, useState } from "react";
import Layout from "@/components/Layout";
import { useFarm } from "@/context/FarmContext";
import axios from "axios";
import Swal from "sweetalert2";
import { ChevronLeft, ChevronRight } from "lucide-react";

const STATUS_OPTIONS = [
  { label: "P", value: "full_day" },
  { label: "H", value: "half_day" },
  { label: "A", value: "absent" },
  { label: "Q", value: "quarter" },
];

const statusColors: Record<string, string> = {
  full_day: "bg-green-500 text-white",
  half_day: "bg-[#ffff00] text-black",
  absent: "bg-red-500 text-white",
  quarter: "bg-[#ed7d31] text-white",
  Pending: "bg-gray-200 text-gray-800",
};

const generateDateRange = (startDate: Date, endDate: Date) => {
  const dateRange: Date[] = [];
  let currentDate = new Date(startDate);

  while (currentDate <= endDate) {
    dateRange.push(new Date(currentDate));
    currentDate.setDate(currentDate.getDate() + 1);
  }

  return dateRange;
};

const formatDate = (date: Date) => date.toISOString().split("T")[0];

const AttendanceGrid = () => {
  const { selectedFarm } = useFarm();
  const [employees, setEmployees] = useState<any[]>([]);
  const [attendanceMap, setAttendanceMap] = useState<Record<string, Record<string, string>>>({});
  const today = new Date().toISOString().split("T")[0];
  
  // Initialize with last 10 days ending today
  const [startDate, setStartDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() - 9); // 10 days including today
    return date.toISOString().split("T")[0];
  });
  const [endDate, setEndDate] = useState(today);
  
  const API_URL = process.env.NEXT_PUBLIC_API_URL || '';
  const token = typeof window !== 'undefined' ? localStorage.getItem("authToken") : null;

  const dateRange = generateDateRange(new Date(startDate), new Date(endDate));

  useEffect(() => {
    const fetchEmployees = async () => {
      if (!token || !selectedFarm) return;
      try {
        const userRes = await axios.get(`${API_URL}/farms/${selectedFarm.id}/users/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setEmployees(userRes.data || []);
      } catch (err) {
        console.error("Failed to fetch users:", err);
      }
    };

    const fetchAttendance = async () => {
      if (!token || !selectedFarm) return;
      try {
        const attendanceRes = await axios.get(`${API_URL}/attendances/?farm_id=${selectedFarm.id}&start_date=${startDate}&end_date=${endDate}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const attendanceData = attendanceRes.data || [];
        const map: Record<string, Record<string, string>> = {};
        attendanceData.forEach((entry: any) => {
          const date = entry.date;
          const userId = entry.farm_user;
          if (!map[userId]) map[userId] = {};
          map[userId][date] = entry.attendance_type;
        });
        setAttendanceMap(map);
      } catch (err) {
        console.error("Failed to fetch attendance:", err);
      }
    };

    fetchEmployees();
    fetchAttendance();
  }, [selectedFarm, startDate, endDate]);

  const updateAttendance = async (userId: number, date: string, status: string) => {
    // Check if date is in the future
    if (date > today) {
      Swal.fire({
        icon: 'warning',
        title: 'Invalid Date',
        text: 'Cannot mark attendance for future dates.',
        confirmButtonColor: '#3085d6',
      });
      return;
    }

    try {
      await axios.post(`${API_URL}/attendances/`, {
        farm_user: userId,
        date,
        attendance_type: status,
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setAttendanceMap(prev => ({
        ...prev,
        [userId]: { ...(prev[userId] || {}), [date]: status },
      }));
    } catch (err) {
      console.error("Failed to update attendance:", err);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to update attendance. Please try again.',
        confirmButtonColor: '#3085d6',
      });
    }
  };

  // Updated function to handle start date change and auto-set end date
  const handleStartDateChange = (newStartDate: string) => {
    if (newStartDate > today) {
      Swal.fire({
        icon: 'warning',
        title: 'Invalid Start Date',
        text: 'Start date cannot be in the future.',
        confirmButtonColor: '#3085d6',
      });
      return;
    }

    const start = new Date(newStartDate);
    const end = new Date(start);
    end.setDate(start.getDate() + 9); // Add 9 days to get 10 days total

    // If end date goes beyond today, set it to today
    const calculatedEndDate = formatDate(end);
    const finalEndDate = calculatedEndDate > today ? today : calculatedEndDate;

    setStartDate(newStartDate);
    setEndDate(finalEndDate);
  };

  // Arrow navigation functions
  const goToPrevious10Days = () => {
    const currentStart = new Date(startDate);
    const newStart = new Date(currentStart);
    newStart.setDate(currentStart.getDate() - 10);
    
    const newEnd = new Date(newStart);
    newEnd.setDate(newStart.getDate() + 9);

    setStartDate(formatDate(newStart));
    setEndDate(formatDate(newEnd));
  };

  const goToNext10Days = () => {
    const currentStart = new Date(startDate);
    const newStart = new Date(currentStart);
    newStart.setDate(currentStart.getDate() + 10);
    
    // Don't allow start date in the future
    if (formatDate(newStart) > today) {
      Swal.fire({
        icon: 'warning',
        title: 'Cannot Navigate Forward',
        text: 'Cannot select future dates.',
        confirmButtonColor: '#3085d6',
      });
      return;
    }

    const newEnd = new Date(newStart);
    newEnd.setDate(newStart.getDate() + 9);

    // If end date goes beyond today, set it to today
    const calculatedEndDate = formatDate(newEnd);
    const finalEndDate = calculatedEndDate > today ? today : calculatedEndDate;

    setStartDate(formatDate(newStart));
    setEndDate(finalEndDate);
  };

  const setLast10Days = () => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - 9);
    setStartDate(start.toISOString().split("T")[0]);
    setEndDate(end.toISOString().split("T")[0]);
  };

  const setLast7Days = () => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - 6);
    setStartDate(start.toISOString().split("T")[0]);
    setEndDate(end.toISOString().split("T")[0]);
  };

  // Check if currently showing last 10 days
  const isLast10DaysActive = () => {
    const todayDate = new Date();
    const tenDaysAgo = new Date();
    tenDaysAgo.setDate(todayDate.getDate() - 9);
    return startDate === tenDaysAgo.toISOString().split("T")[0] && endDate === todayDate.toISOString().split("T")[0];
  };

  // Check if currently showing last 7 days
  const isLast7DaysActive = () => {
    const todayDate = new Date();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(todayDate.getDate() - 6);
    return startDate === sevenDaysAgo.toISOString().split("T")[0] && endDate === todayDate.toISOString().split("T")[0];
  };

  const isDateInFuture = (date: Date) => {
    return formatDate(date) > today;
  };

  // Check if we can go to next period
  const canGoNext = () => {
    const currentStart = new Date(startDate);
    const nextStart = new Date(currentStart);
    nextStart.setDate(currentStart.getDate() + 10);
    return formatDate(nextStart) <= today;
  };

  return (
    <Layout title="Attendance Sheet">
      <div className="p-4">
        {/* Compact Header */}
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-bold text-gray-800">Attendance Management</h1>
        </div>

        {/* Compact Date Range Filter */}
        <div className="bg-gray-50 p-3 rounded-lg mb-4 border">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-700 font-medium">Start Date:</label>
              <input
                type="date"
                value={startDate}
                max={today}
                onChange={(e) => handleStartDateChange(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-1 text-sm"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-700 font-medium">End Date:</label>
              <input
                type="date"
                value={endDate}
                disabled
                className="border border-gray-300 rounded-md px-3 py-1 text-sm bg-gray-100 cursor-not-allowed"
              />
              <span className="text-xs text-gray-500">(Auto-calculated)</span>
            </div>
            
            <div className="flex gap-2">
              {!isLast7DaysActive() && (
                <button
                  onClick={setLast7Days}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm"
                >
                  Last 7 Days
                </button>
              )}
              {!isLast10DaysActive() && (
                <button
                  onClick={setLast10Days}
                  className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm"
                >
                  Last 10 Days
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Legend and Navigation in same row */}
        <div className="flex justify-between items-center mb-4">
          {/* Legend */}
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-2">Legend:</h3>
            <div className="flex flex-wrap gap-3 text-xs">
              {STATUS_OPTIONS.map((status) => (
                <div key={status.value} className="flex items-center gap-1">
                  <span className={`px-2 py-1 rounded ${statusColors[status.value]}`}>
                    {status.label}
                  </span>
                  <span className="text-gray-600">
                    {status.value == "full_day"? "Present" : status.value == "half_day" ? "Half Day" : status.value == "quarter" ? "Quart Day" : "Absent"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Results Summary */}
        <div className="flex justify-between items-center">
          <div className="mb-4 text-sm text-gray-600">
            Showing attendance for {employees.length} employees
          </div>
          {/* Navigation Buttons */}
          <div className="flex items-center border border-gray-300 rounded">
            <button
              onClick={goToPrevious10Days}
              className="flex items-center gap-1 text-black px-3 py-1 rounded-md transition-colors text-sm hover:scale-110"
            >
              {"<<"}
            </button>
            
            <button
              onClick={goToNext10Days}
              disabled={!canGoNext()}
              className={`flex items-center gap-1 px-3 py-1 transition-colors text-sm hover:scale-110
                ${canGoNext() 
                  ? 'text-black' 
                  : 'bg-gray-200 text-gray-500 cursor-not-allowed'}`}
            >
              {">>"}
            </button>
          </div>
        </div>

        {/* Attendance Grid */}
        <div className="overflow-x-auto border border-gray-300 rounded-lg">
          <div className="grid grid-cols-[80px_180px_1fr] min-w-fit">
            {/* Left - ID Column */}
            <div className="border-r border-gray-300 bg-gray-50">
              <div className="p-2 font-bold border-b border-gray-300 h-10 flex items-center justify-center">
                ID
              </div>
              {employees.map((emp) => (
                <div key={emp.id} className="p-2 border-b border-gray-200 text-sm font-medium h-10 flex items-center justify-center">
                  #{emp.id}
                </div>
              ))}
            </div>

            {/* Middle - Employee Name Column */}
            <div className="border-r border-gray-300 bg-gray-50">
              <div className="p-2 font-bold border-b border-gray-300 h-10 flex items-center">
                Employee Name
              </div>
              {employees.map((emp) => (
                <div key={emp.id} className="p-2 border-b border-gray-200 text-sm font-medium h-10 flex items-center">
                  {emp?.user?.first_name} {emp?.user?.last_name}
                  <span className="ml-2 text-xs text-gray-500 capitalize">({emp.role})</span>
                </div>
              ))}
            </div>

            {/* Right - Dates Grid */}
            <div className="flex-1 overflow-x-auto">
              {/* Date Headers */}
              <div className="flex">
                {dateRange.map((date) => {
                  const formatted = formatDate(date);
                  const isToday = formatted === today;
                  const isFuture = isDateInFuture(date);
                  return (
                    <div 
                      key={formatted} 
                      className={`min-w-[70px] border-r border-gray-300 text-center text-xs font-semibold py-2 h-10 border-b-2 flex flex-col items-center justify-center
                        ${isToday ? 'bg-blue-100 border-blue-400' : 
                          isFuture ? 'bg-red-50 text-red-500' : 'bg-green-50'}`}
                    >
                      <div>
                        {date.getDate()} {date.toLocaleDateString('en-US', { month: 'short' })} {date.getFullYear().toString().slice(-2)}
                      </div>
                      <div className="text-[9px] opacity-75">
                        ({date.toLocaleDateString('en-US', { weekday: 'short' })})
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Attendance Cells */}
              <div className="flex">
                {dateRange.map((date) => {
                  const formatted = formatDate(date);
                  const isFuture = isDateInFuture(date);
                  return (
                    <div key={formatted} className="min-w-[70px] border-r border-gray-200">
                      {employees.map((emp) => {
                        const currentStatus = attendanceMap[emp.id]?.[formatted] || "Pending";
                        return (
                          <div key={emp.id} className="p-1 border-b border-gray-100 text-center h-10 flex items-center justify-center">
                            <select
                              value={currentStatus}
                              onChange={(e) => updateAttendance(emp.id, formatted, e.target.value)}
                              disabled={isFuture}
                              className={`w-full rounded px-1 py-1 text-xs cursor-pointer transition-colors
                                ${statusColors[currentStatus]} 
                                ${isFuture ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-90'}`}
                            >
                              <option value="Pending" disabled>--</option>
                              {STATUS_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* No Data Message */}
        {employees.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No employees found for the selected farm.
          </div>
        )}
      </div>
    </Layout>
  );
};

export default AttendanceGrid;
