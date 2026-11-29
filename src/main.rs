#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod input;

use base64::{engine::general_purpose::STANDARD, Engine};
use input::{Cursor, Frame, Input};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::{
    fs,
    path::{Path, PathBuf},
    sync::{Arc, Mutex},
    thread,
    time::{Duration, Instant},
};
use tauri::{
    menu::{Menu, MenuBuilder, SubmenuBuilder},
    tray::TrayIconBuilder,
    AppHandle, Emitter, Manager, PhysicalPosition, PhysicalSize, State, WebviewWindow,
    WebviewWindowBuilder,
};

const VERSION: &str = env!("CARGO_PKG_VERSION");
const DEFAULTS: &str = r#"{
    "keyboardSound":false,"mouseSound":false,"keyboardTone":"mx-blue","mouseTone":"crisp",
    "keyboardVolume":100,"mouseVolume":100,"breed":"black","handoverAnimation":true,
    "duelVoice":true,"scale":1,"showKeyLabels":true,"showKeyBubbles":true,"privacyMode":false,
    "paused":false,"clickThrough":false,"alwaysOnTop":true,"reducedMotion":false,
    "hideInFullscreen":true,"fullscreenTargets":[]
}"#;

#[derive(Deserialize)]
struct Region {
    x: f64,
    y: f64,
    width: f64,
    height: f64,
    kind: String,
}

impl Region {
    fn contains(&self, p: Cursor) -> bool {
        let x = (p.x - self.x) / self.width;
        let y = (p.y - self.y) / self.height;
        if self.kind == "ellipse" {
            (x - 0.5).powi(2) + (y - 0.5).powi(2) <= 0.25
        } else {
            (0. ..=1.).contains(&x) && (0. ..=1.).contains(&y)
        }
    }
}

#[derive(Default)]
struct Desktop {
    hwnd: usize,
    settings_hwnd: Option<usize>,
    regions: Vec<Region>,
    ignored: bool,
    hidden: bool,
    fullscreen: bool,
}

struct Backend {
    settings: Mutex<Value>,
    directory: Mutex<Option<PathBuf>>,
    desktop: Mutex<Desktop>,
    panel_creation: Mutex<()>,
    input: Arc<Mutex<Input>>,
    qa: Option<PathBuf>,
}

impl Backend {
    fn new(qa: Option<PathBuf>) -> Self {
        let mut settings: Value = serde_json::from_str(DEFAULTS).expect("built-in settings");
        if qa.is_some() {
            settings["duelVoice"] = json!(false);
        }
        Self {
            settings: Mutex::new(settings),
            directory: Mutex::new(None),
            desktop: Mutex::new(Desktop::default()),
            panel_creation: Mutex::new(()),
            input: Arc::new(Mutex::new(Input::default())),
            qa,
        }
    }

    fn cursor(&self) -> Cursor {
        Cursor::relative_to(self.desktop.lock().unwrap().hwnd)
    }

    fn flag(&self, key: &str) -> bool {
        setting_is(&self.settings.lock().unwrap(), key)
    }

    fn set_input_mode(&self) {
        let settings = self.settings.lock().unwrap();
        let desktop = self.desktop.lock().unwrap();
        self.input.lock().unwrap().set_mode(
            setting_is(&settings, "privacyMode"),
            setting_is(&settings, "paused"),
            desktop.hidden || desktop.fullscreen,
        );
    }

    fn file(&self, name: &str) -> Option<PathBuf> {
        self.directory
            .lock()
            .unwrap()
            .as_ref()
            .map(|dir| dir.join(name))
    }

    fn apply(&self, patch: Value) -> Result<Value, String> {
        let mut settings = self.settings.lock().unwrap();
        merge_settings(&mut settings, patch)?;
        Ok(settings.clone())
    }

    fn update(&self, app: &AppHandle, patch: Value) -> Result<Value, String> {
        let settings = self.apply(patch)?;
        self.set_input_mode();
        if let Some(main) = app.get_webview_window("main") {
            let _ = main.set_always_on_top(setting_is(&settings, "alwaysOnTop"));
        }
        app.emit("pet-settings", &settings).map_err(string_error)?;
        if let Some(path) = self.file("preferences.json") {
            let temp = path.with_extension("tmp");
            let bytes = serde_json::to_vec_pretty(&settings).map_err(string_error)?;
            fs::write(&temp, bytes)
                .and_then(|_| fs::rename(&temp, path))
                .map_err(string_error)?;
        }
        Ok(settings)
    }

    fn show_status(&self, app: &AppHandle) -> Result<(), String> {
        let is_visible = {
            let desktop = self.desktop.lock().unwrap();
            !desktop.hidden && !desktop.fullscreen
        };
        self.set_input_mode();
        let main = app
            .get_webview_window("main")
            .ok_or("Main window was closed")?;
        main.emit("pet-action", if is_visible { "show" } else { "hide" })
            .map_err(string_error)?;
        if is_visible { main.show() } else { main.hide() }.map_err(string_error)
    }

    fn save_position(&self, app: &AppHandle) {
        if let Some(path) = self.file("position.json") {
            if let Some(p) = app
                .get_webview_window("main")
                .and_then(|w| w.outer_position().ok())
            {
                let _ = fs::write(path, json!([p.x, p.y]).to_string());
            }
        }
    }

    fn save_metrics(&self) {
        if let Some(dir) = &self.qa {
            let input = self.input.lock().unwrap();
            let _ = fs::write(
                dir.join("metrics.txt"),
                format!(
                    "raw_keyboard_events={}\nmouse_button_wheel_events={}\nlistener_running={}\n",
                    input.key_events, input.mouse_events, input.ready
                ),
            );
        }
    }
}

fn setting_is(settings: &Value, key: &str) -> bool {
    settings[key].as_bool().unwrap_or(false)
}

fn merge_settings(target: &mut Value, patch: Value) -> Result<(), String> {
    let changes = patch.as_object().ok_or("Expected a settings object")?;
    let values = target.as_object_mut().expect("built-in settings object");
    for (key, value) in changes {
        let Some(previous) = values.get_mut(key) else {
            continue;
        };
        if std::mem::discriminant(previous) != std::mem::discriminant(value) {
            continue;
        }
        let valid = match key.as_str() {
            "breed" => matches!(value.as_str(), Some("black" | "siamese" | "huangzongzi")),
            "keyboardTone" => matches!(value.as_str(), Some("mx-clear" | "mx-blue")),
            "mouseTone" => matches!(value.as_str(), Some("crisp" | "g502")),
            "scale" => value.as_f64().is_some_and(|n| (0.3..=3.).contains(&n)),
            "keyboardVolume" | "mouseVolume" => value.as_u64().is_some_and(|n| n <= 100),
            _ => true,
        };
        if valid {
            *previous = value.clone();
        }
    }
    Ok(())
}

fn string_error(error: impl std::fmt::Display) -> String {
    error.to_string()
}

#[derive(Serialize)]
struct Initial {
    settings: Value,
    input: Frame,
    version: &'static str,
}

#[tauri::command]
fn get_state(state: State<'_, Backend>) -> Initial {
    let cursor = state.cursor();
    Initial {
        settings: state.settings.lock().unwrap().clone(),
        input: state.input.lock().unwrap().frame(cursor),
        version: VERSION,
    }
}

#[tauri::command]
fn get_settings_state(state: State<'_, Backend>) -> Value {
    let info = get_state(state);
    json!({ "settings": info.settings, "status": info.input, "version": info.version })
}

#[tauri::command]
fn update_settings(
    app: AppHandle,
    state: State<'_, Backend>,
    patch: Value,
) -> Result<Value, String> {
    state.update(&app, patch)
}

#[tauri::command]
fn set_hit_regions(state: State<'_, Backend>, regions: Vec<Region>) {
    state.desktop.lock().unwrap().regions = regions
        .into_iter()
        .filter(|r| r.width > 0. && r.height > 0. && (r.kind == "ellipse" || r.kind == "rect"))
        .take(128)
        .collect();
}

#[tauri::command]
fn begin_drag(window: WebviewWindow) -> Result<(), String> {
    window.start_dragging().map_err(string_error)
}

fn position(window: &WebviewWindow, stored: Option<[i32; 2]>) -> Result<(), String> {
    let hwnd = window.hwnd().map_err(string_error)?.0 as usize;
    let Some(work) = input::work_area(hwnd) else {
        return Ok(());
    };
    let size = window.outer_size().map_err(string_error)?;
    let max_x = (work.right - size.width as i32).max(work.left);
    let max_y = (work.bottom - size.height as i32).max(work.top);
    let [x, y] = stored.unwrap_or([max_x - 10, max_y - 4]);
    window
        .set_position(PhysicalPosition::new(
            x.clamp(work.left, max_x),
            y.clamp(work.top, max_y),
        ))
        .map_err(string_error)
}

#[tauri::command]
fn reset_position(app: AppHandle, state: State<'_, Backend>) -> Result<(), String> {
    let main = app
        .get_webview_window("main")
        .ok_or("Main window was closed")?;
    position(&main, None)?;
    state.save_position(&app);
    Ok(())
}

#[tauri::command]
fn reset_window_bounds(app: AppHandle, width: u32, height: u32) -> Result<String, String> {
    let main = app
        .get_webview_window("main")
        .ok_or("Main window was closed")?;
    main.set_size(PhysicalSize::new(
        width.clamp(300, 4000),
        height.clamp(250, 4000),
    ))
    .map_err(string_error)?;
    Ok(String::new())
}

#[tauri::command]
fn pet_hidden(state: State<'_, Backend>) -> bool {
    state.desktop.lock().unwrap().hidden
}

#[tauri::command]
fn set_pet_hidden(app: AppHandle, state: State<'_, Backend>, hidden: bool) -> Result<(), String> {
    state.desktop.lock().unwrap().hidden = hidden;
    state.show_status(&app)
}

#[tauri::command]
fn request_permission(state: State<'_, Backend>) -> input::Permissions {
    state.input.lock().unwrap().permissions()
}

#[tauri::command]
fn open_privacy_settings(state: State<'_, Backend>) -> input::Permissions {
    request_permission(state)
}

#[tauri::command]
fn quit_app(app: AppHandle) {
    let state = app.state::<Backend>();
    state.save_position(&app);
    state.save_metrics();
    app.exit(0);
}

#[tauri::command]
fn check_update() -> Value {
    json!({"current": VERSION, "available": false, "version": null, "notes": null, "size": null, "file": null})
}

#[tauri::command]
fn autostart_enabled() -> Value {
    json!({"enabled": false, "requiresApproval": false})
}

#[tauri::command]
fn set_autostart() -> Result<Value, String> {
    Err("此恢复版本未接入开机自启。".to_owned())
}

#[tauri::command]
fn list_running_apps() -> Vec<Value> {
    Vec::new()
}

#[tauri::command]
fn pick_fullscreen_app() -> Option<Value> {
    None
}

#[tauri::command]
fn diag_note() {}

#[tauri::command]
fn open_link(url: String) -> Result<(), String> {
    if !(url.starts_with("https://github.com/Chingyim/Clack-Clack")
        || url.starts_with("https://gitee.com/chingyim/clack-clack"))
    {
        return Err("未知项目链接。".to_owned());
    }
    let url = url.encode_utf16().chain([0]).collect::<Vec<_>>();
    let operation = "open\0".encode_utf16().collect::<Vec<_>>();
    let result = unsafe {
        windows_sys::Win32::UI::Shell::ShellExecuteW(
            std::ptr::null_mut(),
            operation.as_ptr(),
            url.as_ptr(),
            std::ptr::null(),
            std::ptr::null(),
            1,
        )
    };
    if result as isize <= 32 {
        Err("无法打开项目链接。".to_owned())
    } else {
        Ok(())
    }
}

fn menu(app: &AppHandle) -> tauri::Result<Menu<tauri::Wry>> {
    let breeds = SubmenuBuilder::new(app, "切换猫咪")
        .text("black", "黑猫")
        .text("siamese", "暹罗猫")
        .text("huangzongzi", "黄粽子")
        .build()?;
    MenuBuilder::new(app)
        .text("settings", "打开设置")
        .item(&breeds)
        .separator()
        .text("privacyMode", "切换隐私模式")
        .text("paused", "暂停或恢复键鼠同步")
        .text("clickThrough", "切换鼠标穿透")
        .text("alwaysOnTop", "切换窗口置顶")
        .text("hidden", "显示或隐藏猫咪")
        .text("reset", "重置位置")
        .separator()
        .text("quit", "退出")
        .build()
}

#[tauri::command]
fn show_pet_menu(app: AppHandle, window: WebviewWindow) -> Result<(), String> {
    window
        .popup_menu(&menu(&app).map_err(string_error)?)
        .map_err(string_error)
}

fn open_panel(app: &AppHandle) -> tauri::Result<()> {
    let state = app.state::<Backend>();
    let _creation = state.panel_creation.lock().unwrap();
    let window = if let Some(panel) = app.get_webview_window("settings") {
        panel
    } else {
        let config = app
            .config()
            .app
            .windows
            .iter()
            .find(|w| w.label == "settings")
            .expect("settings config");
        WebviewWindowBuilder::from_config(app, config)?.build()?
    };
    app.state::<Backend>().desktop.lock().unwrap().settings_hwnd =
        window.hwnd().ok().map(|h| h.0 as usize);
    window.show()?;
    window.set_focus()
}

fn show_settings(app: &AppHandle) {
    let app = app.clone();
    // Creating a Windows WebView2 from the synchronous menu event can deadlock.
    thread::spawn(move || {
        if let Err(error) = open_panel(&app) {
            if let Some(dir) = &app.state::<Backend>().qa {
                let _ = fs::write(dir.join("settings-error.txt"), error.to_string());
            }
        }
    });
}

fn menu_event(app: &AppHandle, command: &str) {
    let state = app.state::<Backend>();
    let _ = match command {
        "settings" => {
            show_settings(app);
            Ok(())
        }
        "black" | "siamese" | "huangzongzi" => {
            state.update(app, json!({ "breed": command })).map(|_| ())
        }
        "privacyMode" | "paused" | "clickThrough" | "alwaysOnTop" => state
            .update(app, json!({ command: !state.flag(command) }))
            .map(|_| ()),
        "hidden" => set_pet_hidden(app.clone(), app.state(), !pet_hidden(app.state())),
        "reset" => reset_position(app.clone(), app.state()),
        "quit" => {
            quit_app(app.clone());
            Ok(())
        }
        _ => Ok(()),
    };
}

fn run_desktop(app: AppHandle, main: WebviewWindow) {
    let state = app.state::<Backend>();
    let mut cursor = state.cursor();
    let mut last_emit = Instant::now();
    let mut last_status = Instant::now();
    let mut qa_serial = String::new();
    loop {
        thread::sleep(Duration::from_millis(16));
        let elapsed = Instant::now();
        let p = state.cursor();
        let mouse_moved = p != cursor;
        cursor = p;
        let status_due = elapsed.duration_since(last_status) >= Duration::from_millis(180);
        let (force_pass, hide_in_fullscreen) = {
            let settings = state.settings.lock().unwrap();
            (
                setting_is(&settings, "clickThrough"),
                setting_is(&settings, "hideInFullscreen"),
            )
        };
        let (new_pass, visibility_changed) = {
            let mut desktop = state.desktop.lock().unwrap();
            let pass = force_pass || !desktop.regions.iter().any(|r| r.contains(p));
            let mut new_pass = None;
            if pass != desktop.ignored {
                desktop.ignored = pass;
                new_pass = Some(pass);
            }
            let mut changed = false;
            if status_due {
                let fullscreen = hide_in_fullscreen
                    && input::foreground_fullscreen(desktop.hwnd, desktop.settings_hwnd);
                changed = fullscreen != desktop.fullscreen;
                desktop.fullscreen = fullscreen;
            }
            (new_pass, changed)
        };
        if let Some(pass) = new_pass {
            let _ = main.set_ignore_cursor_events(pass);
        }
        if visibility_changed {
            let _ = state.show_status(&app);
        }
        let frame = {
            let mut input = state.input.lock().unwrap();
            if mouse_moved
                || input.dirty
                || status_due
                || elapsed.duration_since(last_emit) >= Duration::from_millis(100)
            {
                Some(input.frame(p))
            } else {
                None
            }
        };
        if let Some(frame) = frame {
            if app.emit_to("main", "pet-input", &frame).is_err() {
                break;
            }
            last_emit = elapsed;
            if status_due && app.get_webview_window("settings").is_some() {
                let _ = app.emit_to("settings", "panel-status", &frame);
            }
        }
        if status_due {
            last_status = elapsed;
        }
        if let Some(qa) = &state.qa {
            check_qa(&app, &main, qa, &mut qa_serial);
        }
    }
}

fn check_qa(app: &AppHandle, main: &WebviewWindow, qa: &Path, seen: &mut String) {
    let Ok(text) = fs::read_to_string(qa.join("request.txt")) else {
        return;
    };
    if text == *seen {
        return;
    }
    *seen = text.clone();
    let Some((command, arg)) = text.trim().split_once(' ') else {
        return;
    };
    match command {
        "frame" => {
            if let Ok(id) = arg.parse::<u32>() {
                let _ = main.eval(format!(
                "if (document.getElementById('pet')) window.__TAURI_INTERNALS__.invoke('save_qa_frame',{{id:{id},png:document.getElementById('pet').toDataURL('image/png').split(',')[1]}});"
            ));
            }
        }
        "settings" => show_settings(app),
        "pass" => {
            let _ = app
                .state::<Backend>()
                .update(app, json!({"clickThrough": arg=="on"}));
        }
        "private" => {
            let _ = app
                .state::<Backend>()
                .update(app, json!({"privacyMode": arg=="on"}));
        }
        "instant" => {
            let _ = app
                .state::<Backend>()
                .update(app, json!({"breed":arg,"handoverAnimation":false}));
        }
        "animate" => {
            let _ = app
                .state::<Backend>()
                .update(app, json!({"breed":arg,"handoverAnimation":true}));
        }
        "exit" => quit_app(app.clone()),
        _ => {}
    }
}

#[tauri::command]
fn save_qa_frame(state: State<'_, Backend>, id: u32, png: String) -> Result<(), String> {
    let dir = state.qa.as_ref().ok_or("Diagnostics mode is disabled")?;
    if png.len() > 12_000_000 || id > 1_000_000 {
        return Err("Unexpected diagnostic frame size".to_owned());
    }
    let image = STANDARD.decode(png).map_err(string_error)?;
    if !image.starts_with(b"\x89PNG\r\n\x1a\n") {
        return Err("Expected a PNG".to_owned());
    }
    fs::write(dir.join(format!("frame-{id:04}.png")), image).map_err(string_error)
}

fn main() {
    let args = std::env::args_os().skip(1).collect::<Vec<_>>();
    let qa = if args.len() == 2 && args[0] == "--qa" {
        std::path::absolute(PathBuf::from(&args[1])).ok()
    } else {
        None
    };
    if let Some(dir) = &qa {
        fs::create_dir_all(dir).expect("create test directory");
    }
    let qa_log = qa.clone();
    let runner = tauri::Builder::default()
        .manage(Backend::new(qa))
        .invoke_handler(tauri::generate_handler![
            get_state,
            get_settings_state,
            update_settings,
            set_hit_regions,
            begin_drag,
            reset_position,
            reset_window_bounds,
            pet_hidden,
            set_pet_hidden,
            request_permission,
            open_privacy_settings,
            quit_app,
            check_update,
            autostart_enabled,
            set_autostart,
            list_running_apps,
            pick_fullscreen_app,
            diag_note,
            open_link,
            show_pet_menu,
            save_qa_frame
        ])
        .on_menu_event(|app, event| menu_event(app, event.id().as_ref()))
        .setup(|app| {
            let handle = app.handle().clone();
            let main = app
                .get_webview_window("main")
                .ok_or("missing main window")?;
            let state = app.state::<Backend>();
            state.desktop.lock().unwrap().hwnd = main.hwnd()?.0 as usize;
            if state.qa.is_none() {
                let dir = app.path().app_config_dir()?;
                fs::create_dir_all(&dir)?;
                *state.directory.lock().unwrap() = Some(dir.clone());
                if let Ok(body) = fs::read(dir.join("preferences.json")) {
                    if let Ok(saved) = serde_json::from_slice(&body) {
                        let _ = state.apply(saved);
                    }
                }
            }
            let saved = state
                .file("position.json")
                .and_then(|p| fs::read(p).ok())
                .and_then(|body| serde_json::from_slice::<[i32; 2]>(&body).ok());
            position(&main, saved)?;
            main.set_always_on_top(state.flag("alwaysOnTop"))?;
            main.set_ignore_cursor_events(true)?;
            state.desktop.lock().unwrap().ignored = true;
            state.set_input_mode();
            input::start(state.input.clone());
            let tray_menu = menu(&handle)?;
            let mut tray = TrayIconBuilder::with_id("clack-recovered")
                .tooltip("Clack Clack · Rust Recovery")
                .menu(&tray_menu)
                .show_menu_on_left_click(true);
            if let Some(icon) = app.default_window_icon() {
                tray = tray.icon(icon.clone());
            }
            tray.build(app)?;
            main.show()?;
            if let Some(qa) = &state.qa {
                fs::write(qa.join("ready.txt"), "ready\n")?;
            }
            thread::spawn(move || run_desktop(handle, main));
            Ok(())
        })
        .run(tauri::generate_context!());
    if let Err(e) = runner {
        if let Some(qa) = qa_log {
            let _ = fs::write(qa.join("error.txt"), e.to_string());
        }
        panic!("Unable to start Clack Clack: {e}");
    }
}
