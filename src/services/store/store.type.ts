import { BUSINESS_TYPE, MERCHANT_STATUS } from "@/utils/enums";

export interface IStore {
  id?: string;
  name?: string;
  slug?: string;
  image?: string;
  logo: string;
  businessType: BUSINESS_TYPE;
  currency: string;
  setting: Partial<IStoreSetting>;
  statusId: MERCHANT_STATUS;
  email: string;
  countryCode: string;
  stripeType: string;
  address: string;
  country: string;
  metadata: any;
  createdAt: string;
}

export interface IStoreSetting {
  store: Partial<IStore>;
  isVerifiedProfile: boolean;
  currency: string;
  verifiedRequirements?: any;
  helloZaiIsVerified: boolean;
  helloZaiVA: any;
  helloZaiBankAccountId: string;
  country: string;
  helloZaiPayId: any;
  businessProfile: any;
  paymentMethods: any[];
  excludedCouriers: string[];
  stripeAccountId: string;
  kycMetadata: any;
  kycStatus: string;
  profileStatusReason: string;
}
