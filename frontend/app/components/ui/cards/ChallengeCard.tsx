import ReactApexChart from "react-apexcharts";
import ComponentCard from "./ComponentCard";
import Button from "../button/Button";
import type { ApexOptions } from "apexcharts";
import { t } from "i18next";
import type { ParticipantDto } from "~/types/challenges/ParticipantDto";
import { useAuth } from "~/context/AuthContext";
import {
  getChallengeProgress,
  getParticipantsByChallengeId,
  joinChallenge,
  markChallengeAsCompleted,
} from "~/services/api/challenges";
import { useEffect, useState } from "react";
import { getPassedDays } from "~/utils/calculations";
import Alert from "../Alert";
import Badge from "../Badge";
import { useTheme } from "~/context/ThemeContext";

type ChallengeCardProps = {
  id: number;
  title: string;
  description?: string;
  startDate: string;
  endDate: string;
  participants: ParticipantDto[];
  overallProgress: number;
};

export default function ChallengeCard({
  id,
  title,
  description,
  startDate,
  endDate,
  participants,
  overallProgress,
}: ChallengeCardProps) {
  const { color } = useTheme();

  const chartColor = (() => {
    switch (color) {
      case "brand":
        return "#1a3a9a";
      case "emerald":
        return "#12b76a";
      case "violet":
        return "#7a5af8";
      default:
        return "#1a3a9a";
    }
  })();
  const options: ApexOptions = {
    colors: [chartColor],
    chart: {
      fontFamily: "Outfit, sans-serif",
      type: "radialBar",
      sparkline: { enabled: true },
    },
    plotOptions: {
      radialBar: {
        startAngle: -90,
        endAngle: 90,
        hollow: { size: "72%" },
        track: {
          background: "#E4E7EC",
          strokeWidth: "100%",
          margin: 5,
        },
        dataLabels: {
          name: { show: false },
          value: {
            fontSize: "34px",
            fontWeight: "600",
            offsetY: -10,
            color: chartColor,
            formatter: (val) => `${val}%`,
          },
        },
      },
    },
    fill: {
      type: "solid",
      colors: [chartColor],
    },
    stroke: { lineCap: "round" },
    labels: [t("challenges.progress")],
  };

  const currentUserId = useAuth()?.currentUserId;
  const [participantsState, setParticipantsState] = useState(participants);
  const [overallProgressState, setOverallProgressState] =
    useState(overallProgress);

  const [feedbackState, setFeedbackState] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [isLoading, setIsLoading] = useState(false);

  const isCurrentUserParticipant =
    !!currentUserId &&
    participantsState.some((p) => p.userId === currentUserId);

  const passedDays = Math.max(1, getPassedDays(startDate));

  const isChallengeActive = new Date(endDate) > new Date();

  async function handleJoinChallenge() {
    if (!currentUserId) {
      setFeedbackState({
        type: "error",
        message: t("challenges.errors.loginToJoin"),
      });
      return;
    }

    if (isCurrentUserParticipant) return;

    setIsLoading(true);
    setFeedbackState(null);

    try {
      const result = await joinChallenge({
        challengeId: id,
        userId: currentUserId,
      });

      if (typeof result === "string") {
        setFeedbackState({
          type: "error",
          message: t("challenges.errors.general"),
        });
        return;
      }

      const refreshedParticipants = await getParticipantsByChallengeId(id);

      if (typeof refreshedParticipants === "string") {
        setFeedbackState({
          type: "error",
          message: t("challenges.errors.participantsRefresh"),
        });
        return;
      }

      setParticipantsState(refreshedParticipants);

      setFeedbackState({
        type: "success",
        message: t("challenges.success.joined"),
      });
    } catch {
      setFeedbackState({
        type: "error",
        message: t("challenges.errors.general"),
      });
    } finally {
      setIsLoading(false);
      setTimeout(() => setFeedbackState(null), 3000);
    }
  }

  useEffect(() => {
    let ignore = false;

    async function getProgress() {
      const result = await getChallengeProgress(id);

      if (!ignore && typeof result !== "string") {
        setParticipantsState((prev) =>
          prev.map((participant, index) => ({
            ...participant,
            progress: result.participantsProgress[index],
          })),
        );
      }
    }

    void getProgress();

    return () => {
      ignore = true;
    };
  }, [id, passedDays]);

  async function handleMarkChallengeAsCompleted() {
    if (!currentUserId) {
      setFeedbackState({
        type: "error",
        message: t("challenges.errors.loginToComplete"),
      });
      return;
    }

    setIsLoading(true);
    setFeedbackState(null);

    try {
      const result = await markChallengeAsCompleted(id, passedDays);

      if (typeof result === "string") {
        setFeedbackState({
          type: "error",
          message: t("challenges.errors.general"),
        });
        return;
      }

      setOverallProgressState(result.overallProgress);

      setParticipantsState((prev) =>
        prev.map((participant, index) => ({
          ...participant,
          progress: result.participantsProgress[index],
        })),
      );

      setFeedbackState({
        type: "success",
        message: t("challenges.success.completed"),
      });
    } catch {
      setFeedbackState({
        type: "error",
        message: t("challenges.errors.general"),
      });
    } finally {
      setIsLoading(false);
      setTimeout(() => setFeedbackState(null), 3000);
    }
  }

  return (
    <ComponentCard
      title={title}
      desc={`${startDate} – ${endDate}`}
      className="mb-2"
    >
      {feedbackState && (
        <Alert
          variant={feedbackState.type === "success" ? "success" : "error"}
          title={
            feedbackState.type === "success"
              ? t("challenges.feedback.success")
              : t("challenges.feedback.error")
          }
          message={feedbackState.message}
        />
      )}
      <div className="flex justify-between">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {description}
        </p>
        <Badge color={isChallengeActive ? "success" : "dark"} size="md">
          {isChallengeActive ? "Active" : "Ended"}
        </Badge>
      </div>

      {/* Main content */}
      <div className="grid grid-cols-1 lg:grid-cols-[0.85fr_1.15fr]">
        {/* Overall progress */}
        <div className="flex p-2 flex-col lg:border-r lg:border-gray-200 lg:dark:border-gray-800">
          <div className="mb-2">
            <h4 className="text-base font-semibold text-gray-800 dark:text-white">
              {t("challenges.overallProgress")}
            </h4>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {t("challenges.groupCompletionRate")}
            </p>
          </div>

          <div className="flex flex-1 flex-col items-center justify-center">
            <div className="h-[180px] w-full max-w-[280px] overflow-hidden">
              <ReactApexChart
                options={options}
                series={[overallProgressState]}
                type="radialBar"
                height={240}
              />
            </div>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {t("challenges.overallCompletion")}
            </p>

            <div className="mt-5 w-full">
              <Button
                size="md"
                variant="primary"
                className="h-11 w-full"
                disabled={isChallengeActive ? isLoading : false}
                onClick={() => {
                  if (isCurrentUserParticipant) {
                    void handleMarkChallengeAsCompleted();
                  } else {
                    void handleJoinChallenge();
                  }
                }}
              >
                {isLoading
                  ? t("challenges.pleaseWait")
                  : isCurrentUserParticipant
                    ? t("challenges.markTodayCompleted")
                    : t("challenges.joinChallenge")}
              </Button>
            </div>
          </div>
        </div>

        {/* Participants */}
        <div className="p-4">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h4 className="text-base font-semibold text-gray-800 dark:text-white">
                {t("challenges.participants")}
              </h4>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {t("challenges.trackIndividualProgress")}
              </p>
            </div>

            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-300">
              {t("challenges.participantCount", {
                count: participantsState.length,
              })}
            </span>
          </div>

          <div className="space-y-5">
            {participantsState.map((participant) => (
              <div key={participant.userId} className="flex items-center gap-3">
                <img
                  className="h-6 w-6 overflow-hidden rounded-full"
                  src={
                    participant.profilePictureUrl ??
                    "/assets/profile-picture-placeholder.png"
                  }
                  alt={t("groups.profilePictureAlt", {
                    name: participant.fullName,
                  })}
                />

                <div className="min-w-0 flex-1">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-medium text-gray-800 dark:text-white">
                      {participant.fullName}
                    </p>
                    <span className="shrink-0 text-xs font-semibold text-gray-600 dark:text-gray-400">
                      {participant.progress}%
                    </span>
                  </div>

                  <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                    <div
                      className="h-full rounded-full bg-brand-500 transition-all"
                      style={{ width: `${participant.progress}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </ComponentCard>
  );
}
