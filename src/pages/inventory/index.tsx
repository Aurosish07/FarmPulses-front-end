"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import Layout from "@/components/Layout";
import Table, { TableColumn } from "@/components/Table";
import Pagination from "@/components/Pagination";
import DownloadExcel from "@/components/DownloadExcel";
import { Pencil, Trash2, Package, Eye } from "lucide-react";
import { IoAddCircleOutline } from "react-icons/io5";
import Swal from "sweetalert2";

interface InventoryItem {
  id: number;
  name: string;
  inventory_type: string;
  sku_id: string;
  date_acquired: string;
  remark?: string;
  status?: string;
  brand_model?: string;
  serial_number?: string;
  size?: string;
  unit?: string;
  quantity?: number;
  category?: string;
  subcategory?: string;
}

const Inventory = () => {
  const [activeTab, setActiveTab] = useState<"consumable" | "non_consumable">(
    "consumable"
  );
  const searchParams = useSearchParams();
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>("");

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const pageSize = 10;

  // Filter states
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [unitFilter, setUnitFilter] = useState<string>("");

  const router = useRouter();
  const NEXT_PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL || "";

  // Handle type query parameter
  useEffect(() => {
    const typeParam = searchParams?.get('type');
    if (typeParam === 'consumable') {
      setActiveTab('consumable');
    } else if (typeParam === 'non_consumable') {
      setActiveTab('non_consumable');
    }
  }, [searchParams]);

  // Fetch inventory items with pagination
  const fetchInventory = useCallback(async (page: number = 1) => {
    const token = localStorage.getItem("authToken");
    if (!token) {
      console.error("No authentication token found");
      return;
    }
    setLoading(true);
    try {
      const params: any = {
        ordering: "name",
        page: page,
        page_size: pageSize,
        inventory_type: activeTab
      };

      // Add search filter
      if (searchTerm) params.search = searchTerm;

      // Add status filter for non-consumables
      if (statusFilter && activeTab === "non_consumable") {
        params.status = statusFilter;
      }

      // Add unit filter for consumables
      if (unitFilter && activeTab === "consumable") {
        params.unit = unitFilter;
      }

      const response = await axios.get(
        `${NEXT_PUBLIC_API_URL}/farms/1/inventory/`,
        {
          headers: { Authorization: `Bearer ${token}` },
          params: params,
        }
      );

      // Handle paginated response
      if (response.data.results) {
        const filtered = response.data.results.filter(
          (item: InventoryItem) => item.inventory_type === activeTab
        );

        setInventoryItems(filtered);
        setTotalCount(response.data.count || 0);
        setTotalPages(Math.ceil((response.data.count || 0) / pageSize));
      }
      else {
        // Fallback for non-paginated response
        const items = (response?.data || []).filter(
          (item: InventoryItem) => item.inventory_type === activeTab
        );
        setInventoryItems(items);
        setTotalCount(items.length);
        setTotalPages(1);
      }
    } catch (error) {
      console.error("Error fetching inventory items:", error);
    } finally {
      setLoading(false);
    }
  }, [NEXT_PUBLIC_API_URL, pageSize, activeTab, searchTerm, statusFilter, unitFilter]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchTerm, statusFilter, unitFilter]);

  // Fetch items when page or filters change
  useEffect(() => {
    fetchInventory(currentPage);
  }, [fetchInventory, currentPage]);


  // Pagination handler
  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Handle delete
  const handleDelete = async (id: number) => {
    const result = await Swal.fire({
      icon: "warning",
      title: "Delete Item",
      text: "Are you sure you want to delete this inventory item?",
      showCancelButton: true,
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#d33",
    });

    if (result.isConfirmed) {
      try {
        const token = localStorage.getItem("authToken");
        await axios.delete(`${NEXT_PUBLIC_API_URL}/inventory/${id}/`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        Swal.fire({
          icon: "success",
          title: "Deleted!",
          text: "Inventory item deleted successfully.",
          showConfirmButton: false,
          timer: 1500,
        });

        // Refresh current page
        fetchInventory(currentPage);
      } catch (error) {
        console.error("Error deleting item:", error);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Failed to delete item.",
        });
      }
    }
  };

  // Define table columns for consumables (SKU ID removed)
  // Columns: Purchase Date, Name, Category, Subcategory, Unit, Quantity, Action
  const consumableColumns: TableColumn<InventoryItem>[] = [
    {
      key: "date_acquired",
      header: "Purchase Date",
      render: (item) => new Date(item.date_acquired).toLocaleDateString("en-GB"),
      className: "w-32",
    },
    {
      key: "name",
      header: "Name",
      render: (item) => item.name,
    },
    {
      key: "category",
      header: "Category",
      render: (item) => {
        const categoryLabels: Record<string, string> = {
          plant_propagation: "Plant Propagation",
          organic: "Organic",
          chemical: "Chemical",
          crop_protection: "Crop Protection",
          pgr_hormonal: "PGR Hormonal",
          livestock: "Livestock",
          miscellaneous: "Miscellaneous",
        };
        return categoryLabels[item.category || ""] || item.category || "N/A";
      },
    },
    {
      key: "subcategory",
      header: "Subcategory",
      render: (item) => {
        if (!item.subcategory) return "N/A";
        // Convert snake_case to Title Case
        return item.subcategory
          .split('_')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ');
      },
    },
    {
      key: "unit",
      header: "Unit",
      render: (item) => item.unit?.toUpperCase() || "N/A",
    },
    {
      key: "quantity",
      header: "Quantity",
      render: (item:any) => {
        if (!item.quantity) return "N/A";
        if (item.unit === "kg") {
          const qty = parseFloat(item?.quantity);
          const kg = Math.floor(qty);
          const gm = Math.round((qty - kg) * 1000);
          return gm > 0 ? `${kg}kg ${gm}gm` : `${kg}kg`;
        }
        return item.quantity;
      },
    },
  ];

  // Define table columns for non-consumables
  // Columns: Purchase Date, Name, SKU ID, Status, Action
  const nonConsumableColumns: TableColumn<InventoryItem>[] = [
    {
      key: "date_acquired",
      header: "Purchase Date",
      render: (item) => new Date(item.date_acquired).toLocaleDateString("en-GB"),
      className: "w-32",
    },
    {
      key: "name",
      header: "Name",
      render: (item) => item.name,
    },
    {
      key: "sku_id",
      header: "SKU ID",
      render: (item) => item.sku_id,
    },
    {
      key: "status",
      header: "Status",
      render: (item) => {
        const statusLabels: Record<string, string> = {
          in_use: "In Use",
          loaned_out: "Loaned Out",
          maintenance: "Maintenance",
          out_of_service: "Out of Service",
        };
        return statusLabels[item.status || ""] || "N/A";
      },
    },
  ];

  return (
    <Layout title="Inventory Management">
      <div className="p-2 sm:p-4 md:p-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2 sm:gap-3">
            {activeTab === "consumable" ? "Inventory Consumable" : "Inventory Non-Consumable"}
          </h1>
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            <DownloadExcel
              entity="inventory"
              filename="inventory_export"
              entityName="Inventory"
              additionalParams={{ inventory_type: activeTab }}
              showDateRange={false}
            />
          </div>
        </div>

        {/* Filters */}
        <div className="mb-4">
          <div className="flex flex-col sm:flex-row flex-wrap items-start sm:items-center gap-2 sm:gap-4 mb-2">
            {/* Search Bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 w-full sm:w-auto">
              <label className="text-sm text-gray-700 font-medium whitespace-nowrap">
                Search:
              </label>
              <input
                type="text"
                placeholder="Search by name, SKU, brand, serial..."
                className="w-full sm:w-64 md:w-80 border border-gray-300 rounded-md px-3 py-2 text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Status Filter for Non-Consumables */}
            {activeTab === "non_consumable" && (
              <div className="flex items-center gap-2">
                <label className="text-sm text-gray-700 font-medium">
                  Status:
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="border border-gray-300 rounded-md px-3 py-1 text-sm"
                >
                  <option value="">All Status</option>
                  <option value="in_use">In Use</option>
                  <option value="loaned_out">Loaned Out</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="out_of_service">Out of Service</option>
                </select>
              </div>
            )}

            {/* Unit Filter for Consumables */}
            {activeTab === "consumable" && (
              <div className="flex items-center gap-2">
                <label className="text-sm text-gray-700 font-medium">
                  Unit:
                </label>
                <select
                  value={unitFilter}
                  onChange={(e) => setUnitFilter(e.target.value)}
                  className="border border-gray-300 rounded-md px-3 py-1 text-sm"
                >
                  <option value="">All Units</option>
                  <option value="kg">KG</option>
                  <option value="pcs">Pcs</option>
                  <option value="liters">Liters</option>
                </select>
              </div>
            )}

            {/* Clear Filters Button */}
            {(searchTerm || statusFilter || unitFilter) && (
              <button
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("");
                  setUnitFilter("");
                }}
                className="text-sm text-green-600 hover:text-green-800 font-medium"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {/* Pagination */}
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalCount={totalCount}
          pageSize={pageSize}
          onPageChange={handlePageChange}
          itemName={`${activeTab === "consumable" ? "consumable" : "non-consumable"} items`}
        />

        {/* Table */}
        <Table
          columns={activeTab === "consumable" ? consumableColumns : nonConsumableColumns}
          data={inventoryItems}
          loading={loading}
          emptyMessage={`No ${activeTab === "consumable" ? "consumable" : "non-consumable"} items found.`}
          headerTheme="green"
          renderActions={(item) => (
            <div className="flex items-center gap-1 sm:gap-2">
              <button
                onClick={() => router.push(`/inventory/${item.id}`)}
                title="View"
                className="text-blue-600 hover:text-blue-800 p-1 hover:bg-blue-50 rounded transition"
              >
                <Eye className="w-4 h-4" />
              </button>
              <button
                onClick={() => router.push(`/inventory/${item.id}/edit`)}
                title="Edit"
                className="text-green-600 hover:text-green-800 p-1 hover:bg-green-50 rounded transition"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDelete(item.id)}
                title="Delete"
                className="text-red-600 hover:text-red-800 p-1 hover:bg-red-50 rounded transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        />
      </div>
    </Layout>
  );
};

export default Inventory;
