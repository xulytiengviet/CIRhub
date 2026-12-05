# CVNSS4.0-CIRhub — v0.1.0 research preview

**CVNSS4.0 là DNA ký hiệu; Base27 và Trit là nền tảng biểu diễn toán học; CIRhub là hạ tầng thực thi; Provenance và Verifier là cơ chế bảo đảm độ tin cậy.**

CIRhub là execution layer độc lập, phối hợp với [CVNSS4.0-CIR](https://github.com/xulytiengviet/CVNSS4.0-CIR), không thay thế IR compiler hay codec gốc. Signal không bắt buộc đi qua tiếng Việt.

## Chạy ngay

Node.js 22+, không dependency runtime, không cần npm install.

```sh
npm test
npm run fuzz
npm run demo
node cli.mjs run fixtures/adc.json fixtures/policy.json example.trace.json
node cli.mjs verify example.trace.json
```

Rust portable primitives (không phải backend toàn pipeline):
```sh
cargo test --manifest-path native/Cargo.toml --offline
```

CVNSS4.0 converter phải do người có quyền cung cấp tại máy cục bộ, được pin chính xác theo profile của CVNSS4.0-CIR:
```sh
node cli.mjs vi ./licensed/converter.js cqn "Tôi yêu tiếng Việt"
node cli.mjs inspect ./licensed/converter.js cvss "CODE"
```

## Đã hiện thực trong v0.1

- Pipeline ADC → quality gate → hiệu chuẩn nguyên số µV → Trit có kiểm tra ngân sách sai số → Base27 numeric packing.
- Trace SHA-256 từng pass; replay xác minh toàn bộ output và chính sách; lưu nguồn gốc mẫu ADC. Không có khóa ký mặc định.
- Codec 27 trạng thái, CRT 108, byte-pair transport, ternary dot INT8 tham chiếu JS/Rust.
- CVNSS4.0 symbolic projection độc lập, explicit source mode, exact-source sidecar, hash pinned oracle, API kiểm tra ứng viên mơ hồ.
- Fail-closed khi coupling không ổn định, drift không biết hoặc quá ngưỡng, clipping vượt ngưỡng, lỗi lượng tử hóa quá budget.
- CI đa hệ điều hành, test và 10.000 trường hợp property có seed.

## Không tuyên bố đã triển khai

Cảm biến vật lý, DSP streaming, latent encoder, mô hình nhận dạng/tổng hợp tiếng Việt, BitNet checkpoint, native MCU, benchmark năng lượng, MLIR lowering và GOLD thực nghiệm chưa có. Không có chuyển đổi Trit thành âm vị giả. Không phải thiết bị y tế. Hash không chứng minh tính xác thực nguồn hoặc ngữ nghĩa; cần trusted root và dữ liệu đối chứng.

[Kiến trúc](docs/ARCHITECTURE.md) · [Hợp đồng](docs/SPEC.md) · [Roadmap và acceptance](docs/ROADMAP.md) · [GOLD manifest](data/README.md) · [CI](https://github.com/xulytiengviet/CIRhub/actions)

Converter CVNSS4.0 độc quyền không được phân phối trong repo này; quyền cấp phép phần framework do chủ repo quyết định. Không tự gán giấy phép cho mã nguồn bên thứ ba.
