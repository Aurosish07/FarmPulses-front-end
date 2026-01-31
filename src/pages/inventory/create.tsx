"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import Layout from "@/components/Layout";
import { ArrowLeft } from "lucide-react";
import Swal from "sweetalert2";

interface InventoryFormData {
  name: string;
  inventory_type: "consumable" | "non_consumable";
  sku_id: string;
  date_acquired: string;
  remark: string;
  status: string;
  brand_model: string;
  serial_number: string;
  size: string;
  unit: string;
  quantity: string;
  quantity_kg?: string;
  quantity_gm?: string;
  // Consumable specific
  category: string;
  subcategory: string;
  brand: string;
  attribute: string;
  expiry_date: string;
  of: string;
  // Non-consumable specific
  type: string;
  attribute_non_consumable: string;
  service_frequency: string;
  warranty_amc_valid_upto: string;
  last_service_date: string;
  next_service_due: string;
  of_non_consumable: string;
  // File upload
  bill_file?: File | null;
}

// Category to Subcategory mapping
const CATEGORY_SUBCATEGORIES: Record<string, { value: string; label: string }[]> = {
  plant_propagation: [
    { value: "seed", label: "Seed" },
    { value: "seedling", label: "Seedling" },
    { value: "plant", label: "Plant" },
  ],
  organic: [
    { value: "cocopeat", label: "Cocopeat" },
    { value: "cow_dung", label: "Cow Dung" },
    { value: "humic_substance", label: "Humic Substance" },
    { value: "mustard_cake", label: "Mustard Cake" },
    { value: "neem_cake", label: "Neem Cake" },
    { value: "vermicompost", label: "Vermicompost" },
    { value: "others", label: "Others" },
  ],
  chemical: [
    { value: "micro", label: "Micro" },
    { value: "macro_npk", label: "Macro(NPK)" },
    { value: "others", label: "Others" },
  ],
  crop_protection: [
    { value: "fungicide", label: "Fungicide" },
    { value: "herbicide", label: "Herbicide" },
    { value: "insecticide", label: "Insecticide" },
    { value: "other_pesticides", label: "Other Pesticides" },
  ],
  pgr_hormonal: [
    { value: "root_inducer", label: "Root Inducer" },
    { value: "flower_inducer", label: "Flower Inducer" },
    { value: "fruit_growth_regulator", label: "Fruit Growth Regulator" },
    { value: "others", label: "Others" },
  ],
  livestock: [
    { value: "paddy_straw", label: "Paddy Straw" },
    { value: "ricebran", label: "Ricebran" },
    { value: "vaccination", label: "Vaccination" },
    { value: "others", label: "Others" },
  ],
  miscellaneous: [
    { value: "fuel", label: "Fuel" },
    { value: "lime", label: "Lime" },
    { value: "poly_bag", label: "Poly Bag" },
    { value: "sand", label: "Sand" },
    { value: "seedling_tray", label: "Seedling Tray" },
    { value: "shade_net_greenhouse_cover", label: "Shade net/Greenhouse cover" },
    { value: "soil", label: "Soil" },
    { value: "others", label: "Others" },
  ],
};

const CreateInventory = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const errorRef = useRef<HTMLUListElement>(null);
  const NEXT_PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL || "";

  const [formData, setFormData] = useState<InventoryFormData>({
    name: "",
    inventory_type: "consumable",
    sku_id: "",
    date_acquired: new Date().toISOString().split("T")[0],
    remark: "",
    status: "in_use",
    brand_model: "",
    serial_number: "",
    size: "",
    unit: "kg",
    quantity: "",
    category: "",
    subcategory: "",
    brand: "",
    attribute: "",
    expiry_date: "",
    of: "",
    type: "farm",
    attribute_non_consumable: "",
    service_frequency: "",
    warranty_amc_valid_upto: "",
    last_service_date: "",
    next_service_due: "",
    of_non_consumable: "",
    bill_file: null,
  });

  // Handle type query parameter
  useEffect(() => {
    const typeParam = searchParams?.get('type');
    if (typeParam === 'consumable' || typeParam === 'non_consumable') {
      setFormData((prev) => ({
        ...prev,
        inventory_type: typeParam,
      }));
    }
  }, [searchParams]);

  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    // Handle unit change - clear quantity fields
    if (name === "unit") {
      const oldUnit = formData.unit;
      if (oldUnit !== value) {
        setFormData((prev) => ({
          ...prev,
          unit: value,
          quantity: "",
          quantity_kg: "",
          quantity_gm: "",
        }));
      } else {
        setFormData((prev) => ({ ...prev, [name]: value }));
      }
    } else if (name === "category") {
      // Reset subcategory when category changes
      setFormData((prev) => ({
        ...prev,
        category: value,
        subcategory: "",
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }

    // Clear validation errors when user makes changes
    if (validationErrors.length > 0) {
      setValidationErrors([]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData((prev) => ({
        ...prev,
        bill_file: e.target.files![0],
      }));
    }
  };

  const handleQuantityKgChange = (value: string) => {
    if (/^\d*$/.test(value) || value === "") {
      const kg = parseFloat(value || "0");
      const gm = parseFloat(formData.quantity_gm || "0");
      const total = kg + gm / 1000;
      setFormData((prev) => ({
        ...prev,
        quantity_kg: value,
        quantity: total.toString(),
      }));
    }
  };

  const handleQuantityGmChange = (value: string) => {
    if (((/^\d*$/.test(value) && parseInt(value) < 1000) || value === "")) {
      const kg = parseFloat(formData.quantity_kg || "0");
      const gm = parseFloat(value || "0");
      const total = kg + gm / 1000;
      setFormData((prev) => ({
        ...prev,
        quantity_gm: value,
        quantity: total.toString(),
      }));
    }
  };

  const handleQuantityChange = (value: string) => {
    if (/^\d*$/.test(value) || value === "") {
      setFormData((prev) => ({
        ...prev,
        quantity: value,
      }));
    }
  };

  const validateForm = (): boolean => {
    const errors: string[] = [];

    if (!formData.name.trim()) {
      errors.push("<strong>Name</strong> is required");
    }

    // SKU ID only required for non-consumables
    if (formData.inventory_type === "non_consumable" && !formData.sku_id.trim()) {
      errors.push("<strong>SKU ID</strong> is required");
    }

    if (!formData.date_acquired) {
      errors.push("<strong>Date Acquired</strong> is required");
    }

    // Validation specific to consumables
    if (formData.inventory_type === "consumable") {
      if (!formData.category) {
        errors.push("<strong>Category</strong> is required");
      }
      if (!formData.subcategory) {
        errors.push("<strong>Subcategory</strong> is required");
      }
      if (!formData.unit) {
        errors.push("<strong>Unit</strong> is required");
      }
      if (!formData.quantity || Number(formData.quantity) <= 0) {
        errors.push("<strong>Quantity</strong> must be greater than 0");
      }
      if (!formData.expiry_date) {
        errors.push("<strong>Expiry Date</strong> is required");
      } else if (new Date(formData.expiry_date) <= new Date()) {
        errors.push("<strong>Expiry Date</strong> must be in the future");
      }
    }

    // Validation for non-consumables
    if (formData.inventory_type === "non_consumable") {
      // Last service date should not be in the future
      if (formData.last_service_date && new Date(formData.last_service_date) > new Date()) {
        errors.push("<strong>Last Service Date</strong> cannot be in the future");
      }

      // Next service due should not be in the past
      if (formData.next_service_due && new Date(formData.next_service_due) < new Date()) {
        errors.push("<strong>Next Service Due</strong> cannot be in the past");
      }
    }

    // Date validation
    if (formData.date_acquired && new Date(formData.date_acquired) > new Date()) {
      errors.push("<strong>Date Acquired</strong> cannot be in the future");
    }

    setValidationErrors(errors);
    return errors.length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem("authToken");

      // Use FormData for file upload
      const formDataToSend = new FormData();

      // Add all fields to FormData
      formDataToSend.append("name", formData.name);
      formDataToSend.append("inventory_type", formData.inventory_type);

      // Add SKU ID - for consumables, generate auto SKU if not provided
      if (formData.inventory_type === "non_consumable") {
        formDataToSend.append("sku_id", formData.sku_id);
      } else {
        // For consumables, generate auto SKU based on timestamp and name
        const autoSKU = `AUTO-${Date.now()}-${formData.name.substring(0, 5).toUpperCase()}`;
        formDataToSend.append("sku_id", autoSKU);
      }

      formDataToSend.append("date_acquired", formData.date_acquired);
      if (formData.remark) formDataToSend.append("remark", formData.remark);

      // Add file if present
      if (formData.bill_file) {
        formDataToSend.append("bill_file", formData.bill_file);
      }

      // Add fields based on inventory type
      if (formData.inventory_type === "consumable") {
        if (formData.category) formDataToSend.append("category", formData.category);
        if (formData.subcategory) formDataToSend.append("subcategory", formData.subcategory);
        if (formData.brand) formDataToSend.append("brand", formData.brand);
        if (formData.attribute) formDataToSend.append("attribute", formData.attribute);
        if (formData.unit) formDataToSend.append("unit", formData.unit);
        if (formData.quantity) formDataToSend.append("quantity", parseFloat(formData.quantity).toString());
        if (formData.expiry_date) formDataToSend.append("expiry_date", formData.expiry_date);
        if (formData.of) formDataToSend.append("of", formData.of);
        if (formData.size) formDataToSend.append("size", formData.size);
      } else {
        if (formData.status) formDataToSend.append("status", formData.status);
        if (formData.type) formDataToSend.append("type", formData.type);
        if (formData.brand_model) formDataToSend.append("brand_model", formData.brand_model);
        if (formData.attribute_non_consumable) formDataToSend.append("attribute_non_consumable", formData.attribute_non_consumable);
        if (formData.serial_number) formDataToSend.append("serial_number", formData.serial_number);
        if (formData.quantity) formDataToSend.append("quantity", parseInt(formData.quantity).toString());
        if (formData.service_frequency) formDataToSend.append("service_frequency", formData.service_frequency);
        if (formData.warranty_amc_valid_upto) formDataToSend.append("warranty_amc_valid_upto", formData.warranty_amc_valid_upto);
        if (formData.last_service_date) formDataToSend.append("last_service_date", formData.last_service_date);
        if (formData.next_service_due) formDataToSend.append("next_service_due", formData.next_service_due);
        if (formData.of_non_consumable) formDataToSend.append("of_non_consumable", formData.of_non_consumable);
      }

      await axios.post(
        `${NEXT_PUBLIC_API_URL}/farms/1/inventory/`,
        formDataToSend,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      Swal.fire({
        icon: "success",
        title: "Success!",
        text: "Inventory item created successfully.",
        showConfirmButton: false,
        timer: 1500,
      }).then(() => {
        router.push("/inventory");
      });
    } catch (error: any) {
      console.error("Error creating inventory item:", error);

      if (error.response?.data) {
        const errorMessages = Object.values(error.response.data).flat();
        Swal.fire({
          icon: "error",
          title: "Creation Failed",
          text: Array.isArray(errorMessages) ? errorMessages.join(", ") : "Failed to create inventory item.",
          confirmButtonColor: "#3085d6",
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Failed to create inventory item. Please try again.",
          confirmButtonColor: "#3085d6",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  // Helper for display type
  const getDisplayType = (type: string) =>
    type === 'consumable' ? 'Consumable' : 'Non-Consumable';

  return (
    <Layout title={`Add Inventory ${getDisplayType(formData.inventory_type)}`}>
      <div className="p-2 sm:p-4 md:p-6 max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 border border-gray-100">
          {/* Header */}
          <div className="flex flex-col sm:grid sm:grid-cols-5 items-start sm:items-center gap-2 sm:gap-0">
            <div className="flex items-center gap-3 mb-6 col-span-1">
              <button
                onClick={() => router.push("/inventory")}
                className="inline-flex items-center text-gray-600 hover:text-green-600 transition text-sm"
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                Back
              </button>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-800 mb-6 sm:text-center col-span-3">
              {`Add Inventory ${getDisplayType(formData.inventory_type)}`}
            </h1>
          </div>

          {/* Validation Errors Display */}
          {validationErrors.length > 0 && (
            <ul ref={errorRef} className="mb-4 text-red-600 text-sm list-disc list-inside">
              {validationErrors.map((error, index) => (
                <li key={index}>
                  <span dangerouslySetInnerHTML={{ __html: error }} />
                </li>
              ))}
            </ul>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">

            {/* Name (and SKU ID for non-consumables) */}
            {formData.inventory_type === "consumable" ? (
              /* Full width Name for consumables */
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Item name"
                  className="w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
                />
              </div>
            ) : (
              /* Grid layout with Name and SKU ID for non-consumables */
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Item name"
                    className="w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    SKU ID <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="sku_id"
                    value={formData.sku_id}
                    onChange={handleInputChange}
                    placeholder="SKU identifier"
                    className="w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
                  />
                </div>
              </div>
            )}

            {/* Date Acquired */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Date Acquired <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="date_acquired"
                value={formData.date_acquired}
                onChange={handleInputChange}
                max={new Date().toISOString().split("T")[0]}
                className="w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
              />
            </div>

            {/* Consumable-specific fields */}
            {formData.inventory_type === "consumable" && (
              <>
                {/* Category and Subcategory */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Category <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      className="w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
                    >
                      <option value="">Select Category</option>
                      <option value="plant_propagation">Plant Propagation</option>
                      <option value="organic">Organic</option>
                      <option value="chemical">Chemical</option>
                      <option value="crop_protection">Crop Protection Items</option>
                      <option value="pgr_hormonal">PGR (PlantGrowthRegulator) Hormonal</option>
                      <option value="livestock">Livestock</option>
                      <option value="miscellaneous">Miscellaneous</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Subcategory <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="subcategory"
                      value={formData.subcategory}
                      onChange={handleInputChange}
                      disabled={!formData.category}
                      className="w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none disabled:bg-gray-100"
                    >
                      <option value="">Select Subcategory</option>
                      {formData.category &&
                        CATEGORY_SUBCATEGORIES[formData.category]?.map((sub) => (
                          <option key={sub.value} value={sub.value}>
                            {sub.label}
                          </option>
                        ))}
                    </select>
                  </div>
                </div>

                {/* Brand and Attribute */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Brand
                    </label>
                    <input
                      type="text"
                      name="brand"
                      value={formData.brand}
                      onChange={handleInputChange}
                      placeholder="Brand name"
                      className="w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Attribute
                    </label>
                    <input
                      type="text"
                      name="attribute"
                      value={formData.attribute}
                      onChange={handleInputChange}
                      placeholder="Additional attributes"
                      className="w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {formData.unit === "kg" ? (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">
                        Quantity <span className="text-red-500">*</span>
                      </label>
                      <div className="flex border border-gray-300 rounded-lg shadow-sm focus-within:ring-2 focus-within:ring-green-400">
                        <div className="border-r border-gray-200 flex items-center">
                          <span className="text-xs text-gray-400 pl-2 pr-2">Kilo</span>
                          <input
                            type="text"
                            value={formData.quantity_kg || ""}
                            onChange={(e) => handleQuantityKgChange(e.target.value)}
                            className="w-full rounded-l-lg px-2 py-2 text-sm focus:outline-none"
                            placeholder="0"
                          />
                        </div>
                        <div className="flex items-center">
                          <span className="text-xs text-gray-400 pl-2 pr-2">Gram</span>
                          <input
                            type="text"
                            value={formData.quantity_gm || ""}
                            onChange={(e) => handleQuantityGmChange(e.target.value)}
                            className="w-full rounded-r-lg px-2 py-2 text-sm focus:outline-none"
                            placeholder="0"
                          />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">
                        Quantity <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={formData.quantity || ""}
                        onChange={(e) => handleQuantityChange(e.target.value)}
                        className="w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
                        placeholder="0"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Unit
                    </label>
                    <select
                      name="unit"
                      value={formData.unit}
                      onChange={handleInputChange}
                      className="w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
                    >
                      <option value="kg">KG</option>
                      <option value="pcs">Pcs</option>
                      <option value="liters">Liters</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Size
                    </label>
                    <input
                      type="text"
                      name="size"
                      value={formData.size}
                      onChange={handleInputChange}
                      placeholder="e.g., Large, Medium"
                      className="w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Expiry Date and OF */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Expiry Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      name="expiry_date"
                      value={formData.expiry_date}
                      onChange={handleInputChange}
                      min={new Date(new Date().setDate(new Date().getDate() + 1)).toISOString().split("T")[0]}
                      className="w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      OF
                    </label>
                    <input
                      type="text"
                      name="of"
                      value={formData.of}
                      onChange={handleInputChange}
                      placeholder="OF"
                      className="w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Remark for Consumables */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Remark
                  </label>
                  <textarea
                    name="remark"
                    value={formData.remark}
                    onChange={handleInputChange}
                    rows={4}
                    placeholder="Additional notes or comments"
                    className="w-full rounded-lg px-4 py-2 border border-gray-300 shadow-sm focus:ring-2 focus:ring-green-400 focus:outline-none"
                  />
                </div>

                {/* Upload Bill after Remark */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Upload Bill <span className="text-gray-500 text-xs">(Only 1 file can be uploaded)</span>
                  </label>
                  <input
                    type="file"
                    onChange={handleFileChange}
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
                  />
                  {formData.bill_file && (
                    <p className="text-sm text-gray-600 mt-1">
                      Selected: {formData.bill_file.name}
                    </p>
                  )}
                </div>
              </>
            )}

            {/* Non-consumable-specific fields */}
            {formData.inventory_type === "non_consumable" && (
              <>
                {/* Type (Farm/Non Farm) and Status */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Type <span className="text-red-500">*</span>
                    </label>
                    <div className="flex gap-4">
                      <label className="flex items-center">
                        <input
                          type="radio"
                          name="type"
                          value="farm"
                          checked={formData.type === "farm"}
                          onChange={handleInputChange}
                          className="mr-2"
                        />
                        Farm
                      </label>
                      <label className="flex items-center">
                        <input
                          type="radio"
                          name="type"
                          value="non_farm"
                          checked={formData.type === "non_farm"}
                          onChange={handleInputChange}
                          className="mr-2"
                        />
                        Non Farm
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Status
                    </label>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                      className="w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
                    >
                      <option value="in_use">In Use</option>
                      <option value="loaned_out">Loaned Out</option>
                      <option value="maintenance">Maintenance</option>
                      <option value="out_of_service">Out of Service</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Brand/Model
                    </label>
                    <input
                      type="text"
                      name="brand_model"
                      value={formData.brand_model}
                      onChange={handleInputChange}
                      placeholder="Brand or model"
                      className="w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Attribute
                    </label>
                    <input
                      type="text"
                      name="attribute_non_consumable"
                      value={formData.attribute_non_consumable}
                      onChange={handleInputChange}
                      placeholder="Additional attributes"
                      className="w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Serial Number
                    </label>
                    <input
                      type="text"
                      name="serial_number"
                      value={formData.serial_number}
                      onChange={handleInputChange}
                      placeholder="Serial number"
                      className="w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Quantity <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      name="quantity"
                      value={formData.quantity}
                      onChange={handleInputChange}
                      placeholder="Quantity (no decimals)"
                      className="w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Service Related Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Service Frequency
                    </label>
                    <select
                      name="service_frequency"
                      value={formData.service_frequency}
                      onChange={handleInputChange}
                      className="w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
                    >
                      <option value="">Select Frequency</option>
                      <option value="monthly">Monthly</option>
                      <option value="quarterly">Quarterly</option>
                      <option value="annually">Annually</option>
                      <option value="hours_of_usage">Hours of Usage</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Warranty/AMC Valid Upto
                    </label>
                    <input
                      type="date"
                      name="warranty_amc_valid_upto"
                      value={formData.warranty_amc_valid_upto}
                      onChange={handleInputChange}
                      min={new Date().toISOString().split("T")[0]}
                      className="w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
                      style={{
                        opacity: formData.warranty_amc_valid_upto && new Date(formData.warranty_amc_valid_upto) < new Date() ? '0.6' : '1'
                      }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Last Service Date
                    </label>
                    <input
                      type="date"
                      name="last_service_date"
                      value={formData.last_service_date}
                      onChange={handleInputChange}
                      max={new Date().toISOString().split("T")[0]}
                      className="w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Next Service Due
                    </label>
                    <input
                      type="date"
                      name="next_service_due"
                      value={formData.next_service_due}
                      onChange={handleInputChange}
                      min={new Date().toISOString().split("T")[0]}
                      className="w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
                    />
                  </div>
                </div>

                {/* OF Field for Non-Consumable */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    OF
                  </label>
                  <input
                    type="text"
                    name="of_non_consumable"
                    value={formData.of_non_consumable}
                    onChange={handleInputChange}
                    placeholder="OF"
                    className="w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
                  />
                </div>

                {/* Remark for Non-Consumables */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Remark
                  </label>
                  <textarea
                    name="remark"
                    value={formData.remark}
                    onChange={handleInputChange}
                    rows={4}
                    placeholder="Additional notes or comments"
                    className="w-full rounded-lg px-4 py-2 border border-gray-300 shadow-sm focus:ring-2 focus:ring-green-400 focus:outline-none"
                  />
                </div>

                {/* Upload Bill after Remark */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Upload Bill <span className="text-gray-500 text-xs">(Only 1 file can be uploaded)</span>
                  </label>
                  <input
                    type="file"
                    onChange={handleFileChange}
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="w-full rounded-lg px-3 sm:px-4 py-2 border border-gray-300 shadow-sm text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
                  />
                  {formData.bill_file && (
                    <p className="text-sm text-gray-600 mt-1">
                      Selected: {formData.bill_file.name}
                    </p>
                  )}
                </div>
              </>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full capitalize text-white bg-green-700 hover:bg-green-800 focus:ring-4 focus:outline-none focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-green-700 dark:hover:bg-green-700 dark:focus:ring-green-800"
            >
              {loading
                ? "Adding..."
                : `Add Inventory ${getDisplayType(formData.inventory_type)}`}
            </button>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default CreateInventory;
