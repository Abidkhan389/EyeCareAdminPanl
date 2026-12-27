import { Table } from '../../interfaces/ITable';

/** One row of the user list (`VM_Users` on the backend, plus the paging fields). */
export interface UserRow {
  userId: string;
  serialNo: number;
  email: string;
  firstName: string;
  lastName: string;
  mobileNumber: string;
  cnic: string;
  city: string;
  /** 1 = active, 0 = inactive. */
  status: number;
  roleName: string;
}

/** One user with every field the edit form and the view page need (`VM_User`). */
export interface UserDetail {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  mobileNumber: string;
  cnic: string;
  city: string;
  status: number;
  roleId: string;
  roleName: string | null;
  fee: number | null;
  doctorId: string | null;
  twoFactorEnabled: boolean;
}

/** A role the user can be given (`GetAllRoles`). */
export interface RoleItem {
  id: string;
  name: string;
}

/** Body of `GetAllByProc`: the paging/sorting fields plus the search filters. */
export interface UserListRequest extends Table {
  firstName?: string;
  lastName?: string;
  email?: string;
  city?: string;
  cnic?: string;
  mobileNumber?: string;
}

/** Body of `ActiveInactive`. */
export interface UserStatusRequest {
  id: string;
  status: 0 | 1;
}

/** Body of `AddEditUser`; `id` is only sent when editing. */
export interface AddEditUserRequest {
  id?: string;
  email: string;
  firstName: string;
  lastName: string;
  password: string;
  mobileNumber: string;
  cnic: string;
  city: string;
  roleId: string | null;
  doctorId: string | null;
  fee: number | null;
  twoFactorEnabled: boolean;
}
