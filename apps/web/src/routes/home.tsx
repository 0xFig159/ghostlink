import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { EyeOff, Fingerprint, KeyRound, Layers3, Network } from "lucide-react";
import { ActivityFeed } from "../components/feed/activity-feed";
import { HiddenGroupAccess } from "../components/group/hidden-group-access";
import { HiddenGroupCard } from "../components/group/hidden-group-card";
import { ProofGenerator } from "../components/proof/proof-generator";
import { CapabilityList } from "../components/relationship/relationship-proof";
import { RelationshipGraph } from "../components/relationship/relationship-graph";
import { RelationshipInvite } from "../components/relationship/relationship-invite";
import { useSnapshot } from "../hooks/use-relationships";
import { Panel, SectionTitle } from "../components/ui/panel";

export function HomePage() {
  const { t } = useTranslation();
  const { data, isLoading, error } = useSnapshot();

  if (isLoading) return <div className="p-6 text-muted">{t("home.loadingGraph")}</div>;
  if (error || !data) return <div className="p-6 text-red-200">{t("home.startServer")}</div>;

  const activeRelationships = data.relationships.filter((rel) => rel.status === "active").length;
  const firstGroup = data.groups[0];

  return (
    <div className="space-y-5">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="grid gap-5 xl:grid-cols-[1fr_360px]">
        <Panel className="p-5">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-semibold tracking-normal text-text">{t("home.title")}</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{t("home.subtitle")}</p>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <Metric icon={<Network size={16} />} label={t("home.metrics.relations")} value={data.relationships.length} />
              <Metric icon={<Layers3 size={16} />} label={t("home.metrics.groups")} value={data.groups.length} />
              <Metric icon={<Fingerprint size={16} />} label={t("home.metrics.proofs")} value={data.proofs.length} />
            </div>
          </div>
          <RelationshipGraph snapshot={data} />
        </Panel>
        <div className="space-y-5">
          <RelationshipInvite />
          <HiddenGroupAccess firstGroupId={firstGroup?.id} />
          <ProofGenerator groupId={firstGroup?.id} groups={data.groups} />
        </div>
      </motion.div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Panel>
          <SectionTitle title={t("home.protocolState.title")} detail={t("home.protocolState.detail")} />
          <div className="grid gap-3">
            <StateRow icon={<EyeOff size={16} />} label={t("home.protocolState.activeEdges")} value={activeRelationships} />
            <StateRow icon={<KeyRound size={16} />} label={t("home.protocolState.capabilities")} value={data.caps.length} />
            <StateRow icon={<Fingerprint size={16} />} label={t("home.protocolState.selectiveProofs")} value={data.proofs.length} />
          </div>
        </Panel>
        <Panel>
          <SectionTitle title={t("home.hiddenGroups.title")} detail={t("home.hiddenGroups.detail")} />
          <div className="space-y-3">{data.groups.slice(0, 2).map((group) => <HiddenGroupCard key={group.id} group={group} />)}</div>
        </Panel>
        <Panel>
          <SectionTitle title={t("home.activityFeed.title")} detail={t("home.activityFeed.detail")} />
          <ActivityFeed events={data.events} />
        </Panel>
      </div>

      <Panel>
        <SectionTitle title={t("home.capabilitySurface.title")} detail={t("home.capabilitySurface.detail")} />
        <CapabilityList caps={data.caps} />
      </Panel>
    </div>
  );
}

function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="min-w-24 rounded-ui border border-line bg-shell px-3 py-2">
      <div className="mx-auto mb-1 flex justify-center text-mint">{icon}</div>
      <div className="text-lg font-semibold">{value}</div>
      <div className="text-[11px] text-muted">{label}</div>
    </div>
  );
}

function StateRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="flex items-center justify-between rounded-ui border border-line bg-panel2 px-3 py-3">
      <span className="flex items-center gap-2 text-sm text-text">{icon} {label}</span>
      <span className="font-mono text-sm text-mint">{value}</span>
    </div>
  );
}
