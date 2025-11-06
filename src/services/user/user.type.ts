import { IRole, IUserGroup } from "../permission/permission.type";

export interface IUser {
  createdAt?: string;
  updatedAt?: string;
  id?: string;
  username?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  accountId?: string;
  statusId?: number;
  phoneNumber?: string;
  countryId?: number;
  businessData?: any;
  identityVerificationStatus?: number;
  businessName?: string;
  country?: string;
  avatar?: string;
  source?: any;
  role?: IRole;
  groups?: IUserGroup[];
}
