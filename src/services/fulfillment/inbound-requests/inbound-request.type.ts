import { IModel } from "@/services/sale/model/model.type";
import { FFMStatus } from "@/utils/enums";

export interface IInboundRequest {
  id: string;
  code: string;
  status: FFMStatus;
  storeSlug: string;
  items: any[];
  createdAt: string;
  note: string;
}

export interface IInboundRequestItem {
  id: string;
  inboundRequestId: string;
  inboundRequest: Partial<IInboundRequest>;
  modelId: string;
  createdAt: string;
  expectedQuantity: number;
  actualQuantity: number;
  status: FFMStatus;
  model: Partial<IModel>;
}
