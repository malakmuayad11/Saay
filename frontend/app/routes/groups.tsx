import { t } from "i18next";
import { useEffect, useState } from "react";
import { GroupsIcon } from "~/assets/icons";
import { AddGroupModal } from "~/components/groups/AddGroupModal";
import GroupCard from "~/components/groups/GroupCard";
import Button from "~/components/ui/button/Button";
import ComponentCard from "~/components/ui/cards/ComponentCard";
import { useAuth } from "~/context/AuthContext";
import { getUserGroups } from "~/services/api/groups";
import type { GroupDto } from "~/types/groups/GroupDto";

export const meta = () => [{ title: t("routes.groups") }];

export default function Groups() {
  const [groups, setGroups] = useState<GroupDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addModalVisible, setAddModalVisible] = useState<boolean>(false);

  const currentUserId = useAuth()?.currentUserId;

  async function loadGroups() {
    if (currentUserId === null || currentUserId === undefined) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await getUserGroups(currentUserId);

      if (typeof result === "string") {
        setError(result);
        return;
      }

      setGroups(result);
    } catch {
      setError(t("common.unexpectedError"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadGroups();
  }, [currentUserId]);

  return (
    <div>
      <div className="min-h-screen rounded-2xl border border-gray-200 bg-white p-2 xl:py-3 dark:border-gray-800 dark:bg-gray-900">
        <div className="mx-auto w-full">
          <ComponentCard title={t("groups.myGroups")}>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="text-xl font-semibold text-gray-800 dark:text-white/90">
                {t("common.overview")}
              </h3>

              <Button size="sm" onClick={() => setAddModalVisible(true)}>
                {t("groups.createGroup")}
              </Button>
            </div>

            {loading ? (
              <div className="flex min-h-64 items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                  <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {t("groups.loading")}
                  </p>
                </div>
              </div>
            ) : error ? (
              <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-center">
                <p className="text-sm text-red-500">{error}</p>
                <Button size="sm" variant="outline" onClick={loadGroups}>
                  {t("common.tryAgain")}
                </Button>
              </div>
            ) : groups.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-gray-50/70 px-6 py-14 text-center dark:border-gray-700 dark:bg-gray-800/30">
                <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-brand-100 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
                  <GroupsIcon width={48} height={48} />
                </div>

                <h3 className="mb-2 text-xl font-semibold text-gray-800 dark:text-white">
                  {t("groups.empty.title")}
                </h3>

                <p className="mb-6 max-w-md text-sm leading-6 text-gray-500 dark:text-gray-400">
                  {t("groups.empty.description")}
                </p>

                <Button size="sm" onClick={() => setAddModalVisible(true)}>
                  {t("groups.createGroup")}
                </Button>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {groups.map((g) => (
                  <GroupCard key={g.groupId} group={g} onDelete={loadGroups} />
                ))}
              </div>
            )}

            <AddGroupModal
              isOpen={addModalVisible}
              onClose={() => setAddModalVisible(false)}
              onGroupAdded={loadGroups}
            />
          </ComponentCard>
        </div>
      </div>
    </div>
  );
}
