pragma circom 2.1.6;

// Reference circuit for replacing ghostlink-merkle-v1 with a Groth16/Plonk
// prover. The current app uses the same public signal shape so the product
// flow can swap to this circuit without changing API routes.
//
// Expected dependency when compiling outside this repository:
//   circomlib/circuits/poseidon.circom
include "circomlib/circuits/poseidon.circom";

template MerkleMembership(depth) {
  signal private input memberAddress;
  signal private input witnessSecret;
  signal private input pathElements[depth];
  signal private input pathIndices[depth];

  signal input groupIdHash;
  signal input membershipRoot;
  signal input nullifierHash;

  component commitmentHash = Poseidon(3);
  commitmentHash.inputs[0] <== memberAddress;
  commitmentHash.inputs[1] <== witnessSecret;
  commitmentHash.inputs[2] <== groupIdHash;

  component nullifier = Poseidon(3);
  nullifier.inputs[0] <== commitmentHash.out;
  nullifier.inputs[1] <== witnessSecret;
  nullifier.inputs[2] <== groupIdHash;
  nullifier.out === nullifierHash;

  signal current[depth + 1];
  current[0] <== commitmentHash.out;

  component nodes[depth];
  for (var i = 0; i < depth; i++) {
    pathIndices[i] * (pathIndices[i] - 1) === 0;
    nodes[i] = Poseidon(2);
    nodes[i].inputs[0] <== current[i] * (1 - pathIndices[i]) + pathElements[i] * pathIndices[i];
    nodes[i].inputs[1] <== pathElements[i] * (1 - pathIndices[i]) + current[i] * pathIndices[i];
    current[i + 1] <== nodes[i].out;
  }

  current[depth] === membershipRoot;
}

component main { public [groupIdHash, membershipRoot, nullifierHash] } = MerkleMembership(20);
