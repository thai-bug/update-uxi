export interface IRole {
  createdAt?: string;
  updatedAt?: string;
  id?: string;
  code?: string;
  name?: string;
  color?: string;
  status?: number;
  permissions?: IRolePermission[];
}

export interface IRolePermission {
  createdAt?: string;
  updatedAt?: string;
  id?: string;
  role?: IRole;
  permission?: IPermission;
}

export interface IUserGroup {
  createdAt?: string;
  updatedAt?: string;
  id?: string;
  group?: IGroup;
}

export interface IGroup {
  createdAt?: string;
  updatedAt?: string;
  id?: string;
  name?: string;
  status?: number;
  description?: any;
  groupPermissions?: GroupPermission[];
}
export interface GroupPermission {
  createdAt?: string;
  updatedAt?: string;
  id?: string;
  permission?: IPermission;
}

export interface IPermission {
  createdAt?: string;
  updatedAt?: string;
  id?: string;
  type?: string;
  code?: string;
  description?: any;
  status?: number;
}
