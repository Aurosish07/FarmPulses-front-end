"use client";

import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import Swal from 'sweetalert2';
import { ArrowLeft, AlertCircle, Upload, User } from "lucide-react";
import { useParams } from 'next/navigation'
import Layout from "@/components/Layout";

const UserEdit = () => {
    const [formData, setFormData] = useState<any>({
        user_id: "",
        first_name: "",
        last_name: "",
        gender: "male",
        dob: "",
        email: "",
        profile_pic: null,
        contact1: "",
        contact2: "",
        emergency_contact: "",
        address1: "",
        village_town_city: "",
        state: "",
        country: "India",
        of: "",
        proof_type1: "",
        id_number1: "",
        proof_type2: "",
        id_number2: "",
        role: "field_worker",
        date_of_joining: "",
    });

    const [profilePicPreview, setProfilePicPreview] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [validationMessages, setValidationMessages] = useState<React.ReactNode[]>([]);
    const [countries, setCountries] = useState<any[]>([]);
    const [states, setStates] = useState<any[]>([]);
    const [loadingStates, setLoadingStates] = useState(false);
    const router = useRouter();
    const params = useParams();
    const { id } = params;
    const fileInputRef = useRef<HTMLInputElement>(null);
    const topRef = useRef<HTMLDivElement>(null);

    const API_URL = process.env.NEXT_PUBLIC_API_URL || "";

    useEffect(() => {
        const fetchUser = async () => {
            setLoading(true);

            const token = localStorage.getItem("authToken");
            if (!token) {
                Swal.fire("Error", "Authentication token not found.", "error");
                setLoading(false);
                return;
            }

            try {
                const response = await axios.get(`${API_URL}/users/${id}/`, {
                    headers: { Authorization: `Bearer ${token}` },
                });

                const userData = response.data;
                setFormData({
                    ...userData,
                    profile_pic: null, // Don't set file object from API
                });

                // Set profile pic preview if exists
                if (userData.profile_pic) {
                    setProfilePicPreview(userData.profile_pic);
                }
            } catch (err: any) {
                const errorMsg = err.response?.data?.error || err.message || "Failed to fetch user.";
                Swal.fire("Error", errorMsg, "error");
                console.error("Error fetching user:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchUser();
    }, [API_URL, id]);

    useEffect(() => {
        if (validationMessages.length > 0 && topRef.current) {
            topRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    }, [validationMessages]);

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

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;
        if (name === "country") {
            setFormData((prevData: any) => ({ ...prevData, country: value, state: "" }));
        } else {
            setFormData((prevData: any) => ({ ...prevData, [name]: value }));
        }

        if (validationMessages.length > 0) {
            setValidationMessages([]);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setFormData((prev: any) => ({ ...prev, profile_pic: file }));

            // Create preview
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

        setSubmitting(true);

        const token = localStorage.getItem("authToken");
        if (!token) {
            setValidationMessages([<>Authentication token not found</>]);
            setSubmitting(false);
            if (topRef.current) {
                topRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
            }
            return;
        }

        try {
            const submitData = new FormData();

            // Add all form fields except profile_pic
            Object.keys(formData).forEach((key) => {
                if (key !== "profile_pic" && formData[key] !== null && formData[key] !== undefined) {
                    submitData.append(key, formData[key]);
                }
            });

            // Add profile pic if a new file was selected
            if (formData.profile_pic instanceof File) {
                submitData.append("profile_pic", formData.profile_pic);
            }

            const response = await axios.put(`${API_URL}/users/${id}/update/`, submitData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "multipart/form-data",
                },
            });

            Swal.fire({
                icon: "success",
                title: "User Updated!",
                text: response.data.message || "User updated successfully",
                showConfirmButton: false,
                timer: 1500,
            });

            setTimeout(() => {
                router.push("/users");
            }, 1500);
        } catch (err: any) {
            const errorMsg = err.response?.data?.error || err.message || "Failed to update user.";
            setValidationMessages([<>{errorMsg}</>]);
            if (topRef.current) {
                topRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
            }
            console.error("Error updating user:", err);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <Layout title="Edit User">
                <div className="min-h-screen bg-gray-50 p-4 md:p-8">
                    <div className="max-w-5xl mx-auto">
                        <div className="bg-white rounded-lg shadow-md p-8">
                            <p className="text-center text-gray-500">Loading user data...</p>
                        </div>
                    </div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout title="Edit User">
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
                            Edit User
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
                                            value={formData.first_name || ""}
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
                                            value={formData.last_name || ""}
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
                                            value={formData.user_id || ""}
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
                                            value={formData.gender || "male"}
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
                                        Date of Birth <span className="text-red-500">*</span> <span className="text-xs text-gray-500">(Must be 18+)</span>
                                    </label>
                                    <input
                                        type="date"
                                        name="dob"
                                        value={formData.dob || ""}
                                        onChange={handleChange}
                                        placeholder="Enter last name"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                                        Gender <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        name="gender"
                                        value={formData.gender || ""}
                                        onChange={handleChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                    >
                                        <option value="male">Male</option>
                                        <option value="female">Female</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                                        Date of Birth <span className="text-red-500">*</span> <span className="text-xs text-gray-500">(Must be 18+)</span>
                                    </label>
                                    <input
                                        type="date"
                                        name="dob"
                                        value={formData.dob || ""}
                                        onChange={handleChange}
                                        max={new Date().toISOString().split("T")[0]}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email || ""}
                                        onChange={handleChange}
                                        placeholder="Enter email address"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Contact & Address */}
                        <div className="bg-white rounded-lg shadow-md p-6">
                            <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2">Contact & Address</h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                                        Phone 1 <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="contact1"
                                        value={formData.contact1 || ""}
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
                                        value={formData.contact2 || ""}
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
                                        value={formData.emergency_contact || ""}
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
                                    value={formData.address1 || ""}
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
                                        value={formData.village_town_city || ""}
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
                                        value={formData.state || ""}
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
                                        value={formData.country || ""}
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
                                    value={formData.of || ""}
                                    onChange={handleChange}
                                    placeholder="Any additional information"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                />
                            </div>
                        </div>

                        {/* ID Proof Details */}
                        <div className="bg-white rounded-lg shadow-md p-6">
                            <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2">ID Proof Details</h3>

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
                                                value={formData.proof_type1 || ""}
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
                                                value={formData.id_number1 || ""}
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
                                                value={formData.proof_type2 || ""}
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
                                                value={formData.id_number2 || ""}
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
                        <div className="bg-white rounded-lg shadow-md p-6">
                            <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2">Employment Details</h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                                        Role <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        name="role"
                                        value={formData.role || ""}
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
                                        value={formData.date_of_joining || ""}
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
                                disabled={submitting}
                                className="px-8 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {submitting ? "Updating..." : "Update User"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </Layout>
    );
};

export default UserEdit;
