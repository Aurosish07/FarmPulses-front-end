import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { User } from "@/interfaces/User";
import { Pencil, Trash2, Eye, Users as UsersIcon, UserX } from "lucide-react";
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useRouter } from "next/navigation";
import { IoAddCircleOutline } from "react-icons/io5";
import Layout from "@/components/Layout";
import Table, { TableColumn } from "@/components/Table";
import Pagination from "@/components/Pagination";
import DownloadExcel from "@/components/DownloadExcel";
import DeactivateUserModal from "@/components/Modals/DeactivateUserModal";

const Users = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const router = useRouter();

    // Pagination states
    const [currentPage, setCurrentPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const pageSize = 10;

    // Deactivation modal state
    const [showDeactivateModal, setShowDeactivateModal] = useState(false);
    const [selectedUserId, setSelectedUserId] = useState<number | null>(null);

    const API_URL = process.env.NEXT_PUBLIC_API_URL || "";
    const token = typeof window !== 'undefined' ? localStorage.getItem("authToken") : null;

    const fetchUsers = useCallback(async (page: number = 1) => {
        setLoading(true);
        setError(null);
        if (!token) {
            setError("Authentication token not found. Please log in.");
            setLoading(false);
            return;
        }

        try {
            const response = await axios.get(`${API_URL}/users/`, {
                headers: { Authorization: `Bearer ${token}` },
                params: {
                    page: page,
                    page_size: pageSize
                }
            });

            // Check if response has pagination
            if (response.data.results) {
                setUsers(response.data.results);
                setTotalCount(response.data.count || 0);
                setTotalPages(Math.ceil((response.data.count || 0) / pageSize));
            } else {
                // Fallback for non-paginated response
                setUsers(response?.data?.users || []);
                setTotalCount(response?.data?.users?.length || 0);
                setTotalPages(1);
            }
        } catch (err: any) {
            const errorMsg = err.response?.data?.error || err.message || "Failed to fetch users.";
            setError(errorMsg);
            toast.error(`Error fetching users: ${errorMsg}`);
            console.error("Error fetching users:", err);
        } finally {
            setLoading(false);
        }
    }, [API_URL, token, pageSize]);

    useEffect(() => {
        fetchUsers(currentPage);
    }, [currentPage, fetchUsers]);

    const handleCreate = () => {
        router.push('/users/create');
    };

    const handleView = (id: number) => {
        router.push(`/users/${id}`);
    };

    const handleEdit = (id: number) => {
        router.push(`/users/${id}/edit`);
    };

    const handleDelete = async (id: number) => {
        if (!token) {
            toast.error("Authentication token not found.");
            return;
        }

        if (window.confirm("Are you sure you want to delete this user?")) {
            setLoading(true);
            try {
                await axios.delete(`${API_URL}/users/${id}/delete/`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                toast.success("User deleted successfully!");
                // Refresh current page after deletion
                fetchUsers(currentPage);
            } catch (err: any) {
                const errorMsg = err.response?.data?.error || err.message || "Failed to delete user.";
                setError(errorMsg);
                toast.error(`Error deleting user: ${errorMsg}`);
                console.error("Error deleting user:", err);
            } finally {
                setLoading(false);
            }
        }
    };

    const handleDeactivate = (id: number) => {
        setSelectedUserId(id);
        setShowDeactivateModal(true);
    };

    const handleDeactivationSuccess = () => {
        toast.success("User deactivated successfully!");
        fetchUsers(currentPage);
    };

    // Pagination handler
    const handlePageChange = (page: number) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
        }
    };

    // Define table columns
    const columns: TableColumn<User>[] = [
        {
            key: 'name',
            header: 'Name',
            render: (user) => (
                <span className="font-medium text-gray-800">
                    {user.first_name} {user.last_name}
                </span>
            )
        },
        {
            key: 'email',
            header: 'Email',
            render: (user) => user.email
        },
        {
            key: 'role',
            header: 'Role',
            render: (user) => (
                <span className="capitalize">
                    {user.role === "admin" ? "Admin" : user.role === "field-admin" ? "Field Admin" : "Ground Staff"}
                </span>
            )
        },
        {
            key: 'status',
            header: 'Status',
            render: (user) => (
                <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${
                    user.is_active === true
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                }`}>
                    {user.is_active === true ? 'Active' : 'Inactive'}
                </span>
            )
        },
        {
            key: 'contact1',
            header: 'Contact 1',
            render: (user) => user.contact1 || "N/A"
        },
        {
            key: 'identity_number',
            header: 'Identity Number',
            render: (user) => user.identity_number || "N/A"
        },
        {
            key: 'date_of_joining',
            header: 'Date of Joining',
            render: (user) => user.date_of_joining ? new Date(user.date_of_joining).toLocaleDateString("en-GB") : "N/A"
        }
    ];

    return (
        <Layout title="Users">
            <div className="p-2 sm:p-4 md:p-6">
                <ToastContainer position="top-right" autoClose={3000} />

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2 sm:gap-3">
                        <UsersIcon className="text-green-600 w-6 h-6 sm:w-7 sm:h-7" />
                        User List
                    </h1>
                    <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                        <DownloadExcel
                            entity="users"
                            filename="users_export"
                            entityName="Users"
                            showDateRange={false}
                        />
                    </div>
                </div>

                {/* Pagination */}
                <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    totalCount={totalCount}
                    pageSize={pageSize}
                    onPageChange={handlePageChange}
                    itemName="users"
                />

                <Table
                    columns={columns}
                    data={users}
                    loading={loading}
                    error={error}
                    emptyMessage="No users found."
                    headerTheme="green"
                    renderActions={(user) => (
                        <div className="flex items-center gap-1 sm:gap-2">
                            <button
                                onClick={() => handleView(user.id)}
                                className="text-blue-600 hover:text-blue-800 p-1 hover:bg-blue-50 rounded transition"
                                title="View"
                            >
                                <Eye className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => handleEdit(user.id)}
                                className="text-green-600 hover:text-green-800 p-1 hover:bg-green-50 rounded transition"
                                title="Edit"
                            >
                                <Pencil className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => handleDeactivate(user.id)}
                                disabled={user.is_active === false}
                                className={`p-1 rounded transition ${
                                    user.is_active === false
                                        ? 'text-gray-400 cursor-not-allowed opacity-50'
                                        : 'text-orange-600 hover:text-orange-800 hover:bg-orange-50'
                                }`}
                                title={user.is_active === false ? "User already deactivated" : "Deactivate"}
                            >
                                <UserX className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => handleDelete(user.id)}
                                className="text-red-600 hover:text-red-800 p-1 hover:bg-red-50 rounded transition"
                                title="Delete"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    )}
                />

                {/* Deactivate User Modal */}
                {showDeactivateModal && selectedUserId && (
                    <DeactivateUserModal
                        userId={selectedUserId}
                        onClose={() => {
                            setShowDeactivateModal(false);
                            setSelectedUserId(null);
                        }}
                        onSuccess={handleDeactivationSuccess}
                    />
                )}
            </div>
        </Layout>
    );
};

export default Users;
