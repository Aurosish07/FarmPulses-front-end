"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter, useParams } from "next/navigation";
import Layout from "@/components/Layout";
import {
  MapPin, Phone, Mail, Home, Building2,
  ArrowLeft, Users as UsersIcon, Trash2, Wrench, Edit
} from "lucide-react";
import Table, { TableColumn } from "@/components/Table";

interface Farm {
  id: number;
  name: string;
  short_name?: string;
  address_line1?: string;
  address_line2?: string;
  city?: string;
  state?: string;
  country: string;
  pincode?: string;
  latitude?: number;
  longitude?: number;
  plus_code?: string;
  area?: number;
  area_unit?: string;
  ownership_type?: string;
  mobile?: string;
  email?: string;
  optional_field1?: string;
  optional_field2?: string;
  created_at: string;
  updated_at: string;
}

interface FarmUser {
  last_name: string;
  first_name: string;
  email: string;
  id: number;
  role: string;
}

// Info Field Component
const InfoField = ({
  icon,
  label,
  value,
  link
}: {
  icon?: React.ReactNode;
  label: string;
  value?: string | number;
  link?: string;
}) => (
  <div className="flex items-start gap-3 bg-gray-50 rounded-lg p-3">
    {icon && <div className="text-green-600 mt-0.5">{icon}</div>}
    <div className="flex-1 min-w-0">
      <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">{label}</p>
      {link ? (
        <a
          href={link}
          className="text-sm font-semibold text-blue-600 hover:text-blue-800 break-words"
        >
          {value || "N/A"}
        </a>
      ) : (
        <p className="text-sm font-semibold text-gray-900 break-words">{value || "N/A"}</p>
      )}
    </div>
  </div>
);

const FarmDetails = () => {
  const router = useRouter();
  const urlParams = useParams();
  const farmId = urlParams?.id as string;
  const [farm, setFarm] = useState<Farm | null>(null);
  const [farmUsers, setFarmUsers] = useState<FarmUser[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [selectedUser, setSelectedUser] = useState<string>("");
  const [role, setRole] = useState<string>("worker");
  const [users, setUsers] = useState<
    { first_name: string; last_name: string; id: number; email: string }[]
  >([]);
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "";

  // Table columns for farm users
  const farmUsersColumns: TableColumn<FarmUser>[] = [
    {
      key: 'first_name',
      header: 'Name',
      render: (user) => (
        <span className="font-medium text-gray-800">
          {user.first_name} {user.last_name}
        </span>
      ),
    },
    {
      key: 'email',
      header: 'Email',
      render: (user) => <span className="text-gray-700">{user.email}</span>,
    },
    {
      key: 'role',
      header: 'Role',
      render: (user) => (
        <span className="capitalize text-gray-700">{user.role}</span>
      ),
    },
  ];

  useEffect(() => {
    const fetchFarmDetails = async () => {
      try {
        const token = localStorage.getItem("authToken");
        if (!token) return;

        const [farmRes, usersRes] = await Promise.all([
          axios.get(`${API_URL}/farms/${farmId}/`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get(`${API_URL}/users/`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        setFarm(farmRes?.data?.farm);
        setUsers(usersRes?.data?.users);
        setFarmUsers(farmRes?.data?.users);
      } catch (error) {
        console.error("Error fetching farm details:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchFarmDetails();
  }, [farmId, API_URL]);

  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const handleAddUser = async () => {
    if (!selectedUser) return;
    try {
      const token = localStorage.getItem("authToken");
      await axios.post(
        `${API_URL}/farm/assign-user/`,
        { user_id: selectedUser, role, farm_id: farmId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setShowModal(false);

      // Refresh farm users
      const farmRes = await axios.get(`${API_URL}/farms/${farmId}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFarmUsers(farmRes?.data?.users);
      setSelectedUser("");
      setRole("worker");
    } catch (error) {
      console.error("Error adding user to farm:", error);
    }
  };

  const handleUnassignUser = async (userId: number) => {
    try {
      const token = localStorage.getItem("authToken");
      await axios.post(
        `${API_URL}/farm/unassign-user/`,
        { user_id: userId, farm_id: farmId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Refresh farm users
      const farmRes = await axios.get(`${API_URL}/farms/${farmId}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFarmUsers(farmRes?.data?.users);
    } catch (error) {
      console.error("Error unassigning user:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="p-2 sm:p-4 md:p-6">
      {/* Header with Breadcrumb */}
      <div className="mb-6">
        <button
          onClick={() => router.push("/farms")}
          className="flex items-center gap-2 text-gray-600 hover:text-green-600 transition mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Back to Farms</span>
        </button>

        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
            <Home className="text-green-600 w-8 h-8" />
            {farm?.name} {farm?.short_name && <span className="text-gray-500">({farm.short_name})</span>}
          </h1>

          <div className="flex gap-2">
            <button
              onClick={() => router.push(`/farms/${farmId}/maintenance`)}
              className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
            >
              <Wrench className="w-4 h-4" />
              <span className="hidden sm:inline">Maintenance</span>
            </button>
            <button
              onClick={() => router.push(`/farms/${farmId}/edit`)}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
            >
              <Edit className="w-4 h-4" />
              <span className="hidden sm:inline">Edit Farm</span>
            </button>
          </div>
        </div>
      </div>

      {/* Single Column Layout */}
      <div className="space-y-6">
          {/* Farm Information Section */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-6 pb-3 border-b-2 border-green-500">
              <Building2 className="w-6 h-6 text-green-600" />
              <h3 className="text-xl font-bold text-gray-800">Farm Information</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <InfoField icon={<Home />} label="Farm Name" value={farm?.name} />
              <InfoField icon={<Building2 />} label="Short Name" value={farm?.short_name} />
              <InfoField icon={<MapPin />} label="City" value={farm?.city} />
              <InfoField icon={<MapPin />} label="State" value={farm?.state} />
              <InfoField icon={<MapPin />} label="Country" value={farm?.country} />
              <InfoField icon={<MapPin />} label="Pin Code" value={farm?.pincode} />

              <div className="md:col-span-2 lg:col-span-3">
                <InfoField icon={<Home />} label="Address Line 1" value={farm?.address_line1} />
              </div>

              {farm?.address_line2 && (
                <div className="md:col-span-2 lg:col-span-3">
                  <InfoField icon={<Home />} label="Address Line 2" value={farm.address_line2} />
                </div>
              )}

              <InfoField
                icon={<Phone />}
                label="Mobile"
                value={farm?.mobile}
                link={farm?.mobile ? `tel:${farm.mobile}` : undefined}
              />
              <InfoField
                icon={<Mail />}
                label="Email"
                value={farm?.email}
                link={farm?.email ? `mailto:${farm.email}` : undefined}
              />
              <InfoField icon={<MapPin />} label="Plus Code" value={farm?.plus_code} />
              <InfoField
                icon={<MapPin />}
                label="Coordinates"
                value={farm?.latitude && farm?.longitude ? `${farm.latitude}, ${farm.longitude}` : undefined}
              />

              <InfoField
                label="Area"
                value={farm?.area ? `${farm.area} ${farm.area_unit || 'Acre'}` : undefined}
              />
              <InfoField label="Ownership Type" value={farm?.ownership_type} />

              {farm?.optional_field1 && <InfoField label="Optional Field 1" value={farm.optional_field1} />}
              {farm?.optional_field2 && <InfoField label="Optional Field 2" value={farm.optional_field2} />}
            </div>
          </div>

          {/* Farm Users Section */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6 pb-3 border-b-2 border-purple-500">
              <div className="flex items-center gap-3">
                <UsersIcon className="w-6 h-6 text-purple-600" />
                <h3 className="text-xl font-bold text-gray-800">Farm Users</h3>
              </div>
              <button
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg hover:from-green-700 hover:to-green-800 transition shadow-md text-sm"
                onClick={() => setShowModal(true)}
              >
                <UsersIcon className="w-4 h-4" />
                Add User
              </button>
            </div>
            {farmUsers.length > 0 ? (
              <Table
                data={farmUsers}
                columns={farmUsersColumns}
                renderActions={(user) => (
                  <div className="flex items-center gap-2 sm:gap-3">
                    <button
                      onClick={() => handleUnassignUser(user.id)}
                      className="text-red-600 hover:text-red-800 transition"
                      title="Unassign"
                    >
                      <Trash2 className="w-5 h-5 sm:w-4 sm:h-4" />
                    </button>
                  </div>
                )}
              />
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p>No users assigned to this farm yet.</p>
              </div>
            )}
          </div>
      </div>

      {/* Add User Modal */}
      {showModal && (
        <div
          className="fixed inset-0 bg-white/30 backdrop-blur-md flex items-center justify-center z-50 p-4"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md border border-gray-200 transform transition-all"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-gradient-to-br from-purple-600 to-purple-700 p-3 rounded-xl">
                <UsersIcon className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Add User</h2>
                <p className="text-sm text-gray-500">Assign a user to this farm</p>
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Select User
                </label>
                <select
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition bg-white text-gray-800"
                  value={selectedUser}
                  onChange={(e) => setSelectedUser(e.target.value)}
                >
                  <option value="">-- Choose a user --</option>
                  {users
                    .filter(
                      (user) =>
                        !farmUsers.some((farmUser) => farmUser.id === user.id)
                    )
                    .map((user) => (
                      <option key={user.id} value={user.id}>
                        {user.first_name} {user.last_name}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Role
                </label>
                <select
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition bg-white text-gray-800"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value="owner">Owner</option>
                  <option value="manager">Manager</option>
                  <option value="worker">Worker</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-8">
              <button
                className="px-6 py-2.5 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition font-medium"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>
              <button
                className="px-6 py-2.5 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl hover:from-green-700 hover:to-green-800 transition shadow-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={handleAddUser}
                disabled={!selectedUser}
              >
                Add User
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const FarmDetailsPage = () => {
  return (
    <Layout title="Farm Details">
      <FarmDetails />
    </Layout>
  );
};

export default FarmDetailsPage;
