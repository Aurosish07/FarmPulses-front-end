"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Shield, AlertCircle } from "lucide-react";
import Layout from "@/components/Layout";
import { RolePermission } from "@/interfaces/RolePermission";
import React from "react";

interface PermissionMatrix {
    [category: string]: {
        [role: string]: RolePermission;
    };
}

const RolePermissionsPage = () => {
    const [permissionMatrix, setPermissionMatrix] = useState<PermissionMatrix>({});
    const [allPermissions, setAllPermissions] = useState<RolePermission[]>([]);
    const [loading, setLoading] = useState(false);

    const API_URL = process.env.NEXT_PUBLIC_API_URL || "";
    const token = typeof window !== 'undefined' ? localStorage.getItem("authToken") : null;

    const roles = [
        { value: "admin", label: "Admin" },
        { value: "accountant", label: "Accountant" },
        { value: "farm_owner", label: "Farm Owner" },
        { value: "farm_manager", label: "Farm Manager" },
        { value: "field_worker", label: "Field Worker" },
        { value: "viewer", label: "Viewer" },
    ];

    const categories = [
        { key: "dashboard", label: "Dashboard" },
        { key: "daily_activity", label: "Daily Activity" },
        { key: "inventory", label: "Inventory Management" },
        { key: "contacts", label: "Contact Management" },
        { key: "my_farm", label: "My Farm" },
        { key: "farm_setup", label: "Farm Setup" }
    ];

    useEffect(() => {
        fetchAllPermissions();
    }, []);

    const fetchAllPermissions = async () => {
        setLoading(true);
        if (!token) {
            toast.error("Authentication token not found. Please log in.");
            setLoading(false);
            return;
        }

        try {
            const response = await axios.get(`${API_URL}/permissions/`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            const permissions = response.data.permissions || [];
            setAllPermissions(permissions);

            // Build permission matrix: category -> role -> permission
            const matrix: PermissionMatrix = {};
            permissions.forEach((perm: RolePermission) => {
                if (!matrix[perm.category]) {
                    matrix[perm.category] = {};
                }
                matrix[perm.category][perm.role] = perm;
            });

            setPermissionMatrix(matrix);
        } catch (err: any) {
            const errorMsg = err.response?.data?.error || err.message || "Failed to fetch permissions.";
            toast.error(`Error: ${errorMsg}`);
            console.error("Error fetching permissions:", err);
        } finally {
            setLoading(false);
        }
    };

    const handlePermissionChange = async (category: string, role: string, field: keyof RolePermission, value: boolean) => {
        // Find the permission to update
        const permission = permissionMatrix[category]?.[role];
        if (!permission) return;

        // Optimistically update UI
        setPermissionMatrix((prev) => {
            const updated = { ...prev };
            if (updated[category] && updated[category][role]) {
                updated[category][role] = {
                    ...updated[category][role],
                    [field]: value
                };
            }
            return updated;
        });

        // Also update allPermissions array
        const updatedPermission = { ...permission, [field]: value };
        setAllPermissions((prev) =>
            prev.map((perm) =>
                perm.category === category && perm.role === role
                    ? updatedPermission
                    : perm
            )
        );

        // Save to backend immediately
        if (!token) {
            toast.error("Authentication token not found.");
            return;
        }

        try {
            await axios.put(
                `${API_URL}/permissions/${permission.id}/update/`,
                updatedPermission,
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );

            toast.success("Permission updated!", { autoClose: 1000 });
        } catch (err: any) {
            // Revert on error
            setPermissionMatrix((prev) => {
                const reverted = { ...prev };
                if (reverted[category] && reverted[category][role]) {
                    reverted[category][role] = {
                        ...reverted[category][role],
                        [field]: !value
                    };
                }
                return reverted;
            });

            setAllPermissions((prev) =>
                prev.map((perm) =>
                    perm.category === category && perm.role === role
                        ? { ...perm, [field]: !value }
                        : perm
                )
            );

            const errorMsg = err.response?.data?.error || err.message || "Failed to update permission.";
            toast.error(`Error: ${errorMsg}`);
            console.error("Error updating permission:", err);
        }
    };

    const renderPermissionCell = (category: string, role: string, permType: 'can_view' | 'can_create' | 'can_edit' | 'can_delete') => {
        const permission = permissionMatrix[category]?.[role];
        const isChecked = permission ? permission[permType] : false;

        return (
            <div className="flex items-center justify-center">
                <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={(e) => handlePermissionChange(category, role, permType, e.target.checked)}
                    className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500 cursor-pointer"
                    disabled={!permission}
                />
            </div>
        );
    };

    return (
        <Layout title="Role Permissions">
            <ToastContainer position="top-right" autoClose={3000} />

            <div className="p-4 md:p-6">
                {/* Header */}
                <div className="mb-6">
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2 sm:gap-3">
                        <Shield className="text-green-600 w-6 h-6 sm:w-7 sm:h-7" />
                        Role Management
                    </h1>
                </div>

                {/* Loading State */}
                {loading && (
                    <div className="bg-white rounded-lg shadow-md p-8 text-center">
                        <p className="text-gray-500">Loading permissions...</p>
                    </div>
                )}

                {/* Permissions Matrix */}
                {!loading && (
                    <>
                        {Object.keys(permissionMatrix).length === 0 ? (
                            <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-lg mb-6">
                                <div className="flex items-start gap-3">
                                    <AlertCircle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                                    <div>
                                        <h3 className="font-semibold text-yellow-800 mb-1">No Permissions Found</h3>
                                        <p className="text-yellow-700 text-sm">
                                            Permissions haven't been initialized yet. Please run the database migrations to set up default permissions.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <>
                                <div className="bg-white rounded-lg shadow-md overflow-hidden mb-6">
                                    <div className="overflow-x-auto">
                                        <table className="w-full border-collapse">
                                            <thead>
                                                <tr className="bg-green-600 text-white">
                                                    <th className="border border-green-700 px-4 py-3 text-left font-semibold sticky left-0 bg-green-600 z-10">
                                                        Module
                                                    </th>
                                                    <th className="border border-green-700 px-2 py-3 text-center font-semibold" style={{ minWidth: '80px' }}>
                                                        CRUD
                                                    </th>
                                                    {roles.map((role) => (
                                                        <th key={role.value} className="border border-green-700 px-3 py-3 text-center font-semibold" style={{ minWidth: '100px' }}>
                                                            {role.label}
                                                        </th>
                                                    ))}
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {categories.map((category) => {
                                                    const hasPermissions = permissionMatrix[category.key];
                                                    if (!hasPermissions) return null;

                                                    return (
                                                        <React.Fragment key={category.key}>
                                                            {/* View Row */}
                                                            <tr className="hover:bg-gray-50">
                                                                <td className="border border-gray-300 px-4 py-3 font-medium text-gray-800 bg-gray-50 sticky left-0 z-10" rowSpan={4}>
                                                                    {category.label}
                                                                </td>
                                                                <td className="border border-gray-300 px-2 py-3 text-center bg-blue-50 font-medium text-sm">
                                                                    <span className="text-blue-700">View</span>
                                                                </td>
                                                                {roles.map((role) => (
                                                                    <td key={role.value} className="border border-gray-300 px-3 py-3 text-center">
                                                                        {renderPermissionCell(category.key, role.value, 'can_view')}
                                                                    </td>
                                                                ))}
                                                            </tr>
                                                            {/* Create Row */}
                                                            <tr className="hover:bg-gray-50">
                                                                <td className="border border-gray-300 px-2 py-3 text-center bg-green-50 font-medium text-sm">
                                                                    <span className="text-green-700">Create</span>
                                                                </td>
                                                                {roles.map((role) => (
                                                                    <td key={role.value} className="border border-gray-300 px-3 py-3 text-center">
                                                                        {renderPermissionCell(category.key, role.value, 'can_create')}
                                                                    </td>
                                                                ))}
                                                            </tr>
                                                            {/* Edit Row */}
                                                            <tr className="hover:bg-gray-50">
                                                                <td className="border border-gray-300 px-2 py-3 text-center bg-yellow-50 font-medium text-sm">
                                                                    <span className="text-yellow-700">Edit</span>
                                                                </td>
                                                                {roles.map((role) => (
                                                                    <td key={role.value} className="border border-gray-300 px-3 py-3 text-center">
                                                                        {renderPermissionCell(category.key, role.value, 'can_edit')}
                                                                    </td>
                                                                ))}
                                                            </tr>
                                                            {/* Delete Row */}
                                                            <tr className="hover:bg-gray-50">
                                                                <td className="border border-gray-300 px-2 py-3 text-center bg-red-50 font-medium text-sm">
                                                                    <span className="text-red-700">Delete</span>
                                                                </td>
                                                                {roles.map((role) => (
                                                                    <td key={role.value} className="border border-gray-300 px-3 py-3 text-center">
                                                                        {renderPermissionCell(category.key, role.value, 'can_delete')}
                                                                    </td>
                                                                ))}
                                                            </tr>
                                                        </React.Fragment>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </>
                        )}
                    </>
                )}
            </div>
        </Layout>
    );
};

export default RolePermissionsPage;
