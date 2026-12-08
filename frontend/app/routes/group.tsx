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

          <div>
            {activeTab === "members" &&
              group?.members.map((m) => (
                <div key={m.userId} className="my-2 flex justify-between">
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
                </div>
              ))}

            {activeTab === "challenges" &&
              (challenges.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-gray-50/70 px-6 py-14 text-center dark:border-gray-700 dark:bg-gray-800/30">
                  <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-brand-100 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-10 w-10"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.5}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 12l2 2 4-4m5.618-4.016a11.955 11.955 0 01-8.618-3.484 11.955 11.955 0 01-8.618 3.484 12.002 12.002 0 00-.382 2.5c0 5.592 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-.847-.088-1.674-.382-2.5z"
                      />
                    </svg>
                  </div>

                  <h3 className="mb-2 text-xl font-semibold text-gray-800 dark:text-white">
                    {t("groups.challengesEmpty.title")}
                  </h3>

                  <p className="mb-6 max-w-md text-sm leading-6 text-gray-500 dark:text-gray-400">
                    {t("groups.challengesEmpty.description")}
                  </p>

                  {group?.isRequestedUserOwner && (
                    <Button
                      size="sm"
                      onClick={() => setAddChallengeModalOpen(true)}
                    >
                      + {t("groups.challengesEmpty.action")}
                    </Button>
                  )}
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {challenges.map((c) => (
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
                </div>
              ))}
          </div>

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
