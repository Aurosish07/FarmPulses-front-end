import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Layout from "@/components/Layout";
import { ArrowLeft, User, Building2, Mail, Phone, MapPin, Tag, Calendar, Edit, Globe } from "lucide-react";

interface Contact {
  id: number;
  first_name: string;
  last_name: string;
  company: string | null;
  phone1: string;
  phone2: string | null;
  email: string | null;
  address1: string;
  city: string;
  state: string;
  country: string;
  optional_field: string | null;
  tags: string[];
  created_at: string;
  updated_at: string;
}

const ViewContactPage = () => {
  const router = useRouter();
  const { id } = router.query;

  const [contact, setContact] = useState<Contact | null>(null);
  const [loading, setLoading] = useState(true);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "";
  const token = typeof window !== "undefined" ? localStorage.getItem("authToken") : null;

  // Fetch contact data
  useEffect(() => {
    if (!id || !token) return;

    const fetchContact = async () => {
      try {
        const response = await axios.get(`${API_URL}/contacts/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setContact(response.data);
      } catch (err: any) {
        console.error("Failed to fetch contact:", err);
        toast.error("Failed to load contact details.");
        if (err.response?.status === 404) {
          router.push("/contacts");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchContact();
  }, [id, token, API_URL, router]);

  if (loading) {
    return (
      <Layout title="View Contact">
        <div className="p-4 sm:p-6 max-w-6xl mx-auto">
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
              <span className="ml-3 text-lg text-gray-600">Loading contact details...</span>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!contact) {
    return (
      <Layout title="Contact Not Found">
        <div className="p-4 sm:p-6 max-w-6xl mx-auto">
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="text-center py-12">
              <h2 className="text-xl font-semibold text-gray-600 mb-2">Contact Not Found</h2>
              <p className="text-gray-500 mb-6">The contact you're looking for doesn't exist or has been deleted.</p>
              <button
                onClick={() => router.push("/contacts")}
                className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Contacts
              </button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title={`${contact.first_name} ${contact.last_name}`}>
      <div className="p-4 sm:p-6 max-w-6xl mx-auto">
        <ToastContainer position="top-right" autoClose={3000} />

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
            onClick={() => router.push(`/contacts/${id}/edit`)}
            className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
          >
            <Edit className="w-4 h-4 mr-2" />
            Edit Contact
          </button>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          {/* Header Section with Name */}
          <div className="bg-gradient-to-r from-green-600 to-green-700 px-6 py-8 sm:px-8">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-full bg-white flex items-center justify-center">
                <User className="h-8 w-8 text-green-600" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white">
                  {contact.first_name} {contact.last_name}
                </h1>
                {contact.company && (
                  <p className="text-green-100 mt-1 flex items-center gap-2">
                    <Building2 className="w-4 h-4" />
                    {contact.company}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Content Section */}
          <div className="p-6 sm:p-8">
            {/* Contact Information Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Contact Details Card */}
              <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <Phone className="w-5 h-5 text-green-600" />
                  Contact Information
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Phone 1</label>
                    <p className="text-base text-gray-900 mt-1 font-medium">{contact.phone1}</p>
                  </div>
                  {contact.phone2 && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">Phone 2</label>
                      <p className="text-base text-gray-900 mt-1">{contact.phone2}</p>
                    </div>
                  )}
                  {contact.email && (
                    <div>
                      <label className="text-sm font-medium text-gray-500 flex items-center gap-1">
                        <Mail className="w-4 h-4" />
                        Email
                      </label>
                      <a
                        href={`mailto:${contact.email}`}
                        className="text-base text-green-600 hover:text-green-700 mt-1 block"
                      >
                        {contact.email}
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {/* Location Card */}
              <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-green-600" />
                  Location
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Address</label>
                    <p className="text-base text-gray-900 mt-1">{contact.address1}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-500">City</label>
                      <p className="text-base text-gray-900 mt-1">{contact.city}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">State</label>
                      <p className="text-base text-gray-900 mt-1">{contact.state}</p>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500 flex items-center gap-1">
                      <Globe className="w-4 h-4" />
                      Country
                    </label>
                    <p className="text-base text-gray-900 mt-1">{contact.country}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Additional Information */}
            <div className="bg-gray-50 rounded-xl p-6 border border-gray-200 mb-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Additional Information</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {contact.optional_field && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Optional Field</label>
                    <p className="text-base text-gray-900 mt-1">{contact.optional_field}</p>
                  </div>
                )}
                {contact.tags && contact.tags.length > 0 && (
                  <div>
                    <label className="text-sm font-medium text-gray-500 flex items-center gap-1 mb-2">
                      <Tag className="w-4 h-4" />
                      Tags
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {contact.tags.map((tag, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ViewContactPage;
