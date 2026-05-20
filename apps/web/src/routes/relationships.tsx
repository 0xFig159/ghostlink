import { useTranslation } from "react-i18next";
import { DEMO_WALLETS } from "../lib/constants";
import { RelationshipCard } from "../components/relationship/relationship-card";
import { RelationshipGraph } from "../components/relationship/relationship-graph";
import { RelationshipInvite } from "../components/relationship/relationship-invite";
import { CapabilityList } from "../components/relationship/relationship-proof";
import { useAcceptRelationship, useSnapshot } from "../hooks/use-relationships";
import { Panel, SectionTitle } from "../components/ui/panel";
import { useGraphStore } from "../stores/graph.store";

export function RelationshipsPage() {
  const { t } = useTranslation();
  const { data } = useSnapshot();
  const accept = useAcceptRelationship();
  const { privacyMode, setPrivacyMode } = useGraphStore();
  if (!data) return null;
  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
      <Panel className="p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <SectionTitle title={t("relationships.graphTitle")} detail={t("relationships.graphDetail")} />
          <div className="flex rounded-ui border border-line bg-shell p-1">
            {(["private", "proof"] as const).map((mode) => (
              <button key={mode} className={`rounded-ui px-3 py-1.5 text-xs capitalize ${privacyMode === mode ? "bg-mint text-slate-950" : "text-muted"}`} onClick={() => setPrivacyMode(mode)}>
                {mode}
              </button>
            ))}
          </div>
        </div>
        <RelationshipGraph snapshot={data} />
      </Panel>
      <div className="space-y-5">
        <RelationshipInvite />
        <Panel>
          <SectionTitle title={t("relationships.invitationsTitle")} />
          <div className="space-y-3">
            {data.relationships.map((relationship) => (
              <RelationshipCard key={relationship.id} relationship={relationship} onAccept={relationship.memberB === DEMO_WALLETS.bob ? () => accept.mutate({ id: relationship.id, accepterAddress: relationship.memberB }) : undefined} />
            ))}
          </div>
        </Panel>
        <Panel>
          <SectionTitle title={t("relationships.capabilitiesTitle")} />
          <CapabilityList caps={data.caps} />
        </Panel>
      </div>
    </div>
  );
}
