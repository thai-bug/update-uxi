import { atom } from "recoil";
import { IUser } from "./user.type";

export const CurrentUserState = atom<IUser>({
  key: "CurrentUserState",
  default: undefined,
});
