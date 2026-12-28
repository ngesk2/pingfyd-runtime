# Replay source provenance

Six suite modules and their eight dependencies transcribed from CommonJS. SHA-256 covers each original file.

| Source | Seed | SHA-256 |
|---|---|---|
| canonical_event_envelope.ts | dist/runtime/replay/canonical_event_envelope.js | 760a79fb01909ab92f39d8bb241156e0fb8d786138aeb506ccfcb6677752dd18 |
| canonical_hash_authority.ts | dist/runtime/replay/canonical_hash_authority.js | ca894435b843b77973c32fdde87d94448b09779a0af7568fb3b1f7f1209508d7 |
| canonical_json.ts | dist/runtime/replay/canonical_json.js | f600be8e61800aa3bf206cde49e8d10a8834e0511f5c1a2df3719ab5c3bda575 |
| deterministic_failure.ts | dist/runtime/replay/deterministic_failure.js | 5071ab6deeaa1db1e7cb8b2ecb6d89033503da7a345d8fdbf33d4671a60b47c8 |
| deterministic_replay_engine.ts | dist/runtime/replay/deterministic_replay_engine.js | 3dc1b729f62c05380c5a37a4d2c2644ca4a0054e7edf96e26db0a3b8a7f342e0 |
| invariant_runner.ts | dist/runtime/replay/invariant_runner.js | 9c5dbb9d54163d1ac7c619b27b298b2b0f64d50ccceb2fe8c630652616c386f1 |
| merkle_tree.ts | dist/runtime/replay/merkle_tree.js | 86611c49ba0299fd71f9302fe03f90576b6f8d3ff316dedfa93f6577fc405084 |
| replay_event_stream.ts | dist/runtime/replay/replay_event_stream.js | 1331c0779388edcdbf37c319d95560e0ecb87c27afe38a769951e511a8ebc431 |
| replay_invariants.ts | dist/runtime/replay/replay_invariants.js | ce90e3b360cc58887177ca5e7e0fdf6e5d72ec70aaa6c083c65a5e2f2878c2a4 |
| replay_state_machine.ts | dist/runtime/replay/replay_state_machine.js | c147617c391c2b7dc98f6e6c69e1da890dff961dfc2424ce1084a3bcf24d0e85 |
| replay_types.ts | dist/runtime/replay/replay_types.js | 8774850274739e47aad6bbf982b415f5d817b63daf7996da9eaea136548a3011 |
| replay_verification.ts | dist/runtime/replay/replay_verification.js | 4949ac70f3913f8724459592d97da39cf328f9244167a5c7431d62996438a919 |
| state_serializer.ts | dist/runtime/replay/state_serializer.js | 3410e494cb8c7a2b168408cad01c7e2a262d6288e29b0fed0812d1bd64f34139 |
| witness_authority.ts | dist/runtime/replay/witness_authority.js | 14af8e44d703d795159f325633609bb3cce1beaf6bd7e13918938279e9fc6351 |

Transcription removes CommonJS wrappers and restores imports, exports, enums and type annotations. The six entry modules are replay_event_stream, canonical_event_envelope, deterministic_replay_engine, replay_verification, invariant_runner and replay_invariants.

## Approved reference for the 2026-12-28 equivalence run

Core approved replay-reference/dist, a copy of all 22 files in dist. The historical dist is unchanged. Its canonical_event_envelope.js calls CanonicalJson.stringify at lines 49 and 82, but canonical_json.js provides canonicalize and lacks stringify. The original fails before constructing the first envelope. The only change in the copy is this line appended to runtime/replay/canonical_json.js within the copy.

```js
CanonicalJson.stringify = CanonicalJson.canonicalize.bind(CanonicalJson);
```

The candidate calls canonicalize directly at both sites. The battery loads the reference from disk without a preload.

| SHA-256 scope | Digest |
|---|---|
| Historical dist tree | f12fc6058512f258965a11a8dc951e3514c07131d2d768205ddcc204a94c7010 |
| Approved replay-reference/dist tree | ab2225342deca30ca43cd6d21b60219ad1ad7c2c4bb9a9833a1c15e77a5d76fa |
| Patched canonical_json.js | af7ec0fbb1f67d4d34083f2e5da54519cc0f5f43f9885852b956b7ecaa925930 |

Reproduce each tree digest from its directory with GNU tools.

```sh
find . -type f -print0 | LC_ALL=C sort -z | xargs -0 sha256sum | sha256sum
```
