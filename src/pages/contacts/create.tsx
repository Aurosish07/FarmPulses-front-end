import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useRouter } from "next/router";
import Layout from "@/components/Layout";
import { useFarm } from "@/context/FarmContext";
import { ArrowLeft } from "lucide-react";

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

type NewContactData = Omit<
  Contact,
  "id" | "created_at" | "updated_at" | "tags"
> & {
  tags?: string;
  phone1_country_code?: string;
  phone1_number?: string;
  phone2_country_code?: string;
  phone2_number?: string;
};

interface Country {
  name: string;
  isoCode: string;
  phonecode: string;
  flag: string;
}

interface State {
  name: string;
  isoCode: string;
  countryCode: string;
}

const CreateContactPage = () => {
  const { selectedFarm }: any = useFarm();
  const [formData, setFormData] = useState<Partial<NewContactData>>({});
  const [loading, setLoading] = useState(false);
  const [validationMessages, setValidationMessages] = useState<string[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);
  const [states, setStates] = useState<State[]>([]);
  const [loadingStates, setLoadingStates] = useState(false);
  const router = useRouter();
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "";
  const token = typeof window !== "undefined" ? localStorage.getItem("authToken") : null;

  // Ref for scrolling to error section
  const errorSectionRef = useRef<HTMLDivElement>(null);

  // Static country codes for phone numbers (keeping your existing ones)
  const phoneCountryCodes = {
    India: "+91",
    "United States": "+1",
    "United Kingdom": "+44",
    Canada: "+1",
    Australia: "+61",
    Germany: "+49",
    France: "+33",
    Italy: "+39",
    Spain: "+34",
    Netherlands: "+31",
    Belgium: "+32",
    Switzerland: "+41",
    Austria: "+43",
    Sweden: "+46",
    Norway: "+47",
    Denmark: "+45",
    Finland: "+358",
    Japan: "+81",
    "South Korea": "+82",
    China: "+86",
    Singapore: "+65",
    Malaysia: "+60",
    Thailand: "+66",
    Indonesia: "+62",
    Philippines: "+63",
    Vietnam: "+84",
    UAE: "+971",
    "Saudi Arabia": "+966",
    "South Africa": "+27",
    Egypt: "+20",
    Brazil: "+55",
    Mexico: "+52",
    Argentina: "+54",
    Chile: "+56",
  };

  // Load countries from the npm package or static data
  useEffect(() => {
    const loadCountries = async () => {
      try {
        // Using the npm package country-state-city or static data
        const { Country } = await import('country-state-city');
        const allCountries = Country.getAllCountries();
        setCountries(allCountries);
      } catch (error) {
        console.error("Failed to load countries:", error);
        // Fallback to static countries list
        const staticCountries = Object.keys(phoneCountryCodes).map(name => ({
          name,
          isoCode: name === "India" ? "IN" : "US",
          phonecode: phoneCountryCodes[name as keyof typeof phoneCountryCodes].replace("+", ""),
          flag: ""
        }));
        setCountries(staticCountries);
      }
    };

    loadCountries();
  }, []);

  // Load states when country changes
  useEffect(() => {
    const loadStates = async () => {
      if (!formData.country) return;

      setLoadingStates(true);
      try {
        const { State } = await import('country-state-city');
        const selectedCountry = countries.find(c => c.name === formData.country);

        if (selectedCountry) {
          const countryStates = State.getStatesOfCountry(selectedCountry.isoCode);
          setStates(countryStates);
        }
      } catch (error) {
        console.error("Failed to load states:", error);
        setStates([]);
      } finally {
        setLoadingStates(false);
      }
    };

    if (countries.length > 0) {
      loadStates();
    }
  }, [formData.country, countries]);

  // Set default values based on farm location
  useEffect(() => {
    if (selectedFarm && countries.length > 0) {
      const farmCountry = selectedFarm.country || "India";
      const farmState = selectedFarm.state || "";
      const defaultCountryCode = phoneCountryCodes[farmCountry as keyof typeof phoneCountryCodes] || "+91";

      setFormData(prev => ({
        ...prev,
        country: farmCountry,
        state: farmState,
        phone1_country_code: defaultCountryCode,
        phone2_country_code: defaultCountryCode,
      }));
    }
  }, [selectedFarm, countries]);

  // Scroll to error section when validation errors occur
  useEffect(() => {
    if (validationMessages.length > 0 && errorSectionRef.current) {
      errorSectionRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
        inline: "nearest",
      });
    }
  }, [validationMessages]);

  // Function to format error messages with bold field names
  const formatErrorMessage = (message: string) => {
    const parts = message.split(" ");
    if (parts.length > 0) {
      // Highlight 'Email' in the specific error message
      if (message === "Please enter a valid Email") {
        return <>Please enter a valid <strong>Email</strong></>;
      } else if (message.includes("First name")) {
        return <><strong>First name</strong> {message.replace("First name", "")}</>;
      } else if (message.includes("Last name")) {
        return <><strong>Last name</strong> {message.replace("Last name", "")}</>;
      } else if (message.includes("Phone 1")) {
        return <><strong>Phone 1</strong> {message.replace("Phone 1", "")}</>;
      } else if (message.includes("Phone 2")) {
        return <><strong>Phone 2</strong> {message.replace("Phone 2", "")}</>;
      } else if (message.includes("Address 1")) {
        return <><strong>Address 1</strong> {message.replace("Address 1", "")}</>;
      } else if (message.includes("Village/City")) {
        return <><strong>Village/City</strong> {message.replace("Village/City", "")}</>;
      } else if (message.includes("Email address")) {
        return <><strong>Email address</strong> {message.replace("Email address", "")}</>;
      } else if (message.includes("Email")) {
        return <><strong>Email</strong> {message.replace("Email", "")}</>;
      } else if (message.includes("State")) {
        return <><strong>State</strong> {message.replace("State", "")}</>;
      } else if (message.includes("A contact")) {
        if (message.includes("Phone 1")) {
          return <>A contact with this <strong>Phone 1</strong> already exists</>;
        } else if (message.includes("Phone 2")) {
          return <>A contact with this <strong>Phone 2</strong> already exists</>;
        } else if (message.includes("Email address")) {
          return <>A contact with this <strong>Email address</strong> already exists</>;
        }
      } else if (message.includes("Error creating contact")) {
        return <><strong>Error creating contact:</strong> {message.replace("Error creating contact:", "")}</>;
      } else {
        return <><strong>{parts[0]}</strong> {parts.slice(1).join(" ")}</>;
      }
    }
    return message;
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Update phone country codes when country changes
    if (name === "country") {
      const countryCode = phoneCountryCodes[value as keyof typeof phoneCountryCodes] || "+91";
      setFormData((prev) => ({
        ...prev,
        [name]: value,
        phone1_country_code: countryCode,
        phone2_country_code: countryCode,
      }));
    }

    if (validationMessages.length > 0) {
      setValidationMessages([]);
    }
  };

  const handlePhoneNumberChange = (field: string, value: string) => {
    const numericValue = value.replace(/\D/g, "").slice(0, 10);
    setFormData((prev) => ({ ...prev, [field]: numericValue }));

    if (validationMessages.length > 0) {
      setValidationMessages([]);
    }
  };

  const validateEmail = (email: string): string[] => {
    const errors: string[] = [];

    if (!email) return errors;

    if (email.includes(" ")) {
      errors.push("Please enter a valid Email");
    }

    const atCount = (email.match(/@/g) || []).length;
    if (atCount !== 1) {
      errors.push("Please enter a valid Email");
    }

    const beforeAt = email.split("@")[0];
    if (!beforeAt || beforeAt.length === 0) {
      errors.push("Please enter a valid Email");
    }

    const afterAt = email.split("@")[1];
    if (afterAt) {
      const dotCount = (afterAt.match(/\./g) || []).length;
      if (dotCount !== 1) {
        errors.push("Please enter a valid Email");
      }

      if (afterAt.length === 0) {
        errors.push("Please enter a valid Email");
      }

      const afterDot = afterAt.split(".")[1];
      if (!afterDot || afterDot.length === 0) {
        errors.push("Please enter a valid Email");
      }
    }

    if (errors.length === 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push("Please enter a valid Email");
    }

    return errors;
  };

  const validateForm = async (): Promise<string[]> => {
    const errors: string[] = [];

    if (!formData.first_name?.trim()) {
      errors.push("First name is required");
    }

    if (!formData.phone1_number?.trim()) {
      errors.push("Phone 1 is required");
    } else if (formData.phone1_number.length !== 10) {
      errors.push("Phone 1 must be exactly 10 digits");
    } else if (!/^\d{10}$/.test(formData.phone1_number)) {
      errors.push("Phone 1 must contain only numbers");
    }

    if (formData.phone2_number && formData.phone2_number.trim()) {
      if (formData.phone2_number.length !== 10) {
        errors.push("Phone 2 must be exactly 10 digits");
      } else if (!/^\d{10}$/.test(formData.phone2_number)) {
        errors.push("Phone 2 must contain only numbers");
      }
    }

    if (!formData.address1?.trim()) {
      errors.push("Address 1 is required");
    }

    if (!formData.city?.trim()) {
      errors.push("Village/City is required");
    }

    if (!formData.state?.trim()) {
      errors.push("State is required");
    }

    if (formData.email?.trim()) {
      const emailErrors = validateEmail(formData.email.trim());
      errors.push(...emailErrors);
    }
    return errors;
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();

    setValidationMessages([]);

    const validationErrors = await validateForm();
    if (validationErrors.length > 0) {
      setValidationMessages(validationErrors);
      return;
    }

    if (!token) {
      setValidationMessages(["Authentication token not found."]);
      return;
    }

    setLoading(true);
    try {
      const dataToSend = {
        first_name: formData.first_name?.trim(),
        last_name: formData.last_name?.trim(),
        company: formData.company?.trim() || null,
        phone1: `${formData.phone1_country_code}${formData.phone1_number}`,
        phone2: formData.phone2_number
          ? `${formData.phone2_country_code}${formData.phone2_number}`
          : null,
        email: formData.email?.trim() || null,
        address1: formData.address1?.trim(),
        city: formData.city?.trim(),
        state: formData.state?.trim(),
        country: formData.country?.trim(),
        optional_field: formData.optional_field?.trim() || null,
        tags: (typeof formData.tags === "string" ? formData.tags : "")
          .split(",")
          .map((tag: string) => tag.trim())
          .filter((tag) => tag),
      };

      const response = await axios.post(`${API_URL}/contacts/`, dataToSend, {
        headers: { Authorization: `Bearer ${token}` },
      });

      router.push("/contacts");
    } catch (err: any) {
      const errorMsg =
        err.response?.data?.error || err.message || "Failed to create contact.";
      setValidationMessages([`Error creating contact: ${errorMsg}`]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Add Contact">
      <div className="p-2 sm:p-4 md:p-6 max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 border border-gray-100">
          {/* Reference point for scrolling to errors */}
          <div ref={errorSectionRef} />

          {/* Header with Back Button - Same style as activity page */}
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
              Add Contact
            </h1>
          </div>

          {/* Validation Messages at Top with Bold Field Names */}
          {validationMessages.length > 0 && (
            <div className="mb-6">
              <div className="flex">
                <div className="mt-2 text-sm text-red-700">
                  <ul className="list-disc list-inside space-y-1">
                    {validationMessages.map((message, index) => (
                      <li key={index}>{formatErrorMessage(message)}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-4 sm:space-y-5">
            <form onSubmit={handleCreate} className="space-y-4 sm:space-y-5">
              {/* Name Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="first_name" className="block text-sm font-semibold text-gray-700 mb-1">
                    First Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="first_name"
                    id="first_name"
                    value={formData.first_name || ""}
                    onChange={handleInputChange}
                    className="mt-1 block w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="last_name" className="block text-sm font-semibold text-gray-700 mb-1">
                    Last Name
                  </label>
                  <input
                    type="text"
                    name="last_name"
                    id="last_name"
                    value={formData.last_name || ""}
                    onChange={handleInputChange}
                    className="mt-1 block w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="company" className="block text-sm font-semibold text-gray-700 mb-1">
                    Company
                  </label>
                  <input
                    type="text"
                    name="company"
                    id="company"
                    value={formData.company || ""}
                    onChange={handleInputChange}
                    className="mt-1 block w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
                  />
                </div>

                  <div>
                  <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    type="text"
                    name="email"
                    id="email"
                    value={formData.email || ""}
                    onChange={handleInputChange}
                    className="block w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
                  />
                </div>
                </div>

              {/* Phone and Email Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Phone 1 */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Phone 1 <span className="text-red-500">*</span>
                  </label>
                  <div className="flex">
                    <select
                      name="phone1_country_code"
                      value={formData.phone1_country_code || "+91"}
                      onChange={handleInputChange}
                      className="block w-16 px-2 py-2 border border-gray-300 rounded-l-lg shadow-sm focus:ring-2 focus:ring-green-400 focus:outline-none text-sm"
                    >
                      {Object.entries(phoneCountryCodes).map(([country, code]) => (
                        <option key={country} value={code}>
                          {code}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      name="phone1_number"
                      value={formData.phone1_number || ""}
                      onChange={(e) =>
                        handlePhoneNumberChange("phone1_number", e.target.value)
                      }
                      placeholder="10-digit number"
                      maxLength={10}
                      className="flex-1 block px-3 sm:px-4 py-2 border border-l-0 border-gray-300 rounded-r-lg shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Phone 2 */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Phone 2
                  </label>
                  <div className="flex">
                    <select
                      name="phone2_country_code"
                      value={formData.phone2_country_code || "+91"}
                      onChange={handleInputChange}
                      className="block w-16 px-2 py-2 border border-gray-300 rounded-l-lg shadow-sm focus:ring-2 focus:ring-green-400 focus:outline-none text-sm"
                    >
                      {Object.entries(phoneCountryCodes).map(([country, code]) => (
                        <option key={country} value={code}>
                          {code}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      name="phone2_number"
                      value={formData.phone2_number || ""}
                      onChange={(e) =>
                        handlePhoneNumberChange("phone2_number", e.target.value)
                      }
                      placeholder="10-digit number"
                      maxLength={10}
                      className="flex-1 block px-3 sm:px-4 py-2 border border-l-0 border-gray-300 rounded-r-lg shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Address Field */}
              <div>
                <label htmlFor="address1" className="block text-sm font-semibold text-gray-700 mb-1">
                  Address 1 <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="address1"
                  id="address1"
                  value={formData.address1 || ""}
                  onChange={handleInputChange}
                  rows={3}
                  className="mt-1 block w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
                />
              </div>

              {/* Location Fields with Dynamic Country/State */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="city" className="block text-sm font-semibold text-gray-700 mb-1">
                    Village/City <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="city"
                    id="city"
                    value={formData.city || ""}
                    onChange={handleInputChange}
                    className="mt-1 block w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="state" className="block text-sm font-semibold text-gray-700 mb-1">
                    State <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="state"
                    name="state"
                    value={formData.state || ""}
                    onChange={handleInputChange}
                    disabled={loadingStates}
                    className="mt-1 block w-full rounded-lg px-4 py-2 border border-gray-300 shadow-sm focus:ring-2 focus:ring-green-400 focus:outline-none disabled:bg-gray-100"
                  >
                    <option value="">
                      {loadingStates ? "Loading states..." : "Select State"}
                    </option>
                    {states.map((state) => (
                      <option key={state.isoCode} value={state.name}>
                        {state.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="country" className="block text-sm font-semibold text-gray-700 mb-1">
                    Country
                  </label>
                  <select
                    name="country"
                    id="country"
                    value={formData.country || "India"}
                    onChange={handleInputChange}
                    className="mt-1 block w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
                  >
                    {countries.map((country) => (
                      <option key={country.isoCode} value={country.name}>
                        {country.flag} {country.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Optional Field and Tags */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="optional_field" className="block text-sm font-semibold text-gray-700 mb-1">
                    Optional Field (OF)
                  </label>
                  <input
                    type="text"
                    name="optional_field"
                    id="optional_field"
                    value={formData.optional_field || ""}
                    onChange={handleInputChange}
                    className="mt-1 block w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="tags" className="block text-sm font-semibold text-gray-700 mb-1">
                    Tags (comma-separated)
                  </label>
                  <input
                    type="text"
                    name="tags"
                    id="tags"
                    value={formData.tags || ""}
                    onChange={handleInputChange}
                    placeholder="customer, supplier, partner"
                    className="mt-1 block w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <button
                type="submit"
                disabled={loading}
                className="w-full text-white bg-green-700 hover:bg-green-800 focus:ring-4 focus:outline-none focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center"
              >
                {loading ? "Adding..." : "Add Contact"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default CreateContactPage;
