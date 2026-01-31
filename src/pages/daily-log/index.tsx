import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import Layout from '@/components/Layout';
import Swal from 'sweetalert2';
import { useFarm } from '@/context/FarmContext';
import DeleteModal from '@/components/DeleteModal/DeleteModal';
import Table, { TableColumn } from '@/components/Table';
import {
  Trash2,
  PlusCircle,
  Pencil,
  Eye,
  FileText
} from "lucide-react";
import Pagination from "@/components/Pagination";
import DownloadExcel from "@/components/DownloadExcel";

interface DailyLog {
  id: number;
  date: string;
  remark: string;
  attachments: any[];
  farm: number;
  created_at: string;
  updated_at: string;
  optional_field: string;
}

type SortField = 'date' | 'created_at';
type SortDirection = 'asc' | 'desc';

const DailyLogPage = () => {
  const [dailyLogs, setDailyLogs] = useState<DailyLog[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<DailyLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [todayLogExists, setTodayLogExists] = useState(false);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const pageSize = 10;
  
  const getDateNineDaysAgo = () => {
    const today = new Date();
    const nineDaysAgo = new Date(today);
    nineDaysAgo.setDate(today.getDate() - 9);
    return nineDaysAgo.toISOString().split('T')[0];
  };

  const [startDate, setStartDate] = useState(getDateNineDaysAgo());
  const [endDate, setEndDate] = useState(new Date().toISOString().slice(0, 10));
  const [logToDelete, setLogToDelete] = useState<number | null>(null);

  // Sorting states
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  const API_URL = process.env.NEXT_PUBLIC_API_URL || '';
  const { selectedFarm } = useFarm();

  // Check if today's log exists
  const checkTodayLog = useCallback(async () => {
    const token = localStorage.getItem("authToken");
    if (!token || !selectedFarm) return;

    const today = new Date().toISOString().slice(0, 10);

    try {
      const response = await axios.get(`${API_URL}/farms/${selectedFarm.id}/dailylogs/`, {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          start_date: today,
          end_date: today
        }
      });

      const hasToday = response.data.results && response.data.results.length > 0;
      setTodayLogExists(hasToday);
    } catch (err) {
      console.error('Error checking today log:', err);
      setTodayLogExists(false);
    }
  }, [selectedFarm, API_URL]);

  const fetchLogs = useCallback(async (page: number = 1) => {
    const token = localStorage.getItem("authToken");
    if (!token || !selectedFarm) return;

    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/farms/${selectedFarm.id}/dailylogs/`, {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          start_date: startDate,
          end_date: endDate,
          page: page,
          page_size: pageSize,
          ordering: sortDirection === 'desc' ? `-${sortField}` : sortField
        }
      });
      
      // Handle both paginated and non-paginated responses
      if (response.data.results) {
        setDailyLogs(response.data.results);
        setTotalCount(response.data.count);
        setTotalPages(Math.ceil(response.data.count / pageSize));
      } else {
        const allLogs = response.data;
        const filtered = allLogs.filter((log: DailyLog) => {
          const logDate = new Date(log.date).toISOString().split('T')[0];
          return (!startDate || startDate <= logDate) && (!endDate || endDate >= logDate);
        });
        
        // Manual pagination for non-paginated API
        const startIndex = (page - 1) * pageSize;
        const endIndex = startIndex + pageSize;
        const paginatedLogs = filtered.slice(startIndex, endIndex);
        
        setDailyLogs(paginatedLogs);
        setTotalCount(filtered.length);
        setTotalPages(Math.ceil(filtered.length / pageSize));
      }
      
      setError(null);
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || "Failed to fetch logs.";
      setError(errorMsg);
      setDailyLogs([]);
      setTotalCount(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  }, [selectedFarm, startDate, endDate, pageSize, sortField, sortDirection, API_URL]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [startDate, endDate, sortField, sortDirection]);

  // Check today's log on mount and after delete
  useEffect(() => {
    checkTodayLog();
  }, [checkTodayLog, dailyLogs]);

  // Fetch logs when page or filters change
  useEffect(() => {
    fetchLogs(currentPage);
  }, [fetchLogs, currentPage]);

  // Set filtered logs (no client-side sorting since it's done on server)
  useEffect(() => {
    setFilteredLogs(dailyLogs);
  }, [dailyLogs]);

  // Handle sort
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleDeleteLog = async () => {
    if (logToDelete === null) {
      setLogToDelete(null);
      return;
    }
    
    const log = filteredLogs.find((l) => l.id === logToDelete);
    const logDate = log ? new Date(log.date).toLocaleDateString("en-GB", {
      day: 'numeric', month: 'short', year: 'numeric'
    }) : '';

    const token = localStorage.getItem("authToken");
    if (!token || !selectedFarm) {
      setError('Auth token missing.');
      setLogToDelete(null);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Auth token missing.',
        showConfirmButton: true,
        confirmButtonText: 'OK'
      });
      return;
    }

    try {
      setLoading(true);
      const response = await axios.delete(`${API_URL}/farms/${selectedFarm.id}/dailylogs/${logToDelete}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.status === 204) {
        Swal.fire({
          icon: 'success',
          title: 'Deleted!',
          text: `Daily Log dated ${logDate} is deleted successfully.`,
          showConfirmButton: true,
          confirmButtonText: 'OK'
        });
        setLogToDelete(null);
        // Refresh current page after deletion
        fetchLogs(currentPage);
      } else {
        throw new Error('Failed to delete daily log.');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to delete daily log.');
      setLogToDelete(null);
    } finally {
      setLoading(false);
    }
  };

  // Pagination handler
  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Define table columns
  const columns: TableColumn<DailyLog>[] = [
    {
      key: 'date',
      header: 'Date',
      sortable: true,
      render: (log) => new Date(log.date).toLocaleDateString("en-GB"),
      className: 'w-40'
    },
    {
      key: 'attachments',
      header: 'No. of Attachments',
      render: (log) => (
        <span className="text-base font-semibold">
          {log.attachments?.length || 0}
        </span>
      )
    },
    {
      key: 'optional_field',
      header: 'OF',
      render: (log) => (
        <span className="flex gap-2 items-center">
          {log.optional_field
            ? log.optional_field.length > 40
              ? log.optional_field.slice(0, 40) + "…"
              : log.optional_field
            : '-'}
        </span>
      )
    }
  ];

  return (
    <Layout title="Daily Logs">
      <div className="p-2 sm:p-4 md:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2 sm:gap-3">
            <FileText className="text-green-600 w-6 h-6 sm:w-7 sm:h-7" />
            Daily Log List
          </h1>
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            <DownloadExcel
              entity="daily-logs"
              filename="daily_logs_export"
              entityName="Daily Logs"
              additionalParams={{ farm_id: selectedFarm?.id }}
              showDateRange={true}
            />
          </div>
        </div>

        {/* Filters section */}
        <div className="flex flex-col sm:flex-row flex-wrap items-start sm:items-center gap-2 sm:gap-4 mb-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 w-full sm:w-auto">
            <label className="text-sm text-gray-700 font-medium whitespace-nowrap">
              Start Date:
            </label>
            <input
              type="date"
              value={startDate}
              max={new Date().toLocaleDateString('en-CA')}
              onChange={(e) => {
                const selected = e.target.value;
                if (new Date(selected) > new Date(endDate)) {
                  Swal.fire({
                    icon: 'warning',
                    title: 'Invalid Date Range',
                    text: 'Start Date should not be after End Date.',
                    confirmButtonColor: '#3085d6',
                  });
                } else {
                  setStartDate(selected);
                }
              }}
              className="w-full sm:w-auto border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 w-full sm:w-auto">
            <label className="text-sm text-gray-700 font-medium whitespace-nowrap">
              End Date:
            </label>
            <input
              type="date"
              value={endDate}
              max={new Date().toLocaleDateString('en-CA')}
              onChange={(e) => {
                const selected = e.target.value;
                if (new Date(selected) < new Date(startDate)) {
                  Swal.fire({
                    icon: 'warning',
                    title: 'Invalid Date Range',
                    text: 'End Date should not be before Start Date.',
                    confirmButtonColor: '#3085d6',
                  });
                } else {
                  setEndDate(selected);
                }
              }}
              className="w-full sm:w-auto border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
        </div>

        {/* Pagination */}
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalCount={totalCount}
          pageSize={pageSize}
          onPageChange={handlePageChange}
          itemName="logs"
        />

        {/* Table */}
        <Table
          columns={columns}
          data={filteredLogs}
          loading={loading}
          error={error}
          emptyMessage="No logs found for the selected date range."
          headerTheme="green"
          sortField={sortField}
          sortDirection={sortDirection}
          onSort={handleSort}
          renderActions={(log) => (
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                onClick={() => window.location.href = `/daily-log/${log.id}`}
                title="View"
                className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded transition"
              >
                <Eye className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <button
                onClick={() => window.location.href = `/daily-log/${log.id}/edit`}
                title="Edit"
                className="text-green-600 hover:text-green-800 p-2 hover:bg-green-50 rounded transition"
              >
                <Pencil className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <button
                onClick={() => setLogToDelete(log.id)}
                title="Delete"
                className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded transition"
              >
                <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
          )}
        />

        {logToDelete !== null && (
          <DeleteModal
            isOpen={true}
            onClose={() => setLogToDelete(null)}
            onDelete={handleDeleteLog}
            message="Do you really want to delete this Log?"
          />
        )}
      </div>
    </Layout>
  );
};

export default DailyLogPage;
