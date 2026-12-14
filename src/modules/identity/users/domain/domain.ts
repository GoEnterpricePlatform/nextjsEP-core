export type IdentityUserStatus = "" | "active" | "inactive";

export interface IdentityRoleOption {
  id: string;
  name: string;
}

export interface IdentityAdminUser {
  id: string;
  email: string;
  email_verified: boolean;
  active: boolean;
  role_ids: string[];
  roles: string[];
  created_at: string;
  is_current_user: boolean;
}

export interface IdentityUsersPage {
  users: IdentityAdminUser[];
  roles: IdentityRoleOption[];
  total: number;
  page: number;
  total_pages: number;
  query: string;
  role_id: string;
  status: IdentityUserStatus;
  can_change_active: boolean;
  can_assign_roles: boolean;
}

export interface IdentityUsersQuery {
  q: string;
  role: string;
  status: IdentityUserStatus;
  page: number;
}
