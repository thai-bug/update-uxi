import { MERCHANT_STATUS } from "@/utils/enums";

import { IModel } from "../model/model.type";
import { IVariant } from "../variant/variant.type";

export interface IModelConfig {
  id: string;
  name: string;
  status: MERCHANT_STATUS;
  model: IModel;
  variant: IVariant;
  description: string;
  storeId: string;
  createdAt: string;
  price: number;
  onlinePrice: number;
}
