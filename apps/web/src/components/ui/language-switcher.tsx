import { useTranslation } from "react-i18next";
import { Globe } from "lucide-react";

export function LanguageSwitcher() {
  const { i18n } = useTranslation();

  const toggleLanguage = () => {
    const newLang = i18n.language === "en" ? "zh" : "en";
    i18n.changeLanguage(newLang);
  };

  return (
    <button
      onClick={toggleLanguage}
      className="flex items-center gap-2 rounded-ui border border-line bg-panel px-3 py-2 text-xs text-muted hover:text-text transition"
      aria-label="Switch language"
    >
      <Globe size={14} />
      {i18n.language === "en" ? "中文" : "EN"}
    </button>
  );
}