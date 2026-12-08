import type { GroupDto } from "~/types/groups/GroupDto";
import ComponentCard from "../ui/cards/ComponentCard";
import Button from "../ui/button/Button";
import { useEffect, useState } from "react";
import { t } from "i18next";
import { deleteGroup } from "~/services/api/groups";
import { DeleteModal } from "../ui/modal/DeleteModal";
import InviteModal from "./InviteModal";
import { useAuth } from "~/context/AuthContext";

type GroupCardProps = {
  group: GroupDto;
  onDelete: () => void;
};

export default function GroupCard({ group, onDelete }: GroupCardProps) {
  const [inviteModalVisible, setInviteModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState<boolean>(false);
  const [deleteResult, setDeleteResult] = useState<boolean | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (deleteResult !== true) return;

    const timeoutId = setTimeout(() => {
      setDeleteModalVisible(false);
      setDeleteResult(null);
      onDelete();
    }, 2000);

    return () => clearTimeout(timeoutId);
  }, [deleteResult, onDelete]);

  const handleDelete = async () => {
    setDeleteError(null);
    setDeleteResult(null);
    setIsDeleting(true);

    try {
      const result = await deleteGroup(group.groupId);

      if (typeof result === "string") {
        setDeleteError(result);
        setDeleteResult(false);
        return;
      }

      if (!result) {
        setDeleteError(t("common.unexpectedError"));
        setDeleteResult(false);
        return;
      }

      setDeleteResult(true);
    } catch {
      setDeleteError(t("common.unexpectedError"));
      setDeleteResult(false);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <ComponentCard
      title={group.groupName}
      to={`/group/${group.groupId}`}
      desc={
        group.groupDescription
          ? `${group.groupDescription} - ${t("groups.memberCount", {
              count: group.membersCount,
            })}`
          : t("groups.memberCount", { count: group.membersCount })
      }
    >
      <div>
        <p className="text-gray-800 dark:text-white/90">
          {t("groups.members")}
        </p>

        <ul>
          {group.members.map((m) => (
            <li key={m.userId} className="flex gap-1 my-2">
              <img
                className="w-6 h-6 overflow-hidden rounded-full"
                src={
                  m.profilePictureUrl ??
                  "/assets/profile-picture-placeholder.png"
                }
                alt={t("groups.profilePictureAlt", { name: m.fullName })}
              />
              <p className="text-gray-800 dark:text-white/90">{m.fullName}</p>
            </li>
          ))}
        </ul>

        {group.isRequestedUserOwner && (
          <div className="flex gap-2">
            <Button
              size="sm"
              className="flex-3"
              onClick={() => setInviteModalVisible(true)}
            >
              {t("groups.inviteMember")}
            </Button>

            <Button
              size="sm"
              variant="outline"
              onClick={() => setDeleteModalVisible(true)}
            >
              {t("groups.removeGroup")}
            </Button>
          </div>
        )}

        <InviteModal
          isOpen={inviteModalVisible}
          groupId={group.groupId}
          onClose={() => setInviteModalVisible(false)}
        />
      </div>
      <DeleteModal
        isOpen={deleteModalVisible}
        onCancel={() => setDeleteModalVisible(false)}
        onSave={handleDelete}
        title={t("groups.removeGroupConfirmation", {
          groupName: group.groupName,
        })}
        description={t("groups.deleteWarning")}
        error={deleteResult === false ? t("groups.deleteFailed") : null}
        success={deleteResult === true}
        successMessage={t("groups.groupDeleted")}
      />
    </ComponentCard>
  );
}
