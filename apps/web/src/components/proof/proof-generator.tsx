import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import type { HiddenGroup } from "@ghostlink/shared";
import { useCurrentAccount } from "@mysten/dapp-kit";
import { Fingerprint } from "lucide-react";
import { DEMO_WALLETS } from "../../lib/constants";
import { getOrCreateWitnessSecret } from "../../lib/witness";
import { useGenerateProof } from "../../hooks/use-proofs";
import { Button } from "../ui/button";
import { Panel, SectionTitle } from "../ui/panel";

export function ProofGenerator({ groupId, groups = [] }: { groupId?: string; groups?: HiddenGroup[] }) {
  const { t } = useTranslation();
  const [error, setError] = useState("");
  const [selectedGroupId, setSelectedGroupId] = useState(groupId ?? "");
  const generate = useGenerateProof();
  const account = useCurrentAccount();
  const requesterAddress = account?.address ?? DEMO_WALLETS.alice;
  const proof = generate.data?.proof;
  const errorMessage = error || generate.error?.message;

  useEffect(() => {
    setSelectedGroupId((current) => current || groupId || groups[0]?.id || "");
  }, [groupId, groups]);

  return (
    <Panel>
      <SectionTitle title={t("proofs.generate.title")} detail={t("proofs.generate.detail")} />
      <div className="space-y-3">
        <div className="rounded-ui border border-cyan/20 bg-cyan/10 px-3 py-2 text-sm text-cyan">{t("proofs.generate.zkGroupMember")}</div>
        {groups.length > 1 ? (
          <select className="h-10 w-full rounded-ui border border-line bg-shell px-3 text-sm text-text outline-none" value={selectedGroupId} onChange={(event) => setSelectedGroupId(event.target.value)}>
            {groups.map((group) => (
              <option key={group.id} value={group.id}>{group.displayName}</option>
            ))}
          </select>
        ) : null}
        <Button
          className="w-full"
          disabled={generate.isPending || !selectedGroupId}
          onClick={() => {
            if (!selectedGroupId) {
              setError(t("proofs.generate.createGroupFirst"));
              return;
            }
            setError("");
            generate.mutate({ requesterAddress, groupId: selectedGroupId, witnessSecret: getOrCreateWitnessSecret(selectedGroupId, requesterAddress) });
          }}
        >
          <Fingerprint size={16} /> {t("proofs.generate.generateButton")}
        </Button>
        {errorMessage ? <div className="rounded-ui border border-red-400/40 bg-red-400/10 p-3 text-sm text-red-200">{errorMessage}</div> : null}
        {proof ? (
          <div className="space-y-2 rounded-ui bg-shell p-3 font-mono text-xs">
            <div className="break-all text-mint">{proof.proofPayload.proofHash}</div>
            <div className="break-all text-cyan">{t("proofs.root")} v{proof.proofPayload.zk.rootVersion} {proof.proofPayload.zk.membershipRoot}</div>
            <div className="break-all text-muted">{t("proofs.nullifier")} {proof.proofPayload.zk.nullifierHash}</div>
          </div>
        ) : null}
      </div>
    </Panel>
  );
}
