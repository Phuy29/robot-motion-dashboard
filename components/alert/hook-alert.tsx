import { PHXNotifications } from "phx-react";
import { useAtom } from "jotai/index";
import { alertCustomMessage, alertState } from "@/state/atom-alert";
import { KEY_ALERT_DEFAULT, KEY_ALERT_ERROR } from "@/lib/constant";
import {
  autoHideAlertState,
  onCloseAlert,
} from "@/components/alert/use-alert-state";

export default function HookAlert() {
  const [alertStateValue] = useAtom(alertState);
  const [alertCustomMessageValue] = useAtom(alertCustomMessage);
  const { alertCode, alertMess } = alertStateValue;

  const onCloseAction = () => {
    onCloseAlert();
  };

  const getShowState = (): boolean => {
    if (alertCode !== KEY_ALERT_DEFAULT) {
      autoHideAlertState();
      return true;
    }
    return false;
  };

  return (
    <>
      <PHXNotifications
        customMessage={alertCustomMessageValue}
        failure={alertCode === KEY_ALERT_ERROR}
        onHide={onCloseAction}
        show={getShowState()}
        type={alertMess}
      />
    </>
  );
}
