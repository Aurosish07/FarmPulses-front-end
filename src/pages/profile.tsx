import { useEffect, useState } from "react";
import Layout from "@/components/Layout";
import axios from "axios";
import { User as UserIcon, Mail, Phone, Calendar, Briefcase, MapPin } from "lucide-react";

interface UserProfile {
  id: number;
  name: string;
  email: string;
  dob: string | null;
  gender: string | null;
  address: string | null;
  identity_number: string | null;
  proof_type: string | null;
  contact1: string;
  contact2: string | null;
  emergency_contact: string | null;
  role: string;
  date_of_joining: string | null;
}

export default function Profile() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "";

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const token = localStorage.getItem("authToken");
        const response = await axios.get(`${API_URL}/users/me/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUser(response.data);
      } catch (err: any) {
        console.error("Error fetching user profile:", err);
        setError(err.response?.data?.error || "Failed to fetch user profile");
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, [API_URL]);

  if (loading) {
    return (
      <Layout title="My Profile">
        <div className="flex justify-center items-center h-full">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading profile...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout title="My Profile">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="text-red-700">
            <h3 className="text-lg font-medium">Error Loading Profile</h3>
            <p className="mt-2">{error}</p>
          </div>
        </div>
      </Layout>
    );
  }

  const getInitials = (name: string) => {
    const nameParts = name.trim().split(' ');
    if (nameParts.length >= 2) {
      return `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}`.toUpperCase();
    }
    return nameParts[0]?.[0]?.toUpperCase() || 'U';
  };

  return (
    <Layout title="My Profile">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">My Profile</h1>

        {/* Profile Header Card */}
        <div className="bg-white rounded-xl shadow-md p-8 mb-6">
          <div className="flex items-center space-x-6">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white text-3xl font-bold">
              {user ? getInitials(user.name) : 'U'}
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-900">{user?.name}</h2>
              <p className="text-gray-600 mt-1">{user?.email}</p>
              <div className="mt-3">
                <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-sm font-medium">
                  {user?.role?.toUpperCase() || 'USER'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Details Card */}
        <div className="bg-white rounded-xl shadow-md p-8">
          <h3 className="text-xl font-semibold text-gray-900 mb-6">Personal Information</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-start space-x-3">
              <Mail className="w-5 h-5 text-gray-400 mt-1" />
              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="text-gray-900 font-medium">{user?.email || 'N/A'}</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <Phone className="w-5 h-5 text-gray-400 mt-1" />
              <div>
                <p className="text-sm text-gray-500">Primary Contact</p>
                <p className="text-gray-900 font-medium">{user?.contact1 || 'N/A'}</p>
              </div>
            </div>

            {user?.contact2 && (
              <div className="flex items-start space-x-3">
                <Phone className="w-5 h-5 text-gray-400 mt-1" />
                <div>
                  <p className="text-sm text-gray-500">Secondary Contact</p>
                  <p className="text-gray-900 font-medium">{user.contact2}</p>
                </div>
              </div>
            )}

            {user?.emergency_contact && (
              <div className="flex items-start space-x-3">
                <Phone className="w-5 h-5 text-gray-400 mt-1" />
                <div>
                  <p className="text-sm text-gray-500">Emergency Contact</p>
                  <p className="text-gray-900 font-medium">{user.emergency_contact}</p>
                </div>
              </div>
            )}

            {user?.dob && (
              <div className="flex items-start space-x-3">
                <Calendar className="w-5 h-5 text-gray-400 mt-1" />
                <div>
                  <p className="text-sm text-gray-500">Date of Birth</p>
                  <p className="text-gray-900 font-medium">{new Date(user.dob).toLocaleDateString()}</p>
                </div>
              </div>
            )}

            {user?.gender && (
              <div className="flex items-start space-x-3">
                <UserIcon className="w-5 h-5 text-gray-400 mt-1" />
                <div>
                  <p className="text-sm text-gray-500">Gender</p>
                  <p className="text-gray-900 font-medium">{user.gender}</p>
                </div>
              </div>
            )}

            {user?.address && (
              <div className="flex items-start space-x-3">
                <MapPin className="w-5 h-5 text-gray-400 mt-1" />
                <div>
                  <p className="text-sm text-gray-500">Address</p>
                  <p className="text-gray-900 font-medium">{user.address}</p>
                </div>
              </div>
            )}

            {user?.date_of_joining && (
              <div className="flex items-start space-x-3">
                <Briefcase className="w-5 h-5 text-gray-400 mt-1" />
                <div>
                  <p className="text-sm text-gray-500">Date of Joining</p>
                  <p className="text-gray-900 font-medium">{new Date(user.date_of_joining).toLocaleDateString()}</p>
                </div>
              </div>
            )}

            {user?.proof_type && (
              <div className="flex items-start space-x-3">
                <UserIcon className="w-5 h-5 text-gray-400 mt-1" />
                <div>
                  <p className="text-sm text-gray-500">ID Proof Type</p>
                  <p className="text-gray-900 font-medium">{user.proof_type}</p>
                </div>
              </div>
            )}

            {user?.identity_number && (
              <div className="flex items-start space-x-3">
                <UserIcon className="w-5 h-5 text-gray-400 mt-1" />
                <div>
                  <p className="text-sm text-gray-500">ID Number</p>
                  <p className="text-gray-900 font-medium">{user.identity_number}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
