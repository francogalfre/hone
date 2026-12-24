# @hone/blood

Numeric kernels written in [Blood](https://blood-lang.org) and compiled to WebAssembly. Today there is one: the nearest vector of every vector, by cosine similarity. The first user is failure grouping, issue #17.

```ts
import { findNearestVectors } from "@hone/blood/nearest/find";

const nearest = await findNearestVectors({ vectors, dimensions: 1536 });
// nearest[i] = { nearestIndex, similarity } for vector i, never i itself
```

## Contract

- `vectors` is `count * dimensions` floats, row after row. The function normalizes each row itself, on its own copy, so a caller's array is never modified. A zero vector has similarity 0 with everything.
- On equal similarity the lowest index wins.
- Fewer than two vectors is rejected (a vector needs another one). So are a length that is not a multiple of `dimensions`, non positive or fractional `dimensions`, any NaN or infinite value, and more than 64 MiB of padded vectors.
- The kernel works on rows padded to a multiple of 16 floats. The padding is zeros and is added here, so any `dimensions` works.
- The module is instantiated once per process. Every call allocates one block in the module, frees it in `finally`, and shares nothing, so calls are independent. A test runs 300 calls and checks the memory size does not grow.
- Work is O(n squared * dimensions) and synchronous inside the promise.

## Why only numbers, not text

Measured on text redaction (not shipped), wasm was no faster than the TypeScript regular expressions: per string leaf, a 1 MB trace took about 10 ms either way, and one big string was faster in TypeScript on Bun. Copying strings in and out and the lack of a regex engine cancel the gain. Numbers cross as one Float32Array, so the kernel gets the whole benefit.

## Numbers

Machine: 12 threads, Linux 7.0.0-44, Blood 0.0.22, wasm SIMD128, 2026-12-24. Median of 7 to 9 runs after one warm up, 1536 dimensions. "TypeScript" is an unrolled Float32Array loop on pre normalized vectors. "Package" is `findNearestVectors` including validation, normalization, padding and copying.

| n    | Bun 1.4.2 TypeScript | Bun package | Node 26.15.0 TypeScript | Node package |
| ---- | -------------------- | ----------- | ----------------------- | ------------ |
| 200  | 25 ms                | 32 ms       | 41 ms                   | 20 ms        |
| 1000 | 603 ms               | 331 ms      | 948 ms                  | 353 ms       |
| 3000 | 5.6 s                | 2.9 s       | 8.6 s                   | 2.9 s        |

Nearest indexes equal the TypeScript ones in every run. Small inputs gain nothing on Bun because validation and normalization cost more than the kernel. Binary: 5,056 bytes.

## Limits

- Blood is pre alpha with no backward compatibility before 1.0, and its README says not to use it in production. This package only runs pure arithmetic, but treat the compiler as unproven.
- The `.wasm` is a checked in binary. `tests/nearest/module.test.ts` checks it against `module/checksum.txt`; review changes to both together.
- Next.js does not trace `module/nearest.wasm` on its own, because it is read with `readFileSync(new URL(..., import.meta.url))`. Add it to `outputFileTracingIncludes` for the routes that call this package, for example `{ "/api/*": ["../../packages/blood/module/nearest.wasm"] }`, and check it in a build.
- The loader was checked on Bun 1.4.2 and Node 26.15.0 (type stripping).

## Rebuilding

`bun run compile` runs `scripts/build.sh`: it downloads Blood 0.0.22 into `.toolchain/`, checks the archive SHA-256 (linux x86_64 and arm64 only) and builds `blood/` for `wasm32-unknown-unknown`. `scripts/build.sh --check` rebuilds and compares with `module/checksum.txt` without writing.

It needs a C compiler (clang 16+) and `wasm-ld`, found on `PATH` or through `BLOOD_CC` and `BLOOD_WASM_LD`. It stops with a clear message when one is missing.

The committed binary was built without a system clang. It used `zig cc` and its `wasm-ld` from the PyPI package `ziglang==0.17.1` (clang and lld 22.1.8), through the two adapters in `scripts/zig/` that strip a `--` argument zig rejects and map the wasm target name:

```sh
python3 -m venv .venv && .venv/bin/pip install ziglang==0.17.1
ZIG_PYTHON=$PWD/.venv/bin/python BLOOD_CC=$PWD/scripts/zig/compiler \
  BLOOD_WASM_LD=$PWD/scripts/zig/linker scripts/build.sh --check
```

Two clean builds on one machine gave the same bytes. A build with a different clang or lld was not tried and may differ.
