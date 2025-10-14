"use client";

import { PHXClientQueryV3, PHXContainer, PHXSkeleton } from "phx-react";
import { useEffect, useState } from "react";
import { GetMissionByIdDocument } from "@/graghql/query";
import { useParams } from "next/navigation";
import AddEditMissionForm from "@/components/missions/add-edit-mission-form";

export default function Page() {
  const params = useParams();

  const [mission, setMission] = useState(null);

  useEffect(() => {
    const fetchMission = async () => {
      const res = await PHXClientQueryV3({
        query: GetMissionByIdDocument,
        variables: {
          id: params.id,
        },
      });
      setMission(res.data.robot_motion_missions[0]);
    };
    fetchMission();
  }, [params.id]);

  return (
    <PHXContainer size="extra-large">
      {mission ? (
        <AddEditMissionForm mission={mission} />
      ) : (
        <PHXSkeleton type="page" />
      )}
    </PHXContainer>
  );
}
