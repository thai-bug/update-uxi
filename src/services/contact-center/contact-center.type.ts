import { MERCHANT_STATUS } from "@/utils/enums";

export interface IContactConversation {
  createdAt?: string;
  updatedAt?: string;
  id?: string;
  contactId?: string;
  name?: string;
  phoneNumber?: string;
  entityId?: string;
  entityType?: string;
  lastMessage?: string;
  avatar?: string;
  status?: MERCHANT_STATUS;
  contact?: any;
}
