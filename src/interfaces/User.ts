export interface User {
    id: number;
    user_id?: string | null;
    email: string;
    first_name: string;
    last_name: string;
    is_active: boolean;
    is_staff: boolean;
    dob?: string | null;
    gender?: string | null;
    address?: string | null;
    identity_number?: string | null;
    proof_type?: string | null;
    contact1: string;
    contact2?: string | null;
    emergency_contact?: string | null;
    role: string;
    date_of_joining?: string | null;
}