"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { ArrowLeft, AlertCircle, Upload, User, Shield } from "lucide-react";
import Layout from "@/components/Layout";
import Swal from 'sweetalert2';

const STORAGE_KEY = "user_create_draft";

const CreateUser = () => {
  const [showDraftModal, setShowDraftModal] = useState(false);
  const [profilePicPreview, setProfilePicPreview] = useState<string | null>(null);

  const [formData, setFormData] = useState<any>({
    // Basic Details
    user_id: "",
    first_name: "",
    last_name: "",
    gender: "male",
    dob: "",
    email: "",
    password: "",
    confirm_password: "",
    profile_pic: null,

    // Contact & Address
    contact1: "",
    contact2: "",
    emergency_contact: "",
    address1: "",
    village_town_city: "",
    state: "",
    country: "India",
    of: "",

    // ID Proofs
    proof_type1: "",
    id_number1: "",
    proof_type2: "",
    id_number2: "",

    // Employment
    role: "field_worker",
    date_of_joining: new Date().toISOString().split("T")[0],
  });

  const [loading, setLoading] = useState(false);
  const [validationMessages, setValidationMessages] = useState<React.ReactNode[]>([]);
  const [dobValidation, setDobValidation] = useState<{ valid: boolean; message: string } | null>(null);
  const [countries, setCountries] = useState<any[]>([]);
  const [states, setStates] = useState<any[]>([]);
  const [loadingStates, setLoadingStates] = useState(false);
  const router = useRouter();
  const topRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "";

  // Check for saved draft on mount and fetch farm data
  useEffect(() => {
    const savedDraft = localStorage.getItem(STORAGE_KEY);
    if (savedDraft) {
      setShowDraftModal(true);
    }

    // Fetch farm data to auto-fill country and state
    const fetchFarmData = async () => {
      try {
        const token = localStorage.getItem("authToken");
        if (!token) return;

        const response = await axios.get(`${API_URL}/farms/`, {
          headers: { Authorization: `Bearer ${token}` },
          params: { page_size: 1 } // Get first farm
        });

        const farms = response.data.results || response.data.farms || [];
        if (farms.length > 0) {
          const farmData = farms[0];
          setFormData((prev: any) => ({
            ...prev,
            country: farmData.country || "India",
            state: farmData.state || "",
          }));
        }
      } catch (error) {
        console.error("Error fetching farm data:", error);
      }
    };

    fetchFarmData();
  }, []);

  // Load countries from country-state-city package
  useEffect(() => {
    const loadCountries = async () => {
      try {
        const { Country } = await import('country-state-city');
        const allCountries = Country.getAllCountries();
        setCountries(allCountries);
      } catch (error) {
        console.error("Failed to load countries:", error);
      }
    };
    loadCountries();
  }, []);

  // Load states when country changes
  useEffect(() => {
    const loadStates = async () => {
      if (!formData.country || countries.length === 0) return;
      setLoadingStates(true);
      try {
        const { State } = await import('country-state-city');
        const selectedCountry = countries.find((c: any) => c.name === formData.country);
        if (selectedCountry) {
          const countryStates = State.getStatesOfCountry(selectedCountry.isoCode);
          setStates(countryStates);
        } else {
          setStates([]);
        }
      } catch (error) {
        console.error("Failed to load states:", error);
        setStates([]);
      } finally {
        setLoadingStates(false);
      }
    };
    loadStates();
  }, [formData.country, countries]);

  // Save draft
  useEffect(() => {
    if (formData.first_name || formData.email) {
      const draftData = {
        formData: { ...formData, profile_pic: null },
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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;

    if (name === "country") {
      setFormData((prev: any) => ({ ...prev, country: value, state: "" }));
    } else {
      setFormData((prev: any) => ({ ...prev, [name]: value }));
    }

    // Real-time DOB validation
    if (name === "dob" && value) {
      const validation = validateDOB(value);
      setDobValidation(validation);
    } else if (name === "dob") {
      setDobValidation(null);
    }

    if (validationMessages.length > 0) {
      setValidationMessages([]);
    }
  };

  const validateDOB = (dob: string): { valid: boolean; message: string } => {
    const today = new Date();
    const birthDate = new Date(dob);

    // Check if date is in the future
    if (birthDate > today) {
      return { valid: false, message: "Date of birth cannot be in the future" };
    }

    // Check age
    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    const isAtLeast18 =
      monthDiff > 0 || (monthDiff === 0 && today.getDate() >= birthDate.getDate())
        ? age >= 18
        : age - 1 >= 18;

    if (isAtLeast18) {
      return { valid: true, message: "✓ Valid age" };
    } else {
      return { valid: false, message: "Must be at least 18 years old" };
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setFormData((prev: any) => ({ ...prev, profile_pic: file }));

      // Add preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePicPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const validateAge18Plus = (dob: string): boolean => {
    if (!dob) return false;
    const today = new Date();
    const birthDate = new Date(dob);
    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      return age - 1 >= 18;
    }
    return age >= 18;
  };

  const validateForm = (): boolean => {
    const errors: React.ReactNode[] = [];

    // Basic Details
    if (!formData.first_name?.trim()) errors.push(<><strong>First Name</strong> is required</>);
    if (!formData.gender) errors.push(<><strong>Gender</strong> is required</>);
    if (!formData.dob) {
      errors.push(<><strong>Date of Birth</strong> is required</>);
    } else if (!validateAge18Plus(formData.dob)) {
      errors.push(<>User must be at least 18 years old</>);
    } else if (new Date(formData.dob) > new Date()) {
      errors.push(<><strong>Date of Birth</strong> cannot be in the future</>);
    }
    if (!formData.password || formData.password.length < 8) {
      errors.push(<><strong>Password</strong> must be at least 8 characters</>);
    } else if (!/[A-Za-z]/.test(formData.password) || !/\d/.test(formData.password)) {
      errors.push(<><strong>Password</strong> must contain both letters and numbers</>);
    }
    if (formData.password !== formData.confirm_password) {
      errors.push(<>Passwords do not match</>);
    }
    if (formData.user_id && !/^[a-zA-Z0-9]+$/.test(formData.user_id)) {
      errors.push(<><strong>User ID</strong> must be alphanumeric with no special characters or spaces</>);
    }
    if (formData.user_id && formData.user_id.length > 10) {
      errors.push(<><strong>User ID</strong> must be maximum 10 characters</>);
    }

    // Contact & Address
    if (!formData.contact1?.trim()) {
      errors.push(<><strong>Phone 1</strong> is required</>);
    } else if (!/^\d{10}$/.test(formData.contact1.replace(/[\s\-\(\)]/g, ""))) {
      errors.push(<><strong>Phone 1</strong> must be 10 digits</>);
    }
    if (formData.contact2 && !/^\d{10}$/.test(formData.contact2.replace(/[\s\-\(\)]/g, ""))) {
      errors.push(<><strong>Phone 2</strong> must be 10 digits</>);
    }
    if (!formData.address1?.trim()) errors.push(<><strong>Address</strong> is required</>);
    if (!formData.village_town_city?.trim()) errors.push(<><strong>Village/Town/City</strong> is required</>);
    if (!formData.state?.trim()) errors.push(<><strong>State</strong> is required</>);
    if (!formData.country?.trim()) errors.push(<><strong>Country</strong> is required</>);

    // ID Proofs
    if (formData.proof_type1 === "pan" && formData.id_number1) {
      if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(formData.id_number1.toUpperCase())) {
        errors.push(<>Invalid <strong>PAN</strong> format (e.g., ABCDE1234F)</>);
      }
    }
    if (formData.proof_type1 === "uid" && formData.id_number1) {
      if (!/^\d{12}$/.test(formData.id_number1)) {
        errors.push(<><strong>UID</strong> must be 12 digits</>);
      }
    }
    if (formData.proof_type1 === "voter_id" && formData.id_number1) {
      if (!/^[A-Z0-9]{10}$/.test(formData.id_number1.toUpperCase())) {
        errors.push(<><strong>Voter ID</strong> must be 10 alphanumeric characters</>);
      }
    }

    // Employment
    if (!formData.role) errors.push(<><strong>Role</strong> is required</>);
    if (!formData.date_of_joining) {
      errors.push(<><strong>Date of Joining</strong> is required</>);
    } else if (new Date(formData.date_of_joining) > new Date()) {
      errors.push(<><strong>Date of Joining</strong> cannot be in the future</>);
    }

    setValidationMessages(errors);
    return errors.length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem("authToken");
      const submitData = new FormData();

      // Add all form fields
      Object.keys(formData).forEach((key) => {
        if (key !== "confirm_password" && key !== "profile_pic" && formData[key]) {
          submitData.append(key, formData[key]);
        }
      });

      // Add profile pic if exists
      if (formData.profile_pic) {
        submitData.append("profile_pic", formData.profile_pic);
      }

      const response = await axios.post(
        `${API_URL}/create-user/`,
        submitData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      Swal.fire({
        icon: "success",
        title: "User Created!",
        text: response.data.message || "User created successfully",
        showConfirmButton: false,
        timer: 1500,
      });

      localStorage.removeItem(STORAGE_KEY);

      setTimeout(() => {
        router.push("/users");
      }, 1500);
    } catch (error: any) {
      // Prevent React dev error overlay from showing
      if (error.response?.data?.error) {
        const errorMsg = error.response.data.error;
        setValidationMessages([<>{errorMsg}</>]);
        if (topRef.current) {
          topRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      } else {
        // Handle other errors gracefully
        const errorMsg = error.message || "Failed to create user";
        setValidationMessages([<>{errorMsg}</>]);
        if (topRef.current) {
          topRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Add User">
      <div className="p-2 sm:p-4 md:p-6 max-w-4xl mx-auto" ref={topRef}>
        <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 border border-gray-100">
          <div className="flex flex-col sm:grid sm:grid-cols-5 items-start sm:items-center gap-2 sm:gap-0">
            <div className="flex items-center gap-3 mb-6 col-span-1">
              <button
                onClick={() => router.push("/users")}
                className="inline-flex items-center text-gray-600 hover:text-green-600 transition text-sm"
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                Back
              </button>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-800 mb-6 sm:text-center col-span-3">
              Add User
            </h1>
          </div>

          {/* Validation Messages */}
          {validationMessages.length > 0 && (
            <ul className="mb-4 text-red-600 text-sm list-disc list-inside">
              {validationMessages.map((msg, index) => (
                <li key={index}>{msg}</li>
              ))}
            </ul>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Details */}
            <div>
              <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2">Basic Details</h3>

              {/* Profile Picture and Basic Fields */}
              <div className="flex flex-col md:flex-row gap-6 mb-6">
                {/* Left Side - Profile Picture */}
                <div className="flex flex-col items-center justify-center md:w-48">
                  <div className="relative">
                    <div className="w-32 h-32 rounded-full border-4 border-green-500 overflow-hidden bg-gray-100 flex items-center justify-center">
                      {profilePicPreview ? (
                        <img src={profilePicPreview} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-16 h-16 text-gray-400" />
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute bottom-0 right-0 bg-green-600 text-white p-2 rounded-full hover:bg-green-700 transition"
                    >
                      <Upload className="w-4 h-4" />
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-2 text-center">Upload Profile Picture (Optional)</p>
                </div>

                {/* Right Side - 4 Fields in 2 Rows */}
                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      First Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="first_name"
                      value={formData.first_name}
                      onChange={handleChange}
                      placeholder="Enter first name"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Last Name</label>
                    <input
                      type="text"
                      name="last_name"
                      value={formData.last_name}
                      onChange={handleChange}
                      placeholder="Enter last name"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      User ID <span className="text-xs text-gray-500">(Optional, max 10 chars)</span>
                    </label>
                    <input
                      type="text"
                      name="user_id"
                      value={formData.user_id}
                      onChange={handleChange}
                      maxLength={10}
                      placeholder="e.g., USER001"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Gender <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Date of Birth <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    name="dob"
                    value={formData.dob}
                    onChange={handleChange}
                    max={new Date().toISOString().split("T")[0]}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                  {dobValidation && (
                    <p
                      className={`text-xs mt-1 font-medium ${
                        dobValidation.valid ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      {dobValidation.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter email address"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Password <span className="text-red-500">*</span> <span className="text-xs text-gray-500">(Min 8 chars, letters + numbers)</span>
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter password"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Confirm Password <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    name="confirm_password"
                    value={formData.confirm_password}
                    onChange={handleChange}
                    placeholder="Confirm password"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            {/* Contact & Address */}
            <div>
              <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2 mt-6">Contact & Address</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Phone 1 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="contact1"
                    value={formData.contact1}
                    onChange={handleChange}
                    placeholder="10-digit phone number"
                    maxLength={10}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Phone 2</label>
                  <input
                    type="text"
                    name="contact2"
                    value={formData.contact2}
                    onChange={handleChange}
                    placeholder="Alternate phone number"
                    maxLength={10}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Emergency Contact</label>
                  <input
                    type="text"
                    name="emergency_contact"
                    value={formData.emergency_contact}
                    onChange={handleChange}
                    placeholder="Emergency contact number"
                    maxLength={10}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Address <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="address1"
                  value={formData.address1}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Enter complete address"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Village/Town/City <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="village_town_city"
                    value={formData.village_town_city}
                    onChange={handleChange}
                    placeholder="Enter city"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    State <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    disabled={loadingStates || states.length === 0}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white disabled:bg-gray-100 disabled:text-gray-400"
                  >
                    <option value="">
                      {loadingStates ? "Loading states..." : states.length === 0 ? "No states available" : "Select state"}
                    </option>
                    {states.map((s: any) => (
                      <option key={s.isoCode} value={s.name}>{s.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Country <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white"
                  >
                    <option value="">Select country</option>
                    {countries.map((c: any) => (
                      <option key={c.isoCode} value={c.name}>{c.flag} {c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Optional Field (OF)</label>
                <input
                  type="text"
                  name="of"
                  value={formData.of}
                  onChange={handleChange}
                  placeholder="Any additional information"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* ID Proof Details */}
            <div>
              <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2 mt-6">ID Proof Details</h3>

              <div className="bg-blue-50 border-l-4 border-blue-500 p-3 rounded mb-4">
                <p className="text-sm text-blue-800">
                  <strong>Note:</strong> ID information will be encrypted and stored securely.
                </p>
              </div>

              <div className="space-y-4">
                <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                  <h4 className="font-semibold text-gray-700 mb-3">Primary ID Proof</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Proof Type</label>
                      <select
                        name="proof_type1"
                        value={formData.proof_type1}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white"
                      >
                        <option value="">Select Proof Type</option>
                        <option value="uid">UID (Aadhaar)</option>
                        <option value="pan">PAN</option>
                        <option value="driving_license">Driving License</option>
                        <option value="voter_id">Voter ID</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">ID Number</label>
                      <input
                        type="text"
                        name="id_number1"
                        value={formData.id_number1}
                        onChange={handleChange}
                        placeholder={
                          formData.proof_type1 === "pan" ? "e.g., ABCDE1234F" :
                          formData.proof_type1 === "uid" ? "12-digit number" :
                          formData.proof_type1 === "voter_id" ? "10 alphanumeric chars" :
                          "Enter ID number"
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>

                <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                  <h4 className="font-semibold text-gray-700 mb-3">Secondary ID Proof (Optional)</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Proof Type</label>
                      <select
                        name="proof_type2"
                        value={formData.proof_type2}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white"
                      >
                        <option value="">Select Proof Type</option>
                        <option value="uid">UID (Aadhaar)</option>
                        <option value="pan">PAN</option>
                        <option value="driving_license">Driving License</option>
                        <option value="voter_id">Voter ID</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">ID Number</label>
                      <input
                        type="text"
                        name="id_number2"
                        value={formData.id_number2}
                        onChange={handleChange}
                        placeholder="Enter ID number"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Employment Details */}
            <div>
              <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2 mt-6">Employment Details</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Role <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="field_worker">Field Worker</option>
                    <option value="admin">Admin</option>
                    <option value="accountant">Accountant</option>
                    <option value="farm_owner">Farm Owner</option>
                    <option value="farm_manager">Farm Manager</option>
                    <option value="viewer">Viewer</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Date of Joining <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    name="date_of_joining"
                    value={formData.date_of_joining}
                    onChange={handleChange}
                    max={new Date().toISOString().split("T")[0]}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-4">
              <button
                type="button"
                onClick={() => router.push("/users")}
                className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-8 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Adding..." : "Add User"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Draft Modal */}
      {showDraftModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-md w-full p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-3">Resume Draft?</h2>
            <p className="text-gray-600 mb-6">
              You have an unsaved draft. Would you like to continue where you left off?
            </p>
            <div className="flex gap-3">
              <button
                onClick={discardDraft}
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition"
              >
                Start Fresh
              </button>
              <button
                onClick={loadDraft}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition"
              >
                Resume Draft
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default CreateUser;
