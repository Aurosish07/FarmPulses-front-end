import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Layout from "@/components/Layout";
import {
  ArrowLeft,
  Package,
  Calendar,
  Tag,
  FileText,
  Wrench,
  AlertCircle,
  Edit,
  Download,
} from "lucide-react";

interface InventoryItem {
  id: number;
  name: string;
  inventory_type: string;
  sku_id: string;
  date_acquired: string;
  remark: string | null;
  bill_file: string | null;
  farm: number;

  // Consumable fields
  category?: string;
  subcategory?: string;
  brand?: string;
  attribute?: string;
  unit?: string;
  quantity?: number;
  expiry_date?: string;
  of?: string;

  // Non-Consumable fields
  type?: string;
  brand_model?: string;
  attribute_non_consumable?: string;
  serial_number?: string;
  status?: string;
  service_frequency?: string;
  warranty_amc_valid_upto?: string;
  last_service_date?: string;
  next_service_due?: string;
  of_non_consumable?: string;
}

const categoryLabels: { [key: string]: string } = {
  plant_propagation: "Plant Propagation",
  organic: "Organic",
  chemical: "Chemical",
  crop_protection: "Crop Protection Items",
  pgr_hormonal: "PGR (PlantGrowthRegulator) Hormonal",
  livestock: "Livestock",
  miscellaneous: "Miscellaneous",
};

const statusLabels: { [key: string]: string } = {
  in_use: "In Use",
  loaned_out: "Loaned Out",
  maintenance: "Maintenance",
  out_of_service: "Out of Service",
};

const typeLabels: { [key: string]: string } = {
  farm: "Farm",
  non_farm: "Non Farm",
};

const serviceFrequencyLabels: { [key: string]: string } = {
  monthly: "Monthly",
  quarterly: "Quarterly",
  annually: "Annually",
  hours_of_usage: "Hours of Usage",
};

const ViewInventoryPage = () => {
  const router = useRouter();
  const { id } = router.query;

  const [item, setItem] = useState<InventoryItem | null>(null);
  const [loading, setLoading] = useState(true);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "";
  const token = typeof window !== "undefined" ? localStorage.getItem("authToken") : null;

  useEffect(() => {
    if (!id || !token) return;

    const fetchItem = async () => {
      try {
        const response = await axios.get(`${API_URL}/inventory/${id}/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setItem(response.data);
      } catch (err: any) {
        console.error("Failed to fetch inventory item:", err);
        toast.error("Failed to load inventory details.");
        if (err.response?.status === 404) {
          router.push("/inventory");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchItem();
  }, [id, token, API_URL, router]);

  if (loading) {
    return (
      <Layout title="View Inventory">
        <div className="p-4 sm:p-6 max-w-6xl mx-auto">
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
              <span className="ml-3 text-lg text-gray-600">Loading inventory details...</span>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!item) {
    return (
      <Layout title="Inventory Not Found">
        <div className="p-4 sm:p-6 max-w-6xl mx-auto">
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="text-center py-12">
              <h2 className="text-xl font-semibold text-gray-600 mb-2">Inventory Item Not Found</h2>
              <p className="text-gray-500 mb-6">The item you're looking for doesn't exist or has been deleted.</p>
              <button
                onClick={() => router.push("/inventory")}
                className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Inventory
              </button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  const isConsumable = item.inventory_type === "consumable";

  return (
    <Layout title={item.name}>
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
            onClick={() => router.push(`/inventory/${id}/edit`)}
            className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
          >
            <Edit className="w-4 h-4 mr-2" />
            Edit Item
          </button>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          {/* Header Section */}
          <div className={`px-6 py-8 sm:px-8 ${isConsumable ? 'bg-gradient-to-r from-blue-600 to-blue-700' : 'bg-gradient-to-r from-purple-600 to-purple-700'}`}>
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-full bg-white flex items-center justify-center">
                <Package className="h-8 w-8 text-green-600" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${isConsumable ? 'bg-blue-200 text-blue-900' : 'bg-purple-200 text-purple-900'}`}>
                    {isConsumable ? 'Consumable' : 'Non-Consumable'}
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white">{item.name}</h1>
                {/* <p className="text-blue-100 mt-1">SKU: {item.sku_id}</p> */}
              </div>
            </div>
          </div>

          {/* Content Section */}
          <div className="p-6 sm:p-8">
            {/* Common Information */}
            <div className="bg-gray-50 rounded-xl p-6 border border-gray-200 mb-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-green-600" />
                Basic Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-medium text-gray-500 flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    Purchase Date
                  </label>
                  <p className="text-base text-gray-900 mt-1 font-medium">
                    {new Date(item.date_acquired).toLocaleDateString("en-GB")}
                  </p>
                </div>
                {/* SKU ID only for non-consumables */}
                {!isConsumable && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">SKU ID</label>
                    <p className="text-base text-gray-900 mt-1">{item.sku_id}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Consumable Specific Fields */}
            {isConsumable && (
              <>
                <div className="bg-gray-50 rounded-xl p-6 border border-gray-200 mb-6">
                  <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <Tag className="w-5 h-5 text-green-600" />
                    Product Details
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {item.category && (
                      <div>
                        <label className="text-sm font-medium text-gray-500">Category</label>
                        <p className="text-base text-gray-900 mt-1">{categoryLabels[item.category] || item.category}</p>
                      </div>
                    )}
                    {item.subcategory && (
                      <div>
                        <label className="text-sm font-medium text-gray-500">Subcategory</label>
                        <p className="text-base text-gray-900 mt-1 capitalize">{item.subcategory.replace(/_/g, ' ')}</p>
                      </div>
                    )}
                    {item.brand && (
                      <div>
                        <label className="text-sm font-medium text-gray-500">Brand</label>
                        <p className="text-base text-gray-900 mt-1">{item.brand}</p>
                      </div>
                    )}
                    {item.attribute && (
                      <div>
                        <label className="text-sm font-medium text-gray-500">Attribute</label>
                        <p className="text-base text-gray-900 mt-1">{item.attribute}</p>
                      </div>
                    )}
                    {item.unit && (
                      <div>
                        <label className="text-sm font-medium text-gray-500">Unit</label>
                        <p className="text-base text-gray-900 mt-1">{item.unit}</p>
                      </div>
                    )}
                    {item.quantity && (
                      <div>
                        <label className="text-sm font-medium text-gray-500">Quantity</label>
                        <p className="text-base text-gray-900 mt-1 font-semibold">{item.quantity}</p>
                      </div>
                    )}
                  </div>
                </div>

                {item.expiry_date && (
                  <div className="bg-amber-50 rounded-xl p-6 border border-amber-200 mb-6">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-amber-600 mt-1" />
                      <div>
                        <h3 className="text-base font-semibold text-amber-900">Expiry Information</h3>
                        <p className="text-sm text-amber-700 mt-1">
                          Expiry Date: <span className="font-medium">{new Date(item.expiry_date).toLocaleDateString("en-GB")}</span>
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Non-Consumable Specific Fields */}
            {!isConsumable && (
              <>
                <div className="bg-gray-50 rounded-xl p-6 border border-gray-200 mb-6">
                  <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <Wrench className="w-5 h-5 text-green-600" />
                    Equipment Details
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {item.type && (
                      <div>
                        <label className="text-sm font-medium text-gray-500">Type</label>
                        <p className="text-base text-gray-900 mt-1">{typeLabels[item.type] || item.type}</p>
                      </div>
                    )}
                    {item.brand_model && (
                      <div>
                        <label className="text-sm font-medium text-gray-500">Brand/Model</label>
                        <p className="text-base text-gray-900 mt-1">{item.brand_model}</p>
                      </div>
                    )}
                    {item.attribute_non_consumable && (
                      <div>
                        <label className="text-sm font-medium text-gray-500">Attribute</label>
                        <p className="text-base text-gray-900 mt-1">{item.attribute_non_consumable}</p>
                      </div>
                    )}
                    {item.serial_number && (
                      <div>
                        <label className="text-sm font-medium text-gray-500">Serial Number</label>
                        <p className="text-base text-gray-900 mt-1 font-mono">{item.serial_number}</p>
                      </div>
                    )}
                    {item.status && (
                      <div>
                        <label className="text-sm font-medium text-gray-500">Status</label>
                        <span className={`inline-block mt-1 px-3 py-1 rounded-full text-sm font-medium ${
                          item.status === 'in_use' ? 'bg-green-100 text-green-800' :
                          item.status === 'maintenance' ? 'bg-yellow-100 text-yellow-800' :
                          item.status === 'out_of_service' ? 'bg-red-100 text-red-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {statusLabels[item.status] || item.status}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Service Information */}
                {(item.service_frequency || item.last_service_date || item.next_service_due) && (
                  <div className="bg-blue-50 rounded-xl p-6 border border-blue-200 mb-6">
                    <h2 className="text-lg font-semibold text-blue-900 mb-4">Service Information</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {item.service_frequency && (
                        <div>
                          <label className="text-sm font-medium text-blue-700">Service Frequency</label>
                          <p className="text-base text-blue-900 mt-1">{serviceFrequencyLabels[item.service_frequency] || item.service_frequency}</p>
                        </div>
                      )}
                      {item.last_service_date && (
                        <div>
                          <label className="text-sm font-medium text-blue-700">Last Service Date</label>
                          <p className="text-base text-blue-900 mt-1">{new Date(item.last_service_date).toLocaleDateString("en-GB")}</p>
                        </div>
                      )}
                      {item.next_service_due && (
                        <div>
                          <label className="text-sm font-medium text-blue-700">Next Service Due</label>
                          <p className="text-base text-blue-900 mt-1 font-semibold">{new Date(item.next_service_due).toLocaleDateString("en-GB")}</p>
                        </div>
                      )}
                      {item.warranty_amc_valid_upto && (
                        <div>
                          <label className="text-sm font-medium text-blue-700">Warranty/AMC Valid Upto</label>
                          <p className="text-base text-blue-900 mt-1">{new Date(item.warranty_amc_valid_upto).toLocaleDateString("en-GB")}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Additional Information */}
            <div className="bg-gray-50 rounded-xl p-6 border border-gray-200 mb-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Additional Information</h2>
              <div className="space-y-4">
                {(item.of || item.of_non_consumable) && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Optional Field (OF)</label>
                    <p className="text-base text-gray-900 mt-1">{item.of || item.of_non_consumable}</p>
                  </div>
                )}
                {item.remark && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Remark</label>
                    <p className="text-base text-gray-900 mt-1">{item.remark}</p>
                  </div>
                )}
                {item.bill_file && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Uploaded Bill</label>
                    <a
                      href={item.bill_file}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 mt-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm"
                    >
                      <Download className="w-4 h-4" />
                      Download Bill
                    </a>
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

export default ViewInventoryPage;
