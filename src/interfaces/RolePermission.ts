export interface RolePermission {
    id?: number;
    role: string;
    category: string;
    permission_name: string;
    can_view: boolean;
    can_create: boolean;
    can_edit: boolean;
    can_delete: boolean;
    description?: string;
    created_at?: string;
    updated_at?: string;
}

export interface GroupedPermissions {
    [category: string]: RolePermission[];
}

export interface RolePermissionsResponse {
    role: string;
    permissions: RolePermission[];
    grouped_permissions: GroupedPermissions;
}
