import ReactApexChart from "react-apexcharts";
import ComponentCard from "./ComponentCard";
import Button from "../button/Button";
import type { ApexOptions } from "apexcharts";
import { t } from "i18next";
import type { ParticipantDto } from "~/types/challenges/ParticipantDto";
import { useAuth } from "~/context/AuthContext";
import {
  getParticipantsByChallengeId,
  joinChallenge,
  markChallengeAsCompleted,
} from "~/services/api/challenges";
import { useState } from "react";
import { getPassedDays } from "~/utils/calculations";
import Alert from "../Alert";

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
  const options: ApexOptions = {
    colors: ["#1a3a9a"],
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
            color: "#1a3a9a",
            formatter: (val) => `${val}%`,
          },
        },
      },
    },
    fill: {
      type: "solid",
      colors: ["#1a3a9a"],
    },
    stroke: { lineCap: "round" },
    labels: ["Progress"],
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

  async function handleJoinChallenge() {
    if (!currentUserId) {
      setFeedbackState({
        type: "error",
        message: "You must be logged in to join this challenge.",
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
          message: result,
        });
        return;
      }

      const refreshedParticipants = await getParticipantsByChallengeId(id);

      if (typeof refreshedParticipants === "string") {
        setFeedbackState({
          type: "error",
          message:
            "You joined successfully, but participants could not be refreshed.",
        });
        return;
      }

      setParticipantsState(refreshedParticipants);

      setFeedbackState({
        type: "success",
        message: "You have successfully joined the challenge!",
      });
    } catch {
      setFeedbackState({
        type: "error",
        message: "Something went wrong. Please try again.",
      });
    } finally {
      setIsLoading(false);
      setTimeout(() => setFeedbackState(null), 3000);
    }
  }

  async function handleMarkChallengeAsCompleted() {
    if (!currentUserId) {
      setFeedbackState({
        type: "error",
        message: "You must be logged in to complete this challenge.",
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
          message: result,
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
        message: "Today's challenge has been completed successfully!",
      });
    } catch {
      setFeedbackState({
        type: "error",
        message: "Something went wrong. Please try again.",
      });
    } finally {
      setIsLoading(false);
      setTimeout(() => setFeedbackState(null), 3000);
    }
  }

  return (
    <ComponentCard title={title} desc={description ?? ""} className="mb-2">
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {description}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          {startDate} – {endDate}
        </p>
      </div>

      {/* Main content */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[0.85fr_1.15fr]">
        {/* Overall progress */}
        <div className="flex flex-col rounded-xl border border-gray-200 p-5 dark:border-gray-800">
          <div className="mb-2">
            <h4 className="text-base font-semibold text-gray-800 dark:text-white">
              Overall Progress
            </h4>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Group completion rate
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
              Overall completion
            </p>

            <div className="mt-5 w-full">
              <Button
                size="md"
                variant="primary"
                className="h-11 w-full"
                disabled={isLoading}
                onClick={() => {
                  if (isCurrentUserParticipant) {
                    void handleMarkChallengeAsCompleted();
                  } else {
                    void handleJoinChallenge();
                  }
                }}
              >
                {isLoading
                  ? "Please wait..."
                  : isCurrentUserParticipant
                    ? "Mark today as completed"
                    : "Join Challenge"}
              </Button>
            </div>
          </div>
        </div>

        {/* Participants */}
        <div className="rounded-xl border border-gray-200 p-5 dark:border-gray-800">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h4 className="text-base font-semibold text-gray-800 dark:text-white">
                Participants
              </h4>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Track individual progress
              </p>
            </div>

            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-300">
              {participantsState.length} Participants
            </span>
          </div>

          <div className="space-y-5">
            {participantsState.map((participant) => (
              <div key={participant.userId} className="flex items-center gap-3">
                {/* Avatar */}
                <img
                  className="w-6 h-6 overflow-hidden rounded-full"
                  src={
                    participant.profilePictureUrl ??
                    "/assets/profile-picture-placeholder.png"
                  }
                  alt={t("groups.profilePictureAlt", {
                    name: participant.fullName,
                  })}
                />
                {/* Name and progress */}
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
      {feedbackState && (
        <Alert
          variant={feedbackState.type === "success" ? "success" : "error"}
          title={feedbackState.type === "success" ? "Success" : "Error"}
          message={feedbackState.message}
        />
      )}
    </ComponentCard>
  );
}
