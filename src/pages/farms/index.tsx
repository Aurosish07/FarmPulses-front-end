"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { Eye, Pencil, Trash2, Filter, Tractor, Wrench } from "lucide-react";
import Table, { TableColumn } from "@/components/Table";
import Pagination from "@/components/Pagination";
import DownloadExcel from "@/components/DownloadExcel";
import Layout from "@/components/Layout";
import DeleteModal from "@/components/DeleteModal/DeleteModal";

interface Farm {
  id: number;
  name: string;
  short_name?: string;
  state?: string | null;
  city?: string;
  created_at: string;
  plus_code?: string;
  area?: number;
  area_unit?: string;
  has_electricity: boolean;
}

const FarmList = () => {
  const [farms, setFarms] = useState<Farm[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [sortField, setSortField] = useState<string>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const pageSize = 10;

  // Filter states
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const [stateFilter, setStateFilter] = useState("");
  const [ownershipFilter, setOwnershipFilter] = useState("");

  // Delete modal states
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [farmToDelete, setFarmToDelete] = useState<Farm | null>(null);

  const router = useRouter();
  const NEXT_PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL || "";

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500); // 500ms debounce

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch farms with useCallback
  const fetchFarms = useCallback(async (page: number = 1) => {
    const token = localStorage.getItem("authToken");
    if (!token) {
      console.error("No authentication token found");
      return;
    }
    setLoading(true);
    try {
      const params: any = {
        page: page,
        page_size: pageSize
      };

      // Add search filter
      if (debouncedSearch) params.search = debouncedSearch;

      // Add field-specific filters
      if (cityFilter) params.city = cityFilter;
      if (stateFilter) params.state = stateFilter;
      if (ownershipFilter) params.ownership_type = ownershipFilter;

      // Add ordering
      const ordering = sortDirection === 'desc' ? `-${sortField}` : sortField;
      params.ordering = ordering;

      const response = await axios.get(`${NEXT_PUBLIC_API_URL}/farms/`, {
        headers: { Authorization: `Bearer ${token}` },
        params
      });

      // Handle paginated response
      if (response.data.results) {
        setFarms(response.data.results);
        setTotalCount(response.data.count);
        setTotalPages(Math.ceil(response.data.count / pageSize));
      } else {
        // Fallback for non-paginated response
        setFarms(response?.data?.farms || []);
        setTotalCount(response?.data?.farms?.length || 0);
        setTotalPages(1);
      }
    } catch (error) {
      console.error("Error fetching farms:", error);
    } finally {
      setLoading(false);
    }
  }, [NEXT_PUBLIC_API_URL, pageSize, debouncedSearch, cityFilter, stateFilter, ownershipFilter, sortField, sortDirection]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, cityFilter, stateFilter, ownershipFilter, sortField, sortDirection]);

  // Fetch farms when page or filters change
  useEffect(() => {
    fetchFarms(currentPage);
  }, [fetchFarms, currentPage]);

  // Handle sorting
  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Clear all filters
  const clearFilters = () => {
    setSearchQuery("");
    setCityFilter("");
    setStateFilter("");
    setOwnershipFilter("");
  };

  // Pagination handler
  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Delete handlers
  const handleDeleteClick = (farm: Farm) => {
    setFarmToDelete(farm);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!farmToDelete) return;

    const token = localStorage.getItem("authToken");
    if (!token) {
      console.error("No authentication token found");
      return;
    }

    try {
      await axios.delete(
        `${NEXT_PUBLIC_API_URL}/farms/${farmToDelete.id}/delete/`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      // Remove farm from list
      setFarms((prevFarms) =>
        prevFarms.filter((f) => f.id !== farmToDelete.id)
      );

      // Update total count
      setTotalCount((prev) => prev - 1);

      console.log(`Farm ${farmToDelete.id} deleted successfully`);
    } catch (error) {
      console.error("Error deleting farm:", error);
    } finally {
      setShowDeleteModal(false);
      setFarmToDelete(null);
    }
  };

  const handleDeleteCancel = () => {
    setShowDeleteModal(false);
    setFarmToDelete(null);
  };

  // Define table columns
  const columns: TableColumn<Farm>[] = [
    {
      key: 'name',
      header: 'Farm Name',
      sortable: true,
      render: (farm) => (
        <span className="font-medium text-gray-800">{farm.name}</span>
      )
    },
    {
      key: 'short_name',
      header: 'Short Name',
      render: (farm) => farm.short_name || "N/A"
    },
    {
      key: 'city',
      header: 'City',
      render: (farm) => farm.city || "N/A"
    },
    {
      key: 'state',
      header: 'State',
      render: (farm) => farm.state || "N/A"
    },
    {
      key: 'area',
      header: 'Area',
      render: (farm) => farm.area ? `${farm.area} ${farm.area_unit || 'Acre'}` : "N/A"
    },
    {
      key: 'has_electricity',
      header: 'Electricity',
      render: (farm) => farm.has_electricity ? "Yes" : "No"
    },
    {
      key: 'created_at',
      header: 'Created At',
      sortable: true,
      render: (farm) =>
        new Date(farm.created_at).toLocaleDateString('en-GB', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric'
        })
    }
  ];

  return (
    <div className="p-2 sm:p-4 md:p-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2 sm:gap-3">
          <Tractor className="text-green-600 w-6 h-6 sm:w-7 sm:h-7" />
          Farm List
        </h1>
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
          <DownloadExcel
            entity="farms"
            filename="farms_export"
            entityName="Farms"
            showDateRange={false}
          />
         
        </div>
      </div>

      {/* Search and Filter Toggle */}
      <div className="flex flex-col sm:flex-row flex-wrap items-start sm:items-center gap-2 sm:gap-4 mb-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 w-full sm:w-auto">
          <label className="text-sm text-gray-700 font-medium whitespace-nowrap">Search:</label>
          <input
            type="text"
            placeholder="Search farms..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full sm:w-64 md:w-80 border border-gray-300 rounded-md px-3 py-2 text-sm"
          />
        </div>

        {/* Filter Toggle Button */}
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-green-700 hover:bg-green-800 text-white px-3 py-2 rounded-md text-sm"
        >
          <Filter className="w-4 h-4" />
          {showFilters ? "Hide Filters" : "Show Filters"}
        </button>
      </div>

      {/* Advanced Filters */}
      {showFilters && (
        <div className="bg-gray-50 p-4 rounded-lg mb-4 border">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Search Farm</label>
              <input
                type="text"
                placeholder="Search by name, city, state..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
              />
            </div>

            {/* City Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
              <input
                type="text"
                placeholder="Filter by city..."
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
              />
            </div>

            {/* State Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
              <input
                type="text"
                placeholder="Filter by state..."
                value={stateFilter}
                onChange={(e) => setStateFilter(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
              />
            </div>

            {/* Ownership Type Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ownership Type</label>
              <select
                value={ownershipFilter}
                onChange={(e) => setOwnershipFilter(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
              >
                <option value="">All</option>
                <option value="Own">Own</option>
                <option value="Leased">Leased</option>
              </select>
            </div>
          </div>

          {/* Clear Filters Button */}
          <div className="flex justify-end">
            <button
              onClick={clearFilters}
              className="text-sm text-red-600 hover:text-red-800 font-medium"
            >
              Clear All Filters
            </button>
          </div>
        </div>
      )}

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalCount={totalCount}
        pageSize={pageSize}
        onPageChange={handlePageChange}
        itemName="farms"
      />

      <Table
        columns={columns}
        data={farms}
        loading={loading}
        emptyMessage="No farms found."
        headerTheme="green"
        sortField={sortField}
        sortDirection={sortDirection}
        onSort={handleSort}
        renderActions={(farm) => (
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => router.push(`/farms/${farm.id}`)}
              title="View"
              className="text-blue-600 hover:text-blue-800 p-1"
            >
              <Eye className="w-4 h-4" />
            </button>
            <button
              onClick={() => router.push(`/farms/${farm.id}/maintenance`)}
              title="Maintenance"
              className="text-purple-600 hover:text-purple-800 p-1"
            >
              <Wrench className="w-4 h-4" />
            </button>
            <button
              onClick={() => router.push(`/farms/${farm.id}/edit`)}
              title="Edit"
              className="text-green-600 hover:text-green-800 p-1"
            >
              <Pencil className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleDeleteClick(farm)}
              title="Delete"
              className="text-red-600 hover:text-red-800 p-1"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      />

      {/* Delete Confirmation Modal */}
      <DeleteModal
        isOpen={showDeleteModal}
        onClose={handleDeleteCancel}
        onDelete={handleDeleteConfirm}
        message={`Are you sure you want to delete the farm "${farmToDelete?.name}"? This action cannot be undone.`}
      />
    </div>
  );
};

const Farms = () => {
  return (
    <Layout title="Farms">
      <FarmList />
    </Layout>
  );
};

export default Farms;
