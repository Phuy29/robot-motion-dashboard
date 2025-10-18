"use client";

import {
  triggerCustomMess,
  triggerErrorMess,
} from "@/components/alert/use-alert-state";
import { DeleteRewardDocument } from "@/graghql/mutations";
import { ExclamationTriangleIcon } from "@heroicons/react/24/solid";
import { PHXClientMutationV3, PHXModal } from "phx-react";
import { useState } from "react";

interface DeleteRewardModalProps {
  show: boolean;
  onClose: () => void;
  onDeleteSuccess?: () => void;
  selectedRewardIds: string[];
  content: string;
}

export function DeleteRewardModal({
  show,
  onClose,
  onDeleteSuccess,
  selectedRewardIds,
  content,
}: Readonly<DeleteRewardModalProps>) {
  const [isLoading, setIsLoading] = useState(false);

  const handleDeleteReward = async () => {
    try {
      setIsLoading(true);
      await PHXClientMutationV3({
        query: DeleteRewardDocument,
        variables: { ids: selectedRewardIds },
      });
      onDeleteSuccess?.();
      triggerCustomMess({ message: "Delete Reward successfully" });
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
      title="Delete Reward"
      primaryActionText=""
      dangerActionText="Confirm"
      onDangerClick={handleDeleteReward}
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
}
