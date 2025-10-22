"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useParams } from "next/navigation";
import {
  PHXBadge,
  PHXCard,
  PHXCardDetail,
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

const safeParseJson = (value: unknown) => {
  if (typeof value === "string") {
    try {
      return JSON.parse(value);
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      return null;
    }
  }

  if (value && typeof value === "object") {
    return value;
  }

  return null;
};

const toStringArray = (value: unknown) => {
  if (!Array.isArray(value)) {
    return [] as string[];
  }
  return value.filter((item): item is string => typeof item === "string");
};

const InfoIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <circle cx="12" cy="12" r="10" />
    <path d="M12 16v-4" />
    <path d="M12 8h.01" />
  </svg>
);

const renderEvaluationResult = (value: unknown): ReactNode => {
  const fallback = (
    <pre className="mt-2 overflow-auto rounded bg-gray-900 p-3 text-sm text-gray-100">
      <code className="font-mono whitespace-pre-wrap break-words">
        {formatJson(value)}
      </code>
    </pre>
  );

  const parsed = safeParseJson(value);

  if (!parsed || typeof parsed !== "object") {
    return fallback;
  }

  const candidates = (parsed as Record<string, unknown>).candidates;
  let nestedText: string | null = null;

  if (Array.isArray(candidates) && candidates.length > 0) {
    const firstCandidate = candidates[0];
    if (firstCandidate && typeof firstCandidate === "object") {
      const content = (firstCandidate as Record<string, unknown>).content;
      if (content && typeof content === "object") {
        const parts = (content as Record<string, unknown>).parts;
        if (Array.isArray(parts) && parts.length > 0) {
          const firstPart = parts[0];
          if (firstPart && typeof firstPart === "object") {
            const text = (firstPart as Record<string, unknown>).text;
            if (typeof text === "string") {
              nestedText = text;
            }
          }
        }
      }
    }
  }

  const detail = nestedText ? safeParseJson(nestedText) : null;

  if (detail && typeof detail === "object") {
    const detailRecord = detail as Record<string, unknown>;
    const passed =
      typeof detailRecord.passed === "boolean"
        ? detailRecord.passed
        : undefined;
    const score =
      typeof detailRecord.score === "number" ? detailRecord.score : undefined;
    const reasons = toStringArray(detailRecord.reasons);
    const keywords = toStringArray(detailRecord.keywords);

    return (
      <div className="space-y-4">
        <div className="space-y-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
          {/* Result Section */}
          <div>
            <h3 className="text-base font-semibold text-gray-900">Result</h3>
            <div className="mt-1 space-y-1 text-xs text-gray-600">
              <p>
                <span className="font-medium">Score:</span>{" "}
                {score !== undefined ? `${score}/100` : "-"}
              </p>
              <p>
                <span className="font-medium">Passed:</span>{" "}
                {passed !== undefined ? (passed ? "Yes" : "No") : "-"}
              </p>
            </div>
          </div>

          {reasons.length > 0 && (
            <>
              <hr className="my-4 border-gray-200" />
              <div>
                <h3 className="text-base font-semibold text-gray-900">
                  Reasons
                </h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-gray-600">
                  {reasons.map((reason, index) => (
                    <li key={`${reason}-${index}`}>{reason}</li>
                  ))}
                </ul>
              </div>
            </>
          )}

          {keywords.length > 0 && (
            <>
              <hr className="my-4 border-gray-200" />
              <div>
                <h3 className="text-base font-semibold text-gray-900">
                  Keywords
                </h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {keywords.map((keyword) => (
                    <span
                      key={keyword}
                      className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700"
                    >
                      <InfoIcon className="h-3.5 w-3.5 text-gray-500" />
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        <details className="rounded-lg border border-gray-200 bg-white p-3 text-sm">
          <summary className="cursor-pointer font-medium text-gray-900">
            Raw response
          </summary>

          {fallback}
        </details>
      </div>
    );
  }

  return fallback;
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
                <PHXCardDetail
                  data={[
                    {
                      content: statusBadge(submission.status),
                      title: "Status",
                    },
                    {
                      content: submission.points_awarded ?? 0,
                      title: "Points Awarded",
                    },
                    {
                      content: formatDate(submission.processed_at),
                      title: "Processed At",
                    },
                    {
                      content:
                        submission.user?.full_name ??
                        `User ${submission.user_id}`,
                      title: "Submitted By",
                    },
                    {
                      content: submission.media_url ? (
                        <a
                          href={submission.media_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-flex text-blue-600 underline"
                        >
                          View
                        </a>
                      ) : (
                        <p className="mt-1 text-gray-700">-</p>
                      ),
                      title: "Media",
                    },
                  ]}
                  gridColspan={3}
                  itemBottom={{
                    content: submission.note,
                    title: "Note",
                  }}
                  titleHeader={{
                    content: "Submission Overview",
                  }}
                />

                {aiEvaluations.map((evaluation) => (
                  <PHXCardDetail
                    key={evaluation.id}
                    data={[
                      {
                        content: evaluation.provider.toLocaleUpperCase(),
                        title: "Provider",
                      },
                      {
                        content: evaluation.verdict,
                        title: "Verdict",
                      },
                      {
                        content: evaluation.confidence,
                        title: "Confidence",
                      },
                      {
                        content: formatDate(evaluation.started_at),
                        title: "Started At",
                      },
                      {
                        content: formatDate(evaluation.finished_at),
                        title: "Finished At",
                      },
                    ]}
                    gridColspan={3}
                    titleHeader={{
                      content: "AI Verification",
                    }}
                  >
                    <div className="px-4 pb-6">
                      {renderEvaluationResult(evaluation.result_json)}
                    </div>
                  </PHXCardDetail>
                ))}
              </div>
            </div>

            <PHXCard
              primaryHeader
              title="Mission Information"
              headerAction={{
                content: "View",
                onClick: () => {
                  router.push(`/missions/${submission.mission_id}`);
                },
              }}
              subSection={[
                {
                  title: "Title",
                  component: (
                    <p className="text-xs font-normal">
                      {submission.mission?.title ?? "-"}
                    </p>
                  ),
                },
                {
                  title: "Description",
                  component: (
                    <p className="text-xs font-normal">
                      {submission.mission?.description ?? "-"}
                    </p>
                  ),
                },
                {
                  title: "Reward Points",
                  component: (
                    <p className="text-xs font-normal">
                      {submission.mission?.reward_points ?? 0}
                    </p>
                  ),
                },
              ]}
            />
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
