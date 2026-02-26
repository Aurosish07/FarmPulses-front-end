"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/router";
import axios from "axios";
import Swal from 'sweetalert2';
import { ArrowLeft, AlertCircle } from "lucide-react";
import Layout from "@/components/Layout";
import Step1BasicDetails from "@/components/FarmSteps/Step1BasicDetails";

const STORAGE_KEY = "farm_create_draft";

const CreateFarm = () => {
  const [showDraftModal, setShowDraftModal] = useState(false);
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
  const [validationMessages, setValidationMessages] = useState<React.ReactNode[]>([]);
  const router = useRouter();
  const topRef = useRef<HTMLDivElement>(null);
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "";

  // Check for saved draft on mount
  useEffect(() => {
    const savedDraft = localStorage.getItem(STORAGE_KEY);
    if (savedDraft) {
      setShowDraftModal(true);
    }
  }, []);

  // Save draft to localStorage on formData change
  useEffect(() => {
    if (formData.name || formData.short_name || formData.address_line1) {
      const draftData = {
        formData,
        timestamp: new Date().toISOString(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(draftData));
    }
  }, [formData]);

  useEffect(() => {
    if (validationMessages.length > 0 && topRef.current) {
      topRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [validationMessages]);

  const loadDraft = () => {
    const savedDraft = localStorage.getItem(STORAGE_KEY);
    if (savedDraft) {
      const { formData: savedFormData } = JSON.parse(savedDraft);
      setFormData(savedFormData);
    }
    setShowDraftModal(false);
  };

  const discardDraft = () => {
    localStorage.removeItem(STORAGE_KEY);
    setShowDraftModal(false);
  };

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

  const validateForm = (): React.ReactNode[] => {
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const errors = validateForm();
    if (errors.length > 0) {
      setValidationMessages(errors);
      return;
    }

    const token = localStorage.getItem("authToken");
    if (!token) {
      setValidationMessages([<>Authentication token not found</>]);
      if (topRef.current) {
        topRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      return;
    }

    try {
      setLoading(true);
      setValidationMessages([]);

      await axios.post(`${API_URL}/farms/create/`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      Swal.fire({
        icon: "success",
        title: "Farm Created!",
        text: "Farm created successfully",
        showConfirmButton: false,
        timer: 1500,
      });

      // Clear draft from localStorage on success
      localStorage.removeItem(STORAGE_KEY);

      setTimeout(() => {
        router.push("/farms");
      }, 1500);
    } catch (error: any) {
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
        setValidationMessages([<>{error.message || "Failed to create farm"}</>]);
      }
      if (topRef.current) {
        topRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-2 sm:p-4 md:p-6 max-w-4xl mx-auto">
      <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 border border-gray-100">
        <div ref={topRef} />

        {/* Header with Back Button */}
        <div className="flex flex-col sm:grid sm:grid-cols-5 items-start sm:items-center gap-2 sm:gap-0 mb-6">
          <div className="col-span-1">
            <button
              onClick={() => router.back()}
              className="inline-flex items-center text-gray-600 hover:text-green-600 transition text-sm"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              Back
            </button>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-800 sm:col-span-3 sm:text-center">
            Add Farm
          </h1>
        </div>

        {/* Draft Banner */}
        {showDraftModal && (
          <div className="mb-4 bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />
              <span className="text-sm text-amber-800 font-medium">
                You have a saved draft. Would you like to continue?
              </span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={discardDraft}
                className="px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50 transition"
              >
                Start Fresh
              </button>
              <button
                onClick={loadDraft}
                className="px-3 py-1.5 text-xs font-medium text-white bg-green-600 rounded hover:bg-green-700 transition"
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <Step1BasicDetails
            formData={formData}
            handleChange={handleChange}
            validationMessages={validationMessages}
          />

          {/* Submit Button */}
          <div className="flex justify-end mt-6 pt-6 border-t">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm font-medium disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {loading ? "Creating Farm..." : "Create Farm"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const CreateFarmPage = () => (
  <Layout title="Add Farm">
    <CreateFarm />
  </Layout>
);

export default CreateFarmPage;
