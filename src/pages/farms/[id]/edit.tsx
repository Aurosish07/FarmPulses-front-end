"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import axios from "axios";
import Swal from 'sweetalert2';
import { ArrowLeft } from "lucide-react";
import Layout from "@/components/Layout";
import Step1BasicDetails from "@/components/FarmSteps/Step1BasicDetails";

const EditFarm = () => {
  const [formData, setFormData] = useState<any>({
    name: "",
    short_name: "",
    address_line1: "",
    address_line2: "",
    city: "",
    pincode: "",
    state: "",
    country: "India",
    mobile: "",
    email: "",
    plus_code: "",
    latitude: "",
    longitude: "",
    area: "",
    area_unit: "Acre",
    ownership_type: "Own",
    optional_field1: "",
    optional_field2: "",
  });

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [validationMessages, setValidationMessages] = useState<React.ReactNode[]>([]);
  const router = useRouter();
  const urlParams = useParams();
  const farmId = urlParams?.id as string;
  const topRef = useRef<HTMLDivElement>(null);
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "";

  // Fetch farm details
  useEffect(() => {
    const fetchFarm = async () => {
      try {
        const token = localStorage.getItem("authToken");
        if (!token) return;

        const response = await axios.get(`${API_URL}/farms/${farmId}/`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const farmData = response?.data?.farm;

        // Set formData with fetched data, converting null values to empty strings
        setFormData({
          name: farmData.name || "",
          short_name: farmData.short_name || "",
          address_line1: farmData.address_line1 || "",
          address_line2: farmData.address_line2 || "",
          city: farmData.city || "",
          pincode: farmData.pincode || "",
          state: farmData.state || "",
          country: farmData.country || "India",
          mobile: farmData.mobile || "",
          email: farmData.email || "",
          plus_code: farmData.plus_code || "",
          latitude: farmData.latitude || "",
          longitude: farmData.longitude || "",
          area: farmData.area || "",
          area_unit: farmData.area_unit || "Acre",
          ownership_type: farmData.ownership_type || "Own",
          optional_field1: farmData.optional_field1 || "",
          optional_field2: farmData.optional_field2 || "",
        });
      } catch (error) {
        console.error("Error fetching farm data:", error);
      } finally {
        setFetching(false);
      }
    };

    if (farmId) fetchFarm();
  }, [farmId, API_URL]);

  useEffect(() => {
    if (validationMessages.length > 0 && topRef.current) {
      topRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [validationMessages]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const target = e.target;
    const { name, value, type } = target;

    if (type === "checkbox") {
      const checked = (target as HTMLInputElement).checked;
      setFormData((prev: any) => ({
        ...prev,
        [name]: checked,
      }));
    } else {
      setFormData((prev: any) => ({
        ...prev,
        [name]: value,
      }));
    }

    if (validationMessages.length > 0) {
      setValidationMessages([]);
    }
  };

  const validateStep1 = (): React.ReactNode[] => {
    const errors: React.ReactNode[] = [];

    if (!formData.name?.trim()) errors.push(<><strong>Farm Name</strong> is required</>);
    if (!formData.short_name?.trim()) errors.push(<><strong>Short Name</strong> is required</>);
    if (!formData.address_line1?.trim()) errors.push(<><strong>Address 1</strong> is required</>);
    if (!formData.city?.trim()) errors.push(<><strong>Village/Town/City</strong> is required</>);
    if (!formData.state?.trim()) errors.push(<><strong>State/Province</strong> is required</>);
    if (!formData.country?.trim()) errors.push(<><strong>Country</strong> is required</>);

    if (formData.area && isNaN(parseFloat(formData.area))) {
      errors.push(<><strong>Area</strong> must be a valid number</>);
    }

    if (formData.mobile && !/^\d{10}$/.test(formData.mobile.replace(/\D/g, ""))) {
      errors.push(<><strong>Mobile</strong> must be a valid 10-digit number</>);
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.push(<><strong>Email</strong> must be valid</>);
    }

    return errors;
  };

  const prepareFormDataForAPI = (data: any) => {
    const apiData = { ...data };

    // Convert empty strings to null for numeric fields
    if (apiData.latitude === "") apiData.latitude = null;
    if (apiData.longitude === "") apiData.longitude = null;
    if (apiData.area === "") apiData.area = null;

    return apiData;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form
    const errors = validateStep1();
    if (errors.length > 0) {
      setValidationMessages(errors);
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem("authToken");
      if (!token) {
        setValidationMessages([<>Authentication token not found</>]);
        if (topRef.current) {
          topRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        setLoading(false);
        return;
      }

      const apiData = prepareFormDataForAPI(formData);

      await axios.put(`${API_URL}/farms/${farmId}/update/`, apiData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      Swal.fire({
        icon: "success",
        title: "Farm Updated!",
        text: "Farm updated successfully",
        showConfirmButton: false,
        timer: 1500,
      });

      setTimeout(() => {
        router.push(`/farms/${farmId}`);
      }, 1500);
    } catch (error: any) {
      console.error("Error updating farm:", error);
      if (error.response?.data) {
        const errors: React.ReactNode[] = [];
        if (error.response.data.error) {
          errors.push(<>{error.response.data.error}</>);
        } else {
          Object.entries(error.response.data).forEach(([field, messages]: [string, any]) => {
            if (Array.isArray(messages)) {
              messages.forEach((msg) => errors.push(<><strong>{field}</strong>: {msg}</>));
            } else {
              errors.push(<><strong>{field}</strong>: {messages}</>);
            }
          });
        }
        setValidationMessages(errors);
      } else {
        setValidationMessages([<>{error.message || "Failed to update farm"}</>]);
      }
      if (topRef.current) {
        topRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-4 sm:p-6 md:p-8" ref={topRef}>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => router.push(`/farms/${farmId}`)}
            className="flex items-center gap-2 text-gray-600 hover:text-green-600 transition mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">Back to Farm Details</span>
          </button>
          <h1 className="text-3xl font-bold text-gray-800">Edit Farm</h1>
          <p className="text-gray-600 mt-1">Update your farm information</p>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit}>
          <div className="bg-white rounded-xl shadow-lg p-6 sm:p-8">
            <Step1BasicDetails
              formData={formData}
              handleChange={handleChange}
              validationMessages={validationMessages}
            />
          </div>

          {/* Submit Button */}
          <div className="flex justify-end mt-6">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Updating..." : "Update Farm"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const EditFarmPage = () => (
  <Layout title="Edit Farm">
    <EditFarm />
  </Layout>
);

export default EditFarmPage;
