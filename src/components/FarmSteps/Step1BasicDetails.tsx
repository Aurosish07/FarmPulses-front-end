import React, { useState, useEffect } from "react";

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

interface Step1Props {
  formData: any;
  handleChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
  validationMessages: React.ReactNode[];
}

const Step1BasicDetails: React.FC<Step1Props> = ({ formData, handleChange, validationMessages }) => {
  const [countries, setCountries] = useState<Country[]>([]);
  const [states, setStates] = useState<State[]>([]);
  const [loadingStates, setLoadingStates] = useState(false);

  // Load countries on mount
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

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Validation Messages */}
      {validationMessages.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <ul className="list-disc list-inside space-y-1 text-sm text-red-700">
            {validationMessages.map((message, index) => (
              <li key={index}>{message}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Farm Name and Short Name */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-1">
            Farm Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="name"
            id="name"
            value={formData.name || ""}
            onChange={handleChange}
            className="block w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="short_name" className="block text-sm font-semibold text-gray-700 mb-1">
            Short Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="short_name"
            id="short_name"
            value={formData.short_name || ""}
            onChange={handleChange}
            className="block w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
          />
        </div>
      </div>

      {/* Address Fields */}
      <div>
        <label htmlFor="address_line1" className="block text-sm font-semibold text-gray-700 mb-1">
          Address 1 <span className="text-red-500">*</span>
        </label>
        <textarea
          name="address_line1"
          id="address_line1"
          value={formData.address_line1 || ""}
          onChange={handleChange}
          rows={2}
          className="block w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="address_line2" className="block text-sm font-semibold text-gray-700 mb-1">
          Address 2
        </label>
        <textarea
          name="address_line2"
          id="address_line2"
          value={formData.address_line2 || ""}
          onChange={handleChange}
          rows={2}
          className="block w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
        />
      </div>

      {/* City, Pincode, State, Country */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="city" className="block text-sm font-semibold text-gray-700 mb-1">
            Village/Town/City <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="city"
            id="city"
            value={formData.city || ""}
            onChange={handleChange}
            className="block w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="pincode" className="block text-sm font-semibold text-gray-700 mb-1">
            Pin Code
          </label>
          <input
            type="text"
            name="pincode"
            id="pincode"
            value={formData.pincode || ""}
            onChange={handleChange}
            maxLength={10}
            className="block w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="country" className="block text-sm font-semibold text-gray-700 mb-1">
            Country <span className="text-red-500">*</span>
          </label>
          <select
            name="country"
            id="country"
            value={formData.country || "India"}
            onChange={handleChange}
            className="block w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
          >
            <option value="">Select Country</option>
            {countries.map((country) => (
              <option key={country.isoCode} value={country.name}>
                {country.flag} {country.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="state" className="block text-sm font-semibold text-gray-700 mb-1">
            State/Province <span className="text-red-500">*</span>
          </label>
          <select
            id="state"
            name="state"
            value={formData.state || ""}
            onChange={handleChange}
            disabled={loadingStates || !formData.country}
            className="block w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none disabled:bg-gray-100"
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
      </div>

      {/* Mobile and Email */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="mobile" className="block text-sm font-semibold text-gray-700 mb-1">
            Mobile
          </label>
          <input
            type="text"
            name="mobile"
            id="mobile"
            value={formData.mobile || ""}
            onChange={handleChange}
            maxLength={10}
            placeholder="10-digit number"
            className="block w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-1">
            Email
          </label>
          <input
            type="email"
            name="email"
            id="email"
            value={formData.email || ""}
            onChange={handleChange}
            className="block w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
          />
        </div>
      </div>

      {/* Plus Code, Latitude, Longitude */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="plus_code" className="block text-sm font-semibold text-gray-700 mb-1">
            Plus Code
          </label>
          <input
            type="text"
            name="plus_code"
            id="plus_code"
            value={formData.plus_code || ""}
            onChange={handleChange}
            className="block w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="latitude" className="block text-sm font-semibold text-gray-700 mb-1">
            Latitude
          </label>
          <input
            type="number"
            name="latitude"
            id="latitude"
            value={formData.latitude || ""}
            onChange={handleChange}
            step="0.000001"
            className="block w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="longitude" className="block text-sm font-semibold text-gray-700 mb-1">
            Longitude
          </label>
          <input
            type="number"
            name="longitude"
            id="longitude"
            value={formData.longitude || ""}
            onChange={handleChange}
            step="0.000001"
            className="block w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
          />
        </div>
      </div>

      {/* Area and Unit */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="area" className="block text-sm font-semibold text-gray-700 mb-1">
            Area
          </label>
          <input
            type="number"
            name="area"
            id="area"
            value={formData.area || ""}
            onChange={handleChange}
            step="0.01"
            min="0"
            className="block w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
        </div>

        <div>
          <label htmlFor="area_unit" className="block text-sm font-semibold text-gray-700 mb-1">
            Unit
          </label>
          <select
            name="area_unit"
            id="area_unit"
            value={formData.area_unit || "Acre"}
            onChange={handleChange}
            className="block w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
          >
            <option value="Sq ft">Sq ft</option>
            <option value="Acre">Acre</option>
          </select>
        </div>

        <div>
          <label htmlFor="ownership_type" className="block text-sm font-semibold text-gray-700 mb-1">
            Ownership Type
          </label>
          <select
            name="ownership_type"
            id="ownership_type"
            value={formData.ownership_type || "Own"}
            onChange={handleChange}
            className="block w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
          >
            <option value="Own">Own</option>
            <option value="Leased">Leased</option>
          </select>
        </div>
      </div>

      {/* Optional Fields */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="optional_field1" className="block text-sm font-semibold text-gray-700 mb-1">
            OF1
          </label>
          <input
            type="text"
            name="optional_field1"
            id="optional_field1"
            value={formData.optional_field1 || ""}
            onChange={handleChange}
            className="block w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="optional_field2" className="block text-sm font-semibold text-gray-700 mb-1">
            OF2
          </label>
          <input
            type="text"
            name="optional_field2"
            id="optional_field2"
            value={formData.optional_field2 || ""}
            onChange={handleChange}
            className="block w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
};

export default Step1BasicDetails;
