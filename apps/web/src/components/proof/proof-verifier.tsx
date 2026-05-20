import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import type { MembershipProof } from "@ghostlink/shared";
import { ShieldCheck } from "lucide-react";
import { useVerifyProof } from "../../hooks/use-proofs";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Panel, SectionTitle } from "../ui/panel";

export function ProofVerifier({ proof }: { proof?: MembershipProof }) {
  const { t } = useTranslation();
  const [proofHash, setProofHash] = useState("");
  const [verifierSignature, setVerifierSignature] = useState("");
  const verify = useVerifyProof();

  useEffect(() => {
    if (proof) {
      setProofHash(proof.proofPayload.proofHash);
      setVerifierSignature(proof.proofPayload.verifierSignature);
    }
  }, [proof]);

  return (
    <Panel>
      <SectionTitle title={t("proofs.verify.title")} detail={t("proofs.verify.detail")} />
      <div className="space-y-3">
        <Input value={proofHash} onChange={(event) => setProofHash(event.target.value)} placeholder="proof hash" />
        <Input value={verifierSignature} onChange={(event) => setVerifierSignature(event.target.value)} placeholder="verifier signature" />
        <Button className="w-full" variant="line" onClick={() => verify.mutate({ proofHash, verifierSignature })} disabled={verify.isPending}>
          <ShieldCheck size={16} /> {t("proofs.verify.verifyButton")}
        </Button>
        {verify.data ? (
          <div className={`rounded-ui border p-3 text-sm ${verify.data.valid ? "border-mint/40 bg-mint/10 text-mint" : "border-red-400/40 bg-red-400/10 text-red-200"}`}>
            {verify.data.valid ? t("proofs.verify.valid") : t("proofs.verify.invalid")}
          </div>
        ) : null}
      </div>
    </Panel>
  );
}
