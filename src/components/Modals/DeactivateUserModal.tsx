"use client";

import { useState, useEffect } from "react";
import { X, UserX, AlertCircle } from "lucide-react";
import axios from "axios";
import Swal from "sweetalert2";

interface DeactivateUserModalProps {
  userId: number;
  onClose: () => void;
  onSuccess: () => void;
}

interface UserDetails {
  id: number;
  user_id: number;
  first_name: string;
  last_name: string;
  role: string;
  phone1: string;
  assigned_farms: string;
  status: string;
  is_active: boolean;
}

export default function DeactivateUserModal({
  userId,
  onClose,
  onSuccess,
}: DeactivateUserModalProps) {
  const NEXT_PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL || "";

  const [userDetails, setUserDetails] = useState<UserDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    reason: "left",
    last_working_day: new Date().toISOString().split("T")[0],
    handover: "yes",
    of: "",
  });

  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  // Fetch user details for deactivation
  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        const token = localStorage.getItem("authToken");
        const response = await axios.get(
          `${NEXT_PUBLIC_API_URL}/users/${userId}/deactivation-details/`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        setUserDetails(response.data);
      } catch (error: any) {
        console.error("Error fetching user details:", error);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Failed to fetch user details.",
          confirmButtonColor: "#3085d6",
        }).then(() => {
          onClose();
        });
      } finally {
        setLoading(false);
      }
    };

    fetchUserDetails();
  }, [userId]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear validation errors
    if (validationErrors.length > 0) {
      setValidationErrors([]);
    }
  };

  const validateForm = (): boolean => {
    const errors: string[] = [];

    if (!formData.reason) {
      errors.push("Reason is required");
    }
    if (!formData.last_working_day) {
      errors.push("Last Working Day is required");
    }
    if (!formData.handover) {
      errors.push("Handover is required");
    }

    setValidationErrors(errors);
    return errors.length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);

    try {
      const token = localStorage.getItem("authToken");
      const response = await axios.post(
        `${NEXT_PUBLIC_API_URL}/users/${userId}/deactivate/`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      Swal.fire({
        icon: "success",
        title: "Success!",
        text: response.data.message,
        showConfirmButton: false,
        timer: 2000,
      }).then(() => {
        onSuccess();
        onClose();
      });
    } catch (error: any) {
      console.error("Error deactivating user:", error);

      const errorMessage =
        error.response?.data?.error || "Failed to deactivate user. Please try again.";

      Swal.fire({
        icon: "error",
        title: "Deactivation Failed",
        text: errorMessage,
        confirmButtonColor: "#3085d6",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm z-50">
        <div className="bg-white p-8 rounded-xl shadow-2xl max-w-3xl w-full mx-4">
          <div className="flex flex-col justify-center items-center py-12">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-orange-600"></div>
            <p className="mt-4 text-gray-600 font-medium">Loading user details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!userDetails) {
    return null;
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center backdrop-blur-md z-50 p-4" style={{ backgroundColor: 'rgba(255, 255, 255, 0.3)' }}>
      <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full mx-4 relative max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full p-1 transition"
          >
            <X size={20} />
          </button>

          <div className="flex items-center gap-3">
            <div className="bg-orange-100 p-2 rounded-lg">
              <UserX className="w-5 h-5 text-orange-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-800">Deactivate User</h2>
          </div>
        </div>

        <div className="p-6">
          {/* Warning Banner */}
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-lg mb-6 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-yellow-800 mb-1">Important Notice</h3>
              <p className="text-sm text-yellow-700">
                Once deactivated, this user will not be able to log in or perform any operations. The user can be reactivated later if needed.
              </p>
            </div>
          </div>

          {/* Validation Errors */}
          {validationErrors.length > 0 && (
            <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-red-800 mb-2">Please fix the following errors:</h3>
                  <ul className="text-red-700 text-sm space-y-1">
                    {validationErrors.map((error, index) => (
                      <li key={index} className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                        {error}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* User Details - Clean compact view */}
            <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">User Information</h3>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-3 text-sm">
                <div>
                  <span className="text-gray-500">Name:</span>
                  <span className="ml-2 text-gray-900 font-medium">
                    {userDetails.first_name} {userDetails.last_name}
                  </span>
                </div>

                <div>
                  <span className="text-gray-500">User ID:</span>
                  <span className="ml-2 text-gray-900 font-medium">{userDetails.user_id}</span>
                </div>

                <div>
                  <span className="text-gray-500">Role:</span>
                  <span className="ml-2 text-gray-900 font-medium capitalize">{userDetails.role.replace('_', ' ')}</span>
                </div>

                <div>
                  <span className="text-gray-500">Phone:</span>
                  <span className="ml-2 text-gray-900 font-medium">{userDetails.phone1 || "N/A"}</span>
                </div>

                <div>
                  <span className="text-gray-500">Farm:</span>
                  <span className="ml-2 text-gray-900 font-medium">{userDetails.assigned_farms || "None"}</span>
                </div>

                <div>
                  <span className="text-gray-500">Status:</span>
                  <span className={`ml-2 inline-flex items-center px-2 py-0.5 text-xs font-semibold rounded ${
                    userDetails.is_active !== false
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {userDetails.status}
                  </span>
                </div>
              </div>
            </div>

            {/* Deactivation Details Card */}
            <div className="rounded-lg p-4 border border-gray-200 bg-white">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Deactivation Details</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Reason <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="reason"
                    value={formData.reason}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-white text-sm"
                  >
                    <option value="absconded">Absconded</option>
                    <option value="left">Left</option>
                    <option value="retirement">Retirement</option>
                    <option value="terminated">Terminated</option>
                    <option value="others">Others</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Handover <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="handover"
                    value={formData.handover}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-white text-sm"
                  >
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                </div>

              </div>
                <div className="mt-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Last Working Day <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    name="last_working_day"
                    value={formData.last_working_day}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-white text-sm"
                  />
                </div>

                <div className="mt-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Optional Field (OF)
                  </label>
                  <input
                    type="text"
                    name="of"
                    value={formData.of}
                    onChange={handleInputChange}
                    placeholder="Additional notes..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-white text-sm"
                  />
                </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 border border-gray-300 rounded-lg text-gray-700 text-sm font-medium hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2 bg-orange-600 text-white rounded-lg text-sm font-medium hover:bg-orange-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {submitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
                    Deactivating...
                  </>
                ) : (
                  <>
                    Deactivate User
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
