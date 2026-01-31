import { useState } from "react";
import { Download, X } from "lucide-react";
import axios from "axios";
import { toast } from "react-toastify";
import * as XLSX from 'xlsx';

interface DownloadExcelProps {
    entity: string; // Entity type (users, contacts, farms, tasks, activities, daily-logs, transactions, inventory)
    filename?: string; // Optional filename for the download
    entityName?: string; // Name of entity for display (e.g., "Users", "Transactions")
    additionalParams?: Record<string, any>; // Additional query params to pass to the API
    showDateRange?: boolean; // Whether to show date range picker (default: true)
}

const DownloadExcel = ({
    entity,
    filename = "export",
    entityName = "Data",
    additionalParams = {},
    showDateRange = true
}: DownloadExcelProps) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [downloading, setDownloading] = useState(false);
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    const API_URL = process.env.NEXT_PUBLIC_API_URL || "";

    // Get today's date in YYYY-MM-DD format
    const getTodayDate = () => {
        return new Date().toISOString().split("T")[0];
    };

    // Get date 30 days ago
    const getDefaultStartDate = () => {
        const date = new Date();
        date.setDate(date.getDate() - 30);
        return date.toISOString().split("T")[0];
    };

    const handleOpenModal = () => {
        // Set default dates when opening modal
        if (showDateRange) {
            setStartDate(getDefaultStartDate());
            setEndDate(getTodayDate());
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setStartDate("");
        setEndDate("");
    };

    const handleDownload = async () => {
        if (showDateRange && (!startDate || !endDate)) {
            toast.error("Please select both start and end dates");
            return;
        }

        if (showDateRange && startDate > endDate) {
            toast.error("Start date cannot be after end date");
            return;
        }

        setDownloading(true);

        try {
            const token = localStorage.getItem("authToken");
            if (!token) {
                toast.error("Authentication token not found");
                setDownloading(false);
                return;
            }

            // Build query parameters
            const params: Record<string, any> = {
                entity: entity,
                ...additionalParams
            };

            if (showDateRange) {
                params.start_date = startDate;
                params.end_date = endDate;
            }

            // Make API request to get JSON data
            const response = await axios.get(`${API_URL}/export/data/`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                params,
            });

            const data = response.data;

            // Check if we have data
            if (!data || data.length === 0) {
                toast.warning("No data available to export");
                setDownloading(false);
                return;
            }

            // Convert JSON to Excel
            const worksheet = XLSX.utils.json_to_sheet(data);
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, entityName);

            // Auto-size columns
            const maxWidth = 50;
            const colWidths = Object.keys(data[0] || {}).map(key => ({
                wch: Math.min(
                    Math.max(
                        key.length,
                        ...data.map((row: any) => String(row[key] || '').length)
                    ) + 2,
                    maxWidth
                )
            }));
            worksheet['!cols'] = colWidths;

            // Generate filename with date range if applicable
            const dateRange = showDateRange
                ? `_${startDate}_to_${endDate}`
                : "";
            const finalFilename = `${filename}${dateRange}.xlsx`;

            // Write file
            XLSX.writeFile(workbook, finalFilename);

            toast.success(`${entityName} exported successfully!`);
            handleCloseModal();
        } catch (error: any) {
            console.error("Error downloading Excel:", error);
            const errorMsg = error.response?.data?.error || error.message || "Failed to export data";
            toast.error(`Export failed: ${errorMsg}`);
        } finally {
            setDownloading(false);
        }
    };

    return (
        <>
            {/* Download Button */}
            <button
                onClick={handleOpenModal}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg shadow hover:bg-green-700 transition"
                title={`Download ${entityName} as Excel`}
            >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Download Excel</span>
            </button>

            {/* Modal */}
            {isModalOpen && (
                <div
                    className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4"
                    onClick={handleCloseModal}
                >
                    <div
                        className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 animate-fadeIn"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-2">
                                <Download className="w-5 h-5 text-green-600" />
                                <h3 className="text-lg font-semibold text-gray-900">
                                    Download {entityName}
                                </h3>
                            </div>
                            <button
                                onClick={handleCloseModal}
                                className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full p-1 transition"
                                disabled={downloading}
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="space-y-4">
                            {showDateRange && (
                                <>
                                    <p className="text-sm text-gray-600 mb-4">
                                        Select the date range for your export
                                    </p>

                                    {/* Date Range Grid */}
                                    <div className="grid grid-cols-2 gap-4">
                                        {/* Start Date */}
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 mb-2">
                                                Start Date
                                            </label>
                                            <input
                                                type="date"
                                                value={startDate}
                                                onChange={(e) => setStartDate(e.target.value)}
                                                max={endDate || getTodayDate()}
                                                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition disabled:bg-gray-50 disabled:text-gray-500"
                                                disabled={downloading}
                                            />
                                        </div>

                                        {/* End Date */}
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 mb-2">
                                                End Date
                                            </label>
                                            <input
                                                type="date"
                                                value={endDate}
                                                onChange={(e) => setEndDate(e.target.value)}
                                                min={startDate}
                                                max={getTodayDate()}
                                                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition disabled:bg-gray-50 disabled:text-gray-500"
                                                disabled={downloading}
                                            />
                                        </div>
                                    </div>
                                </>
                            )}

                            {!showDateRange && (
                                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                                    <p className="text-sm text-green-800">
                                        All {entityName.toLowerCase()} will be exported to Excel.
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Modal Footer */}
                        <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t">
                            <button
                                onClick={handleCloseModal}
                                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                                disabled={downloading}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDownload}
                                disabled={downloading}
                                className="flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 active:bg-green-800 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                            >
                                {downloading ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                        <span>Exporting...</span>
                                    </>
                                ) : (
                                    <>
                                        <Download className="w-4 h-4" />
                                        <span>Download Excel</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default DownloadExcel;
