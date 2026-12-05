import { t } from "i18next";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import Button from "~/components/ui/button/Button";
import ChallengeCard from "~/components/ui/cards/ChallengeCard";
import ComponentCard from "~/components/ui/cards/ComponentCard";
import ChartTab from "~/components/ui/ChartTab";
import { getChallengesByGroupId } from "~/services/api/challenges";
import { getGroupById } from "~/services/api/groups";
import type { ChallengeDto } from "~/types/challenges/ChallengeDto";
import type { GroupDto } from "~/types/groups/GroupDto";

export default function Group() {
  const { groupId } = useParams();
  const id = Number(groupId);
  const [group, setGroup] = useState<GroupDto>();
  const [challenges, setChallenges] = useState<ChallengeDto[]>([]);
  const [activeTab, setActiveTab] = useState<"members" | "challenges">(
    "members",
  );

  useEffect(() => {
    let ignore = false;

    async function fetchGroup() {
      const result = await getGroupById(id);

      if (typeof result !== "string" && !ignore) {
        setGroup(result);
      }
    }

    fetchGroup();

    return () => {
      ignore = true;
    };
  }, [id]);

  async function loadChallenges() {
    const result = await getChallengesByGroupId(id);
    if (typeof result === "string") return;
    setChallenges(result);
  }

  return (
    <div className="min-h-screen border border-gray-200 bg-white p-4 xl:p-6 dark:border-gray-800 dark:bg-gray-900">
      <div className="mx-auto w-full">
        <Link
          className="mb-4 inline-block text-sm text-gray-500 underline hover:text-brand-500 dark:text-gray-400"
          to="/dashboard/groups"
        >
          ← Back to groups
        </Link>

        <ComponentCard
          title={group?.groupName ?? ""}
          desc={group?.groupDescription ?? ""}
        >
          {/* Group information */}
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Group description goes here.
            </p>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {group?.membersCount ?? 0} members · {group?.challengesCount ?? 0}{" "}
              challenges
            </p>

            <div className="mb-6">
              <ChartTab
                onOptionOneSelected={() => setActiveTab("members")}
                onOptionTwoSelected={() => {
                  setActiveTab("challenges");
                  loadChallenges();
                }}
              />
            </div>

            <Button variant="primary" size="sm">
              + Add member
            </Button>
          </div>
          <ul>
            <ul>
              {activeTab === "members" &&
                group?.members.map((m) => (
                  <li key={m.userId} className="my-2 flex gap-1">
                    <img
                      className="h-6 w-6 overflow-hidden rounded-full"
                      src={
                        m.profilePictureUrl ??
                        "/assets/profile-picture-placeholder.png"
                      }
                      alt={t("groups.profilePictureAlt", { name: m.fullName })}
                    />
                    <p className="text-gray-800 dark:text-white/90">
                      {m.fullName}
                    </p>
                  </li>
                ))}

              {activeTab === "challenges" &&
                challenges.map((c) => (
                  <ChallengeCard
                    key={c.challengeId}
                    title={c.title}
                    startDate={c.startDate}
                    endDate={c.endDate}
                    description={c.description}
                    participants={c.participants}
                    overallProgress={c.overallProgress}
                  />
                ))}
            </ul>
          </ul>
        </ComponentCard>
      </div>
    </div>
  );
}
