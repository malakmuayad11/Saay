import { cn } from "~/utils";
import { useState } from "react";
import { t } from "i18next";

type ChartTabProps = {
  optionOneTitle?: string;
  optionTwoTitle?: string;
  optionThreeTitle?: string;
  onOptionOneSelected: () => void;
  onOptionTwoSelected: () => void;
  onOptionThreeSelected?: () => void;
};

export type Option = "optionOne" | "optionTwo" | "optionThree";

const ChartTab: React.FC<ChartTabProps> = ({
  optionOneTitle,
  optionTwoTitle,
  optionThreeTitle,
  onOptionOneSelected,
  onOptionTwoSelected,
  onOptionThreeSelected,
}: ChartTabProps) => {
  const [selected, setSelected] = useState<
    "optionOne" | "optionTwo" | "optionThree"
  >("optionOne");

  const getButtonClass = (option: Option) =>
    selected === option
      ? "shadow-theme-xs text-gray-900 dark:text-white bg-white dark:bg-gray-800"
      : "text-gray-500 dark:text-gray-400";

  function handleOptionSelected(option: Option) {
    if (option === "optionOne") {
      setSelected("optionOne");
      onOptionOneSelected();
      return;
    }
    if (option === "optionTwo") {
      setSelected("optionTwo");
      onOptionTwoSelected();
      return;
    }
    setSelected("optionThree");
    if (onOptionThreeSelected) onOptionThreeSelected();
  }

  return (
    <div className="flex max-h-10 items-center gap-0.5 rounded-lg bg-gray-100 p-0.5 dark:bg-gray-900">
      <button
        onClick={() => handleOptionSelected("optionOne")}
        className={`w-full rounded-md px-3 py-2 text-theme-sm font-medium hover:text-gray-900 dark:hover:text-white ${getButtonClass(
          "optionOne",
        )}`}
      >
        {optionOneTitle ?? "Option One"}
      </button>

      <button
        onClick={() => handleOptionSelected("optionTwo")}
        className={cn(
          "w-full rounded-md px-3 py-1.5 text-theme-sm font-medium hover:text-gray-900 rtl:min-w-23 dark:hover:text-white",
          getButtonClass("optionTwo"),
        )}
      >
        {optionTwoTitle ?? "Option Two"}
      </button>

      {onOptionThreeSelected && (
        <button
          onClick={() => handleOptionSelected("optionThree")}
          className={`w-full rounded-md px-3 py-2 text-theme-sm font-medium hover:text-gray-900 dark:hover:text-white ${getButtonClass(
            "optionThree",
          )}`}
        >
          {optionThreeTitle ?? "Option Three"}
        </button>
      )}
    </div>
  );
};

export default ChartTab;
