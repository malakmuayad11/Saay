import { useTranslation } from "react-i18next";
import { useTheme } from "~/context/ThemeContext";

export default function Theme() {
  const { t } = useTranslation();
  const { color, toggleColor } = useTheme();

  const colors = [
    { name: "brand", value: "#1a3a9a" },
    { name: "emerald", value: "#12b76a" },
    { name: "violet", value: "#7a5af8" },
  ] as const;

  return (
    <div className="mb-6 rounded-2xl border border-gray-200 p-5 lg:p-6 dark:border-gray-100">
      <h4 className="mb-4 text-lg font-semibold text-gray-800 lg:mb-6 dark:text-white/90">
        {t("appearance.title")}
      </h4>

      <div className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center">
        <div>
          <span className="mb-1 block text-base font-medium text-gray-800 dark:text-white/90">
            {t("appearance.color")}
          </span>

          <p className="text-sm text-gray-500 dark:text-gray-400">
            {t("appearance.description")}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {colors.map(({ name, value }) => (
            <button
              key={name}
              type="button"
              aria-label={t("appearance.selectColor", {
                color: t(`appearance.colors.${name}`),
              })}
              aria-pressed={color === name}
              onClick={() => toggleColor(name)}
              style={{ backgroundColor: value }}
              className={`h-9 w-9 rounded-full border-2 transition-all ${
                color === name
                  ? "border-gray-800 ring-2 ring-gray-300 ring-offset-2 dark:border-white dark:ring-gray-600"
                  : "border-transparent hover:scale-110"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
