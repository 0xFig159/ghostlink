import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useCurrentAccount } from "@mysten/dapp-kit";
import { Send } from "lucide-react";
import { DEMO_WALLETS } from "../../lib/constants";
import { useCreateRelationship } from "../../hooks/use-relationships";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Panel, SectionTitle } from "../ui/panel";

export function RelationshipInvite() {
  const { t } = useTranslation();
  const [targetAddress, setTargetAddress] = useState(DEMO_WALLETS.bob);
  const [relationshipType, setRelationshipType] = useState("trusted");
  const [trustScore, setTrustScore] = useState(88);
  const create = useCreateRelationship();
  const account = useCurrentAccount();
  const requesterAddress = account?.address ?? DEMO_WALLETS.alice;

  return (
    <Panel>
      <SectionTitle title={t("relationships.createTitle")} detail={t("relationships.createDetail")} />
      <div className="space-y-3">
        <Input value={targetAddress} onChange={(event) => setTargetAddress(event.target.value)} placeholder={t("relationships.targetPlaceholder")} />
        <div className="grid grid-cols-2 gap-3">
          <select className="h-10 rounded-ui border border-line bg-shell px-3 text-sm text-text outline-none" value={relationshipType} onChange={(event) => setRelationshipType(event.target.value)}>
            <option value="trusted">{t("relationships.types.trusted")}</option>
            <option value="friend">{t("relationships.types.friend")}</option>
            <option value="guild">{t("relationships.types.guild")}</option>
            <option value="research">{t("relationships.types.research")}</option>
            <option value="anonymous">{t("relationships.types.anonymous")}</option>
            <option value="verified">{t("relationships.types.verified")}</option>
          </select>
          <Input type="number" min={1} max={100} value={trustScore} onChange={(event) => setTrustScore(Number(event.target.value))} />
        </div>
        <Button className="w-full" disabled={create.isPending} onClick={() => create.mutate({ requesterAddress, targetAddress, relationshipType, trustScore })}>
          <Send size={16} /> {t("relationships.sendInvite")}
        </Button>
      </div>
    </Panel>
  );
}
