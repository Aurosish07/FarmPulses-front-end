import Layout from "@/components/Layout";
import { useState, useEffect, useCallback } from "react";
import { IoAddCircleOutline } from "react-icons/io5";
import axios from "axios";
import { useFarm } from "@/context/FarmContext";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, Trash2, Pencil, Filter, ChevronUp, ChevronDown, CheckSquare } from "lucide-react";
import Pagination from "@/components/Pagination";
import DownloadExcel from "@/components/DownloadExcel";
import Swal from "sweetalert2";
import DeleteModal from "@/components/DeleteModal/DeleteModal";
import Table, { TableColumn } from "@/components/Table";

interface Task {
  id: number;
  task: string;
  status: string;
  priority: string;
  due_date: string;
  assigned_to: any;
  remark: string;
  created_at: string;
  assigned_to_name: string;
  completed_at: string;
}

interface Employee {
  id: number;
  user: {
    first_name: string;
    last_name: string;
  };
  role: string;
}

type SortField = 'created_at' | 'task' | 'priority' | 'due_date' | 'assigned_to' | 'status' | 'completed_at';
type SortDirection = 'asc' | 'desc';

const Tasks = () => {
  const today = new Date().toISOString().split("T")[0];
  const getDateNineDaysAgo = () => {
    const today = new Date();
    const nineDaysAgo = new Date(today);
    nineDaysAgo.setDate(today.getDate() - 9);
    return nineDaysAgo.toISOString().split('T')[0];
  };

  const router = useRouter();
  const { selectedFarm }: any = useFarm();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const pageSize = 10;
  
  const API_URL = process.env.NEXT_PUBLIC_API_URL || '';
  const [viewType, setViewType] = useState("list");
  const [startDate, setStartDate] = useState(getDateNineDaysAgo());
  const [endDate, setEndDate] = useState(today);
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);
  
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [taskIdToDelete, setTaskIdToDelete] = useState<number | null>(null);

  // Sorting states
  const [sortField, setSortField] = useState<SortField>('due_date');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  // Filter states
  const [showFilters, setShowFilters] = useState(false);
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [assignedToFilter, setAssignedToFilter] = useState("");
  const [taskSearchQuery, setTaskSearchQuery] = useState("");

  const deleteTask = async () => {
    if (taskIdToDelete === null) return;

    const token = localStorage.getItem("authToken");
    try {
      await axios.delete(`${API_URL}/tasks/${taskIdToDelete}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      Swal.fire({
        icon: "success",
        title: "Deleted!",
        text: `Task deleted successfully.`,
        showConfirmButton: true,
        confirmButtonText: "OK"
      });

      setTaskIdToDelete(null);
      setIsDeleteModalOpen(false);
      // Refresh current page after deletion
      fetchTasks(currentPage);
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to delete task.",
        confirmButtonText: "OK"
      });
    }
  };

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        if (!selectedFarm) return;
        const accessToken = localStorage.getItem("authToken");
        const res = await axios.get(`${API_URL}/farms/${selectedFarm.id}/users/`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        setEmployees(res.data.map((e: any) => ({ ...e, user: e.user || {} })));
      } catch (err) {
        console.error("Error fetching employees:", err);
      }
    };
    fetchEmployees();
  }, [selectedFarm, viewType]);

  const fetchTasks = useCallback(async (page: number = 1) => {
    try {
      const token = localStorage.getItem("authToken");
      const res = await axios.get(`${API_URL}/tasks/`, {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          farm: selectedFarm?.id,
          start_date: startDate,
          end_date: endDate,
          page: page,
          page_size: pageSize,
          status: statusFilter || undefined,
          priority: priorityFilter || undefined,
          assigned_to: assignedToFilter || undefined,
          search: taskSearchQuery || undefined,
          ordering: sortDirection === 'desc' ? `-${sortField}` : sortField
        },
      });
      
      // Handle paginated response
      if (res.data.results) {
        const withNames = res.data.results.map((t: any) => {
          const emp = employees.find((e) => e.id === t.assigned_to);
          return {
            ...t,
            assigned_to_name: emp ? `${emp.user.first_name} ${emp.user.last_name}` : "N/A",
          };
        });
        setTasks(withNames);
        setTotalCount(res.data.count);
        setTotalPages(Math.ceil(res.data.count / pageSize));
      } else {
        // Fallback for non-paginated response
        const withNames = res.data.map((t: any) => {
          const emp = employees.find((e) => e.id === t.assigned_to);
          return {
            ...t,
            assigned_to_name: emp ? `${emp.user.first_name} ${emp.user.last_name}` : "N/A",
          };
        });
        setTasks(withNames);
        setTotalCount(withNames.length);
        setTotalPages(1);
      }
    } catch (err) {
      console.error("Error fetching tasks:", err);
      setTasks([]);
      setTotalCount(0);
      setTotalPages(0);
    }
  }, [selectedFarm?.id, startDate, endDate, pageSize, statusFilter, priorityFilter, assignedToFilter, taskSearchQuery, sortField, sortDirection, employees]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [startDate, endDate, statusFilter, priorityFilter, assignedToFilter, taskSearchQuery, sortField, sortDirection]);

  // Fetch tasks when page or filters change
  useEffect(() => {
    if (selectedFarm) {
      fetchTasks(currentPage);
    }
  }, [fetchTasks, currentPage]);

  // Set filtered tasks (no client-side filtering since it's done on server)
  useEffect(() => {
    setFilteredTasks(tasks);
  }, [tasks]);

  // Handle sort
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Get sort icon
  const getSortIcon = (field: SortField) => {
    if (sortField === field) {
      return sortDirection === 'asc' ? 
        <ChevronUp className="w-4 h-4 inline ml-1 text-green-600" /> : 
        <ChevronDown className="w-4 h-4 inline ml-1 text-green-600" />;
    }
    return <ChevronUp className="w-4 h-4 inline ml-1 text-gray-300" />;
  };

  // Pagination handler
  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const clearFilters = () => {
    setStatusFilter("");
    setPriorityFilter("");
    setAssignedToFilter("");
    setTaskSearchQuery("");
  };

  const getStatusDisplay = (status: string) => {
    const base = "inline-flex items-center gap-2";
    switch (status) {
      case "to_be_started":
        return (
          <div className={base}>
            <span className="inline-block w-3.5 h-3.5 rounded-full bg-red-500 border"></span>
            <span>To Be Started</span>
          </div>
        );
      case "wip":
        return (
          <div className={base}>
            <span className="inline-block w-3.5 h-3.5 rounded-full bg-yellow-300 border"></span>
            <span>WIP</span>
          </div>
        );
      case "completed":
        return (
          <div className={base}>
            <span className="inline-block w-3.5 h-3.5 rounded-full bg-green-500 border"></span>
            <span>Completed</span>
          </div>
        );
      default:
        return (
          <div className={base}>
            <span className="inline-block w-3.5 h-3.5 rounded-full bg-gray-400 border"></span>
            <span>{status}</span>
          </div>
        );
    }
  };

  const getRowClass = (index: number) =>
    index % 2 === 1 ? "bg-green-50 hover:bg-green-100" : "bg-white hover:bg-gray-50";

  const getAssignedToDisplay = (id: number) => {
    const emp = employees.find((e) => e.id === id);
    return emp ? `${emp.user.first_name} ${emp.user.last_name}` : "N/A";
  };

  const getPriorityDisplay = (priority: string) => {
    switch (priority) {
      case "low": return "Low";
      case "medium": return "Med";
      case "high": return "High";
      default: return priority;
    }
  };

  const staticStatuses = [
    { value: "to_be_started", label: "To Be Started" },
    { value: "wip", label: "WIP" },
    { value: "completed", label: "Completed" }
  ];

  const staticPriorities = [
    { value: "high", label: "High" },
    { value: "medium", label: "Med" },
    { value: "low", label: "Low" }
  ];

  // Define table columns
  const columns: TableColumn<Task>[] = [
    {
      key: 'created_at',
      header: 'Created On',
      sortable: true,
      render: (task) => new Date(task.created_at).toLocaleDateString("en-GB"),
      className: 'w-40'
    },
    {
      key: 'task',
      header: 'Task',
      sortable: true,
      render: (task) => task.task,
      className: 'max-w-[200px] truncate whitespace-nowrap overflow-hidden'
    },
    {
      key: 'priority',
      header: 'Priority',
      sortable: true,
      render: (task) => <span className="capitalize">{getPriorityDisplay(task.priority)}</span>,
      className: 'whitespace-nowrap'
    },
    {
      key: 'due_date',
      header: 'Due Date',
      sortable: true,
      render: (task) => new Date(task.due_date).toLocaleDateString("en-GB"),
      className: 'w-40'
    },
    {
      key: 'assigned_to',
      header: 'Assigned To',
      sortable: true,
      render: (task) => getAssignedToDisplay(task.assigned_to),
      className: 'whitespace-nowrap'
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (task) => getStatusDisplay(task.status),
      className: 'whitespace-nowrap'
    },
    {
      key: 'completed_at',
      header: 'Completed On',
      sortable: true,
      render: (task) => task.status === "completed" && task.completed_at
        ? new Date(task.completed_at).toLocaleDateString("en-GB")
        : '',
      className: 'w-40'
    }
  ];

  return (
    <Layout title="Tasks List">
      <div className="p-2 sm:p-4 md:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2 sm:gap-3">
            <CheckSquare className="text-green-600 w-6 h-6 sm:w-7 sm:h-7" />
            Task List
          </h1>
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            <DownloadExcel
              entity="tasks"
              filename="tasks_export"
              entityName="Tasks"
              additionalParams={{ farm: selectedFarm?.id }}
              showDateRange={true}
            />
          </div>
        </div>

        {/* Date Range Filters */}
        <div className="flex flex-col sm:flex-row flex-wrap items-start sm:items-center gap-2 sm:gap-4 mb-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 w-full sm:w-auto">
            <label className="text-sm text-gray-700 font-medium whitespace-nowrap">Start Date:</label>
            <input
              type="date"
              value={startDate}
              max={new Date().toLocaleDateString('en-CA')}
              onChange={(e) => {
                const newStart = e.target.value;
                if (newStart > endDate) {
                  Swal.fire({
                    icon: 'warning',
                    title: 'Invalid Date Range',
                    text: 'End Date should not be before Start Date.',
                    confirmButtonColor: '#3085d6',
                  });
                  setEndDate(newStart);
                }
                setStartDate(newStart);
              }}
              className="w-full sm:w-auto border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 w-full sm:w-auto">
            <label className="text-sm text-gray-700 font-medium whitespace-nowrap">End Date:</label>
            <input
              type="date"
              value={endDate}
              max={new Date().toLocaleDateString('en-CA')}
              onChange={(e) => {
                const newEnd = e.target.value;
                if (newEnd < startDate) {
                  Swal.fire({
                    icon: 'warning',
                    title: 'Invalid Date Range',
                    text: 'End Date should not be before Start Date.',
                    confirmButtonColor: '#3085d6',
                  });
                  setEndDate(startDate);
                } else {
                  setEndDate(newEnd);
                }
              }}
              className="w-full sm:w-auto border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
          </div>

          {/* Filter Toggle Button */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-green-700 hover:bg-green-800 text-white px-3 py-2 rounded-md text-sm"
          >
            <Filter className="w-4 h-4" />
            {showFilters ? "Hide Filters" : "Show Filters"}
          </button>
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <div className="bg-gray-50 p-4 rounded-lg mb-4 border">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
              {/* Task Search */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Search Task</label>
                <input
                  type="text"
                  placeholder="Search by task name or remark..."
                  value={taskSearchQuery}
                  onChange={(e) => setTaskSearchQuery(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                />
              </div>

              {/* Status Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                >
                  <option value="">All</option>
                  {staticStatuses.map(status => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Priority Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                >
                  <option value="">All</option>
                  {staticPriorities.map(priority => (
                    <option key={priority.value} value={priority.value}>
                      {priority.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Assigned To Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Assigned To</label>
                <select
                  value={assignedToFilter}
                  onChange={(e) => setAssignedToFilter(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                >
                  <option value="">All</option>
                  {employees.map(employee => (
                    <option key={employee.id} value={employee.id.toString()}>
                      {employee.user.first_name} {employee.user.last_name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Clear Filters Button */}
            <button
              onClick={clearFilters}
              className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-md text-sm"
            >
              Clear All Filters
            </button>
          </div>
        )}

        {/* Pagination */}
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalCount={totalCount}
          pageSize={pageSize}
          onPageChange={handlePageChange}
          itemName="tasks"
        />

        {/* Table */}
        <Table
          columns={columns}
          data={filteredTasks}
          loading={false}
          emptyMessage="No tasks found matching the current filters."
          headerTheme="green"
          sortField={sortField}
          sortDirection={sortDirection}
          onSort={handleSort}
          renderActions={(task) => (
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                onClick={() => router.push(`/tasks/${task.id}`)}
                className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded transition"
                title="View"
              >
                <Eye className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <button
                onClick={() => router.push(`/tasks/${task.id}/edit`)}
                className="text-green-600 hover:text-green-800 p-2 hover:bg-green-50 rounded transition"
                title="Edit"
              >
                <Pencil className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <button
                onClick={() => {
                  setTaskIdToDelete(task.id);
                  setIsDeleteModalOpen(true);
                }}
                className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded transition"
                title="Delete"
              >
                <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
          )}
        />

        {isDeleteModalOpen && taskIdToDelete !== null && (
          <DeleteModal
            isOpen={true}
            onClose={() => setIsDeleteModalOpen(false)}
            onDelete={deleteTask}
            message={`Do you really want to delete this Task?`}
          />
        )}
      </div>
    </Layout>
  );
};

export default Tasks;
