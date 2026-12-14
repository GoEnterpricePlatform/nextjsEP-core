export interface IdentityPermission {
  id: string;
  name: string;
  permission_type: string;
}

export interface IdentityPermissionsData {
  permissions: IdentityPermission[];
}
