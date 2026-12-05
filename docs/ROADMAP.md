# Release gates

v0.1: reference ADC->Signal->Trit->Base27, replay, mathematical conformance, fail-closed gate; public CI oracle test skips without licensed file. Verify CI before calling reference baseline passed. Rust currently math-only.

v0.2: calibrated transducer and causal DSP, timebase synchronization, sample gaps, uncertainty propagation, measured coupling and drift, chunked evidence. Independent test vectors and hardware checks.

v0.3: licensed converter conformance on real corpus, ambiguity and exception handling, G2P/Tokenizer adapters, Unicode normalization policy. No invented symbol mapping.

v0.4: neutral Latent IR and trained encoders, explicit model/checkpoint hashes, FP32/INT8 reference, evaluate actual BitNet adapter, constrained decoding ablation.

v0.5: real CVNSS4.0-BioSignal-GOLD when supplied. Subject/session/device-disjoint splits, OOD and abstention, PER/CER/WER/tone error; independent human annotation. No clinical claims.

v0.6: WASM/ESP32/native optimized kernels, memory, latency, power and error benchmark. 1M fuzz cases, external review.

v1.0: reproducible release artifacts, stable contracts, authenticated provenance, independent dataset and security audit. No date or Stable declaration implied.
