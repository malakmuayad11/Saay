import ReactApexChart from "react-apexcharts";
import ComponentCard from "./ComponentCard";
import Button from "../button/Button";
import type { ApexOptions } from "apexcharts";
import { t } from "i18next";
import type { ParticipantDto } from "~/types/challenges/ParticipantDto";

type ChallengeCardProps = {
  title: string;
  description?: string;
  startDate: string;
  endDate: string;
  participants: ParticipantDto[];
  overallProgress: number;
};

export default function ChallengeCard({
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
            offsetY: -35,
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

  //   { id: 1, name: "Malak Abu Omar", progress: 75, completed: true },
  //   { id: 2, name: "Ahmed Ali", progress: 50, completed: false },
  //   { id: 3, name: "Sara Mohamed", progress: 90, completed: true },
  //   { id: 4, name: "Omar Khaled", progress: 25, completed: false },
  // ];
  return (
    <ComponentCard title={title} desc={description ?? ""}>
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
                series={[overallProgress]}
                type="radialBar"
                height={240}
              />
            </div>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Overall completion
            </p>

            <div className="mt-5 w-full">
              <Button size="md" variant="primary" className="h-11 w-full">
                Mark today as completed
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
              {participants.length} Participants
            </span>
          </div>

          <div className="space-y-5">
            {participants.map((participant) => (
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
    </ComponentCard>
  );
}
