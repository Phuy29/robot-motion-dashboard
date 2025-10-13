import { getDefaultStore } from "jotai";
import {
  AlertMessages,
  alertState,
  alertCustomMessage,
} from "@/state/atom-alert";
import {
  KEY_ALERT_DEFAULT,
  KEY_ALERT_ERROR,
  KEY_ALERT_SUCCESS,
} from "@/lib/constant";

const timeoutHideAlert: NodeJS.Timeout[] = []; // Lưu danh sách timeout đang chạy

export function onCloseAlert() {
  // Duyệt qua và xóa toàn bộ timeout đang chạy
  while (timeoutHideAlert.length > 0) {
    const timeout = timeoutHideAlert.pop();
    if (timeout) {
      clearTimeout(timeout);
    }
  }
  console.log("All timeouts cleared:", timeoutHideAlert);
  // Gọi hàm ẩn alert
  hideAlert();
}

export function autoHideAlertState() {
  // Nếu đã có timeout, không tạo thêm
  if (timeoutHideAlert.length > 0) {
    console.log("Timeout already running, skipping...");
    return;
  }

  // Tạo timeout mới
  const timeout = setTimeout(() => {
    hideAlert(); // Ẩn alert
    timeoutHideAlert.pop(); // Xóa timeout sau khi hoàn thành
  }, 5000);

  timeoutHideAlert.push(timeout); // Lưu timeout vào danh sách
  console.log("Timeout alert:", timeoutHideAlert);
}

function hideAlert() {
  const store = getDefaultStore();
  store.set(alertState, (prev) => ({
    ...prev,
    alertCode: KEY_ALERT_DEFAULT,
  }));
}

type AlertMessageKeys = keyof typeof AlertMessages;

interface AlertOptions {
  type: AlertMessageKeys;
  message?: string;
}

export function triggerCustomMess({ message }: { message: string }) {
  const store = getDefaultStore();
  store.set(alertState, {
    alertCode: KEY_ALERT_SUCCESS,
    alertMess: AlertMessages.CUSTOM,
  });
  store.set(alertCustomMessage, message);
}

export function triggerSuccessMess({ type, message }: AlertOptions) {
  // Lấy store mặc định
  const store = getDefaultStore();
  store.set(alertState, {
    alertCode: KEY_ALERT_SUCCESS,
    alertMess: AlertMessages[type],
  });
  if (message) {
    store.set(alertCustomMessage, message);
  }
}

export function triggerErrorMess({ type, message }: AlertOptions) {
  // Lấy store mặc định
  const store = getDefaultStore();
  store.set(alertState, {
    alertCode: KEY_ALERT_ERROR,
    alertMess: AlertMessages[type],
  });
  if (message) {
    store.set(alertCustomMessage, message);
  }
}
