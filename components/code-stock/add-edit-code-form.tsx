"use client";

import {
  triggerCustomMess,
  triggerErrorMess,
} from "@/components/alert/use-alert-state";
import {
  PHXCard,
  PHXClientMutationV3,
  PHXClientQueryV3,
  PHXCombobox,
  PHXFormWrap,
  PHXInput,
  PHXSelect,
  PHXTextarea,
} from "phx-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import {
  GetRewardOptionsDocument,
  GetRewardStockCodeByIdDocument,
} from "@/graghql/query";
import {
  InsertRewardStockCodeDocument,
  UpdateRewardStockCodeDocument,
} from "@/graghql/mutations";

interface RewardOption {
  id: string;
  name: string;
  type: string;
  is_active: boolean;
}

interface RewardStockCodeDetail {
  id: string;
  reward_id: string;
  code_value: string;
  is_claimed: boolean;
  claim_id?: string | null;
  reward_catalog?: {
    id: string;
    name: string;
    type: string;
  } | null;
  reward_claim?: {
    id: string;
    user_id: number | null;
  } | null;
}

interface CodeStockFormProps {
  codeId?: string;
  onSubmitSuccess?: () => void;
}

interface CodeStockFormData {
  reward_id: string;
  code_value: string;
  is_claimed: "true" | "false";
  claim_id: string;
}

const claimedOptions = [
  { value: "false", label: "Available" },
  { value: "true", label: "Claimed" },
];

const formatRewardLabel = (reward: RewardOption) => {
  const status = reward.is_active ? "Active" : "Inactive";
  return `${reward.name} (${reward.type}) - ${status}`;
};

export function AddEditCodeStockForm({
  codeId,
  onSubmitSuccess,
}: Readonly<CodeStockFormProps>) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingDetail, setIsFetchingDetail] = useState(!!codeId);
  const [rewardOptions, setRewardOptions] = useState<RewardOption[]>([]);

  const {
    handleSubmit,
    register,
    watch,
    setValue,
    formState: { errors },
    reset,
  } = useForm<CodeStockFormData>({
    defaultValues: {
      reward_id: "",
      code_value: "",
      is_claimed: "false",
      claim_id: "",
    },
  });

  const rewardId = watch("reward_id");
  const isClaimed = watch("is_claimed") === "true";

  const fetchRewardOptions = useCallback(async () => {
    try {
      const res = await PHXClientQueryV3({
        query: GetRewardOptionsDocument,
      });
      setRewardOptions(res.data?.robot_motion_reward_catalog ?? []);
    } catch (error) {
      console.error("Failed to fetch rewards", error);
    }
  }, []);

  const fetchCodeDetail = useCallback(async () => {
    if (!codeId) return;
    try {
      setIsFetchingDetail(true);
      const res = await PHXClientQueryV3({
        query: GetRewardStockCodeByIdDocument,
        variables: { id: codeId },
      });
      const detail: RewardStockCodeDetail | undefined =
        res.data?.robot_motion_reward_stock_codes?.[0];

      if (detail) {
        reset({
          reward_id: detail.reward_id,
          code_value: detail.code_value,
          is_claimed: detail.is_claimed ? "true" : "false",
          claim_id: detail.claim_id ?? "",
        });
      }
    } catch (error) {
      console.error("Failed to fetch code detail", error);
    } finally {
      setIsFetchingDetail(false);
    }
  }, [codeId, reset]);

  useEffect(() => {
    fetchRewardOptions();
  }, [fetchRewardOptions]);

  useEffect(() => {
    fetchCodeDetail();
  }, [fetchCodeDetail]);

  useEffect(() => {
    register("reward_id", { required: true });
  }, [register]);

  useEffect(() => {
    if (!isClaimed) {
      setValue("claim_id", "", { shouldDirty: true });
    }
  }, [isClaimed, setValue]);

  const handleSuccess = (message: string) => {
    triggerCustomMess({ message });
    onSubmitSuccess?.();
    router.push("/code-stock");
  };

  const onSubmit = async (formData: CodeStockFormData) => {
    try {
      setIsLoading(true);
      const payload = {
        reward_id: formData.reward_id,
        code_value: formData.code_value,
        is_claimed: formData.is_claimed === "true",
        claim_id:
          formData.claim_id && formData.is_claimed === "true"
            ? formData.claim_id
            : null,
      };

      if (codeId) {
        await PHXClientMutationV3({
          query: UpdateRewardStockCodeDocument,
          variables: {
            id: codeId,
            object: payload,
          },
        });
        handleSuccess("Update code successfully");
      } else {
        await PHXClientMutationV3({
          query: InsertRewardStockCodeDocument,
          variables: {
            object: payload,
          },
        });
        handleSuccess("Add code successfully");
      }
    } catch (error) {
      console.error("Failed to submit code", error);
      triggerErrorMess({ type: "ADD" });
    } finally {
      setIsLoading(false);
    }
  };

  const selectedReward = useMemo(
    () => rewardOptions.find((reward) => reward.id === rewardId),
    [rewardOptions, rewardId]
  );

  const defaultComboboxValue = useMemo(() => {
    if (!selectedReward) return [] as { id: string; name: string }[];
    return [
      {
        id: selectedReward.id,
        name: formatRewardLabel(selectedReward),
      },
    ];
  }, [selectedReward]);

  return (
    <PHXFormWrap
      formType="custom"
      cancelText="Cancel"
      submitText={codeId ? "Update Code" : "Create Code"}
      title={codeId ? "Edit Code" : "Add New Code"}
      onCancel={() => {
        router.push("/code-stock");
      }}
      onSubmit={handleSubmit(onSubmit)}
      loading={isLoading || isFetchingDetail}
      size="medium"
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="col-span-1 md:col-span-2">
          <PHXCard primaryHeader title="Code Details">
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700">
                  Select reward
                </label>
                <PHXCombobox
                  label=""
                  placeholder="Search reward"
                  defaultValue={defaultComboboxValue}
                  listOptions={rewardOptions.map((reward) => ({
                    id: reward.id,
                    name: formatRewardLabel(reward),
                  }))}
                  onChange={(values: { id: string; name: string }[]) => {
                    setValue("reward_id", values[0]?.id ?? "", {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                  }}
                />
                {errors.reward_id && (
                  <p className="mt-1 text-sm text-red-500">
                    Please select a reward.
                  </p>
                )}
              </div>

              <PHXTextarea
                label="Code value"
                placeholder="Enter code value"
                rows={4}
                register={register("code_value", { required: true })}
                error={!!errors.code_value}
              />
            </div>
          </PHXCard>
        </div>

        <div className="col-span-1 space-y-4">
          <PHXCard primaryHeader title="Status">
            <div className="space-y-3">
              <PHXSelect
                label="Claim status"
                defaultValue="false"
                register={register("is_claimed", { required: true })}
              >
                {claimedOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </PHXSelect>

              <PHXInput
                label="Claim ID"
                placeholder="Enter claim ID"
                disabled={!isClaimed}
                register={register("claim_id", {
                  validate: (value) =>
                    isClaimed ? value.trim().length > 0 : true,
                })}
              />
              {errors.claim_id && (
                <p className="text-sm text-red-500">
                  Claim ID is required when status is claimed.
                </p>
              )}
            </div>
          </PHXCard>
        </div>
      </div>
    </PHXFormWrap>
  );
}
