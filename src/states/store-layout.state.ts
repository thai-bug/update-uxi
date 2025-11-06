import { atom } from "recoil";

export const StoreLayoutState = atom<boolean>({
  key: "store-layout-state",
  default: true,
});
