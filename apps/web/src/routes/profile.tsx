import { useTranslation } from "react-i18next";
import { useCurrentAccount } from "@mysten/dapp-kit";
import { CapabilityList } from "../components/relationship/relationship-proof";
import { DEMO_WALLETS } from "../lib/constants";
import { useSnapshot } from "../hooks/use-relationships";
import { Panel, SectionTitle } from "../components/ui/panel";

export function ProfilePage() {
  const { t } = useTranslation();
  const { data } = useSnapshot();
  const account = useCurrentAccount();
  if (!data) return null;
  const profileAddress = account?.address ?? DEMO_WALLETS.alice;
  const walletCaps = data.caps.filter((cap) => cap.ownerAddress === profileAddress);
  return (
    <div className="grid gap-5 lg:grid-cols-[420px_1fr]">
      <Panel>
        <SectionTitle title={t("profile.demoWallet.title")} detail={t("profile.demoWallet.detail")} />
        <div className="rounded-ui border border-line bg-shell p-4 font-mono text-sm text-mint">{profileAddress}</div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-ui bg-panel2 p-3">
            <div className="text-2xl font-semibold">{walletCaps.length}</div>
            <div className="text-xs text-muted">{t("profile.heldCapabilities")}</div>
          </div>
          <div className="rounded-ui bg-panel2 p-3">
            <div className="text-2xl font-semibold">{data.groups.length}</div>
            <div className="text-xs text-muted">{t("profile.visibleCircles")}</div>
          </div>
        </div>
      </Panel>
      <Panel>
        <SectionTitle title={t("profile.ownedCapabilities")} />
        <CapabilityList caps={walletCaps} />
      </Panel>
    </div>
  );
}
