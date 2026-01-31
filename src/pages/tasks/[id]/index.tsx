import Layout from "@/components/Layout";
import { useState, useEffect } from "react";
import axios from "axios";
import { useFarm } from "@/context/FarmContext";
import { useRouter } from 'next/router';
import Swal from "sweetalert2";
import { ArrowLeft, CheckCircle2, Clock, Calendar, User, AlertCircle, Edit, FileText } from "lucide-react";

interface Task {
  id: number;
  task: string;
  status: string;
  priority: string;
  due_date: string;
  assigned_to: number;
  remark: string;
  created_at?: string;
  completed_at?: string;
}

interface UserRole {
  id: number;
  user: {
    id: number;
    first_name: string;
    last_name: string;
  };
}

const TaskView = () => {
  const { selectedFarm }: any = useFarm();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<UserRole | null>(null);
  const router = useRouter();
  const { id } = router.query;

  const API_URL = process.env.NEXT_PUBLIC_API_URL || '';
  const token = localStorage.getItem("authToken");

  useEffect(() => {
    const fetchTask = async () => {
      if (!id) return;

      try {
        const accessToken = localStorage.getItem("authToken");
        const response = await axios.get(`${API_URL}/tasks/${id}/`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });
        setTask(response.data);
        setLoading(false);

        if (response.data.assigned_to) {
          try {
            const userRoleResponse = await axios.get(`${API_URL}/farms/${selectedFarm?.id}/users/`, {
              headers: {
                Authorization: `Bearer ${accessToken}`,
              },
            });
            const userRoles = userRoleResponse.data;
            const foundUserRole = userRoles.find((role: any) => role.id === response.data.assigned_to);
            if (foundUserRole && foundUserRole.user) {
              setUser(foundUserRole);
            } else {
              setUser(null);
            }
          } catch (error) {
            console.error("Error fetching user-role assignments:", error);
            setUser(null);
          }
        }
      } catch (error) {
        console.error("Error fetching task:", error);
        Swal.fire("Error", "Failed to load task.", "error");
        setLoading(false);
      }
    };

    fetchTask();
  }, [id, selectedFarm]);

  const getPriorityDisplay = (priority: string) => {
    switch (priority) {
      case "low": return "Low";
      case "medium": return "Medium";
      case "high": return "High";
      default: return priority;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "low": return "bg-blue-100 text-blue-800 border-blue-200";
      case "medium": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "high": return "bg-red-100 text-red-800 border-red-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const statusToDisplay = (status: string) => {
    switch (status) {
      case "to_be_started": return "To Be Started";
      case "wip": return "In Progress";
      case "completed": return "Completed";
      default: return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "to_be_started": return "bg-red-100 text-red-800 border-red-200";
      case "wip": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "completed": return "bg-green-100 text-green-800 border-green-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "to_be_started": return <AlertCircle className="w-5 h-5" />;
      case "wip": return <Clock className="w-5 h-5" />;
      case "completed": return <CheckCircle2 className="w-5 h-5" />;
      default: return <Clock className="w-5 h-5" />;
    }
  };

  const getHeaderGradient = (status: string) => {
    switch (status) {
      case "to_be_started": return "from-red-600 to-red-700";
      case "wip": return "from-yellow-500 to-yellow-600";
      case "completed": return "from-green-600 to-green-700";
      default: return "from-gray-600 to-gray-700";
    }
  };

  const getHeaderIconColor = (status: string) => {
    switch (status) {
      case "to_be_started": return "text-red-600";
      case "wip": return "text-yellow-600";
      case "completed": return "text-green-600";
      default: return "text-gray-600";
    }
  };

  if (loading) {
    return (
      <Layout title="Task Details">
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-green-200 border-t-green-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading task...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (!task) {
    return (
      <Layout title="Task Details">
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
          <div className="text-center">
            <p className="text-gray-600">Task not found</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="View Task">
      <div className="p-4 sm:p-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center text-gray-600 hover:text-green-600 transition mb-4 sm:mb-0"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back
          </button>
          <button
            onClick={() => router.push(`/tasks/${task.id}/edit`)}
            className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
          >
            <Edit className="w-4 h-4 mr-2" />
            Edit Task
          </button>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          {/* Header Section */}
          <div className={`bg-gradient-to-r ${getHeaderGradient(task.status)} px-6 py-8 sm:px-8`}>
            <div className="flex items-start gap-4">
              <div className="h-16 w-16 rounded-full bg-white flex items-center justify-center flex-shrink-0">
                <div className={getHeaderIconColor(task.status)}>
                  {task.status === 'to_be_started' && <AlertCircle className="h-8 w-8" />}
                  {task.status === 'wip' && <Clock className="h-8 w-8" />}
                  {task.status === 'completed' && <CheckCircle2 className="h-8 w-8" />}
                </div>
              </div>
              <div className="flex-1">
                <h1 className="text-2xl sm:text-3xl font-bold text-white break-words">
                  {task.task}
                </h1>
                <div className="flex flex-wrap gap-3 mt-3">
                  <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold border-2 ${getStatusColor(task.status)}`}>
                    {getStatusIcon(task.status)}
                    {statusToDisplay(task.status)}
                  </span>
                  <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold border-2 ${getPriorityColor(task.priority)}`}>
                    {getPriorityDisplay(task.priority)} Priority
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Content Section */}
          <div className="p-6 sm:p-8">
            {/* Task Info Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* Dates Card */}
              <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-green-600" />
                  Important Dates
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Due Date</label>
                    <p className="text-base text-gray-900 mt-1 font-semibold">
                      {new Date(task.due_date).toLocaleDateString("en-GB", { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                  {task.created_at && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">Created On</label>
                      <p className="text-base text-gray-900 mt-1">
                        {new Date(task.created_at).toLocaleDateString("en-GB", { day: 'numeric', month: 'long', year: 'numeric' })}
                      </p>
                    </div>
                  )}
                  {task.status === 'completed' && task.completed_at && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">Completed On</label>
                      <p className="text-base text-gray-900 mt-1">
                        {new Date(task.completed_at).toLocaleDateString("en-GB", { day: 'numeric', month: 'long', year: 'numeric' })}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Assignment Card */}
              <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <User className="w-5 h-5 text-green-600" />
                  Assignment
                </h2>
                <div>
                  <label className="text-sm font-medium text-gray-500">Assigned To</label>
                  <p className="text-base text-gray-900 mt-1 font-semibold">
                    {user ? `${user.user.first_name} ${user.user.last_name}` : 'Unknown User'}
                  </p>
                </div>
              </div>
            </div>

            {/* Remark Section */}
            {task.remark && (
              <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-green-600" />
                  Remark
                </h2>
                <p className="text-base text-gray-900 whitespace-pre-wrap">{task.remark}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default TaskView;