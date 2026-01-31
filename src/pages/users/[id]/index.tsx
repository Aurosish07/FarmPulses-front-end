import Layout from "@/components/Layout";
import { useState, useEffect } from "react";
import axios from "axios";
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import { ArrowLeft, User as UserIcon, Edit, UserX } from "lucide-react";
import DeactivateUserModal from "@/components/Modals/DeactivateUserModal";

const UserView = () => {
  const [user, setUser] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [showDeactivateModal, setShowDeactivateModal] = useState(false);
  const router = useRouter();
  const { id } = router.query;

  const API_URL = process.env.NEXT_PUBLIC_API_URL || '';

  useEffect(() => {
    const fetchUser = async () => {
      if (!id) return;

      try {
        const token = localStorage.getItem("authToken");
        const response = await axios.get(`${API_URL}/users/${id}/`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setUser(response.data);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching user:", error);
        toast.error("Failed to load user.");
        setLoading(false);
      }
    };

    fetchUser();
  }, [id, API_URL]);

  const handleDeactivateSuccess = () => {
    // Reload user data to reflect the deactivation
    if (id) {
      const token = localStorage.getItem("authToken");
      axios.get(`${API_URL}/users/${id}/`, {
        headers: { Authorization: `Bearer ${token}` },
      }).then(response => {
        setUser(response.data);
      }).catch(error => {
        console.error("Error refreshing user:", error);
      });
    }
  };

  if (loading) {
    return (
      <Layout title="View User">
        <div className="min-h-screen bg-gray-50 p-4 md:p-8">
          <div className="max-w-5xl mx-auto">
            <div className="bg-white rounded-lg shadow-md p-8">
              <p className="text-center text-gray-500">Loading user details...</p>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!user) {
    return (
      <Layout title="View User">
        <div className="min-h-screen bg-gray-50 p-4 md:p-8">
          <div className="max-w-5xl mx-auto">
            <div className="bg-white rounded-lg shadow-md p-8">
              <p className="text-center text-gray-500">User not found</p>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  const getRoleDisplay = (role: string) => {
    const roleMap: Record<string, string> = {
      admin: "Admin",
      accountant: "Accountant",
      farm_owner: "Farm Owner",
      farm_manager: "Farm Manager",
      field_worker: "Field Worker",
      viewer: "Viewer",
    };
    return roleMap[role] || role;
  };

  const getProofTypeDisplay = (proofType: string) => {
    const proofMap: Record<string, string> = {
      uid: "UID (Aadhaar)",
      pan: "PAN",
      driving_license: "Driving License",
      voter_id: "Voter ID",
      other: "Other",
    };
    return proofMap[proofType] || proofType;
  };

  const InfoField = ({ label, value }: { label: string; value: any }) => (
    <div>
      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
        {label}
      </label>
      <div className="text-gray-900 font-medium">
        {value || "—"}
      </div>
    </div>
  );

  return (
    <Layout title="View User">
      <div className="min-h-screen bg-gray-50 p-4 md:p-8">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => router.push("/users")}
              className="flex items-center gap-2 text-gray-600 hover:text-green-600 transition"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="font-medium">Back to Users</span>
            </button>

            <div className="flex items-center gap-3">
              <button
                onClick={() => router.push(`/users/${id}/edit`)}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
              >
                <Edit className="w-4 h-4" />
                Edit User
              </button>

              {user?.is_active === true && (
                <button
                  onClick={() => setShowDeactivateModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition"
                >
                  <UserX className="w-4 h-4" />
                  Deactivate User
                </button>
              )}
            </div>
          </div>

          {/* Profile Section */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 rounded-full border-4 border-green-500 overflow-hidden bg-gray-100 flex items-center justify-center flex-shrink-0">
                {user.profile_pic ? (
                  <img src={user.profile_pic} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <UserIcon className="w-12 h-12 text-gray-400" />
                )}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">
                  {user.first_name} {user.last_name}
                </h1>
                <p className="text-gray-600">{getRoleDisplay(user.role)}</p>
                <div className="mt-2">
                  <span className={`inline-flex items-center px-3 py-1 text-sm font-semibold rounded-full ${
                    user.is_active === true
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    <span className={`w-2 h-2 rounded-full mr-2 ${
                      user.is_active === true ? 'bg-green-500' : 'bg-red-500'
                    }`}></span>
                    {user.is_active === true ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Basic Details */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2">Basic Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <InfoField label="User ID" value={user.user_id} />
              <InfoField label="First Name" value={user.first_name} />
              <InfoField label="Last Name" value={user.last_name} />
              <InfoField label="Gender" value={user.gender ? user.gender.charAt(0).toUpperCase() + user.gender.slice(1) : '—'} />
              <InfoField
                label="Date of Birth"
                value={user.dob ? new Date(user.dob).toLocaleDateString("en-GB") : '—'}
              />
              <InfoField label="Email" value={user.email} />
            </div>
          </div>

          {/* Contact & Address */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2">Contact & Address</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
              <InfoField label="Phone 1" value={user.contact1} />
              <InfoField label="Phone 2" value={user.contact2} />
              <InfoField label="Emergency Contact" value={user.emergency_contact} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                  Address
                </label>
                <div className="text-gray-900 font-medium">
                  {user.address1 || "—"}
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4">
                <InfoField label="Village/Town/City" value={user.village_town_city} />
                <div className="grid grid-cols-2 gap-4">
                  <InfoField label="State" value={user.state} />
                  <InfoField label="Country" value={user.country} />
                </div>
              </div>
            </div>
            {user.of && (
              <div className="mt-6 pt-6 border-t">
                <InfoField label="Optional Field (OF)" value={user.of} />
              </div>
            )}
          </div>

          {/* ID Proof Details */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2">ID Proof Details</h3>

            {(user.proof_type1 || user.id_number1) && (
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <h4 className="font-semibold text-gray-700 mb-3">Primary ID Proof</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <InfoField label="Proof Type" value={user.proof_type1 ? getProofTypeDisplay(user.proof_type1) : '—'} />
                  <InfoField label="ID Number" value={user.id_number1} />
                </div>
              </div>
            )}

            {(user.proof_type2 || user.id_number2) && (
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-semibold text-gray-700 mb-3">Secondary ID Proof</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <InfoField label="Proof Type" value={user.proof_type2 ? getProofTypeDisplay(user.proof_type2) : '—'} />
                  <InfoField label="ID Number" value={user.id_number2} />
                </div>
              </div>
            )}

            {!user.proof_type1 && !user.id_number1 && !user.proof_type2 && !user.id_number2 && (
              <p className="text-gray-500 text-center py-4">No ID proof information available</p>
            )}
          </div>

          {/* Employment Details */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2">Employment Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <InfoField label="Role" value={getRoleDisplay(user.role)} />
              <InfoField
                label="Date of Joining"
                value={user.date_of_joining ? new Date(user.date_of_joining).toLocaleDateString("en-GB") : '—'}
              />
              <InfoField label="Status" value={user.is_active === true ? 'Active' : 'Inactive'} />
            </div>
          </div>
        </div>
      </div>

      {/* Deactivate Modal */}
      {showDeactivateModal && id && (
        <DeactivateUserModal
          userId={Number(id)}
          onClose={() => setShowDeactivateModal(false)}
          onSuccess={handleDeactivateSuccess}
        />
      )}
    </Layout>
  );
};

export default UserView;
