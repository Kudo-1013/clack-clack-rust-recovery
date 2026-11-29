use serde::Serialize;
use std::{
    collections::{BTreeSet, VecDeque},
    mem::{size_of, zeroed},
    ptr::{null, null_mut},
    sync::{mpsc, Arc, Mutex},
    thread,
    time::{Duration, SystemTime, UNIX_EPOCH},
};
use windows_sys::Win32::{
    Foundation::{HWND, POINT, RECT},
    Graphics::Gdi::{
        GetMonitorInfoW, MonitorFromWindow, ScreenToClient, MONITORINFO, MONITOR_DEFAULTTONEAREST,
    },
    System::LibraryLoader::GetModuleHandleW,
    UI::{HiDpi::GetDpiForWindow, Input::*, WindowsAndMessaging::*},
};

#[derive(Clone, Copy, Default, PartialEq, Serialize)]
pub struct Cursor {
    pub x: f64,
    pub y: f64,
}

impl Cursor {
    pub fn relative_to(window: usize) -> Self {
        let hwnd = window as HWND;
        let mut p = POINT { x: 0, y: 0 };
        unsafe {
            if GetCursorPos(&mut p) == 0 || ScreenToClient(hwnd, &mut p) == 0 {
                return Self {
                    x: -10000.,
                    y: -10000.,
                };
            }
            let dpi = GetDpiForWindow(hwnd).max(96) as f64 / 96.;
            Self {
                x: p.x as f64 / dpi,
                y: p.y as f64 / dpi,
            }
        }
    }
}

pub fn work_area(window: usize) -> Option<RECT> {
    unsafe {
        let mut info: MONITORINFO = zeroed();
        info.cbSize = size_of::<MONITORINFO>() as u32;
        let monitor = MonitorFromWindow(window as HWND, MONITOR_DEFAULTTONEAREST);
        (GetMonitorInfoW(monitor, &mut info) != 0).then_some(info.rcWork)
    }
}

pub fn foreground_fullscreen(window: usize, settings: Option<usize>) -> bool {
    unsafe {
        let fg = GetForegroundWindow();
        if fg.is_null()
            || fg as usize == window
            || Some(fg as usize) == settings
            || fg == GetShellWindow()
        {
            return false;
        }
        let monitor = MonitorFromWindow(window as HWND, MONITOR_DEFAULTTONEAREST);
        if monitor != MonitorFromWindow(fg, MONITOR_DEFAULTTONEAREST) {
            return false;
        }
        let mut class = [0u16; 64];
        let n = GetClassNameW(fg, class.as_mut_ptr(), class.len() as i32).max(0) as usize;
        if matches!(
            String::from_utf16_lossy(&class[..n]).as_str(),
            "Progman" | "WorkerW" | "Shell_TrayWnd"
        ) {
            return false;
        }
        let mut info: MONITORINFO = zeroed();
        info.cbSize = size_of::<MONITORINFO>() as u32;
        let mut rect: RECT = zeroed();
        if GetMonitorInfoW(monitor, &mut info) == 0 || GetWindowRect(fg, &mut rect) == 0 {
            return false;
        }
        let screen = info.rcMonitor;
        rect.left <= screen.left
            && rect.top <= screen.top
            && rect.right >= screen.right
            && rect.bottom >= screen.bottom
    }
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Pulse {
    id: u64,
    code: String,
    at_ms: u64,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Frame {
    seq: u64,
    cursor: Cursor,
    keys: Vec<String>,
    buttons: Vec<String>,
    pulses: Vec<Pulse>,
    privacy: bool,
    paused: bool,
    typing_active: bool,
    system_privacy: bool,
    permissions: Permissions,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Permissions {
    input_monitoring: bool,
    accessibility: bool,
    supported: bool,
    listener_running: bool,
    message: &'static str,
}

#[derive(Default)]
pub struct Input {
    pub ready: bool,
    pub private: bool,
    pub paused: bool,
    pub hidden: bool,
    pub dirty: bool,
    pub key_events: u64,
    pub mouse_events: u64,
    keys: BTreeSet<String>,
    buttons: BTreeSet<String>,
    pulses: VecDeque<Pulse>,
    seq: u64,
    pulse_id: u64,
    anonymous_until: u64,
}

fn unix_ms() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis() as u64
}

impl Input {
    pub fn permissions(&self) -> Permissions {
        Permissions {
            input_monitoring: self.ready,
            accessibility: true,
            supported: true,
            listener_running: self.ready,
            message: "Windows Raw Input",
        }
    }

    pub fn set_mode(&mut self, private: bool, paused: bool, hidden: bool) {
        if self.private == private && self.paused == paused && self.hidden == hidden {
            return;
        }
        self.private = private;
        self.paused = paused;
        self.hidden = hidden;
        self.keys.clear();
        self.buttons.clear();
        self.pulses.clear();
        self.anonymous_until = 0;
        self.dirty = true;
    }

    fn pulse(&mut self, code: String) {
        self.pulse_id += 1;
        self.pulses.push_back(Pulse {
            id: self.pulse_id,
            code,
            at_ms: unix_ms(),
        });
        if self.pulses.len() > 48 {
            self.pulses.pop_front();
        }
    }

    pub fn frame(&mut self, cursor: Cursor) -> Frame {
        let now = unix_ms();
        while self
            .pulses
            .front()
            .is_some_and(|pulse| now.saturating_sub(pulse.at_ms) > 1500)
        {
            self.pulses.pop_front();
        }
        self.dirty = false;
        self.seq += 1;
        Frame {
            seq: self.seq,
            cursor,
            keys: self.keys.iter().cloned().collect(),
            buttons: self.buttons.iter().cloned().collect(),
            pulses: self.pulses.iter().cloned().collect(),
            privacy: self.private,
            paused: self.paused,
            typing_active: self.private && !self.paused && now < self.anonymous_until,
            system_privacy: false,
            permissions: self.permissions(),
        }
    }

    fn keyboard(&mut self, raw: RAWKEYBOARD) {
        if self.paused || self.hidden || raw.VKey == 255 {
            return;
        }
        let down = raw.Flags & 1 == 0;
        self.key_events += 1;
        self.dirty = true;
        if self.private {
            if down {
                self.anonymous_until = unix_ms() + 400;
            }
            return;
        }
        let Some(code) = key_code(raw.VKey, raw.MakeCode, raw.Flags & 2 != 0) else {
            return;
        };
        if down {
            if self.keys.insert(code.clone()) {
                self.pulse(code);
            }
        } else {
            self.keys.remove(&code);
        }
    }

    fn mouse(&mut self, flags: u16, data: u16) {
        if flags == 0 || self.private || self.paused || self.hidden {
            return;
        }
        self.mouse_events += 1;
        self.dirty = true;
        for (down, up, code) in [
            (1, 2, "MouseLeft"),
            (4, 8, "MouseRight"),
            (16, 32, "MouseMiddle"),
        ] {
            if flags & down != 0 && self.buttons.insert(code.to_owned()) {
                self.pulse(code.to_owned());
            }
            if flags & up != 0 {
                self.buttons.remove(code);
            }
        }
        if flags & 0x0400 != 0 {
            self.pulse(
                if (data as i16) >= 0 {
                    "WheelUp"
                } else {
                    "WheelDown"
                }
                .to_owned(),
            );
        }
    }
}

/// Translate physical Win32 key positions into the DOM code strings the original renderer consumes.
fn key_code(vk: u16, scan: u16, extended: bool) -> Option<String> {
    let code = match vk {
        0x41..=0x5a => return Some(format!("Key{}", vk as u8 as char)),
        0x30..=0x39 => return Some(format!("Digit{}", vk as u8 as char)),
        0x60..=0x69 => return Some(format!("Numpad{}", vk - 0x60)),
        0x70..=0x87 => return Some(format!("F{}", vk - 0x6f)),
        _ if !extended && (0x47..=0x53).contains(&scan) => {
            const PAD: [&str; 13] = [
                "Numpad7",
                "Numpad8",
                "Numpad9",
                "NumpadSubtract",
                "Numpad4",
                "Numpad5",
                "Numpad6",
                "NumpadAdd",
                "Numpad1",
                "Numpad2",
                "Numpad3",
                "Numpad0",
                "NumpadDecimal",
            ];
            PAD[(scan - 0x47) as usize]
        }
        0x08 => "Backspace",
        0x09 => "Tab",
        0x0d if extended => "NumpadEnter",
        0x0d => "Enter",
        0x10 if scan == 0x36 => "ShiftRight",
        0x10 => "ShiftLeft",
        0x11 if extended => "ControlRight",
        0x11 => "ControlLeft",
        0x12 if extended => "AltRight",
        0x12 => "AltLeft",
        0x13 => "Pause",
        0x14 => "CapsLock",
        0x1b => "Escape",
        0x20 => "Space",
        0x21 => "PageUp",
        0x22 => "PageDown",
        0x23 => "End",
        0x24 => "Home",
        0x25 => "ArrowLeft",
        0x26 => "ArrowUp",
        0x27 => "ArrowRight",
        0x28 => "ArrowDown",
        0x2c => "PrintScreen",
        0x2d => "Insert",
        0x2e => "Delete",
        0x5b => "MetaLeft",
        0x5c => "MetaRight",
        0x5d => "ContextMenu",
        0x6a => "NumpadMultiply",
        0x6b => "NumpadAdd",
        0x6d => "NumpadSubtract",
        0x6e => "NumpadDecimal",
        0x6f => "NumpadDivide",
        0x90 => "NumLock",
        0x91 => "ScrollLock",
        0xba => "Semicolon",
        0xbb => "Equal",
        0xbc => "Comma",
        0xbd => "Minus",
        0xbe => "Period",
        0xbf => "Slash",
        0xc0 => "Backquote",
        0xdb => "BracketLeft",
        0xdc => "Backslash",
        0xdd => "BracketRight",
        0xde => "Quote",
        0xe2 => "IntlBackslash",
        _ => return None,
    };
    Some(code.to_owned())
}

unsafe extern "system" fn raw_window(hwnd: HWND, msg: u32, w: usize, l: isize) -> isize {
    unsafe { DefWindowProcW(hwnd, msg, w, l) }
}

pub fn start(state: Arc<Mutex<Input>>) -> bool {
    let (ready, initialized) = mpsc::sync_channel(1);
    thread::spawn(move || unsafe {
        let name = "ClackRustInputReceiver ".encode_utf16().collect::<Vec<_>>();
        let instance = GetModuleHandleW(null());
        let class = WNDCLASSW {
            lpfnWndProc: Some(raw_window),
            hInstance: instance,
            lpszClassName: name.as_ptr(),
            ..zeroed()
        };
        if RegisterClassW(&class) == 0 {
            let _ = ready.send(false);
            return;
        }
        let hwnd = CreateWindowExW(
            0,
            name.as_ptr(),
            name.as_ptr(),
            0,
            0,
            0,
            0,
            0,
            HWND_MESSAGE,
            null_mut(),
            instance,
            null(),
        );
        if hwnd.is_null() {
            let _ = ready.send(false);
            return;
        }
        let device = |usage| RAWINPUTDEVICE {
            usUsagePage: 1,
            usUsage: usage,
            dwFlags: RIDEV_INPUTSINK,
            hwndTarget: hwnd,
        };
        let devices = [device(6), device(2)];
        let ok = RegisterRawInputDevices(
            devices.as_ptr(),
            devices.len() as u32,
            size_of::<RAWINPUTDEVICE>() as u32,
        ) != 0;
        state.lock().unwrap().ready = ok;
        let _ = ready.send(ok);
        if !ok {
            DestroyWindow(hwnd);
            return;
        }
        let mut msg: MSG = zeroed();
        while GetMessageW(&mut msg, null_mut(), 0, 0) > 0 {
            if msg.message == WM_INPUT {
                let mut raw: RAWINPUT = zeroed();
                let mut len = size_of::<RAWINPUT>() as u32;
                if GetRawInputData(
                    msg.lParam as _,
                    RID_INPUT,
                    (&mut raw as *mut RAWINPUT).cast(),
                    &mut len,
                    size_of::<RAWINPUTHEADER>() as u32,
                ) != u32::MAX
                {
                    match raw.header.dwType {
                        RIM_TYPEKEYBOARD => state.lock().unwrap().keyboard(raw.data.keyboard),
                        RIM_TYPEMOUSE => {
                            let buttons = raw.data.mouse.Anonymous.Anonymous;
                            state
                                .lock()
                                .unwrap()
                                .mouse(buttons.usButtonFlags, buttons.usButtonData);
                        }
                        _ => {}
                    }
                }
            }
            DispatchMessageW(&msg);
        }
    });
    initialized
        .recv_timeout(Duration::from_secs(3))
        .unwrap_or(false)
}
