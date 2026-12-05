# Architecture / ADR-001
Status: accepted design, v0.1 research implementation.

```mermaid
flowchart TD
  M[Mechanical / Material / Sensor] --> A[ADC]
  A --> Q[Quality Gate]
  Q --> S[Signal IR]
  S --> T[Trit Representation]
  T --> B[Base27 transport]
  S -. future .-> L[Latent IR]
  L -. trained decoder .-> V[CVNSS4.0 Symbol Core]
  U[Unicode / CVN / CVSS] --> V
  V --> O[Language output]
  S -. future .-> E[Physical Event IR]
  Q --> X[Trace / Replay / Verifier]
  S --> X
  T --> X
  B --> X
  V --> Y[Symbol projection replay]
```

Execution Core is language-neutral; Vietnamese Symbol Core is central for language tasks. No compulsory semantic hub on physical path. Signal/latent/phoneme boundaries are typed; no conversion inferred from matching index values. ADC packet is a software ingress, not a hardware driver. Mechanical/transducer models, calibration uncertainty and DSP are v0.2 scope.

Trit has independent codec, representation and compute roles. Reference dot uses signed INT8 activations; real BitNet includes scaling, activation quantization and checkpoint layout, not supported by dot alone. Backend selection must use measured performance and accuracy. FP32/INT8 remain reference targets. Ring108 is CRT state identity, not measured phase. CVNSS4.0 valid subset and alphabet require licensed converter.

Integration: BioTrit owns sensor/DSP/model pipeline; CIRhub owns evidence and pass contracts. CVNSS4.0-CIR owns compiler/IR and oracle profile. B27 owns compression (not numeric byte-pair transport). TriNet, Rhythm, B27-G2P, Tokenizer, Bila-TTS are planned adapters, not vendored or connected by this commit. trit-engine currently documents Orbiq C++/CUDA speech runtime; do not assume it implements a generic ternary ABI. Pin compatible commits before integrating.

Trust: graph currently linear execution log with input hashes and side references through raw and stages, not full token-level causal attribution. Exact replay tests implementation consistency, not physical validity. External signed root and authenticated sensor needed for stronger guarantees.
