import { atom } from "recoil";
import { IContactConversation } from "./contact-center.type";

export const SelectedConversationState = atom<IContactConversation>({
  key: "SelectedConversationState",
  default: undefined,
});

export const SelectedContactState = atom<any>({
  key: "SelectedContactState",
  default: undefined,
});
