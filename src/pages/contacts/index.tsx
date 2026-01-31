import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { IoAddCircleOutline } from "react-icons/io5";
import {
  Eye, Pencil, Trash2, Filter, ChevronUp, ChevronDown, Users
} from "lucide-react";
import Pagination from "@/components/Pagination";
import DownloadExcel from "@/components/DownloadExcel";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Layout from "@/components/Layout";
import { useRouter } from "next/router";
import Swal from "sweetalert2";
import DeleteModal from "@/components/DeleteModal/DeleteModal";
import Link from "next/link";
import Table, { TableColumn } from "@/components/Table";

interface Contact {
  id: number;
  first_name: string;
  last_name: string;
  company: string | null;
  phone1: string;
  phone2: string | null;
  email: string | null;
  address1: string;
  address2: string | null;
  address3: string | null;
  city: string;
  state: string;
  country: string;
  optional_field: string | null;
  tags: string[];
  created_at: string;
  updated_at: string;
}

type SortField = 'created_at' | 'first_name' | 'last_name' | 'phone1' | 'city' | 'state' | 'country' | 'company' | 'updated_at';
type SortDirection = 'asc' | 'desc';

const Contacts = () => {
  const router = useRouter();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [filteredContacts, setFilteredContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const pageSize = 10;
  
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "";
  const token = typeof window !== "undefined" ? localStorage.getItem("authToken") : null;

  // Delete modal states
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [contactIdToDelete, setContactIdToDelete] = useState<number | null>(null);

  // Sorting states
  const [sortField, setSortField] = useState<SortField>('created_at');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  // Filter states
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [tagsFilter, setTagsFilter] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const [stateFilter, setStateFilter] = useState("");
  const [countryFilter, setCountryFilter] = useState("");
  const [companyFilter, setCompanyFilter] = useState("");

  // Delete contact function
  const deleteContact = async () => {
    if (contactIdToDelete === null) return;

    try {
      await axios.delete(`${API_URL}/contacts/${contactIdToDelete}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const deletedContact = filteredContacts.find(c => c.id === contactIdToDelete);
      Swal.fire({
        icon: "success",
        title: "Deleted!",
        text: `Contact "${deletedContact?.first_name} ${deletedContact?.last_name}" deleted successfully.`,
        showConfirmButton: true,
        confirmButtonText: "OK"
      });

      setContactIdToDelete(null);
      setIsDeleteModalOpen(false);
      
      // Refresh current page after deletion
      fetchContacts(currentPage);
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to delete contact.",
        confirmButtonText: "OK"
      });
    }
  };

  // Fetch contacts with pagination
  const fetchContacts = useCallback(async (page: number = 1) => {
    setLoading(true);
    setError(null);
    
    if (!token) {
      setError("Authentication token not found. Please log in.");
      setLoading(false);
      return;
    }

    try {
      const params = new URLSearchParams();
      params.append('page', page.toString());
      params.append('page_size', pageSize.toString());
      
      if (searchQuery) params.append('search', searchQuery);
      if (tagsFilter) params.append('tags', tagsFilter);
      if (cityFilter) params.append('city', cityFilter);
      if (stateFilter) params.append('state', stateFilter);
      if (countryFilter) params.append('country', countryFilter);
      if (companyFilter) params.append('company', companyFilter);
      
      // Add ordering
      const ordering = sortDirection === 'desc' ? `-${sortField}` : sortField;
      params.append('ordering', ordering);

      const response = await axios.get(`${API_URL}/contacts/?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Handle paginated response
      if (response.data.results) {
        setContacts(response.data.results);
        setTotalCount(response.data.count);
        setTotalPages(Math.ceil(response.data.count / pageSize));
      } else {
        // Fallback for non-paginated response
        setContacts(response?.data || []);
        setTotalCount(response?.data?.length || 0);
        setTotalPages(1);
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.message || "Failed to fetch contacts.";
      setError(errorMsg);
      setContacts([]);
      setTotalCount(0);
      setTotalPages(0);
      toast.error(`Error fetching contacts: ${errorMsg}`);
      console.error("Error fetching contacts:", err);
    } finally {
      setLoading(false);
    }
  }, [API_URL, token, searchQuery, tagsFilter, cityFilter, stateFilter, countryFilter, companyFilter, sortField, sortDirection, pageSize]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, tagsFilter, cityFilter, stateFilter, countryFilter, companyFilter, sortField, sortDirection]);

  // Fetch contacts when page or filters change
  useEffect(() => {
    if (token) {
      fetchContacts(currentPage);
    }
  }, [fetchContacts, currentPage]);

  // Set filtered contacts (no client-side filtering since it's done on server)
  useEffect(() => {
    setFilteredContacts(contacts);
  }, [contacts]);

  // Handle sort
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Get sort icon
  const getSortIcon = (field: SortField) => {
    if (sortField === field) {
      return sortDirection === 'asc' ? 
        <ChevronUp className="w-4 h-4 inline ml-1 text-green-600" /> : 
        <ChevronDown className="w-4 h-4 inline ml-1 text-green-600" />;
    }
    return <ChevronUp className="w-4 h-4 inline ml-1 text-gray-300" />;
  };

  // Pagination handler
  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Clear filters
  const clearFilters = () => {
    setSearchQuery("");
    setTagsFilter("");
    setCityFilter("");
    setStateFilter("");
    setCountryFilter("");
    setCompanyFilter("");
  };

  // Get row class for alternating colors
  const getRowClass = (index: number) =>
    index % 2 === 1 ? "bg-green-50 hover:bg-green-100" : "bg-white hover:bg-gray-50";

  // Define table columns
  const columns: TableColumn<Contact>[] = [
    {
      key: 'first_name',
      header: 'Name',
      render: (contact) => (
        <div>
          <div className="font-medium text-gray-900">
            {contact.first_name} {contact.last_name}
          </div>
        </div>
      ),
      className: 'whitespace-nowrap'
    },
    {
      key: 'phone1',
      header: 'Phone',
      render: (contact) => (
        <>
          <a href={`tel:${contact.phone1}`} className="text-blue-600 hover:text-blue-800">
            {contact.phone1}
          </a>
        </>
      ),
      className: 'whitespace-nowrap'
    },
    {
      key: 'city',
      header: 'Village/City',
      render: (contact) => (
        <>
          <div className="text-gray-900">{contact.city}</div>
        </>
      ),
      className: 'whitespace-nowrap'
    },
    {
      key: 'tags',
      header: 'Tags',
      render: (contact) => (
        <div className="flex flex-wrap gap-1">
          {contact.tags && contact.tags.length > 0 ? (
            contact.tags.slice(0, 2).map((tag, index) => (
              <span
                key={index}
                className="inline-block bg-green-100 text-green-800 rounded-full px-2 py-1 text-xs font-medium"
              >
                {tag}
              </span>
            ))
          ) : (
            <span className="text-gray-400 text-xs">No tags</span>
          )}
          {contact.tags && contact.tags.length > 2 && (
            <span className="text-xs text-gray-500">+{contact.tags.length - 2}</span>
          )}
        </div>
      )
    }
  ];

  return (
    <Layout title="Contacts">
      <div className="p-2 sm:p-4 md:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2 sm:gap-3">
            <Users className="text-green-600 w-6 h-6 sm:w-7 sm:h-7" />
            Contact List
          </h1>
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            <DownloadExcel
              entity="contacts"
              filename="contacts_export"
              entityName="Contacts"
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
              placeholder="Search contact..."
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-4">
              {/* Contact Search */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Search Contact</label>
                <input
                  type="text"
                  placeholder="Search by name, phone, email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                />
              </div>

              {/* Tags Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tags</label>
                <input
                  type="text"
                  placeholder="Filter by tags..."
                  value={tagsFilter}
                  onChange={(e) => setTagsFilter(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                />
              </div>

              {/* City Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Village/City</label>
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

              {/* Company Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Company</label>
                <input
                  type="text"
                  placeholder="Filter by company..."
                  value={companyFilter}
                  onChange={(e) => setCompanyFilter(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                />
              </div>
            </div>

            {/* Clear Filters Button */}
            <button
              onClick={clearFilters}
              className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-md text-sm"
            >
              Clear All Filters
            </button>
          </div>
        )}

        {/* Pagination */}
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalCount={totalCount}
          pageSize={pageSize}
          onPageChange={handlePageChange}
          itemName="contacts"
        />

        {/* Table */}
        <Table
          columns={columns}
          data={filteredContacts}
          loading={loading}
          error={error}
          emptyMessage="No contacts found matching the current filters."
          headerTheme="green"
          compact
          renderActions={(contact) => (
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                onClick={() => router.push(`/contacts/${contact.id}`)}
                className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded transition"
                title="View"
              >
                <Eye className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <button
                onClick={() => router.push(`/contacts/${contact.id}/edit`)}
                className="text-green-600 hover:text-green-800 p-2 hover:bg-green-50 rounded transition"
                title="Edit"
              >
                <Pencil className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <button
                onClick={() => {
                  setContactIdToDelete(contact.id);
                  setIsDeleteModalOpen(true);
                }}
                className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded transition"
                title="Delete"
              >
                <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
          )}
        />

        {/* Delete Modal */}
        {isDeleteModalOpen && contactIdToDelete !== null && (() => {
          const contact = filteredContacts.find(c => c.id === contactIdToDelete);
          return (
            <DeleteModal
              isOpen={true}
              onClose={() => setIsDeleteModalOpen(false)}
              onDelete={deleteContact}
              message={`Do you really want to delete "${contact?.first_name} ${contact?.last_name}"?`}
            />
          );
        })()}

        <ToastContainer position="top-right" autoClose={3000} />
      </div>
    </Layout>
  );
};

export default Contacts;
