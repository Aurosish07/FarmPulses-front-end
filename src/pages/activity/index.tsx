import Layout from "@/components/Layout";
import { useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import { useFarm } from "@/context/FarmContext";
import axios from "axios";
import Swal from "sweetalert2";
import DeleteModal from "@/components/DeleteModal/DeleteModal";
import Table, { TableColumn } from "@/components/Table";

import { Trash2,
  PlusCircle,
  Pencil,
  Tractor,
  Eye
} from "lucide-react";
import Image from "next/image";
import Pagination from "@/components/Pagination";
import DownloadExcel from "@/components/DownloadExcel";

const getActivityIconSrc = (activityType: string) => {
  switch (activityType) {
    case "Plantation":
      return "/images/PLANTATION D1.svg";
    case "Harvest":
      return "/images/HARVEST D3.svg";
    case "Nutrient Management":
      return "/images/Nutrient Management TUBE LEAF TEST D2.svg";
    case "Crop Protection":
      return "/images/Crop Protection.svg";
    case "Watering":
      return "/images/WATERING PLANTS D4.svg";
    case "Intercultural":
      return "/images/INTERCULTURAL D3.svg";
    case "Training and Pruning":
      return "/images/INVENTORY D2.svg";
    case "Plant Propagation":
      return "/images/PLANT PROPAGATION D2.svg";
    case "Other":
      return "/images/OTHERS D2.svg";
    default:
      return "";
  }
};

const ActivityIcon = ({ activityType }: { activityType: string }) => {
  const iconSrc = getActivityIconSrc(activityType);
  // Custom size for Plant Propagation and Nutrient Management
  const customSize = ["Plant Propagation", "Nutrient Management"].includes(activityType)
    ? { width: 22, height: 22 }
    : { width: 28, height: 28 };
  return iconSrc ? (
    <Image src={iconSrc} alt={activityType} {...customSize} title={activityType} style={{ objectFit: "contain" }} />
  ) : (
    <span title={activityType}></span>
  );
};

export default function ActivityLog() {
  const [activities, setActivities] = useState<any[]>([]);
  const [filteredActivities, setFilteredActivities] = useState<any[]>([]);
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const pageSize = 10;
  
  const today = new Date().toLocaleDateString('en-CA');
  const getDateNineDaysAgo = () => {
    const today = new Date();
    const nineDaysAgo = new Date(today);
    nineDaysAgo.setDate(today.getDate() - 9);
    return nineDaysAgo.toISOString().split('T')[0];
  };

  const [startDate, setStartDate] = useState(getDateNineDaysAgo());
  const [endDate, setEndDate] = useState(today);
  const [activityTypeFilter, setActivityTypeFilter] = useState("");
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [sortField, setSortField] = useState<string>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const { selectedFarm }: any = useFarm();
  const router = useRouter();

  // Activity types for filter dropdown
  const activityTypes = [
    "Plantation",
    "Harvest", 
    "Nutrient Management",
    "Crop Protection",
    "Watering",
    "Intercultural",
    "Training and Pruning",
    "Plant Propagation"
  ];

  const fetchActivities = useCallback(async (page: number = 1) => {
    if (!selectedFarm?.id) return;

    setLoading(true);
    try {
      const token = localStorage.getItem("authToken");
      const params: any = {
        farm_id: selectedFarm.id,
        start_date: startDate,
        end_date: endDate,
        page: page,
        page_size: pageSize,
        ordering: '-date,-id'  // Sort by date desc, then by id desc (latest first)
      };

      // Add activity_type filter if selected
      if (activityTypeFilter) {
        params.activity_type = activityTypeFilter;
      }

      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/activities/`,
        {
          params,
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = response.data;

      // Handle paginated response
      if (data.results) {
        setActivities(data.results);
        setTotalCount(data.count);
        setTotalPages(Math.ceil(data.count / pageSize));
      } else {
        // Fallback for non-paginated response
        setActivities(Array.isArray(data) ? data : []);
        setTotalCount(Array.isArray(data) ? data.length : 0);
        setTotalPages(1);
      }

    } catch (err) {
      console.error("Fetch error:", err);
      setActivities([]);
      setTotalCount(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  }, [selectedFarm?.id, startDate, endDate, activityTypeFilter, pageSize]);

  // Sort activities (client-side sorting only)
  useEffect(() => {
    let sorted = [...activities];

    // Apply sorting
    sorted.sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];

      // Handle date sorting
      if (sortField === 'date') {
        aValue = new Date(aValue).getTime();
        bValue = new Date(bValue).getTime();
      }

      // Handle string sorting
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      let comparison = 0;
      if (sortDirection === 'asc') {
        comparison = aValue > bValue ? 1 : aValue < bValue ? -1 : 0;
      } else {
        comparison = aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }

      // If values are equal, use ID as secondary sort (descending - newest first)
      if (comparison === 0) {
        return b.id - a.id;
      }

      return comparison;
    });

    setFilteredActivities(sorted);
  }, [activities, sortField, sortDirection]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [startDate, endDate, activityTypeFilter]);

  // Fetch activities when page or filters change
  useEffect(() => {
    fetchActivities(currentPage);
  }, [fetchActivities, currentPage]);

  const handleDelete = async () => {
    if (deleteIndex === null) return;
    
    const activityToDelete = filteredActivities[deleteIndex];
    if (!activityToDelete) return;

    try {
      const token = localStorage.getItem("authToken");
      await axios.delete(
        `${process.env.NEXT_PUBLIC_API_URL}/activities/${activityToDelete.id}/`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      
      setDeleteIndex(null);

      const formattedDate = new Date(activityToDelete.date).toLocaleDateString("en-GB", {
        day: 'numeric', month: 'short', year: 'numeric'
      });

      Swal.fire({
        icon: "success",
        title: "Deleted!",
        html: `${activityToDelete.activity_type} activity dated ${formattedDate} deleted successfully.`,
        showConfirmButton: true,
        confirmButtonText: 'OK'
      });

      // Refresh current page after deletion
      fetchActivities(currentPage);

    } catch (err) {
      console.error("Delete failed:", err);
      Swal.fire({
        icon: "error",
        title: "Deletion Failed",
        text: "The activity could not be deleted. Please try again.",
      });
    }
  };

  // Pagination handler
  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Handle sorting
  const handleSort = (field: string) => {
    if (sortField === field) {
      // Toggle direction if same field
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      // New field, default to ascending
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Define table columns
  const columns: TableColumn<any>[] = [
    {
      key: 'date',
      header: 'Date',
      sortable: true,
      render: (activity) => new Date(activity.date).toLocaleDateString("en-GB"),
      className: 'w-32',
      headerClassName: 'w-32'
    },
    {
      key: 'activity_type',
      header: 'Activity Name',
      sortable: true,
      render: (activity) => (
        <div className="flex gap-2 items-center">
          <ActivityIcon activityType={activity.activity_type} />
          <span className="text-base font-semibold">
            {activity.activity_type}
          </span>
        </div>
      ),
      className: 'w-56',
      headerClassName: 'w-56'
    },
    {
      key: 'optional_field',
      header: 'OF',
      render: (activity) => (
        <span className="flex gap-2 items-center truncate">
          {activity.optional_field
            ? activity.optional_field.length > 40
              ? activity.optional_field.slice(0, 40) + "…"
              : activity.optional_field
            : '-'}
        </span>
      ),
      className: 'truncate',
      headerClassName: 'w-auto'
    }
  ];

  return (
    <Layout title="Activity List">
      <div className="p-2 sm:p-4 md:p-6">
        <div className="flex flex-col gap-4 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-3">
              <Tractor className="text-green-600 w-6 h-6 md:w-7 md:h-7" />
              Activity List
            </h1>
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
              <DownloadExcel
                entity="activities"
                filename="activities_export"
                entityName="Activities"
                additionalParams={{ farm_id: selectedFarm?.id }}
                showDateRange={true}
              />
            </div>
          </div>
        </div>

        {/* Filters section */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 mb-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
            <label className="text-sm text-gray-700 font-medium whitespace-nowrap">
              Start Date:
            </label>
            <input
              type="date"
              value={startDate}
              max={new Date().toLocaleDateString('en-CA')}
              onChange={(e) => {
                const selected = e.target.value;
                if (new Date(selected) > new Date(endDate)) {
                  Swal.fire({
                    icon: 'warning',
                    title: 'Invalid Date Range',
                    text: 'Start Date should not be after End Date.',
                    confirmButtonColor: '#3085d6',
                  });
                } else {
                  setStartDate(selected);
                }
              }}
              className="border border-gray-300 rounded-md px-3 py-2 text-sm w-full sm:w-auto"
            />
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
            <label className="text-sm text-gray-700 font-medium whitespace-nowrap">
              End Date:
            </label>
            <input
              type="date"
              value={endDate}
              max={new Date().toLocaleDateString('en-CA')}
              onChange={(e) => {
                const selected = e.target.value;
                if (new Date(selected) < new Date(startDate)) {
                  Swal.fire({
                    icon: 'warning',
                    title: 'Invalid Date Range',
                    text: 'End Date should not be before Start Date.',
                    confirmButtonColor: '#3085d6',
                  });
                } else {
                  setEndDate(selected);
                }
              }}
              className="border border-gray-300 rounded-md px-3 py-2 text-sm w-full sm:w-auto"
            />
          </div>

          {/* Activity Type Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
            <label className="text-sm text-gray-700 font-medium whitespace-nowrap">
              Activity Type:
            </label>
            <select
              value={activityTypeFilter}
              onChange={(e) => setActivityTypeFilter(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2 text-sm w-full sm:min-w-[160px]"
            >
              <option value="">All</option>
              {activityTypes.map(type => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          {/* Clear Filter Button */}
          {activityTypeFilter && (
            <button
              onClick={() => setActivityTypeFilter("")}
              className="text-sm text-red-600 hover:text-red-800 font-medium w-full sm:w-auto py-2 sm:py-0"
            >
              Clear Filter
            </button>
          )}
        </div>

        {/* Pagination */}
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalCount={totalCount}
          pageSize={pageSize}
          onPageChange={handlePageChange}
          itemName={activityTypeFilter ? `${activityTypeFilter.toLowerCase()} activities` : "activities"}
        />

        {/* Table */}
        <Table
          columns={columns}
          data={filteredActivities}
          loading={loading}
          emptyMessage={
            activityTypeFilter
              ? `No ${activityTypeFilter} activities found for the selected date range.`
              : "No activities found for the selected date range."
          }
          headerTheme="green"
          sortField={sortField}
          sortDirection={sortDirection}
          onSort={handleSort}
          renderActions={(activity, index) => (
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                onClick={() => router.push(`/activity/${activity.id}`)}
                title="View"
                className="text-blue-600 hover:text-blue-800 p-1 sm:p-0"
              >
                <Eye className="w-5 h-5 sm:w-4 sm:h-4" />
              </button>
              <button
                onClick={() => router.push(`/activity/${activity.id}/edit`)}
                title="Edit"
                className="text-green-600 hover:text-green-800 p-1 sm:p-0"
              >
                <Pencil className="w-5 h-5 sm:w-4 sm:h-4" />
              </button>
              <button
                onClick={() => {
                  setDeleteIndex(index);
                }}
                title="Delete"
                className="text-red-600 hover:text-red-800 p-1 sm:p-0"
              >
                <Trash2 className="w-5 h-5 sm:w-4 sm:h-4" />
              </button>
            </div>
          )}
        />
      </div>

      {/* Delete Modal */}
      {deleteIndex !== null && (
        <DeleteModal
          isOpen={true}
          onClose={() => setDeleteIndex(null)}
          onDelete={handleDelete}
          message="Do you really want to delete this Activity?"
        />
      )}
    </Layout>
  );
}
