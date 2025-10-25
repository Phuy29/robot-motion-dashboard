import {
  triggerCustomMess,
  triggerErrorMess,
} from "@/components/alert/use-alert-state";
import { useRouter } from "next/navigation";
import {
  PHXCard,
  PHXClientMutationV3,
  PHXClientQueryV3,
  PHXFormWrap,
  PHXInput,
  PHXSelect,
  PHXTextarea,
  PHXCombobox,
} from "phx-react";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import {
  DeleteMissionCountriesDocument,
  InsertMissionCountriesDocument,
  InsertMissionDocument,
  UpdateMissionDocument,
} from "@/graghql/mutations";
import { DeleteMissionModal } from "@/components/missions/delete-mission-modal";
import { GetCountriesDocument } from "@/graghql/query";

interface MissionFormData {
  title: string;
  description: string;
  frequency_type: "once" | "daily" | "weekly" | "monthly";
  start_date: string;
  end_date: string;
  minimum_length: string;
  is_active: "true" | "false";
  is_spotlight: "true" | "false";
  media_type: string;
  priority: string;
  reward_points: string;
  reset_time: string;
  country_codes: string[];
}

export default function AddEditMissionForm({
  mission,
}: {
  mission?: MissionFormData & { id: string } & {
    mission_countries: { country_code: string }[];
  };
}) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [countries, setCountries] = useState<{ code: string; name: string }[]>(
    []
  );
  const defaultCountryCodes = useMemo(() => {
    if (!mission) return [];
    return mission.mission_countries.map((country) => country.country_code);
  }, [mission]);

  const {
    formState: { errors },
    handleSubmit,
    register,
    setValue,
  } = useForm<MissionFormData>({
    defaultValues: {
      title: mission?.title || "",
      description: mission?.description || "",
      frequency_type: mission?.frequency_type || "once",
      start_date: mission?.start_date || "",
      end_date: mission?.end_date || "",
      minimum_length: mission?.minimum_length.toString() || "",
      is_active: mission?.is_active ? "true" : "false",
      is_spotlight: mission?.is_spotlight ? "true" : "false",
      media_type: mission?.media_type || "video",
      priority: mission?.priority.toString() || "",
      reward_points: mission?.reward_points.toString() || "",
      reset_time: mission?.reset_time || "00:00",
      country_codes: defaultCountryCodes,
    },
  });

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
    if (!mission) {
      setValue("country_codes", []);
    }
  }, [mission, setValue]);

  const onSubmit = async (formData: MissionFormData) => {
    try {
      setIsLoading(true);
      if (mission) {
        await PHXClientMutationV3({
          query: UpdateMissionDocument,
          variables: {
            id: mission.id,
            object: {
              title: formData.title,
              description: formData.description,
              frequency_type: formData.frequency_type,
              start_date: formData.start_date,
              end_date: formData.end_date || null,
              minimum_length: Number(formData.minimum_length),
              is_active: formData.is_active === "true",
              is_spotlight: formData.is_spotlight === "true",
              media_type: formData.media_type,
              priority: Number(formData.priority),
              reward_points: Number(formData.reward_points),
              reset_time: formData.reset_time,
            },
          },
        });

        await PHXClientMutationV3({
          query: DeleteMissionCountriesDocument,
          variables: {
            mission_id: mission.id,
          },
        });

        if (formData.country_codes.length > 0) {
          await PHXClientMutationV3({
            query: InsertMissionCountriesDocument,
            variables: {
              objects: formData.country_codes.map((code) => ({
                mission_id: mission.id,
                country_code: code,
              })),
            },
          });
        }
        triggerCustomMess({ message: "Update Mission successfully" });
      } else {
        const insertResult = await PHXClientMutationV3({
          query: InsertMissionDocument,
          variables: {
            object: {
              title: formData.title,
              description: formData.description,
              frequency_type: formData.frequency_type,
              start_date: formData.start_date,
              end_date: formData.end_date || null,
              minimum_length: Number(formData.minimum_length),
              is_active: formData.is_active === "true",
              is_spotlight: formData.is_spotlight === "true",
              media_type: formData.media_type,
              priority: Number(formData.priority),
              reward_points: Number(formData.reward_points),
              reset_time: formData.reset_time,
            },
          },
        });

        const missionId =
          insertResult?.data?.insert_robot_motion_missions_one?.id;

        if (missionId && formData.country_codes.length > 0) {
          await PHXClientMutationV3({
            query: InsertMissionCountriesDocument,
            variables: {
              objects: formData.country_codes.map((code) => ({
                mission_id: missionId,
                country_code: code,
              })),
            },
          });
        }
        triggerCustomMess({ message: "Add Mission successfully" });
      }

      router.push("/missions");
    } catch (error) {
      console.log(error);
      triggerErrorMess({ type: "ADD" });
    } finally {
      setIsLoading(false);
    }
  };

  console.log(defaultCountryCodes);

  return (
    <>
      <PHXFormWrap
        formType="custom"
        cancelText="Cancel"
        submitText={mission ? "Update Mission" : "Create Mission"}
        title={mission ? mission.title : "Add New Mission"}
        onCancel={() => {
          router.push("/missions");
        }}
        secondaryLeftButton={mission ? true : false}
        secondaryLeftTextButton="Delete Mission"
        onDeletedSecondaryLeftButton={() => {
          setShowDeleteModal(true);
        }}
        onSubmit={handleSubmit(onSubmit)}
        loading={isLoading}
        size="medium"
        isExport
        exportText="View Submissions"
        onExport={() => {
          router.push(`/mission-submissions?missionId=${mission?.id}`);
        }}
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="col-span-1 md:col-span-2 space-y-4">
            <PHXCard primaryHeader title="General Information">
              <div className="space-y-3">
                <PHXInput
                  label="Title"
                  placeholder="Enter title"
                  register={register("title", {
                    required: true,
                  })}
                  errorType="required-field"
                  error={!!errors.title}
                />

                <PHXTextarea
                  label="Description"
                  className="mt-4"
                  placeholder="Enter description"
                  rows={8}
                  register={register("description")}
                />

                <PHXInput
                  label="Reward points"
                  placeholder="Enter reward points"
                  type="number"
                  register={register("reward_points", {
                    required: true,
                    validate: (value) => !Number.isNaN(Number(value)),
                  })}
                  errorType="required-field"
                  error={!!errors.reward_points}
                />

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <PHXSelect
                    label="Frequency"
                    defaultValue={"once"}
                    register={register("frequency_type", { required: true })}
                  >
                    {[
                      {
                        value: "once",
                        label: "Once",
                      },
                      {
                        value: "daily",
                        label: "Daily",
                      },
                      {
                        value: "weekly",
                        label: "Weekly",
                      },
                      {
                        value: "monthly",
                        label: "Monthly",
                      },
                    ].map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </PHXSelect>

                  <PHXSelect
                    label="Media type"
                    defaultValue={"video"}
                    register={register("media_type", { required: true })}
                  >
                    {[
                      {
                        value: "video",
                        label: "Video",
                      },
                      {
                        value: "audio",
                        label: "Audio",
                      },
                    ].map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </PHXSelect>
                </div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <PHXInput
                    label="Minimum length (seconds)"
                    placeholder="Enter minimum length"
                    type="number"
                    register={register("minimum_length", {
                      required: true,
                      validate: (value) => !Number.isNaN(Number(value)),
                    })}
                    errorType="required-field"
                    error={!!errors.minimum_length}
                  />
                  <PHXInput
                    label="Priority"
                    placeholder="Enter priority"
                    type="number"
                    register={register("priority", {
                      required: true,
                      validate: (value) => !Number.isNaN(Number(value)),
                    })}
                    errorType="required-field"
                    error={!!errors.priority}
                  />
                </div>
              </div>
            </PHXCard>

            <PHXCard primaryHeader title="Availability">
              <div className="space-y-3">
                <PHXCombobox
                  defaultValue={defaultCountryCodes.map((code, index) => ({
                    id: index,
                    name: `${code} - ${
                      countries.find((c) => c.code === code)?.name
                    }`,
                  }))}
                  label="Select countries"
                  placeholder="Search countries"
                  onChange={(values: { id: number; name: string }[]) => {
                    setValue(
                      "country_codes",
                      values.map((v) => v.name.split(" - ")[0]),
                      {
                        shouldDirty: true,
                      }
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

          <div className="col-span-1 space-y-4">
            <PHXCard primaryHeader title="Visibility">
              <div className="grid gap-2">
                <PHXSelect
                  label="Active status"
                  defaultValue={"true"}
                  register={register("is_active", { required: true })}
                >
                  {[
                    { value: "true", label: "Active" },
                    { value: "false", label: "Inactive" },
                  ].map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </PHXSelect>
                <PHXSelect
                  label="Spotlight"
                  defaultValue={"false"}
                  register={register("is_spotlight", { required: true })}
                >
                  {[
                    { value: "false", label: "No" },
                    { value: "true", label: "Yes" },
                  ].map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </PHXSelect>
              </div>
            </PHXCard>

            <PHXCard primaryHeader title="Scheduling">
              <div className="space-y-3">
                <PHXInput
                  label="Start date"
                  type="date"
                  register={register("start_date", {
                    required: true,
                  })}
                  errorType="required-field"
                  error={!!errors.start_date}
                />
                <PHXInput
                  label="End date"
                  type="date"
                  register={register("end_date")}
                  error={false}
                />
                <PHXInput
                  label="Reset time"
                  type="time"
                  register={register("reset_time", {
                    required: true,
                  })}
                  errorType="required-field"
                  error={!!errors.reset_time}
                  helpText="Changing this recalculates the mission's active period. Users may be able to complete this mission again on the same day"
                />
              </div>
            </PHXCard>
          </div>
        </div>
      </PHXFormWrap>

      {showDeleteModal && mission && (
        <DeleteMissionModal
          show={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          selectedMissionIds={[mission.id]}
          onDeleteSuccess={() => {
            setShowDeleteModal(false);
            router.push("/missions");
          }}
          content="Are you sure you want to delete this mission?"
        />
      )}
    </>
  );
}
