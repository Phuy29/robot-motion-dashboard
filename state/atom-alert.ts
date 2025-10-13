import { atom } from "jotai";
import { KEY_ALERT_DEFAULT } from "@/lib/constant";
// Định nghĩa kiểu cho object
interface AlertState {
  alertCode: number;
  alertMess: AlertMessages;
}
export enum AlertMessages {
  ADD = "add",
  EDIT = "edit",
  DELETE = "delete",
  CUSTOM = "custom",
  EMPTY = "",
}
// Định nghĩa giá trị mặc định
const DEFAULT_ALERT_STATE: AlertState = {
  alertCode: KEY_ALERT_DEFAULT,
  alertMess: AlertMessages.ADD,
};

// Atom với giá trị mặc định
export const alertState = atom<AlertState>(DEFAULT_ALERT_STATE);
export const alertCustomMessage = atom("");
