import { ConnectButton } from "@mysten/dapp-kit";
import { Bell, CircleDot, Network } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useRealtimeStore } from "../../stores/realtime.store";
import { LanguageSwitcher } from "../ui/language-switcher";

export function TopNav() {
  const { t } = useTranslation();
  const connected = useRealtimeStore((state) => state.connected);
  return (
    <header className="flex h-16 items-center justify-between border-b border-line bg-shell/85 px-5 backdrop-blur">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-ui border border-cyan/40 bg-cyan/10 text-cyan">
          <Network size={18} />
        </div>
        <div>
          <div className="text-sm font-semibold text-text">{t("brand.name")}</div>
          <div className="text-xs text-muted">{t("brand.subtitle")}</div>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 rounded-ui border border-line bg-panel px-3 py-2 text-xs md:flex">
          <CircleDot size={14} className={connected ? "text-mint" : "text-muted"} />
          {connected ? t("common.live") : t("common.offline")}
        </div>
        <LanguageSwitcher />
        <button className="rounded-ui border border-line bg-panel p-2 text-muted hover:text-text" aria-label={t("topNav.notifications")}>
          <Bell size={18} />
        </button>
        <ConnectButton />
      </div>
    </header>
  );
}
