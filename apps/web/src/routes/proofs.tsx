import { useTranslation } from "react-i18next";
import { ProofGenerator } from "../components/proof/proof-generator";
import { ProofVerifier } from "../components/proof/proof-verifier";
import { useSnapshot } from "../hooks/use-relationships";
import { Panel, SectionTitle } from "../components/ui/panel";

export function ProofsPage() {
  const { t } = useTranslation();
  const { data } = useSnapshot();
  if (!data) return null;
  const proof = data.proofs[0];
  return (
    <div className="grid gap-5 xl:grid-cols-[380px_1fr]">
      <div className="space-y-5">
        <ProofGenerator groupId={data.groups[0]?.id} groups={data.groups} />
        <ProofVerifier proof={proof} />
      </div>
      <Panel>
        <SectionTitle title={t("proofs.selectiveDisclosure.title")} detail={t("proofs.selectiveDisclosure.detail")} />
        <div className="space-y-3">
          {data.proofs.map((item) => (
            <div key={item.id} className="rounded-ui border border-line bg-panel2 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold capitalize text-text">{item.proofType.replaceAll("_", " ")}</div>
                  <div className="mt-2 text-sm text-muted">{item.proofPayload.statement}</div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <div className="rounded-ui bg-cyan/10 px-2 py-1 text-xs text-cyan">zk merkle v{item.proofPayload.zk.rootVersion}</div>
                  <div className="rounded-ui bg-mint/10 px-2 py-1 text-xs text-mint">{t("proofs.generate.expires")} {new Date(item.proofPayload.expiresAt).toLocaleDateString()}</div>
                </div>
              </div>
              <div className="mt-4 grid gap-2 md:grid-cols-2">
                <div className="rounded-ui bg-shell p-3 font-mono text-xs text-cyan">{item.proofPayload.proofHash}</div>
                <div className="rounded-ui bg-shell p-3 font-mono text-xs text-muted">{item.proofPayload.verifierSignature}</div>
              </div>
              <div className="mt-2 grid gap-2 md:grid-cols-2">
                <div className="rounded-ui bg-shell p-3 font-mono text-xs text-mint">{t("proofs.root")} {item.proofPayload.zk.membershipRoot}</div>
                <div className="rounded-ui bg-shell p-3 font-mono text-xs text-muted">{t("proofs.nullifier")} {item.proofPayload.zk.nullifierHash}</div>
              </div>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
