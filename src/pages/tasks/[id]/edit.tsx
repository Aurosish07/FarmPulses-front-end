import Layout from "@/components/Layout";
import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useFarm } from "@/context/FarmContext";
import { useRouter } from 'next/router';
import Swal from "sweetalert2";
import { ArrowLeft } from "lucide-react";

interface Task {
  id: number;
  task: string;
  status: string;
  priority: string;
  due_date: string;
  assigned_to: string;
  remark: string;
  created_at: string;
}

const TaskEdit = () => {
  const { selectedFarm }: any = useFarm();
  const [task, setTask] = useState<Task | null>(null);
  const [newTask, setNewTask] = useState("");
  const [newStatus, setNewStatus] = useState("to_be_started");
  const [newPriority, setNewPriority] = useState("medium");
  const [newDueDate, setNewDueDate] = useState("");
  const [newCreatedDate, setNewCreatedDate] = useState("");
  const [newAssignedTo, setNewAssignedTo] = useState("");
  const [employees, setEmployees] = useState([]);
  const [newRemark, setNewRemark] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const router = useRouter();
  const { id } = router.query;
  const topRef = useRef<HTMLDivElement>(null);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || '';
  const token = localStorage.getItem("authToken");

  useEffect(() => {
    const fetchTask = async () => {
      if (!id) return;

      try {
        const accessToken = localStorage.getItem("authToken");
        const response = await axios.get(`${API_URL}/tasks/${id}/`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );
        setTask(response.data);
        setNewTask(response.data.task);
        setNewStatus(response.data.status);
        setNewPriority(response.data.priority);
        setNewDueDate(response.data.due_date);
        setNewAssignedTo(response.data.assigned_to);
        setNewRemark(response.data.remark);
        setNewCreatedDate(response?.data?.created_at)
      } catch (error) {
        console.error("Error fetching task:", error);
      }
    };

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

    fetchTask();
    fetchEmployees();
  }, [router.isReady, selectedFarm, token]);

  const handleUpdate = async () => {
    const validationErrors = [];

    if (!newTask) validationErrors.push("Task is required.");
    if (!newStatus) validationErrors.push("Status is required.");
    if (!newPriority) validationErrors.push("Priority is required.");
    if (!newDueDate) validationErrors.push("Due Date is required.");
    if (!newAssignedTo) validationErrors.push("Assignee is required.");
      if (validationErrors.length > 0) {
      setErrors(validationErrors);
      topRef.current?.scrollIntoView({ behavior: "smooth" });
      return;
    }

    setErrors([]);

    setSubmitting(true);
    try {
      const accessToken = localStorage.getItem("authToken");
      const response = await axios.put(
        `${API_URL}/tasks/${id}/`,
        {
          task: newTask,
          status: newStatus,
          priority: newPriority,
          due_date: newDueDate,
          assigned_to: newAssignedTo,
          remark: newRemark,
          farm: selectedFarm?.id,
        },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      Swal.fire({
        icon: "success",
        title: "Task Updated!",
        showConfirmButton: false,
        timer: 1500,
      });

      setTimeout(() => router.push("/tasks"), 1500);
    } catch (error) {
      console.error("Error updating task:", error);
      Swal.fire("Error", "Something went wrong while updating the task.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (!task) {
    return <div>Loading...</div>;
  }

  return (
    <Layout title="Edit Task">
      <div className="p-2 sm:p-4 md:p-6 max-w-4xl mx-auto" ref={topRef}>
        <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 border border-gray-100">
          <div className="flex flex-col sm:grid sm:grid-cols-5 items-start sm:items-center gap-2 sm:gap-0">
            <div className="flex items-center gap-3 mb-6 col-span-1">
              <button
                onClick={() => router.back()}
                className="inline-flex items-center text-gray-600 hover:text-green-600 transition text-sm"
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                Back
              </button>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-800 mb-6 sm:text-center col-span-3">
              Edit Task
            </h1>
          </div>

          {errors.length > 0 && (
            <ul className="mb-4 text-red-600 text-sm list-disc list-inside">
              {errors.map((error, idx) => (
                <li key={idx}>{error}</li>
              ))}
            </ul>
          )}

          <div className="space-y-4 sm:space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700">
                Created On
              </label>
              <input
                type="date"
                disabled
                value={new Date(newCreatedDate).toLocaleDateString('en-CA')}
                className="w-full bg-gray-100 mt-1 px-3 sm:px-4 py-2 border border-gray-300 text-gray-400 text-sm sm:text-base rounded-lg shadow-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700">
                Task <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                placeholder="Enter task title"
                className="w-full mt-1 px-3 sm:px-4 py-2 border border-gray-300 text-sm sm:text-base rounded-lg shadow-sm focus:ring-2 focus:ring-green-400 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700">
                  Status <span className="text-red-500">*</span>
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full mt-1 px-3 sm:px-4 py-2 border border-gray-300 text-sm sm:text-base rounded-lg shadow-sm focus:ring-2 focus:ring-green-400 focus:outline-none"
                >
                  <option value="to_be_started">To be started</option>
                  <option value="wip">WIP</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700">
                  Priority <span className="text-red-500">*</span>
                </label>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value)}
                  className="w-full mt-1 px-3 sm:px-4 py-2 border border-gray-300 text-sm sm:text-base rounded-lg shadow-sm focus:ring-2 focus:ring-green-400 focus:outline-none"
                >
                  <option value="low">Low</option>
                  <option value="medium">Med</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700">
                  Due Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={newDueDate}
                  min={new Date().toLocaleDateString('en-CA')}
                  onChange={(e) => setNewDueDate(e.target.value)}
                  className="w-full mt-1 px-3 sm:px-4 py-2 border border-gray-300 text-sm sm:text-base rounded-lg shadow-sm focus:ring-2 focus:ring-green-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700">
                  Assigned To <span className="text-red-500">*</span>
                </label>
                <select
                  value={newAssignedTo}
                  onChange={(e) => setNewAssignedTo(e.target.value)}
                  className="w-full mt-1 px-3 sm:px-4 py-2 border border-gray-300 text-sm sm:text-base rounded-lg shadow-sm focus:ring-2 focus:ring-green-400 focus:outline-none"
                >
                  {employees.map((employee: any) => (
                    <option key={employee.id} value={employee.id}>
                      {employee?.user?.first_name} {employee?.user?.last_name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700">
                Remark
              </label>
              <textarea
                value={newRemark}
                rows={4}
                onChange={(e) => setNewRemark(e.target.value)}
                placeholder="Optional remarks"
                className="w-full mt-1 px-3 sm:px-4 py-2 border border-gray-300 text-sm sm:text-base rounded-lg shadow-sm focus:ring-2 focus:ring-green-400 focus:outline-none"
              ></textarea>
            </div>

            <button
              onClick={handleUpdate}
              disabled={submitting}
              type="submit"
              className="w-full text-white bg-green-700 hover:bg-green-800 focus:ring-4 focus:outline-none focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-green-700 dark:hover:bg-green-700 dark:focus:ring-green-800"
            >
              {submitting ? "Updating..." : "Update Task"}
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default TaskEdit;