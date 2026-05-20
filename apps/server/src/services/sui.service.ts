import { getFullnodeUrl, SuiClient } from "@mysten/sui/client";
import { Ed25519Keypair } from "@mysten/sui/keypairs/ed25519";
import { Transaction } from "@mysten/sui/transactions";
import { id } from "./hash";

const network = (process.env.SUI_NETWORK ?? "testnet") as "mainnet" | "testnet" | "devnet" | "localnet";
const packageId = process.env.SUI_PACKAGE_ID ?? "0x0";
const demoMode = process.env.DEMO_MODE !== "false";
const relayerPrivateKey = process.env.SUI_RELAYER_PRIVATE_KEY;
const suiCliPath = process.env.SUI_CLI_PATH ?? "sui";

const relationshipTypes = ["trusted", "friend", "guild", "research", "anonymous", "verified"];
const proofTypes = ["zk_group_member"];

type ChainKind = "relationship" | "group" | "proof";
type ChainResult = {
  objectId: string | null;
  digest: string | null;
  network: typeof network;
  demo: boolean;
  packageId?: string;
  objectChanges?: unknown[];
  relayerAddress?: string;
  note?: string;
};

function hexToBytes(value: unknown) {
  const hex = String(value ?? "0x").replace(/^0x/, "");
  const normalized = hex.length % 2 === 0 ? hex : `0${hex}`;
  const bytes = new Uint8Array(normalized.length / 2);
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(normalized.slice(index * 2, index * 2 + 2), 16);
  }
  return bytes;
}

function demoObject(kind: ChainKind, payload: Record<string, unknown>): ChainResult {
  return {
    objectId: `0x${id(kind).replace(/[^a-f0-9]/gi, "").padEnd(64, "0").slice(0, 64)}`,
    digest: `demo:${kind}:${Bun.hash(JSON.stringify(payload)).toString(16)}`,
    network,
    demo: true
  };
}

function hexToCliVector(value: unknown) {
  return `[${Array.from(hexToBytes(value)).join(",")}]`;
}

function firstCreatedObject(output: { digest?: string; objectChanges?: Array<{ type: string; objectId?: string }> }) {
  return output.objectChanges?.find((change) => change.type === "created")?.objectId ?? null;
}

export class SuiService {
  client = new SuiClient({ url: getFullnodeUrl(network) });
  private signer = relayerPrivateKey ? Ed25519Keypair.fromSecretKey(relayerPrivateKey) : null;

  async recordObject(kind: ChainKind, payload: Record<string, unknown>): Promise<ChainResult> {
    if (demoMode) {
      return demoObject(kind, payload);
    }
    if (packageId === "0x0") throw new Error("SUI_PACKAGE_ID is required when DEMO_MODE=false");
    if (!this.signer) return this.recordObjectWithCli(kind, payload);

    const tx = this.buildRecordTransaction(kind, payload);
    tx.setSender(this.signer.toSuiAddress());
    tx.setGasBudget(50_000_000);

    const result = await this.client.signAndExecuteTransaction({
      signer: this.signer,
      transaction: tx,
      options: {
        showEffects: true,
        showObjectChanges: true
      }
    });
    const created = result.objectChanges?.find((change) => change.type === "created");

    return {
      objectId: created?.objectId ?? null,
      digest: result.digest,
      network,
      demo: false,
      packageId,
      objectChanges: result.objectChanges ?? undefined,
      relayerAddress: this.signer.toSuiAddress()
    };
  }

  private buildRecordTransaction(kind: ChainKind, payload: Record<string, unknown>) {
    const tx = new Transaction();
    if (kind === "relationship") {
      tx.moveCall({
        target: `${packageId}::protocol::record_relationship`,
        arguments: [
          tx.pure.address(String(payload.memberA)),
          tx.pure.address(String(payload.memberB)),
          tx.pure.u8(Math.max(0, relationshipTypes.indexOf(String(payload.relationshipType)))),
          tx.pure.u64(Number(payload.trustScore ?? 50)),
          tx.pure.vector("u8", hexToBytes(payload.metadataHash)),
          tx.object.clock()
        ]
      });
    }
    if (kind === "group") {
      tx.moveCall({
        target: `${packageId}::protocol::record_hidden_group`,
        arguments: [
          tx.pure.address(String(payload.ownerAddress)),
          tx.pure.vector("u8", hexToBytes(payload.groupNameHash)),
          tx.pure.vector("u8", hexToBytes(payload.metadataHash)),
          tx.object.clock()
        ]
      });
    }
    if (kind === "proof") {
      tx.moveCall({
        target: `${packageId}::protocol::record_membership_proof`,
        arguments: [
          tx.pure.address(String(payload.ownerAddress ?? payload.subject)),
          tx.pure.u8(Math.max(0, proofTypes.indexOf(String(payload.proofType ?? "zk_group_member")))),
          tx.pure.vector("u8", hexToBytes(payload.proofHash)),
          tx.pure.vector("u8", hexToBytes(payload.rootHash)),
          tx.pure.vector("u8", hexToBytes(payload.nullifierHash)),
          tx.object.clock()
        ]
      });
    }
    return tx;
  }

  private async recordObjectWithCli(kind: ChainKind, payload: Record<string, unknown>): Promise<ChainResult> {
    const args = this.buildCliArgs(kind, payload);
    const proc = Bun.spawn([suiCliPath, "client", "call", "--package", packageId, "--module", "protocol", "--function", args.functionName, "--args", ...args.args, "--gas-budget", "50000000", "--json"], {
      stdout: "pipe",
      stderr: "pipe"
    });
    const [stdout, stderr, exitCode] = await Promise.all([new Response(proc.stdout).text(), new Response(proc.stderr).text(), proc.exited]);
    if (exitCode !== 0) {
      throw new Error(`Sui CLI relayer failed: ${stderr || stdout}`);
    }
    const output = JSON.parse(stdout) as { digest?: string; objectChanges?: Array<{ type: string; objectId?: string }> };
    return {
      objectId: firstCreatedObject(output),
      digest: output.digest ?? null,
      network,
      demo: false,
      packageId,
      objectChanges: output.objectChanges,
      note: "relayed via local sui client"
    };
  }

  private buildCliArgs(kind: ChainKind, payload: Record<string, unknown>) {
    if (kind === "relationship") {
      return {
        functionName: "record_relationship",
        args: [
          String(payload.memberA),
          String(payload.memberB),
          String(Math.max(0, relationshipTypes.indexOf(String(payload.relationshipType)))),
          String(Number(payload.trustScore ?? 50)),
          hexToCliVector(payload.metadataHash),
          "0x6"
        ]
      };
    }
    if (kind === "group") {
      return {
        functionName: "record_hidden_group",
        args: [String(payload.ownerAddress), hexToCliVector(payload.groupNameHash), hexToCliVector(payload.metadataHash), "0x6"]
      };
    }
    return {
      functionName: "record_membership_proof",
      args: [
        String(payload.ownerAddress ?? payload.subject),
        String(Math.max(0, proofTypes.indexOf(String(payload.proofType ?? "zk_group_member")))),
        hexToCliVector(payload.proofHash),
        hexToCliVector(payload.rootHash),
        hexToCliVector(payload.nullifierHash),
        "0x6"
      ]
    };
  }
}

export const suiService = new SuiService();
