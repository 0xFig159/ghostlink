import { Background, Controls, ReactFlow, type Edge, type Node } from "@xyflow/react";
import type { DashboardSnapshot } from "@ghostlink/shared";
import { useMemo } from "react";
import { useGraphStore } from "../../stores/graph.store";

const nodeStyle = {
  borderRadius: 8,
  border: "1px solid #2f414b",
  background: "#10161b",
  color: "#f3f7f8",
  fontSize: 12,
  padding: 12,
  width: 180,
  textAlign: "center" as const
};

export function RelationshipGraph({ snapshot }: { snapshot: DashboardSnapshot }) {
  const { setSelectedNodeId, privacyMode } = useGraphStore();
  const { nodes, edges } = useMemo(() => {
    const walletIds = new Set<string>();
    for (const rel of snapshot.relationships) {
      walletIds.add(rel.memberA);
      walletIds.add(rel.memberB);
    }
    const wallets: Node[] = [...walletIds].map((wallet, index) => ({
      id: wallet,
      position: { x: 80 + (index % 3) * 310, y: 80 + Math.floor(index / 3) * 210 },
      data: { label: wallet.slice(0, 12) },
      style: { ...nodeStyle, background: "#0b1115", borderColor: "#66d9ff" }
    }));
    const relationships: Node[] = snapshot.relationships.map((rel, index) => ({
      id: rel.id,
      position: { x: 220 + (index % 2) * 340, y: 300 + Math.floor(index / 2) * 170 },
      data: { label: `${rel.relationshipType} ${rel.trustScore}%` },
      style: { ...nodeStyle, borderColor: rel.status === "active" ? "#76f7c7" : "#566872" }
    }));
    const groups: Node[] = snapshot.groups.map((group, index) => ({
      id: group.id,
      position: { x: 800, y: 130 + index * 180 },
      data: { label: privacyMode === "private" ? "Hidden Circle" : group.displayName },
      style: { ...nodeStyle, background: "#10201d", borderColor: "#76f7c7" }
    }));
    const edges: Edge[] = [
      ...snapshot.relationships.flatMap((rel) => [
        { id: `${rel.id}-a`, source: rel.memberA, target: rel.id, label: "cap", animated: rel.status === "active", style: { stroke: "#66d9ff" } },
        { id: `${rel.id}-b`, source: rel.id, target: rel.memberB, label: "private", animated: rel.status === "active", style: { stroke: "#76f7c7" } }
      ]),
      ...snapshot.groups.flatMap((group) =>
        snapshot.relationships.slice(0, 2).map((rel) => ({
          id: `${group.id}-${rel.id}`,
          source: rel.id,
          target: group.id,
          label: "entry",
          animated: true,
          style: { stroke: "#90a1aa", strokeDasharray: "4 4" }
        }))
      )
    ];
    return { nodes: [...wallets, ...relationships, ...groups], edges };
  }, [privacyMode, snapshot]);

  return (
    <div className="h-[560px] overflow-hidden rounded-ui border border-line bg-[#070b0e]">
      <ReactFlow nodes={nodes} edges={edges} defaultViewport={{ x: -45, y: 70, zoom: 0.72 }} minZoom={0.45} onNodeClick={(_, node) => setSelectedNodeId(node.id)}>
        <Background color="#1f2b32" gap={22} />
        <Controls />
      </ReactFlow>
    </div>
  );
}
