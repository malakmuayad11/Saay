import { t } from "i18next";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { AddChallengeModal } from "~/components/challenges/AddChallengeModal";
import InviteModal from "~/components/groups/InviteModal";
import Badge from "~/components/ui/Badge";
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

  const [isGroupLoading, setIsGroupLoading] = useState(true);
  const [group, setGroup] = useState<GroupDto>();
  const [challenges, setChallenges] = useState<ChallengeDto[]>([]);
  const [activeTab, setActiveTab] = useState<"members" | "challenges">(
    "members",
  );
  const [addChallengeModalOpen, setAddChallengeModalOpen] =
    useState<boolean>(false);
  const [addMemberModalOpen, setAddMemberModalOpen] = useState<boolean>(false);

  useEffect(() => {
    let ignore = false;

    async function fetchGroup() {
      setIsGroupLoading(true);

      try {
        const result = await getGroupById(id);

        if (!ignore && typeof result !== "string") {
          setGroup(result);
        }
      } finally {
        if (!ignore) setIsGroupLoading(false);
      }
    }

    fetchGroup();

    return () => {
      ignore = true;
    };
  }, [id]);

  useEffect(() => {
    if (group?.groupName) {
      document.title = t("routes.group", {
        name: group.groupName,
      });
    }
  }, [group?.groupName]);

  async function loadChallenges() {
    const result = await getChallengesByGroupId(id);

    if (typeof result === "string") return;

    setChallenges(result);
  }

  if (isGroupLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white text-gray-500 dark:bg-gray-900 dark:text-gray-400">
        {t("groups.loading")}
      </div>
    );
  }

  return (
    <div className="min-h-screen border border-gray-200 bg-white p-4 xl:p-6 dark:border-gray-800 dark:bg-gray-900">
      <div className="mx-auto w-full">
        <Link
          className="mb-4 inline-block text-sm text-gray-500 underline hover:text-brand-500 dark:text-gray-400"
          to="/dashboard/groups"
        >
          {t("groups.backToGroups")}
        </Link>

        <ComponentCard
          title={group?.groupName ?? ""}
          desc={group?.groupDescription ?? ""}
        >
          {/* Group information */}
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            {group?.groupDescription && (
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {group.groupDescription}
              </p>
            )}

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {t("groups.memberCount", {
                count: group?.membersCount ?? 0,
              })}{" "}
              ·{" "}
              {t("groups.challengeCount", {
                count: group?.challengesCount ?? 0,
              })}
            </p>

            <div className="mb-6">
              <ChartTab
                optionOneTitle={t("groups.tabs.members")}
                optionTwoTitle={t("groups.tabs.challenges")}
                onOptionOneSelected={() => setActiveTab("members")}
                onOptionTwoSelected={() => {
                  setActiveTab("challenges");
                  loadChallenges();
                }}
              />
            </div>

            {group?.isRequestedUserOwner && (
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setAddChallengeModalOpen(true)}
                >
                  + {t("groups.addChallenge")}
                </Button>

                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setAddMemberModalOpen(true)}
                >
                  + {t("groups.addMember")}
                </Button>
              </div>
            )}
          </div>

          <ul>
            {activeTab === "members" &&
              group?.members.map((m) => (
                <li key={m.userId} className="my-2 flex justify-between">
                  <div className="flex gap-1">
                    <img
                      className="h-6 w-6 overflow-hidden rounded-full"
                      src={
                        m.profilePictureUrl ??
                        "/assets/profile-picture-placeholder.png"
                      }
                      alt={t("groups.profilePictureAlt", {
                        name: m.fullName,
                      })}
                    />

                    <p className="text-gray-800 dark:text-white/90">
                      {m.fullName}
                    </p>
                  </div>

                  <Badge size="sm" variant="solid">
                    {t(`groups.roles.${m.role}`, {
                      defaultValue: m.role,
                    })}
                  </Badge>
                </li>
              ))}

            {activeTab === "challenges" &&
              challenges.map((c) => (
                <ChallengeCard
                  key={c.challengeId}
                  id={c.challengeId}
                  title={c.title}
                  startDate={c.startDate}
                  endDate={c.endDate}
                  description={c.description}
                  participants={c.participants}
                  overallProgress={c.overallProgress}
                />
              ))}
          </ul>

          <AddChallengeModal
            isOpen={addChallengeModalOpen}
            groupId={id}
            onClose={() => setAddChallengeModalOpen(false)}
            onChallengeAdded={loadChallenges}
          />

          <InviteModal
            isOpen={addMemberModalOpen}
            groupId={id}
            onClose={() => setAddMemberModalOpen(false)}
          />
        </ComponentCard>
      </div>
    </div>
  );
}
