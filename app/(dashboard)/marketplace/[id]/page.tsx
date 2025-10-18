"use client";

import AddEditRewardForm from "@/components/marketplace/add-edit-reward-form";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useEffect } from "react";
import { PHXClientQueryV3, PHXContainer, PHXSkeleton } from "phx-react";
import { GetRewardByIdDocument } from "@/graghql/query";

export default function EditReward() {
  const params = useParams();

  const [reward, setReward] = useState(null);

  useEffect(() => {
    const fetchReward = async () => {
      const res = await PHXClientQueryV3({
        query: GetRewardByIdDocument,
        variables: {
          id: params.id,
        },
      });
      setReward(res.data.robot_motion_reward_catalog[0]);
    };
    fetchReward();
  }, [params.id]);

  return (
    <PHXContainer size="extra-large">
      {reward ? (
        <AddEditRewardForm reward={reward} />
      ) : (
        <PHXSkeleton type="page" />
      )}
    </PHXContainer>
  );
}
