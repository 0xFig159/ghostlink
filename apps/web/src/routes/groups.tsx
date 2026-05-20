import { useTranslation } from "react-i18next";
import { HiddenGroupAccess } from "../components/group/hidden-group-access";
import { HiddenGroupCard } from "../components/group/hidden-group-card";
import { HiddenGroupMembers } from "../components/group/hidden-group-members";
import { useSnapshot } from "../hooks/use-relationships";
import { Panel, SectionTitle } from "../components/ui/panel";

export function GroupsPage() {
  const { t } = useTranslation();
  const { data } = useSnapshot();
  if (!data) return null;
  const selected = data.groups[0];
  const members = data.members.filter((member) => member.groupId === selected?.id);
  return (
    <div className="grid gap-5 lg:grid-cols-[380px_1fr]">
      <div className="space-y-5">
        <HiddenGroupAccess firstGroupId={selected?.id} />
        <Panel>
          <SectionTitle title={t("groups.hiddenCircles")} />
          <div className="space-y-3">{data.groups.map((group) => <HiddenGroupCard key={group.id} group={group} />)}</div>
        </Panel>
      </div>
      <Panel>
        <SectionTitle title={t("groups.privateMembership.title")} detail={t("groups.privateMembership.detail")} />
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <h3 className="mb-3 text-sm font-semibold text-text">{selected?.displayName ?? t("groups.privateMembership.noGroupSelected")}</h3>
            <HiddenGroupMembers members={members} />
          </div>
          <div className="rounded-ui border border-line bg-shell p-4">
            <div className="text-sm font-semibold text-text">{t("groups.accessPolicy.title")}</div>
            <div className="mt-3 space-y-2 text-sm text-muted">
              <p>{t("groups.accessPolicy.entry")}</p>
              <p>{t("groups.accessPolicy.names")}</p>
              <p>{t("groups.accessPolicy.proofs")}</p>
            </div>
          </div>
        </div>
      </Panel>
    </div>
  );
}
