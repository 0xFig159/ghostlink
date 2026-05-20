import type { PropsWithChildren } from "react";
import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { CircleUser, Fingerprint, Home, Layers3, Network, ShieldCheck } from "lucide-react";
import { TopNav } from "./top-nav";

const navKeys = [
  { to: "/", labelKey: "nav.home", icon: Home },
  { to: "/relationships", labelKey: "nav.relationships", icon: Network },
  { to: "/groups", labelKey: "nav.hiddenGroups", icon: Layers3 },
  { to: "/proofs", labelKey: "nav.proofs", icon: Fingerprint },
  { to: "/profile", labelKey: "nav.profile", icon: CircleUser }
];

export function AppShell({ children }: PropsWithChildren) {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-shell text-text">
      <div className="fixed inset-y-0 left-0 z-20 hidden w-64 border-r border-line bg-[#080d11] p-4 lg:block">
        <div className="mb-8 flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-ui bg-mint text-slate-950">
            <ShieldCheck size={20} />
          </div>
          <div>
            <div className="font-semibold">{t("brand.name")}</div>
            <div className="text-xs text-muted">{t("brand.tagline")}</div>
          </div>
        </div>
        <nav className="space-y-1">
          {navKeys.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-ui px-3 py-2.5 text-sm transition ${
                  isActive ? "bg-panel2 text-mint" : "text-muted hover:bg-white/5 hover:text-text"
                }`
              }
            >
              <item.icon size={17} />
              {t(item.labelKey)}
            </NavLink>
          ))}
        </nav>
        <div className="absolute bottom-4 left-4 right-4 rounded-ui border border-line bg-panel p-3">
          <div className="text-xs font-semibold text-text">{t("sidebar.thesis")}</div>
          <p className="mt-2 text-xs leading-5 text-muted">{t("sidebar.thesisDetail")}</p>
        </div>
      </div>
      <div className="lg:pl-64">
        <TopNav />
        <main className="mx-auto max-w-[1500px] px-4 py-5 sm:px-6">{children}</main>
      </div>
    </div>
  );
}
