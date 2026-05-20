import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useCurrentAccount } from "@mysten/dapp-kit";
import { Layers3, UserPlus } from "lucide-react";
import { DEMO_WALLETS } from "../../lib/constants";
import { getOrCreateWitnessSecret } from "../../lib/witness";
import { useCreateGroup, useInviteMember } from "../../hooks/use-groups";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Panel, SectionTitle } from "../ui/panel";

export function HiddenGroupAccess({ firstGroupId }: { firstGroupId?: string }) {
  const { t } = useTranslation();
  const [name, setName] = useState("Builder Circle");
  const [memberAddress, setMemberAddress] = useState(DEMO_WALLETS.cy);
  const createGroup = useCreateGroup();
  const invite = useInviteMember();
  const account = useCurrentAccount();
  const ownerAddress = account?.address ?? DEMO_WALLETS.alice;

  return (
    <Panel>
      <SectionTitle title={t("groups.access.title")} detail={t("groups.access.detail")} />
      <div className="space-y-3">
        <div className="flex gap-2">
          <Input value={name} onChange={(event) => setName(event.target.value)} />
          <Button onClick={() => createGroup.mutate({ ownerAddress, name })} disabled={createGroup.isPending}>
            <Layers3 size={16} /> {t("common.create")}
          </Button>
        </div>
        <div className="flex gap-2">
          <Input value={memberAddress} onChange={(event) => setMemberAddress(event.target.value)} />
          <Button
            variant="line"
            disabled={!firstGroupId || invite.isPending}
            onClick={() => firstGroupId && invite.mutate({ id: firstGroupId, memberAddress, witnessSecret: getOrCreateWitnessSecret(firstGroupId, memberAddress), role: "member" })}
          >
            <UserPlus size={16} /> {t("common.invite")}
          </Button>
        </div>
      </div>
    </Panel>
  );
}
