/**
 * CANONICAL HASH AUTHORITY
 *
 * Pure TypeScript implementation of canonical hash authority.
 * Ported from constitutional-integration-lab/extracted/js_txt/canonical_fingerprint_service.js
 *
 * Requirements:
 * - deterministic canonicalization
 * - stable object ordering
 * - circular reference protection
 * - BigInt rejection
 * - Symbol rejection
 * - Function rejection
 * - NaN normalization
 * - scientific notation normalization
 * - byte-stable hashing
 * - SHA-256 cryptographic hashing
 *
 * CONSTITUTIONAL RULE: Delegates canonicalization to CanonicalJson (sole canonicalization authority)
 */
import * as crypto from "crypto";
import * as canonical_json from "./canonical_json";
export class CanonicalHashAuthority {
    hashAlgorithm;
    hashVersion;
    canonicalizationVersion;
    constructor(hashAlgorithm = 'sha256', hashVersion = '1.0', canonicalizationVersion = 'v1') {
        this.hashAlgorithm = hashAlgorithm;
        this.hashVersion = hashVersion;
        this.canonicalizationVersion = canonicalizationVersion;
    }
    /**
     * Canonicalize an object to deterministic bytes
     * Constitutional rule: delegates to CanonicalJson (sole canonicalization authority)
     */
    canonicalize(obj: unknown) {
        const canonical = canonical_json.CanonicalJson.canonicalize(obj);
        const bytes = Buffer.from(canonical, 'utf8').toString('base64url');
        return {
            bytes,
            canonicalization_version: this.canonicalizationVersion
        };
    }
    /**
     * Compute fingerprint of canonical bytes
     */
    computeFingerprint(canonicalBytes: any) {
        const hash = this.hashBytes(canonicalBytes.bytes);
        return {
            hash,
            hash_algorithm: this.hashAlgorithm,
            hash_version: this.hashVersion
        };
    }
    /**
     * Hash bytes using SHA-256
     */
    hashBytes(bytes: any) {
        const buffer = Buffer.from(bytes, 'base64url');
        const hash = crypto.createHash('sha256').update(buffer).digest('hex');
        return `${this.hashAlgorithm}:${hash}`;
    }
}
