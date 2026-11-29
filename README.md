# Clack Clack 0.2.35 · Rust / Tauri 2

这是 Windows x64 桌宠的首版 Rust 复刻源码，包含黑猫、暹罗猫和黄粽子三个内置角色。桌宠支持键鼠联动、透明悬浮、置顶、鼠标穿透、设置页、右键菜单和托盘。

## 构建

需要 Rust MSVC 工具链、Visual Studio 的桌面 C++ 工具和 Windows SDK。程序运行时使用系统的 Microsoft Edge WebView2 Runtime。

```powershell
cargo build --release --locked --target x86_64-pc-windows-msvc
```

运行 `target/x86_64-pc-windows-msvc/release/clack-rust-recovery.exe`。Tauri 在构建时嵌入前端及音效资源。

## 源码

- `src/main.rs` 实现 Tauri 窗口、菜单、设置和前后端命令。
- `src/input.rs` 使用 Win32 Raw Input 将键鼠事件交给前端处理。
- `frontend/` 保存 0.2.35 的前端和音效资源。
