import { atom } from "recoil";
import { IStore } from "./store.type";

export const CurrentStoreState = atom<IStore>({
  key: "CurrentStoreState",
  default: undefined,
});
