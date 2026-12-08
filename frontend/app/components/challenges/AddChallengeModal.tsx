import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { addChallenge } from "~/services/api/challenges";
import { Modal } from "~/components/ui/modal/Modal";
import Label from "~/components/form/Label";
import Input from "~/components/form/input/InputField";
import Button from "~/components/ui/button/Button";
import Alert from "~/components/ui/Alert";
import type { AddChallengeDto } from "~/types/challenges/AddChallengeDto";
import DatePicker from "../form/input/date-picker";

type AddChallengeModalProps = {
  isOpen: boolean;
  groupId: number;
  onClose: () => void;
  onChallengeAdded: () => void;
};

export function AddChallengeModal({
  isOpen,
  groupId,
  onClose,
  onChallengeAdded,
}: AddChallengeModalProps) {
  const { t } = useTranslation();

  const [title, setTitle] = useState("");
  const [titleValid, setTitleValid] = useState(true);

  const [description, setDescription] = useState("");

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [dateError, setDateError] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Format today's date using local time.
  const today = new Date();
  const minDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  function resetForm() {
    setTitle("");
    setDescription("");
    setStartDate("");
    setEndDate("");
    setTitleValid(true);
    setDateError(null);
    setError(null);
    setSuccess(false);
  }

  function handleClose() {
    if (saving) return;

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    resetForm();
    onClose();
  }

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();

    if (!trimmedTitle) {
      setTitleValid(false);
      return;
    }

    if (trimmedTitle.length > 100 || trimmedDescription.length > 200) {
      setError(t("challenges.validation.maxLength"));
      return;
    }

    if (!startDate || !endDate) {
      setDateError(t("challenges.validation.requiredDates"));
      return;
    }

    if (startDate < minDate) {
      setDateError(t("challenges.validation.futureStartDate"));
      return;
    }

    if (endDate <= minDate || endDate <= startDate) {
      setDateError(t("challenges.validation.invalidEndDate"));
      return;
    }

    setSaving(true);
    setError(null);
    setDateError(null);

    try {
      const result = await addChallenge({
        groupId,
        title: trimmedTitle,
        description: trimmedDescription || null,
        startDate,
        endDate,
      } as AddChallengeDto);

      if (typeof result === "string") {
        setError(result);
        return;
      }

      setSuccess(true);
      onChallengeAdded();

      timeoutRef.current = setTimeout(() => {
        resetForm();
        onClose();
        timeoutRef.current = null;
      }, 1500);
    } catch {
      setError(t("common.unexpectedError"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      className="w-[calc(100%-2rem)] max-w-[500px] sm:w-[500px]"
    >
      <div className="p-6">
        {error && (
          <div className="mb-4">
            <Alert
              variant="error"
              title={t("challenges.alerts.error")}
              message={error}
            />
          </div>
        )}

        {success && (
          <div className="mb-4">
            <Alert
              variant="success"
              title={t("challenges.alerts.success")}
              message={t("challenges.alerts.added")}
            />
          </div>
        )}

        <h3 className="mb-6 text-lg font-semibold dark:text-white">
          {t("challenges.modal.addTitle")}
        </h3>

        <form noValidate onSubmit={handleSubmit}>
          <div className="space-y-6">
            {/* Title */}
            <div>
              <Label htmlFor="challengeTitle">
                {t("challenges.fields.title")}
              </Label>

              <Input
                id="challengeTitle"
                value={title}
                maxLength={100}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setTitleValid(true);
                  setError(null);
                }}
                onBlur={() => setTitleValid(title.trim() !== "")}
                hint={
                  !titleValid ? t("challenges.validation.required") : undefined
                }
                error={!titleValid}
                placeholder={t("challenges.placeholders.title")}
              />
            </div>

            {/* Description */}
            <div>
              <Label htmlFor="challengeDescription">
                {t("challenges.fields.description")}
              </Label>

              <textarea
                id="challengeDescription"
                value={description}
                maxLength={200}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t("challenges.placeholders.description")}
                rows={3}
                className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3 text-sm text-gray-800 outline-none focus:border-primary dark:border-gray-700 dark:text-white"
              />

              <p className="mt-1 text-right text-xs text-gray-500">
                {description.length}/200
              </p>
            </div>

            {/* Start Date */}
            <div>
              <Label htmlFor="challengeStartDate">
                {t("challenges.fields.startDate")}
              </Label>

              {/* Start Date */}
              <DatePicker
                id="challengeStartDate"
                minDate={new Date()}
                defaultDate={startDate || undefined}
                onChange={(selectedDates) => {
                  if (selectedDates.length > 0) {
                    const date = selectedDates[0];

                    const formattedDate = [
                      date.getFullYear(),
                      String(date.getMonth() + 1).padStart(2, "0"),
                      String(date.getDate()).padStart(2, "0"),
                    ].join("-");

                    setStartDate(formattedDate);
                    setDateError(null);

                    if (endDate && formattedDate >= endDate) {
                      setEndDate("");
                    }
                  }
                }}
              />
            </div>

            {/* End Date */}
            <div>
              <Label htmlFor="challengeEndDate">
                {t("challenges.fields.endDate")}
              </Label>

              <DatePicker
                id="challengeEndDate"
                minDate={
                  startDate ? new Date(`${startDate}T00:00:00`) : new Date()
                }
                defaultDate={endDate || undefined}
                onChange={(selectedDates) => {
                  if (selectedDates.length > 0) {
                    const date = selectedDates[0];

                    const formattedDate = [
                      date.getFullYear(),
                      String(date.getMonth() + 1).padStart(2, "0"),
                      String(date.getDate()).padStart(2, "0"),
                    ].join("-");

                    setEndDate(formattedDate);
                    setDateError(null);
                  }
                }}
              />
            </div>
            {dateError && <p className="text-sm text-error-500">{dateError}</p>}
          </div>

          <Button
            className="mt-6 w-full"
            size="md"
            disabled={saving || success}
          >
            {saving
              ? t("challenges.buttons.adding")
              : t("challenges.buttons.add")}
          </Button>
        </form>
      </div>
    </Modal>
  );
}
