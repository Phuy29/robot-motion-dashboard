"use client";

import {
  triggerCustomMess,
  triggerErrorMess,
} from "@/components/alert/use-alert-state";
import { DeleteMissionDocument } from "@/graghql/mutations";
import { ExclamationTriangleIcon } from "@heroicons/react/24/solid";
import { PHXClientMutationV3, PHXModal } from "phx-react";
import { useState } from "react";

export const DeleteMissionModal = ({
  show,
  onClose,
  selectedMissionIds,
  onDeleteSuccess,
  content,
}: {
  show: boolean;
  onClose: () => void;
  onDeleteSuccess?: () => void;
  selectedMissionIds: string[];
  content: string;
}) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleDeleteMission = async () => {
    try {
      setIsLoading(true);
      await PHXClientMutationV3({
        query: DeleteMissionDocument,
        variables: { ids: selectedMissionIds },
      });
      onDeleteSuccess?.();
      triggerCustomMess({ message: "Delete Mission successfully" });
    } catch (error) {
      triggerErrorMess({ type: "DELETE" });
      console.log(error);
    } finally {
      setIsLoading(false);
      onClose();
    }
  };

  return (
    <PHXModal
      show={show}
      title="Delete Mission"
      primaryActionText=""
      dangerActionText="Confirm"
      onDangerClick={handleDeleteMission}
      onHide={onClose}
      dangerLoading={isLoading}
    >
      <div className="sm:flex sm:items-start">
        <div className="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
          <ExclamationTriangleIcon
            aria-hidden="true"
            className="h-6 w-6 text-red-600"
          />
        </div>
        <div className="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left">
          <div className="mt-2">
            <p className="text-xs text-gray">{content}</p>
          </div>
        </div>
      </div>
    </PHXModal>
  );
};
