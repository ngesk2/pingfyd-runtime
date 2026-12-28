/**
 * MERKLE TREE
 *
 * Pure TypeScript implementation of Merkle tree construction.
 *
 * Requirements:
 * - canonical leaf hashing
 * - deterministic leaf ordering
 * - byte concatenation for parent construction
 * - odd node handling (duplicate last node)
 * - witness proof generation
 *
 * PHASE 8: CONSTITUTIONAL IDENTITY SEPARATION
 */
import * as crypto from "crypto";
import * as deterministic_failure from "./deterministic_failure";
// Hash domain constants for constitutional governance
export const HASH_DOMAIN_LEAF = 0x00;
export const HASH_DOMAIN_PARENT = 0x01;
// Deterministic execution limits for bounded execution guarantees
export const MAX_MERKLE_LEAVES = 1000000;
export class MerkleTree {
    leaves;
    root;
    merkleVersion;
    constructor(leaves: any[], merkleVersion = 'v1') {
        this.merkleVersion = merkleVersion;
        // Constitutional rule: enforce execution limits
        if (leaves.length > MAX_MERKLE_LEAVES) {
            throw deterministic_failure.DeterministicFailureFactory.toError(deterministic_failure.DeterministicFailureFactory.executionLimitExceeded('MAX_MERKLE_LEAVES', MAX_MERKLE_LEAVES, leaves.length));
        }
        // Constitutional rule: clone leaves to avoid mutating input objects
        this.leaves = leaves.map(leaf => ({
            leaf_id: leaf.leaf_id,
            leaf_bytes: leaf.leaf_bytes,
            leaf_hash: ''
        }));
        // Constitutional rule: reject duplicate leaf IDs
        const seenLeafIds = new Set();
        for (const leaf of this.leaves) {
            if (seenLeafIds.has(leaf.leaf_id)) {
                throw deterministic_failure.DeterministicFailureFactory.toError(deterministic_failure.DeterministicFailureFactory.duplicateLeafId(leaf.leaf_id));
            }
            seenLeafIds.add(leaf.leaf_id);
        }
        // Constitutional rule: deterministic leaf ordering by leaf_id
        this.leaves.sort((a, b) => {
            if (a.leaf_id < b.leaf_id)
                return -1;
            if (a.leaf_id > b.leaf_id)
                return 1;
            return 0;
        });
        // Compute leaf hashes
        for (const leaf of this.leaves) {
            leaf.leaf_hash = this.hashBytes(leaf.leaf_bytes);
        }
        // Build Merkle tree
        this.root = this.buildTree(this.leaves);
    }
    /**
     * Get root hash
     */
    getRootHash() {
        return this.root.node_hash;
    }
    /**
     * Generate witness proof for a leaf
     */
    generateProof(leafId: string) {
        const leaf = this.leaves.find(l => l.leaf_id === leafId);
        if (!leaf)
            return null;
        const proof = {
            leaf_hash: leaf.leaf_hash,
            sibling_hashes: [],
            sibling_positions: [],
            root_hash: this.root.node_hash
        };
        // Find path to root
        const path = this.findPath(leaf.leaf_hash, this.root, []);
        if (!path)
            return null;
        proof.sibling_hashes = path.sibling_hashes;
        proof.sibling_positions = path.sibling_positions;
        return proof;
    }
    /**
     * Verify witness proof
     */
    static verifyProof(proof: any) {
        let currentHash = proof.leaf_hash;
        for (let i = 0; i < proof.sibling_hashes.length; i++) {
            const siblingHash = proof.sibling_hashes[i];
            const position = proof.sibling_positions[i];
            if (position === 'LEFT') {
                currentHash = MerkleTree.hashParent(Buffer.from(siblingHash, 'hex'), Buffer.from(currentHash, 'hex'));
            }
            else {
                currentHash = MerkleTree.hashParent(Buffer.from(currentHash, 'hex'), Buffer.from(siblingHash, 'hex'));
            }
        }
        return currentHash === proof.root_hash;
    }
    /**
     * Build Merkle tree from leaves
     */
    buildTree(leaves: any[]) {
        if (leaves.length === 0) {
            throw new Error('Cannot build Merkle tree with zero leaves');
        }
        if (leaves.length === 1) {
            return {
                node_hash: leaves[0].leaf_hash,
                leaf: leaves[0]
            };
        }
        // Build leaf nodes
        let nodes: any[] = leaves.map(leaf => ({
            node_hash: leaf.leaf_hash,
            leaf
        }));
        // Build tree level by level
        while (nodes.length > 1) {
            const nextLevel = [];
            for (let i = 0; i < nodes.length; i += 2) {
                const left = nodes[i];
                const right = i + 1 < nodes.length ? nodes[i + 1] : left; // Duplicate last node if odd
                const parentHash = this.hashParent(Buffer.from(left.node_hash, 'hex'), Buffer.from(right.node_hash, 'hex'));
                nextLevel.push({
                    node_hash: parentHash,
                    left,
                    right
                });
            }
            nodes = nextLevel;
        }
        return nodes[0];
    }
    /**
     * Find path from leaf to root
     */
    findPath(leafHash: string, node: any, path: any): any {
        if (node.leaf && node.leaf.leaf_hash === leafHash) {
            return path;
        }
        if (node.left) {
            const leftPath = this.findPath(leafHash, node.left, {
                sibling_hashes: [...path.sibling_hashes],
                sibling_positions: [...path.sibling_positions]
            });
            if (leftPath) {
                if (node.right) {
                    leftPath.sibling_hashes.push(node.right.node_hash);
                    leftPath.sibling_positions.push('LEFT');
                }
                return leftPath;
            }
        }
        if (node.right) {
            const rightPath = this.findPath(leafHash, node.right, {
                sibling_hashes: [...path.sibling_hashes],
                sibling_positions: [...path.sibling_positions]
            });
            if (rightPath) {
                rightPath.sibling_hashes.push(node.left.node_hash);
                rightPath.sibling_positions.push('RIGHT');
                return rightPath;
            }
        }
        return null;
    }
    /**
     * Hash bytes using SHA-256 with domain separation
     * Leaf hashes use HASH_DOMAIN_LEAF prefix, parent hashes use HASH_DOMAIN_PARENT prefix
     */
    hashBytes(bytes: any, isLeaf = true) {
        const prefix = isLeaf ? Buffer.from([HASH_DOMAIN_LEAF]) : Buffer.from([HASH_DOMAIN_PARENT]);
        const combined = Buffer.concat([prefix, bytes]);
        return crypto.createHash('sha256').update(combined).digest('hex');
    }
    /**
     * Hash parent using byte concatenation with domain separation
     */
    hashParent(left: any, right: any) {
        const combined = Buffer.concat([left, right]);
        return this.hashBytes(combined, false);
    }
    /**
     * Static method to hash parent (for verification)
     */
    static hashParent(left: any, right: any) {
        const prefix = Buffer.from([HASH_DOMAIN_PARENT]);
        const combined = Buffer.concat([prefix, left, right]);
        return crypto.createHash('sha256').update(combined).digest('hex');
    }
}
