import React, { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { useFarm } from "@/context/FarmContext";
import axios from "axios";
import { useRouter, useParams } from "next/navigation";
import Swal from "sweetalert2";
import { ArrowLeft, Upload, X, Download } from "lucide-react";
import Link from "next/link";

interface TransactionFormData {
  date: string;
  buyer: string;
  vendor: string;
  category: string;
  subcategory: string;
  income_item: string;
  expense_item: string;
  quantity: string;
  unit: string;
  amount: string;
  optional_field: string;
  remark: string;
  type: string;
}

const EditTransaction = () => {
  const router = useRouter();
  const params = useParams();
  const transactionId = params?.id;
  const { selectedFarm }: any = useFarm();
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [attachmentFile, setAttachmentFile] = useState<File | null>(null);
  const [attachmentError, setAttachmentError] = useState("");
  const [existingAttachment, setExistingAttachment] = useState<string>("");
  const [kgValue, setKgValue] = useState("1");
  const [gramValue, setGramValue] = useState("0");

  const [formData, setFormData] = useState<TransactionFormData>({
    date: "",
    buyer: "",
    vendor: "",
    category: "",
    subcategory: "",
    income_item: "",
    expense_item: "",
    quantity: "1",
    unit: "pcs",
    amount: "",
    optional_field: "",
    remark: "",
    type: "",
  });

  const [errors, setErrors] = useState<Partial<TransactionFormData>>({});
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "";

  // Income categories
  const incomeCategories = [
    "Crop Sale",
    "Farm Produce By-Products",
    "Livestock",
    "Nursery",
    "Value-Added Products",
    "Other",
  ];

  // Expense categories with subcategories
  const expenseCategories = {
    "Equipment and Tools": ["Purchase", "Repair", "Spare Parts"],
    "Farm Infrastructure": [
      "Construction",
      "Land preparation",
      "Utility",
      "Other",
    ],
    "Farm Material": [
      "Crop Protection Agent",
      "Seed / Seedling / Plant",
      "Nutrition",
      "Other",
    ],
    Livestock: ["Feed", "Purchase", "Other"],
    "Manpower": ["Contractual", "Daily Wage", "Admin", "Advance", "Food", "Travel"],
    "Nursery & Propagation": [
      "Cocopeat",
      "Polybag",
      "Rooting hormone",
      "Shade net/Greenhouse cover",
      "Seedling tray",
    ],
    Miscellaneous: [
      "Communication",
      "Fuel",
      "Testing",
      "Other",
    ],
  };

  // Fetch existing transaction data
  useEffect(() => {
    const fetchTransaction = async () => {
      if (!selectedFarm || !transactionId) return;

      try {
        setLoadingData(true);
        const token = localStorage.getItem("authToken");
        const response = await axios.get(
          `${API_URL}/farms/${selectedFarm.id}/transactions/${transactionId}/`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        const transaction = response.data;
        
        // Parse category and subcategory if it contains " - "
        let category = transaction.category;
        let subcategory = "";
        
        if (transaction.type === "expense" && transaction.category.includes(" - ")) {
          const parts = transaction.category.split(" - ");
          category = parts[0];
          subcategory = parts[1];
        }

        const quantity = transaction.quantity?.toString() || "1";
        
        // Parse kg and gram values if unit is kg
        if (transaction.unit === "kg") {
          const totalKg = parseFloat(quantity);
          const kg = Math.floor(totalKg);
          const gram = Math.round((totalKg - kg) * 1000);
          setKgValue(kg.toString());
          setGramValue(gram.toString());
        }

        setFormData({
          date: transaction.date,
          buyer: transaction.buyer || "",
          vendor: transaction.vendor || "",
          category: category,
          subcategory: subcategory,
          income_item: transaction.income_item || "",
          expense_item: transaction.expense_item || "",
          quantity: quantity,
          unit: transaction.unit || "pcs",
          amount: transaction.amount?.toString() || "",
          optional_field: transaction.optional_field || "",
          remark: transaction.remark || "",
          type: transaction.type,
        });

        setExistingAttachment(transaction.attachment || "");
      } catch (error) {
        console.error("Error fetching transaction:", error);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Failed to fetch transaction details.",
          confirmButtonColor: "#3085d6",
        }).then(() => {
          router.push("/transactions");
        });
      } finally {
        setLoadingData(false);
      }
    };

    fetchTransaction();
  }, [selectedFarm, transactionId, API_URL, router]);

  const handleKgGramChange = (type: "kg" | "gram", value: string) => {
    if (type === "kg") {
      setKgValue(value);
    } else {
      setGramValue(value);
    }

    // Calculate total quantity in kg
    const kg = parseFloat(value === "" ? "0" : type === "kg" ? value : kgValue);
    const gram = parseFloat(type === "gram" ? value : gramValue);
    const totalKg = kg + gram / 1000;

    setFormData((prev) => ({
      ...prev,
      quantity: totalKg.toString(),
    }));

    // Clear quantity errors when user makes changes
    if (errors.quantity) {
      setErrors((prev) => ({
        ...prev,
        quantity: "",
      }));
    }

    if (validationErrors.length > 0) {
      setValidationErrors([]);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    // Handle decimal restrictions for quantity based on unit
    if (name === "quantity") {
      const selectedUnit = formData.unit;

      if (selectedUnit === "pcs" && value.includes(".")) {
        return; // Don't update if trying to enter decimal for pieces
      }
    }

    if (name === "amount") {
      // Only allow whole numbers for amount
      if (value.includes(".")) {
        return; // Don't update if trying to enter decimal for amount
      }
    }

    // Reset subcategory when category changes
    if (name === "category") {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
        subcategory: "",
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }

    // Clear error when user starts typing
    if (errors[name as keyof TransactionFormData]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }

    // Clear validation errors when user makes changes
    if (validationErrors.length > 0) {
      setValidationErrors([]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const maxSizeMB = 5;
      const fileSizeMB = (file.size / 1024 / 1024).toFixed(2);

      if (file.size > maxSizeMB * 1024 * 1024) {
        setAttachmentError(
          `Total file size cannot be more than ${maxSizeMB} MB. Selected file is ${fileSizeMB} MB.`
        );
        // Clear the file input
        e.target.value = "";
        return;
      }

      setAttachmentFile(file);
      setAttachmentError(""); // Clear any previous error
    }
  };

  const removeAttachment = () => {
    setAttachmentFile(null);
    setAttachmentError(""); // Clear error when removing file
    const fileInput = document.getElementById("attachment") as HTMLInputElement;
    if (fileInput) fileInput.value = "";
  };

  const removeExistingAttachment = () => {
    setExistingAttachment("");
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<TransactionFormData> = {};
    const errorMessages: string[] = [];

    // Mandatory field validations
    if (!formData.date) {
      newErrors.date = "Date is required";
      errorMessages.push("<strong>Date</strong> is required");
    }
    if (!formData.category) {
      newErrors.category = "Category is required";
      errorMessages.push("<strong>Category</strong> is required");
    }
    if (!formData.amount) {
      newErrors.amount = "Amount is required";
      errorMessages.push("<strong>Amount</strong> is required");
    }
    if (!formData.quantity) {
      newErrors.quantity = "Quantity is required";
      errorMessages.push("<strong>Quantity</strong> is required");
    }
    if (!formData.type) {
      newErrors.type = "Transaction type is required";
      errorMessages.push("<strong>Transaction type</strong> is required");
    }

    // Mandatory item validations based on type
    if (formData.type === "income" && !formData.income_item) {
      newErrors.income_item = "Income item is required";
      errorMessages.push("<strong>Income item</strong> is required");
    }
    if (formData.type === "expense" && !formData.expense_item) {
      newErrors.expense_item = "Expense item is required";
      errorMessages.push("<strong>Expense item</strong> is required");
    }

    // Subcategory validation for expenses
    if (formData.type === "expense" && !formData.subcategory) {
      newErrors.subcategory =
        "Subcategory is required for expense transactions";
      errorMessages.push(
        "<strong>Subcategory</strong> is required for expense transactions"
      );
    }

    // Number validations
    if (formData.amount && isNaN(Number(formData.amount))) {
      newErrors.amount = "Amount must be a valid number";
      errorMessages.push("<strong>Amount</strong> must be a valid number");
    }
    if (formData.quantity && isNaN(Number(formData.quantity))) {
      newErrors.quantity = "Quantity must be a valid number";
      errorMessages.push("<strong>Quantity</strong> must be a valid number");
    }

    // Decimal validations
    if (formData.amount && formData.amount.includes(".")) {
      newErrors.amount = "Amount must be a whole number (no decimals)";
      errorMessages.push(
        "<strong>Amount</strong> must be a whole number (no decimals)"
      );
    }

    // Pieces unit validation (no decimals allowed)
    if (
      formData.unit === "pcs" &&
      formData.quantity &&
      formData.quantity.includes(".")
    ) {
      newErrors.quantity = "Quantity must be a whole number for pieces";
      errorMessages.push(
        "<strong>Quantity</strong> must be a whole number for pieces"
      );
    }

    // Positive number validations
    if (formData.amount && Number(formData.amount) <= 0) {
      newErrors.amount = "Amount must be greater than 0";
      errorMessages.push("<strong>Amount</strong> must be greater than 0");
    }
    if (formData.quantity && Number(formData.quantity) <= 0) {
      newErrors.quantity = "Quantity must be greater than 0";
      errorMessages.push("<strong>Quantity</strong> must be greater than 0");
    }

    // Date validation
    if (formData.date && new Date(formData.date) > new Date()) {
      newErrors.date = "Date cannot be in the future";
      errorMessages.push("<strong>Date</strong> cannot be in the future");
    }

    setErrors(newErrors);
    setValidationErrors(errorMessages);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedFarm || !transactionId) {
      Swal.fire({
        icon: "warning",
        title: "Invalid Request",
        text: "Missing farm or transaction information.",
        confirmButtonColor: "#3085d6",
      });
      return;
    }

    if (!validateForm()) {
      // Scroll to top to show errors
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem("authToken");
      const formDataToSend = new FormData();

      // Combine category and subcategory for expenses
      const categoryValue =
        formData.type === "expense" && formData.subcategory
          ? `${formData.category} - ${formData.subcategory}`
          : formData.category;

      // Add all form fields
      Object.entries(formData).forEach(([key, value]) => {
        if (key === "category") {
          formDataToSend.append(key, categoryValue);
        } else if (key !== "subcategory" && value !== "") {
          formDataToSend.append(key, value);
        }
      });

      // Handle attachments
      if (attachmentFile) {
        formDataToSend.append("attachment_file", attachmentFile);
      } else if (!existingAttachment) {
        // If no new file and existing attachment was removed, send empty string
        formDataToSend.append("attachment", "");
      }

      const response = await axios.put(
        `${API_URL}/farms/${selectedFarm.id}/transactions/${transactionId}/`,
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
        text: "Transaction updated successfully.",
        confirmButtonColor: "#3085d6",
      }).then(() => {
        router.push("/transactions");
      });
    } catch (error: any) {
      console.error("Error updating transaction:", error);

      if (error.response?.data) {
        const errorMessages = Object.values(error.response.data).flat();
        Swal.fire({
          icon: "error",
          title: "Update Failed",
          text: errorMessages.join(", "),
          confirmButtonColor: "#3085d6",
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Failed to update transaction. Please try again.",
          confirmButtonColor: "#3085d6",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const getAvailableSubcategories = () => {
    if (formData.type === "expense" && formData.category) {
      return (
        expenseCategories[
          formData.category as keyof typeof expenseCategories
        ] || []
      );
    }
    return [];
  };

  if (loadingData) {
    return (
      <Layout title="Edit Transaction">
        <div className="container mx-auto p-6 max-w-4xl">
          <div className="text-center py-8">Loading transaction details...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Edit Transaction">
      <div className="p-2 sm:p-4 md:p-6 max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 border border-gray-100">
          {/* Header */}
          <div className="flex flex-col sm:grid sm:grid-cols-5 items-start sm:items-center gap-2 sm:gap-0">
            <div className="flex items-center gap-3 mb-6 col-span-1">
              <Link href="/transactions">
                <button className="inline-flex items-center text-gray-600 hover:text-green-600 transition text-sm">
                  <ArrowLeft className="w-4 h-4 mr-1" />
                  Back
                </button>
              </Link>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-800 mb-6 sm:text-center col-span-3">
              Edit Transaction (<span className="capitalize">{formData.type}</span>)
            </h1>
          </div>

          {/* Validation Errors Display */}
          {validationErrors.length > 0 && (
            <ul className="mb-4 text-red-600 text-sm list-disc list-inside">
              {validationErrors.map((error, index) => (
                <li key={index}>
                  <span dangerouslySetInnerHTML={{ __html: error }} />
                </li>
              ))}
            </ul>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleInputChange}
                max={new Date().toISOString().split("T")[0]}
                className="w-full border border-gray-300 rounded-lg px-3 sm:px-4 py-2 text-sm sm:text-base shadow-sm focus:ring-2 focus:ring-green-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                {formData.type === "income"
                  ? "Buyer"
                  : formData.type === "expense"
                  ? "Vendor"
                  : "Buyer/Vendor"}
              </label>
              <input
                type="text"
                name={formData.type === "income" ? "buyer" : "vendor"}
                value={
                  formData.type === "income" ? formData.buyer : formData.vendor
                }
                onChange={handleInputChange}
                placeholder={
                  formData.type === "income" ? "Buyer name" : "Vendor name"
                }
                className="w-full border border-gray-300 rounded-lg px-3 sm:px-4 py-2 text-sm sm:text-base shadow-sm focus:ring-2 focus:ring-green-400 focus:outline-none"
              />
            </div>
          </div>

          {/* Items */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-lg px-3 sm:px-4 py-2 text-sm sm:text-base shadow-sm focus:ring-2 focus:ring-green-400 focus:outline-none"
              >
                <option value="" disabled>
                  Select Category
                </option>
                {formData.type === "income"
                  ? incomeCategories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))
                  : Object.keys(expenseCategories).map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
              </select>
            </div>
            {formData.type === "expense" && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Subcategory <span className="text-red-500">*</span>
              </label>
              <select
                name="subcategory"
                value={formData.subcategory}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-lg px-3 sm:px-4 py-2 text-sm sm:text-base shadow-sm focus:ring-2 focus:ring-green-400 focus:outline-none"
              >
                <option value="" disabled>
                  Select Subcategory
                </option>
                {getAvailableSubcategories().map((subcategory) => (
                  <option key={subcategory} value={subcategory}>
                    {subcategory}
                  </option>
                ))}
              </select>
            </div>
          )}
            {formData.type === "income" && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Income Item <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="income_item"
                  value={formData.income_item}
                  onChange={handleInputChange}
                  placeholder="e.g., Wheat, Corn, Milk"
                  className="w-full border border-gray-300 rounded-lg px-3 sm:px-4 py-2 text-sm sm:text-base shadow-sm focus:ring-2 focus:ring-green-400 focus:outline-none"
                />
              </div>
            )}

          </div>
            {formData.type === "expense" && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Expense Item <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="expense_item"
                  value={formData.expense_item}
                  onChange={handleInputChange}
                  placeholder="e.g., Seeds, Fertilizer, Equipment"
                  className="w-full border border-gray-300 rounded-lg px-3 sm:px-4 py-2 text-sm sm:text-base shadow-sm focus:ring-2 focus:ring-green-400 focus:outline-none"
                />
              </div>
            )}

          {/* Quantity, Unit and Amount */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Quantity <span className="text-red-500">*</span>
                </label>
                {formData.unit === "kg" ? (
                  <div className="flex border border-gray-300 rounded-lg shadow-sm">
                    <div className="flex-1 border-r border-gray-200">
                      <div className="flex items-center">
                        <span className="text-xs text-gray-500 px-2 bg-gray-50 border-r border-gray-200">
                          Kilo
                        </span>
                        <input
                          type="number"
                          value={kgValue}
                          onChange={(e) =>
                            handleKgGramChange("kg", e.target.value)
                          }
                          className="w-full p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 rounded-l-lg"
                          min="0"
                          step="1"
                          placeholder="0"
                        />
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center">
                        <span className="text-xs text-gray-500 px-2 bg-gray-50 border-r border-gray-200">
                          Gram
                        </span>
                        <input
                          type="number"
                          value={gramValue}
                          onChange={(e) =>
                            handleKgGramChange("gram", e.target.value)
                          }
                          className="w-full p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 rounded-r-lg"
                          min="0"
                          max="999"
                          step="1"
                          placeholder="0"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <input
                    type="number"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleInputChange}
                    step="1"
                    min="0"
                    placeholder="1"
                    className="w-full border border-gray-300 rounded-lg px-3 sm:px-4 py-2 text-sm sm:text-base shadow-sm focus:ring-2 focus:ring-green-400 focus:outline-none"
                    required
                  />
                )}
              </div>
              <div className="col-span-1">
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Unit <span className="text-red-500">*</span>
                </label>
                <select
                  name="unit"
                  value={formData.unit}
                  onChange={(e) => {
                    handleInputChange(e);
                    // Reset kg/gram values when switching units
                    if (e.target.value === "kg") {
                      const quantity = parseFloat(formData.quantity) || 1;
                      const kg = Math.floor(quantity);
                      const gram = Math.round((quantity - kg) * 1000);
                      setKgValue(kg.toString());
                      setGramValue(gram.toString());
                    } else {
                      setFormData((prev) => ({ ...prev, quantity: formData.quantity }));
                    }
                  }}
                  className="w-full border border-gray-300 rounded-lg px-3 sm:px-4 py-2 text-sm sm:text-base shadow-sm focus:ring-2 focus:ring-green-400 focus:outline-none"
                  required
                >
                  <option value="kg">Kg</option>
                  <option value="pcs">Pcs</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Amount <span className="text-red-500">*</span> - ₹
              </label>
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleInputChange}
                step="1"
                min="0"
                placeholder="0"
                className="w-full border border-gray-300 rounded-lg px-3 sm:px-4 py-2 text-sm sm:text-base shadow-sm focus:ring-2 focus:ring-green-400 focus:outline-none"
              />
            </div>
          </div>

          {/* Optional Field and Remark */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              OF
            </label>
            <input
              type="text"
              name="optional_field"
              value={formData.optional_field}
              onChange={handleInputChange}
              placeholder="Additional information"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm shadow-sm focus:ring-2 focus:ring-green-400 focus:outline-none"
            />
          </div>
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
              className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm shadow-sm focus:ring-2 focus:ring-green-400 focus:outline-none"
            />
          </div>

          {/* Attachment */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Attachment <span className="text-xs text-gray-500">(only 1 Image, PDF, Doc file can be uploaded, max 5MB)</span>
            </label>
            
            {/* Existing Attachment */}
            {existingAttachment && !attachmentFile && (
              <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Download className="w-4 h-4 text-blue-600" />
                    <span className="text-sm text-blue-700">Current attachment</span>
                    <a
                      href={existingAttachment}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 underline text-sm"
                    >
                      View file
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={removeExistingAttachment}
                    className="text-red-500 hover:text-red-700"
                    title="Remove attachment"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
              {!attachmentFile ? (
                <div className="text-center">
                  <Upload className="mx-auto h-10 w-10 text-gray-400" />
                  <div className="mt-2">
                    <label htmlFor="attachment" className="cursor-pointer">
                      <span className="mt-2 block text-sm font-medium text-gray-900">
                        Click to upload {existingAttachment ? "new " : ""}file
                      </span>
                    </label>
                    <input
                      id="attachment"
                      type="file"
                      accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between bg-gray-50 p-3 rounded">
                  <div className="flex items-center">
                    <span className="text-sm text-gray-700">
                      {attachmentFile.name}
                    </span>
                    <span className="ml-2 text-xs text-gray-500">
                      ({(attachmentFile.size / 1024 / 1024).toFixed(2)} MB)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={removeAttachment}
                    className="text-red-500 hover:text-red-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {/* File size error message display */}
            {attachmentError && (
              <p className="text-red-600 font-bold text-sm mt-2">
                {attachmentError}
              </p>
            )}
          </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full text-white bg-green-700 hover:bg-green-800 focus:ring-4 focus:outline-none focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-green-700 dark:hover:bg-green-700 dark:focus:ring-green-800"
            >
              {loading ? "Updating..." : "Update Transaction"}
            </button>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default EditTransaction;
