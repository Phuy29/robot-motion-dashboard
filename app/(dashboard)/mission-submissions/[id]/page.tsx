"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import {
  PHXBadge,
  PHXCard,
  PHXClientQueryV3,
  PHXHeaderBar,
  PHXSkeleton,
} from "phx-react";
import { GetMissionSubmissionByIdDocument } from "@/graghql/query";
import { useRouter } from "next/navigation";
import { MissionSubmissionStatus } from "@/lib/constant";

interface MissionInfo {
  id: string;
  title: string;
  description: string | null;
  reward_points: number | null;
}

interface AiEvaluation {
  id: string;
  provider: string;
  verdict: string;
  confidence: string;
  result_json: unknown;
  started_at: string;
  finished_at: string | null;
}

interface MissionSubmissionDetail {
  id: string;
  mission_id: string;
  mission: MissionInfo | null;
  user_id: number;
  user: {
    full_name: string | null;
  } | null;
  media_url: string | null;
  status: MissionSubmissionStatus;
  points_awarded: number | null;
  note: string | null;
  created_at: string;
  processed_at: string | null;
  ai_evaluations: AiEvaluation[];
}

const statusBadge = (status: MissionSubmissionDetail["status"]) => {
  switch (status) {
    case MissionSubmissionStatus.Submitted:
      return <PHXBadge type="default" text="Submitted" />;
    case MissionSubmissionStatus.Processing:
      return <PHXBadge type="warning" text="Processing" />;
    case MissionSubmissionStatus.Approved:
      return <PHXBadge type="success" text="Approved" />;
    case MissionSubmissionStatus.Rejected:
      return <PHXBadge type="danger" text="Reject" />;
    default:
      return <span className="text-gray-700 capitalize">{status}</span>;
  }
};

const formatDate = (value: string | null) => {
  if (!value) {
    return "-";
  }
  return new Date(value).toLocaleString();
};

const formatJson = (value: unknown) => {
  if (value === null || value === undefined) {
    return "-";
  }
  if (typeof value === "string") {
    return JSON.stringify(JSON.parse(value), null, 2);
  }
  return JSON.stringify(value, null, 2);
};

export default function Page() {
  const router = useRouter();
  const params = useParams();
  const [submission, setSubmission] = useState<MissionSubmissionDetail | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSubmission = async () => {
      try {
        setIsLoading(true);
        const res = await PHXClientQueryV3({
          query: GetMissionSubmissionByIdDocument,
          variables: {
            id: params.id,
          },
        });
        const detail = res.data?.robot_motion_mission_submissions?.[0] ?? null;
        setSubmission(detail);
      } catch (error) {
        console.error("Failed to fetch mission submission detail:", error);
        setSubmission(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSubmission();
  }, [params.id]);

  const aiEvaluations = useMemo(
    () => submission?.ai_evaluations ?? [],
    [submission?.ai_evaluations]
  );

  return (
    <>
      {isLoading ? (
        <PHXSkeleton type="page" />
      ) : submission ? (
        <div>
          <PHXHeaderBar
            title="Mission Submission Detail"
            isCancel
            onCancel={() => router.back()}
            addNew={false}
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="col-span-2">
              <div className="space-y-4">
                <PHXCard primaryHeader title="Submission Overview">
                  <div className="space-y-4 p-6">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <p className="text-sm text-gray-500">Status</p>
                        <div className="mt-1">
                          {statusBadge(submission.status)}
                        </div>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Points Awarded</p>
                        <p className="mt-1 text-lg font-semibold text-gray-900">
                          {submission.points_awarded ?? 0}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Created At</p>
                        <p className="mt-1 text-gray-700">
                          {formatDate(submission.created_at)}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Processed At</p>
                        <p className="mt-1 text-gray-700">
                          {formatDate(submission.processed_at)}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Submitted By</p>
                        <p className="mt-1 text-gray-700">
                          {submission.user?.full_name ??
                            `User ${submission.user_id}`}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Media</p>
                        {submission.media_url ? (
                          <a
                            href={submission.media_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-flex text-blue-600 underline"
                          >
                            View media
                          </a>
                        ) : (
                          <p className="mt-1 text-gray-700">-</p>
                        )}
                      </div>
                    </div>
                    {submission.note && (
                      <div>
                        <p className="text-sm text-gray-500">Note</p>
                        <p className="mt-1 whitespace-pre-wrap text-gray-700">
                          {submission.note}
                        </p>
                      </div>
                    )}
                  </div>
                </PHXCard>

                <PHXCard primaryHeader title="AI Verification">
                  <div className="space-y-4 p-6">
                    {aiEvaluations.length === 0 ? (
                      <p className="text-gray-700">
                        No AI evaluations recorded.
                      </p>
                    ) : (
                      <div className="space-y-6">
                        {aiEvaluations.map((evaluation) => (
                          <div
                            key={evaluation.id}
                            className="rounded-md border border-gray-200 p-4"
                          >
                            <div className="grid gap-4 md:grid-cols-2">
                              <div>
                                <p className="text-sm text-gray-500">
                                  Provider
                                </p>
                                <p className="mt-1 text-gray-700">
                                  {evaluation.provider}
                                </p>
                              </div>
                              <div>
                                <p className="text-sm text-gray-500">Verdict</p>
                                <p className="mt-1 text-gray-700">
                                  {evaluation.verdict}
                                </p>
                              </div>
                              <div>
                                <p className="text-sm text-gray-500">
                                  Confidence
                                </p>
                                <p className="mt-1 text-gray-700">
                                  {evaluation.confidence}
                                </p>
                              </div>
                              <div>
                                <p className="text-sm text-gray-500">
                                  Started At
                                </p>
                                <p className="mt-1 text-gray-700">
                                  {formatDate(evaluation.started_at)}
                                </p>
                              </div>
                              <div>
                                <p className="text-sm text-gray-500">
                                  Finished At
                                </p>
                                <p className="mt-1 text-gray-700">
                                  {formatDate(evaluation.finished_at)}
                                </p>
                              </div>
                            </div>
                            <div className="mt-4">
                              <p className="text-sm text-gray-500">Result</p>
                              <pre className="mt-1 overflow-auto rounded bg-gray-50 p-3 text-sm text-gray-800">
                                {formatJson(evaluation.result_json)}
                              </pre>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </PHXCard>
              </div>
            </div>

            <PHXCard primaryHeader title="Mission Information">
              <div className="space-y-4 p-6">
                <div>
                  <p className="text-sm text-gray-500">Title</p>
                  <p className="mt-1 text-lg font-semibold text-gray-900">
                    {submission.mission?.title ?? "-"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Description</p>
                  <p className="mt-1 whitespace-pre-wrap text-gray-700">
                    {submission.mission?.description ?? "-"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Reward Points</p>
                  <p className="mt-1 text-gray-700">
                    {submission.mission?.reward_points ?? 0}
                  </p>
                </div>
              </div>
            </PHXCard>
          </div>
        </div>
      ) : (
        <PHXCard>
          <div className="p-6 text-gray-700">Mission submission not found.</div>
        </PHXCard>
      )}
    </>
  );
}
