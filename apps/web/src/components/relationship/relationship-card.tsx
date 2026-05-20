import { useTranslation } from "react-i18next";
import { CheckCircle2, Clock, KeyRound } from "lucide-react";
import type { Relationship } from "@ghostlink/shared";
import { Button } from "../ui/button";

export function RelationshipCard({ relationship, onAccept }: { relationship: Relationship; onAccept?: () => void }) {
  const { t } = useTranslation();
  const active = relationship.status === "active";
  return (
    <div className="rounded-ui border border-line bg-panel2 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold capitalize text-text">
            {active ? <CheckCircle2 size={16} className="text-mint" /> : <Clock size={16} className="text-cyan" />}
            {relationship.relationshipType} {t("relationships.card.relationship")}
          </div>
          <div className="mt-2 font-mono text-xs text-muted">{relationship.memberA.slice(0, 10)} &rarr; {relationship.memberB.slice(0, 10)}</div>
        </div>
        <div className="rounded-ui bg-shell px-2 py-1 text-xs text-cyan">{relationship.trustScore}% {t("relationships.card.trust")}</div>
      </div>
      <div className="mt-4 h-2 rounded-full bg-shell">
        <div className="h-2 rounded-full bg-gradient-to-r from-mint to-cyan" style={{ width: `${relationship.trustScore}%` }} />
      </div>
      <div className="mt-3 flex items-center justify-between gap-3 text-xs text-muted">
        <span className="flex items-center gap-1"><KeyRound size={13} /> {relationship.visibility}</span>
        <span className="font-mono">{relationship.suiObjectId?.slice(0, 12) ?? t("relationships.card.pendingObject")}</span>
      </div>
      {!active && onAccept ? (
        <Button className="mt-4 w-full" variant="line" onClick={onAccept}>{t("relationships.card.acceptInvitation")}</Button>
      ) : null}
    </div>
  );
}
