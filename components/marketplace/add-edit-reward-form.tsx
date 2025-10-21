"use client";

import {
  triggerCustomMess,
  triggerErrorMess,
} from "@/components/alert/use-alert-state";
import {
  PHXCard,
  PHXClientMutationV3,
  PHXFormWrap,
  PHXInput,
  PHXSelect,
  PHXTextarea,
} from "phx-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  InsertRewardDocument,
  UpdateRewardDocument,
} from "@/graghql/mutations";
import { DeleteRewardModal } from "@/components/marketplace/delete-reward-modal";

interface RewardFormData {
  name: string;
  description: string;
  type: string;
  cost_points: string;
  stock: string;
  is_active: "true" | "false";
}

interface RewardFormProps {
  reward?: RewardFormData & {
    id: string;
  };
  onSubmitSuccess?: () => void;
}

export default function AddEditRewardForm({
  reward,
  onSubmitSuccess,
}: Readonly<RewardFormProps>) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const {
    formState: { errors },
    handleSubmit,
    register,
  } = useForm<RewardFormData>({
    defaultValues: {
      name: reward?.name || "",
      description: reward?.description || "",
      cost_points: reward?.cost_points?.toString() || "",
      type: reward?.type || "subscription",
      stock: reward?.stock?.toString() || "",
      is_active: reward ? (reward.is_active ? "true" : "false") : "true",
    },
  });

  const handleSuccessNavigation = () => {
    onSubmitSuccess?.();
    router.push("/marketplace");
  };

  const onSubmit = async (formData: RewardFormData) => {
    try {
      setIsLoading(true);
      if (reward) {
        await PHXClientMutationV3({
          query: UpdateRewardDocument,
          variables: {
            id: reward.id,
            object: {
              name: formData.name,
              description: formData.description,
              cost_points: Number(formData.cost_points),
              type: formData.type,
              stock: Number(formData.stock),
              total_stock: Number(formData.stock),
              is_active: formData.is_active === "true",
            },
          },
        });
        triggerCustomMess({ message: "Update Reward successfully" });
      } else {
        await PHXClientMutationV3({
          query: InsertRewardDocument,
          variables: {
            object: {
              name: formData.name,
              description: formData.description,
              cost_points: Number(formData.cost_points),
              type: formData.type,
              stock: Number(formData.stock),
              total_stock: Number(formData.stock),
              is_active: formData.is_active === "true",
            },
          },
        });
        triggerCustomMess({ message: "Add Reward successfully" });
      }
      handleSuccessNavigation();
    } catch (error) {
      triggerErrorMess({ type: "ADD" });
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <PHXFormWrap
        formType="custom"
        cancelText="Cancel"
        submitText={reward ? "Update Reward" : "Create Reward"}
        title={reward ? reward.name : "Add New Reward"}
        onCancel={() => {
          router.push("/marketplace");
        }}
        secondaryLeftButton={!!reward}
        secondaryLeftTextButton="Delete Reward"
        onDeletedSecondaryLeftButton={() => {
          setShowDeleteModal(true);
        }}
        onSubmit={handleSubmit(onSubmit)}
        loading={isLoading}
        size="medium"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="col-span-1 md:col-span-2">
            <PHXCard primaryHeader title="Reward Details">
              <div className="space-y-3">
                <PHXInput
                  label="Name"
                  placeholder="Enter reward name"
                  register={register("name", {
                    required: true,
                  })}
                  errorType="required-field"
                  error={!!errors.name}
                />

                <PHXTextarea
                  label="Description"
                  placeholder="Enter reward description"
                  rows={6}
                  register={register("description")}
                />

                <PHXSelect
                  label="Type"
                  defaultValue={"subscription"}
                  register={register("type", { required: true })}
                >
                  {[
                    {
                      value: "subscription",
                      label: "Subscription",
                    },
                    {
                      value: "gift_card",
                      label: "Gift Card",
                    },
                    {
                      value: "raffle_entry",
                      label: "Raffle Entry",
                    },
                    {
                      value: "token",
                      label: "Token",
                    },
                  ].map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </PHXSelect>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <PHXInput
                    label="Cost points"
                    placeholder="Enter cost points"
                    type="number"
                    register={register("cost_points", {
                      required: true,
                      validate: (value) => !Number.isNaN(Number(value)),
                    })}
                    errorType="required-field"
                    error={!!errors.cost_points}
                  />

                  <PHXInput
                    label="Stock"
                    placeholder="Enter stock quantity"
                    type="number"
                    register={register("stock", {
                      required: true,
                      validate: (value) => !Number.isNaN(Number(value)),
                    })}
                    errorType="required-field"
                    error={!!errors.stock}
                  />
                </div>
              </div>
            </PHXCard>
          </div>

          <div className="col-span-1 space-y-4">
            <PHXCard primaryHeader title="Visibility">
              <div className="grid gap-2">
                <PHXSelect
                  label="Active status"
                  defaultValue={
                    reward ? (reward.is_active ? "true" : "false") : "true"
                  }
                  register={register("is_active", { required: true })}
                >
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </PHXSelect>
              </div>
            </PHXCard>
          </div>
        </div>
      </PHXFormWrap>

      {showDeleteModal && reward && (
        <DeleteRewardModal
          show={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          selectedRewardIds={[reward.id]}
          onDeleteSuccess={() => {
            setShowDeleteModal(false);
            triggerCustomMess({ message: "Delete Reward successfully" });
            handleSuccessNavigation();
          }}
          content="Are you sure you want to delete this reward?"
        />
      )}
    </>
  );
}
