# Turcopoles

Local-first, sovereign AI meeting notes and multi-meeting Ask agent. No meeting bots, no cloud uploads, no account required.

[Releases](https://github.com/preceptor-os/turcopoles/releases) · [Sovereign Policy](SOBERANO.md) · [Model Card (Hugging Face)](https://huggingface.co/eriktonon/turcopoles-notes-e4b-GGUF) · [Original Project (FrigadeHQ/yogurt)](https://github.com/FrigadeHQ/yogurt)

Turcopoles is an independent fork maintained by [Preceptor OS](https://github.com/preceptor-os). It captures microphone and system audio on macOS (Apple Silicon), Windows (x64), and Linux (x86_64), transcribes and diarizes calls on device, writes structured notes, and answers questions across your meeting library with source citations.

## Sovereign Architecture

All recording, transcription, speaker separation, note generation, and Ask queries execute locally. The application connects to the network only to download pinned model weights, check calendar feeds when configured, or verify release metadata. Local SQLite databases and model weights stay in the user profile (`~/Library/Application Support/Turcopoles` on macOS, `%APPDATA%\Turcopoles` on Windows, `~/.config/Turcopoles` on Linux).

### Sovereign Starter Model (`turcopoles-notes-e4b`)

Turcopoles ships with a dedicated downloadable starter LLM built for structured meeting notes and multi-meeting retrieval:

| Property | Value |
|---|---|
| Model ID | `turcopoles-notes-e4b` (`Q4_K_M`, `5.30 GB`, Apache-2.0) |
| Base Architecture | Fine-tuned from Gemma 4 E4B (`8B` total / `4B` active parameters, `131,072` context) |
| Model Card | [`eriktonon/turcopoles-notes-e4b-GGUF`](https://huggingface.co/eriktonon/turcopoles-notes-e4b-GGUF) |
| Pinned Revision | `5605fdbefbe2646900116a29b3c4d5a117e38b6c` |
| SHA-256 | `c4e2bc6f0303e22f20ab5d265cbb8f7ec02324cd6cb7ceefefc67fd7d5ab8301` |
| Capabilities | `THINK_LEN=0` tool-safe template, PT-BR / EN / ES notes, multi-part meeting consolidation, strict `[n]` citations, prompt-injection resilience |
| Native Ask Tools | `find_meetings`, `search_words`, `search_meaning`, `get_summary`, `get_transcript` |

### Verified End-to-End Metrics

Evaluated directly against the Turcopoles runtime (`node-llama-cpp` with Gemma 4 tool calling):

| Benchmark | Result |
|---|---|
| Quality Gate (`THINK_LEN=0`) | `8/8` |
| Unseen real-world E2E scenarios | `22/22` |
| Ask Agent 40-question eval | `38/39` (`97.4%`), `0` unparsed tool syntax, `40/40` ownership, `8/8` required tool use |
| Inference throughput | `~135 tok/s` (CUDA on RTX 5080) |

### Hardened Model Delivery

Model selection and downloads are governed by `catalog/catalog.json` and the `@turcopoles/picker` package:

- Catalog metadata declares `agentCapable`, `sovereign`, and `tier` fields so the hardware picker deterministically selects compatible models without hardcoded overrides.
- Downloads enforce HTTPS-only transport, SSRF and RFC 1918 private-network blocking, validated redirect hops, strict HTTP `206` `Content-Range` checks on resume, multi-mirror failover, atomic single-flight `.part` writes, and streaming SHA-256 verification before activation.

## AI Pipeline & Local Models

```mermaid
flowchart LR
    Audio["Mic & System Audio"] --> STT["Parakeet TDT 0.6B v3 / Whisper (whisper.cpp)"]
    Audio --> Diar["TitaNet Large (sherpa-onnx + ONNX Runtime)"]
    STT --> Store[("Local SQLite + EmbeddingGemma 300M")]
    Diar --> Store
    Store --> LLM["turcopoles-notes-e4b / Gemma 4 / gpt-oss (llama.cpp)"]
    LLM --> Out["Structured Notes & Ask [n] Citations"]
```

No weights are bundled inside the repository or installers; models are downloaded on first run from their pinned upstream revisions:

| Stage | Models & Runtime |
|---|---|
| Speech-to-text | Parakeet TDT 0.6B v3 (NVIDIA, CC BY 4.0) for 25 European languages and Whisper (`large-v3-turbo`, `small`, `base`, `tiny`) via `whisper.cpp`, plus Apple SpeechAnalyzer for live captions on supported Macs. |
| Speaker diarization | TitaNet Large (NVIDIA, CC BY 4.0) via `sherpa-onnx` and ONNX Runtime. |
| Semantic index | EmbeddingGemma 300M (`512` dimensions) for local vector search across transcripts. |
| Notes & Ask agent | `llama.cpp` (`node-llama-cpp`) running `turcopoles-notes-e4b` as the default starter model, with optional larger local models (`gemma-4-26b-a4b`, `gpt-oss-20b`, `gpt-oss-120b`, `qwen3-1.7b`) chosen automatically for host hardware. |

An optional read-only local MCP server is available in Settings so local AI clients can read meeting notes, transcripts, and attendee details without leaving the host.

## Download & Build from Source

Prebuilt installers and checksums are published on [GitHub Releases](https://github.com/preceptor-os/turcopoles/releases):

- [Linux (`x86_64` AppImage)](https://github.com/preceptor-os/turcopoles/releases/latest/download/Turcopoles-linux-x86_64-setup.AppImage)
- [macOS (`arm64` DMG)](https://github.com/preceptor-os/turcopoles/releases/latest/download/Turcopoles-mac-arm64.dmg)
- [Windows (`x64` Installer)](https://github.com/preceptor-os/turcopoles/releases/latest/download/Turcopoles-windows-x64-setup.exe)

### Local Development

Prerequisites (Node.js 24, pnpm 10.7.0, CMake, platform native toolchains) are documented in [docs/building.md](docs/building.md). Additional user guides live in [docs/README.md](docs/README.md).

```sh
git clone https://github.com/preceptor-os/turcopoles.git
cd turcopoles
pnpm install --frozen-lockfile
pnpm -r typecheck
pnpm -r test
pnpm -C app build
```

Run the app in development mode with `pnpm dev` (or `TURCOPOLES_FAKE=1 pnpm dev` to launch without downloading models). Contribution guidelines are in [CONTRIBUTING.md](CONTRIBUTING.md).

## Credits & Original Project

Looking for the original upstream project? Visit [**FrigadeHQ/yogurt**](https://github.com/FrigadeHQ/yogurt), created and developed by [**Frigade**](https://frigade.com).

Anchored on upstream release [Yogurt `v0.3.109`](https://github.com/FrigadeHQ/yogurt/releases/tag/v0.3.109) (commit `c04c56a8a9abbaf59c936634066f0123c5e3046e`), this repository remains distributed under the [MIT License](LICENSE) (`Copyright (c) 2026 Frigade`). Original copyright notices and third-party model and library attributions are preserved in [LICENSE](LICENSE) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

This fork is maintained independently by [Preceptor OS](https://github.com/preceptor-os) under the sovereign fork policy in [SOBERANO.md](SOBERANO.md), with no affiliation with or endorsement from Frigade.
