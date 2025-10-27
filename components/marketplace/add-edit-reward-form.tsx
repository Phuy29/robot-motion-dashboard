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
  PHXUploadFile,
} from "phx-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import {
  DeleteRewardCountriesDocument,
  InsertRewardCountriesDocument,
  InsertRewardDocument,
  UpdateRewardDocument,
} from "@/graghql/mutations";
import { DeleteRewardModal } from "@/components/marketplace/delete-reward-modal";
import { GetCountriesDocument } from "@/graghql/query";
import { CDN_UPLOAD_LINK } from "@/lib/constant";

interface RewardFormData {
  name: string;
  description: string;
  type: string;
  cost_points: string;
  stock: string;
  is_active: "true" | "false";
  country_codes: string[];
  claim_limit_per_player: string;
  start_date: string;
  end_date: string;
  image_url: string;
}

interface RewardFormProps {
  reward?: RewardFormData & {
    id: string;
    reward_countries?: { country_code: string }[];
    claim_limit_per_player?: number | null;
    start_date?: string | null;
    end_date?: string | null;
    image_url?: string | null;
  };
  onSubmitSuccess?: () => void;
}

const formatDateTimeLocalValue = (value?: string | null) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
};

const toISOStringOrNull = (value: string) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
};

export default function AddEditRewardForm({
  reward,
  onSubmitSuccess,
}: Readonly<RewardFormProps>) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [countries, setCountries] = useState<{ code: string; name: string }[]>(
    []
  );
  const defaultCountryCodes = useMemo(() => {
    if (!reward?.reward_countries) return [];
    return reward.reward_countries.map((item) => item.country_code);
  }, [reward]);

  const {
    formState: { errors },
    handleSubmit,
    register,
    watch,
    setValue,
    getValues,
    trigger,
  } = useForm<RewardFormData>({
    defaultValues: {
      name: reward?.name || "",
      description: reward?.description || "",
      cost_points: reward?.cost_points?.toString() || "",
      type: reward?.type || "subscription",
      stock: reward?.stock?.toString() || "",
      is_active: reward ? (reward.is_active ? "true" : "false") : "true",
      country_codes: defaultCountryCodes,
      claim_limit_per_player: reward?.claim_limit_per_player || "",
      start_date: formatDateTimeLocalValue(reward?.start_date ?? null),
      end_date: formatDateTimeLocalValue(reward?.end_date ?? null),
      image_url: reward?.image_url || "",
    },
  });

  useEffect(() => {
    register("country_codes");
    register("image_url", { required: "Image is required." });
  }, [register]);

  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const res = await PHXClientQueryV3({
          query: GetCountriesDocument,
        });
        setCountries(res.data.robot_motion_countries || []);
      } catch (error) {
        console.log("Failed to load countries", error);
      }
    };

    fetchCountries();
  }, []);

  useEffect(() => {
    if (!reward) {
      setValue("country_codes", []);
    } else {
      setValue("country_codes", defaultCountryCodes, { shouldDirty: false });
    }
  }, [defaultCountryCodes, reward, setValue]);

  const handleSuccessNavigation = () => {
    onSubmitSuccess?.();
    router.push("/marketplace");
  };

  const onSubmit = async (formData: RewardFormData) => {
    try {
      setIsLoading(true);
      const claimLimit = formData.claim_limit_per_player
        ? Number(formData.claim_limit_per_player)
        : null;
      const startDate = toISOStringOrNull(formData.start_date);
      const endDate = toISOStringOrNull(formData.end_date);
      const imageUrl = formData.image_url;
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
              claim_limit_per_player: claimLimit,
              start_date: startDate,
              end_date: endDate,
              image_url: imageUrl,
            },
          },
        });

        await PHXClientMutationV3({
          query: DeleteRewardCountriesDocument,
          variables: {
            reward_id: reward.id,
          },
        });

        if (formData.country_codes.length > 0) {
          await PHXClientMutationV3({
            query: InsertRewardCountriesDocument,
            variables: {
              objects: formData.country_codes.map((code) => ({
                reward_id: reward.id,
                country_code: code,
              })),
            },
          });
        }
        triggerCustomMess({ message: "Update Reward successfully" });
      } else {
        const insertResult = await PHXClientMutationV3({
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
              claim_limit_per_player: claimLimit,
              start_date: startDate,
              end_date: endDate,
              image_url: imageUrl,
            },
          },
        });

        const rewardId =
          insertResult?.data?.insert_robot_motion_reward_catalog_one?.id;

        if (rewardId && formData.country_codes.length > 0) {
          await PHXClientMutationV3({
            query: InsertRewardCountriesDocument,
            variables: {
              objects: formData.country_codes.map((code) => ({
                reward_id: rewardId,
                country_code: code,
              })),
            },
          });
        }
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

                <PHXInput
                  label="Claim limit per player"
                  placeholder="Leave blank for no limit"
                  type="number"
                  register={register("claim_limit_per_player", {
                    validate: (value) =>
                      value === "" || !Number.isNaN(Number(value)),
                  })}
                />

                {/* <PHXInput
                  label="Detail image URL"
                  placeholder="Enter detail image URL"
                  register={register("image_url")}
                /> */}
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

            <PHXCard primaryHeader title="Hình ảnh">
              <PHXUploadFile
                apiCdnUpload={CDN_UPLOAD_LINK}
                basePath=""
                defaultLink={
                  getValues("image_url") ? [getValues("image_url")] : []
                }
                fileName={""}
                fileType="image"
                handleListenUpload={(_file: File, urls: string[]) => {
                  setValue("image_url", urls[0] || "", {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                  if (!urls[0]) {
                    trigger("image_url");
                  }
                }}
                inCard={false}
                moduleId="robot-motion"
                projectId="marketplace"
                oneImg
              />
              {errors.image_url?.message && (
                <div className="ml-1 mt-1 flex items-center">
                  <svg
                    className="mr-1 h-4 w-4 text-red-500"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>

                  <p className="text-xs text-red-600">
                    {errors.image_url.message}
                  </p>
                </div>
              )}
            </PHXCard>

            <PHXCard primaryHeader title="Availability">
              <div className="space-y-3">
                <div className="grid grid-cols-1 gap-3">
                  <PHXInput
                    label="Start date"
                    placeholder="Select start datetime"
                    type="datetime-local"
                    register={register("start_date")}
                  />

                  <PHXInput
                    label="End date"
                    placeholder="Select end datetime"
                    type="datetime-local"
                    errorType={"custom-message"}
                    errorMessageCustom={errors.end_date?.message}
                    register={register("end_date", {
                      validate: (value) => {
                        if (value && watch("start_date")) {
                          const startDate = new Date(watch("start_date"));
                          const endDate = new Date(value);
                          return endDate >= startDate
                            ? true
                            : "End date must be after start date";
                        }
                        return true;
                      },
                    })}
                    error={!!errors.end_date}
                  />
                </div>

                <PHXCombobox
                  label="Select countries"
                  placeholder="Search countries"
                  defaultValue={defaultCountryCodes.map((code, index) => ({
                    id: index,
                    name: `${code} - ${
                      countries.find((country) => country.code === code)
                        ?.name || ""
                    }`,
                  }))}
                  onChange={(values: { id: number; name: string }[]) => {
                    setValue(
                      "country_codes",
                      values.map((item) => item.name.split(" - ")[0]),
                      { shouldDirty: true }
                    );
                  }}
                  listOptions={countries.map((country, index) => ({
                    id: index,
                    name: `${country.code} - ${country.name}`,
                  }))}
                />
                {errors.country_codes?.type === "required" && (
                  <p className="text-sm text-error-600">
                    Please select at least one country.
                  </p>
                )}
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
