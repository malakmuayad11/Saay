import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Modal } from "../ui/modal/Modal";
import Input from "../form/input/InputField";
import Button from "../ui/button/Button";
import { EMAIL_REGEX } from "~/validation";
import { inviteUserToGroup } from "~/services/api/groups";

type InviteModalProps = {
  isOpen: boolean;
  groupId: number;
  onClose: () => void;
};

export default function InviteModal({
  isOpen,
  groupId,
  onClose,
}: InviteModalProps) {
  const { t } = useTranslation();

  const [email, setEmail] = useState("");
  const [emailValid, setEmailValid] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetForm = () => {
    setEmail("");
    setEmailValid(true);
    setError("");
    setSuccess("");
  };

  const handleClose = () => {
    if (isSubmitting) return;

    resetForm();
    onClose();
  };

  const handleInvite = async () => {
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      setEmailValid(false);
      return;
    }

    setError("");
    setSuccess("");
    setIsSubmitting(true);

    try {
      const result = await inviteUserToGroup(groupId, trimmedEmail);

      if (typeof result === "string") {
        setError(result);
        return;
      }

      setSuccess(t("groups.invitationSent"));
      setEmail("");
      setEmailValid(true);
    } catch {
      setError(t("common.unexpectedError"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} className="max-w-md p-6">
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          handleInvite();
        }}
      >
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90 mb-4">
          {t("groups.inviteMember")}
        </h3>

        <label
          htmlFor="invite-email"
          className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
        >
          {t("groups.emailAddress")}
        </label>

        <Input
          id="invite-email"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setEmailValid(true);
            setError("");
            setSuccess("");
          }}
          placeholder={t("groups.emailPlaceholder")}
          hint={!emailValid ? t("signUp.emailError") : undefined}
          error={!emailValid}
          onBlur={() => setEmailValid(EMAIL_REGEX.test(email.trim()))}
          className="w-full"
        />

        {error && <p className="text-sm text-error-500 mt-2">{error}</p>}

        {success && <p className="text-sm text-success-500 mt-2">{success}</p>}

        <div className="flex justify-end gap-3 mt-6">
          <Button
            size="sm"
            variant="outline"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            {t("groups.cancel")}
          </Button>

          <Button size="sm" disabled={isSubmitting}>
            {isSubmitting ? t("common.sending") : t("groups.send")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
