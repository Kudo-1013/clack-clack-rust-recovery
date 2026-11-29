(function(){const s=document.createElement("link").relList;if(s&&s.supports&&s.supports("modulepreload"))return;for(const o of document.querySelectorAll('link[rel="modulepreload"]'))a(o);new MutationObserver(o=>{for(const l of o)if(l.type==="childList")for(const u of l.addedNodes)u.tagName==="LINK"&&u.rel==="modulepreload"&&a(u)}).observe(document,{childList:!0,subtree:!0});function t(o){const l={};return o.integrity&&(l.integrity=o.integrity),o.referrerPolicy&&(l.referrerPolicy=o.referrerPolicy),o.crossOrigin==="use-credentials"?l.credentials="include":o.crossOrigin==="anonymous"?l.credentials="omit":l.credentials="same-origin",l}function a(o){if(o.ep)return;o.ep=!0;const l=t(o);fetch(o.href,l)}})();const m="Clack Clack",ee={windows:[{label:"main",title:"Clack Clack",width:564,height:480,resizable:!1,decorations:!1,transparent:!0,shadow:!1,alwaysOnTop:!0,skipTaskbar:!0,focus:!1,focusable:!1,backgroundThrottling:"disabled",backgroundColor:"#00000000"}]};function _e(i,s,t,a){if(typeof s=="function"?i!==s||!a:!s.has(i))throw new TypeError("Cannot read private member from an object whose class did not declare it");return t==="m"?a:t==="a"?a.call(i):a?a.value:s.get(i)}function Ee(i,s,t,a,o){if(typeof s=="function"?i!==s||!0:!s.has(i))throw new TypeError("Cannot write private member to an object whose class did not declare it");return s.set(i,t),t}var x;const xe="__TAURI_TO_IPC_KEY__";function Se(i,s=!1){return window.__TAURI_INTERNALS__.transformCallback(i,s)}async function d(i,s={},t){return window.__TAURI_INTERNALS__.invoke(i,s,t)}class We{get rid(){return _e(this,x,"f")}constructor(s){x.set(this,void 0),Ee(this,x,s)}async close(){return d("plugin:resources|close",{rid:this.rid})}async[(x=new WeakMap,Symbol.asyncDispose)](){await this.close()}}var te;(function(i){i.WINDOW_RESIZED="tauri://resize",i.WINDOW_MOVED="tauri://move",i.WINDOW_CLOSE_REQUESTED="tauri://close-requested",i.WINDOW_DESTROYED="tauri://destroyed",i.WINDOW_FOCUS="tauri://focus",i.WINDOW_BLUR="tauri://blur",i.WINDOW_SCALE_FACTOR_CHANGED="tauri://scale-change",i.WINDOW_THEME_CHANGED="tauri://theme-changed",i.WINDOW_CREATED="tauri://window-created",i.WINDOW_SUSPENDED="tauri://suspended",i.WINDOW_RESUMED="tauri://resumed",i.WEBVIEW_CREATED="tauri://webview-created",i.DRAG_ENTER="tauri://drag-enter",i.DRAG_OVER="tauri://drag-over",i.DRAG_DROP="tauri://drag-drop",i.DRAG_LEAVE="tauri://drag-leave"})(te||(te={}));async function ce(i,s){window.__TAURI_EVENT_PLUGIN_INTERNALS__.unregisterListener(i,s),await d("plugin:event|unlisten",{event:i,eventId:s})}async function I(i,s,t){var a;const o=typeof t?.target=="string"?{kind:"AnyLabel",label:t.target}:(a=t?.target)!==null&&a!==void 0?a:{kind:"Any"};return d("plugin:event|listen",{event:i,target:o,handler:Se(s)}).then(l=>async()=>ce(i,l))}async function qe(i,s,t){return I(i,a=>{ce(i,a.id),s(a)},t)}async function Ue(i,s){await d("plugin:event|emit",{event:i,payload:s})}async function Ke(i,s,t){await d("plugin:event|emit_to",{target:typeof i=="string"?{kind:"AnyLabel",label:i}:i,event:s,payload:t})}const se={width:ee.windows[0].width,height:ee.windows[0].height,anchorX:230,anchorY:405},de={black:"黑猫",siamese:"暹罗猫",huangzongzi:"黄粽子"},ue={"mx-clear":"MX Clear · 段落轴","mx-blue":"MX Blue · 青轴"},pe={crisp:"清脆点击",g502:"罗技 G502"},he={keyboardSound:!1,mouseSound:!1,keyboardTone:"mx-blue",mouseTone:"crisp",keyboardVolume:100,mouseVolume:100,breed:"black",handoverAnimation:!0,duelVoice:!0,scale:1,showKeyLabels:!0,showKeyBubbles:!0,privacyMode:!1,paused:!1,clickThrough:!1,alwaysOnTop:!0,reducedMotion:!1,hideInFullscreen:!0,fullscreenTargets:[]},N="0.2.35",ne="clack-clack.preview.breed",ie=["handoverAnimation","duelVoice","keyboardSound","mouseSound"],f="__TAURI_INTERNALS__"in window,C=f&&navigator.platform.startsWith("Win");class Me{cleanups=[];async start(s,t,a){return this.cleanups.push(await I("pet-input",o=>s(o.payload),{target:"main"})),this.cleanups.push(await I("pet-settings",o=>t(o.payload))),this.cleanups.push(await I("pet-action",o=>a(o.payload))),d("get_state")}updateSettings(s){return d("update_settings",{patch:s})}hitRegions(s){return d("set_hit_regions",{regions:s})}async permission(s,t=!1){return d(t?"open_privacy_settings":"request_permission",{kind:s})}drag(){return d("begin_drag")}checkUpdate(){return d("check_update")}async downloadUpdate(s){return(await d("download_update",{file:s})).path}cancelUpdate(){return d("cancel_update")}revealDownload(s){return d("reveal_download",{path:s})}openLink(s){return d("open_link",{url:s})}autostartEnabled(){return d("autostart_enabled")}diagNote(s){d("diag_note",{note:s})}showPetMenu(){return d("show_pet_menu")}petHidden(){return d("pet_hidden")}setPetHidden(s){return d("set_pet_hidden",{hidden:s})}pickFullscreenApp(){return d("pick_fullscreen_app")}listRunningApps(){return d("list_running_apps")}setAutostart(s){return d("set_autostart",{enabled:s})}async onUpdateProgress(s){return I("update-progress",t=>s(t.payload))}reset(){return d("reset_position")}resetWindowBounds(s,t){return d("reset_window_bounds",{width:s,height:t})}quit(){return d("quit_app")}demo(){}dispose(){this.cleanups.forEach(s=>s()),this.cleanups=[]}}const ae=()=>({inputMonitoring:!1,accessibility:!1,supported:!1,listenerRunning:!1,message:"浏览器演示仅响应当前页面的键鼠。安装桌面版后可开启全局同步。"});class Le{settings={...he};keys=new Set;buttons=new Set;pulses=[];cursor={x:345,y:135};seq=0;pulseId=0;onInput=null;onSettings=null;cleanups=[];timers=[];interval=null;anonymousUntil=0;frame(){this.pulses=this.pulses.filter(t=>Date.now()-t.atMs<1500).slice(-48);const s=this.settings.paused||this.settings.privacyMode;return{seq:++this.seq,keys:s?[]:[...this.keys],buttons:s?[]:[...this.buttons],cursor:{...this.cursor},pulses:s?[]:[...this.pulses],privacy:this.settings.privacyMode,typingActive:this.settings.privacyMode&&!this.settings.paused&&Date.now()<this.anonymousUntil,systemPrivacy:!1,paused:this.settings.paused,permissions:ae()}}pulse(s){!this.settings.paused&&!this.settings.privacyMode&&this.pulses.push({id:++this.pulseId,code:s,atMs:Date.now()})}async start(s,t){this.onInput=s,this.onSettings=t;try{const o=localStorage.getItem(ne);o&&Object.hasOwn(de,o)&&(this.settings.breed=o);const l=h=>localStorage.getItem("clack-clack.preview."+h),u=l("keyboardTone"),g=l("mouseTone");u&&Object.hasOwn(ue,u)&&(this.settings.keyboardTone=u),g&&Object.hasOwn(pe,g)&&(this.settings.mouseTone=g);for(const h of["keyboardVolume","mouseVolume"]){const p=l(h),$=Number(p);p&&Number.isInteger($)&&$>=0&&$<=100&&(this.settings[h]=$)}for(const h of ie){const p=localStorage.getItem("clack-clack.preview."+h);p!==null&&(this.settings[h]=p!=="false")}}catch{}const a=(o,l)=>{window.addEventListener(o,l),this.cleanups.push(()=>window.removeEventListener(o,l))};return a("keydown",o=>{if(!o.target?.closest('input,button,[role="dialog"]')&&!this.settings.paused){if(this.settings.privacyMode){this.anonymousUntil=Date.now()+400;return}this.keys.has(o.code)||this.pulse(o.code),this.keys.add(o.code),["Space","ArrowDown","ArrowUp"].includes(o.code)&&o.preventDefault()}}),a("keyup",o=>{this.keys.delete(o.code)}),a("blur",()=>{this.keys.clear(),this.buttons.clear(),this.pulses=[]}),a("pointermove",o=>{const l=document.querySelector("canvas");if(!l)return;const u=l.getBoundingClientRect();this.cursor={x:(o.clientX-u.left)*se.width/u.width,y:(o.clientY-u.top)*se.height/u.height}}),a("pointerdown",o=>{if(o.target?.closest('button,input,[role="dialog"]')||this.settings.paused||this.settings.privacyMode)return;const l=["MouseLeft","MouseMiddle","MouseRight"][o.button];l&&(this.buttons.has(l)||this.pulse(l),this.buttons.add(l))}),a("pointerup",o=>{const l=["MouseLeft","MouseMiddle","MouseRight"][o.button];l&&this.buttons.delete(l)}),a("wheel",o=>{o.target?.closest('[role="dialog"]')||this.pulse(o.deltaY<0?"WheelUp":"WheelDown")}),this.interval=setInterval(()=>this.onInput?.(this.frame()),33),{settings:this.settings,input:this.frame(),version:N}}async updateSettings(s){this.settings={...this.settings,...s};try{s.breed&&localStorage.setItem(ne,s.breed);for(const t of[...ie,"keyboardTone","mouseTone","keyboardVolume","mouseVolume"])s[t]!==void 0&&localStorage.setItem("clack-clack.preview."+t,String(s[t]))}catch{}return this.anonymousUntil=0,(this.settings.paused||this.settings.privacyMode)&&(this.keys.clear(),this.buttons.clear(),this.pulses=[]),this.onSettings?.(this.settings),this.settings}async hitRegions(){}async permission(){return ae()}async drag(){}async reset(){this.cursor={x:345,y:135}}async resetWindowBounds(){return""}async quit(){}demo(s){if(this.timers.forEach(clearTimeout),this.timers=[],this.keys.clear(),this.buttons.clear(),s==="typing")["KeyM","KeyO","KeyS","KeyS","KeyL","KeyI","KeyN","KeyG","Space","KeyA","KeyS","KeyD"].forEach((a,o)=>{this.timers.push(setTimeout(()=>{if(!this.settings.paused){if(this.settings.privacyMode){this.anonymousUntil=Date.now()+400;return}this.keys.add(a),this.pulse(a)}},o*165)),this.timers.push(setTimeout(()=>this.keys.delete(a),o*165+120))});else if(s==="hold")this.keys=new Set(["ShiftLeft","KeyA","KeyL"]),this.keys.forEach(t=>this.pulse(t)),this.timers.push(setTimeout(()=>this.keys.clear(),4e3));else if(s==="mouse")for(let t=0;t<70;t++)this.timers.push(setTimeout(()=>{this.cursor={x:230+Math.cos(t/12)*170,y:185+Math.sin(t/10)*120},t%14===0&&(this.buttons.add("MouseLeft"),this.pulse("MouseLeft")),t%14===7&&this.buttons.delete("MouseLeft")},t*35));else if(s==="petting")for(let t=0;t<90;t++)this.timers.push(setTimeout(()=>{this.cursor={x:230+Math.sin(t*.4)*48,y:153+Math.cos(t*.3)*10}},t*33))}async checkUpdate(){return{current:N,available:!1,version:null,notes:null,size:null,file:null}}async downloadUpdate(){throw new Error("桌面版才支持下载更新")}async cancelUpdate(){}async revealDownload(){}async openLink(s){window.open(s,"_blank","noopener")}async autostartEnabled(){return{enabled:!1,requiresApproval:!1}}diagNote(){}async showPetMenu(){}async petHidden(){return!1}async setPetHidden(){}async pickFullscreenApp(){return null}async listRunningApps(){return[]}async setAutostart(){throw new Error("桌面版才支持开机自启")}async onUpdateProgress(){return()=>{}}dispose(){this.cleanups.forEach(s=>s()),this.timers.forEach(clearTimeout),this.interval&&clearInterval(this.interval)}}const b=f?new Me:new Le,Te="/assets/mx-clear-C6CfiewP.wav",Ae="/assets/mx-blue-oA6fP-ra.wav",Ce="/assets/crisp-Cz-KoJKX.wav",De="/assets/g502-CUf1JhZ5.wav",Ie={"mx-clear":Te,"mx-blue":Ae,crisp:Ce,g502:De};class B{context;buffers=new Map;sources=new Set;revision=0;async play(s,t){if(t<=0)return;const a=this.context??=new AudioContext,o=this.revision,l=performance.now();this.buffers.has(s)||this.buffers.set(s,fetch(Ie[s]).then(p=>{if(!p.ok)throw new Error("无法读取键鼠音效");return p.arrayBuffer()}).then(p=>a.decodeAudioData(p)).catch(p=>{throw this.buffers.delete(s),p}));const[u]=await Promise.all([this.buffers.get(s),a.state==="running"?void 0:a.resume()]);if(o!==this.revision||performance.now()-l>200)return;const g=a.createGain();g.gain.value=t/100;const h=a.createBufferSource();h.buffer=u,h.connect(g).connect(a.destination),this.sources.add(h),h.onended=()=>{this.sources.delete(h),h.disconnect(),g.disconnect()},h.start()}stop(){this.revision++;for(const s of this.sources)s.stop();this.sources.clear()}dispose(){this.stop(),this.context&&this.context.close(),this.context=void 0,this.buffers.clear()}}class Ve{players={keyboard:new B,mouse:new B};lastPulse=0;blocked=!1;configure(s,t){for(const a of["keyboard","mouse"])(t.paused||t.privacyMode||s[`${a}Sound`]!==t[`${a}Sound`]||s[`${a}Tone`]!==t[`${a}Tone`]||s[`${a}Volume`]!==t[`${a}Volume`])&&this.players[a].stop()}receive(s,t,a){const o=!a||s.privacy||s.systemPrivacy||s.paused||t.paused||t.privacyMode;o&&!this.blocked&&(this.players.keyboard.stop(),this.players.mouse.stop()),this.blocked=!!o;const l=Date.now();for(const u of s.pulses){if(u.id<=this.lastPulse||(this.lastPulse=u.id,o||l-u.atMs>200||u.code.startsWith("Wheel")))continue;const g=u.code.startsWith("Mouse")?"mouse":"keyboard";t[`${g}Sound`]&&this.players[g].play(t[`${g}Tone`],t[`${g}Volume`]).catch(h=>console.warn("键鼠音效播放失败",h))}}dispose(){this.players.keyboard.dispose(),this.players.mouse.dispose()}}const He='<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M19.5 4.5C11 2 4 7 5 13c.6 3.9 4.9 6.1 8.5 4.2C18 14.9 19.5 9.9 19.5 4.5Z" fill="currentColor" opacity=".22"/><path d="M5 20c2-5 5-8 10-11M19.5 4.5C11 2 4 7 5 13c.6 3.9 4.9 6.1 8.5 4.2C18 14.9 19.5 9.9 19.5 4.5Z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',Ne='<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',V=[{id:"general",title:"通用",path:"M4 6h6m4 0h6M4 12h10m4 0h2M4 18h2m4 0h10 M10 3.5v5m4 1v5m-8 1v5"},{id:"input",title:"键鼠同步",path:"M4 6.5h16a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 16V8A1.5 1.5 0 0 1 4 6.5Z M6.5 10h.1m3.5 0h.1m3.5 0h.1m3.5 0h.1M7 14h.1m3 0h6"},{id:"privacy",title:"隐私与权限",path:"M12 2.8c2.8 2 5.6 3.2 8 3.6v5.3c0 4.9-3.6 8.1-8 10.2-4.4-2.1-8-5.3-8-10.2V6.4c2.4-.4 5.2-1.6 8-3.6Z M8.7 11.9l2.2 2.2 4.6-4.6"},{id:"about",title:"关于",path:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M12 8.2v.1m0 3.2v5.5"}],oe="https://gitee.com/chingyim/clack-clack",re="https://github.com/Chingyim/Clack-Clack",Re={handoverAnimation:["交换动画","切换品种时播放两只猫相遇、对峙和交接的动作。"],keyboardSound:["键盘敲击声","实际按下时播放一次，长按不会连续播放。"],mouseSound:["鼠标点击声","点击左键、右键或中键时播放。"],duelVoice:["对峙配音","交换动画中，两只猫对峙时播放猫叫声。"],alwaysOnTop:["始终置顶","让小猫显示在其他窗口上方。"],clickThrough:["鼠标穿透","点击会穿过小猫落到后面的窗口。需要关闭时，用菜单栏（托盘）图标里的「切换完全穿透」；重启应用也会自动关闭。"],reducedMotion:["减少动态效果","减轻身体晃动和回弹，保留敲击反馈。"],paused:["暂停键鼠同步","暂停期间，小猫会停止跟随键盘和鼠标。"],showKeyBubbles:["按键气泡","按下键盘时，在小猫的键盘上方显示键名。"],showKeyLabels:["键帽刻字","在小猫的键盘上显示按键字符。"],privacyMode:["隐私模式","打字时只显示双爪轻拍，隐藏键名和具体键位。"],hideInFullscreen:["工作/视频模式","选择本机应用，全屏时自动隐藏 Clack Clack。"]};function le(i){return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${i}"/></svg>`}const Oe="选择本机应用，全屏时自动隐藏 Clack Clack。（游戏独占全屏 Clack Clack 无法置顶，其他窗口模式不受影响）";function w(i,s){const[t,a]=Re[i];return`<div class="pref-row">
    <div><span class="pref-label" id="label-${i}">${t}</span><p id="note-${i}">${s??a}</p></div>
    <button class="switch" type="button" role="switch" aria-checked="false"
      aria-labelledby="label-${i}" aria-describedby="note-${i}" data-setting="${i}"><span></span></button>
  </div>`}const H=["keyboard","mouse"];function Pe(i){const s=i==="keyboard"?"键盘":"鼠标",t=i==="keyboard"?ue:pe;return`<div class="pref-group">
    ${w(`${i}Sound`)}
    <div class="pref-row">
      <label class="pref-label" for="${i}-tone">${s}音色</label>
      <div class="sound-options">
        <select class="breed-select" id="${i}-tone">
          ${Object.entries(t).map(([a,o])=>`<option value="${a}">${o}</option>`).join("")}
        </select>
        <button class="secondary-button" id="${i}-preview" type="button" aria-label="试听${s}音色">试听</button>
      </div>
    </div>
    <div class="pref-row">
      <label class="pref-label" for="${i}-volume">${s}音量</label>
      <div class="scale-control">
        <input id="${i}-volume" type="range" min="0" max="100" step="1">
        <output id="${i}-value" for="${i}-volume"></output>
      </div>
    </div>
  </div>`}function Be(i,s){const t=e=>i.querySelector(e);let a={...he};const o=new B;let l,u=0,g;i.innerHTML=`
    <section class="settings-panel" id="settings" role="dialog" aria-label="${m} 设置">
      <div class="panel-titlebar" data-tauri-drag-region>
        <button class="icon-button" id="close-settings" type="button" aria-label="关闭设置">${Ne}</button>
      </div>
      <div class="panel-layout">
        <aside class="panel-sidebar">
          <h2>设置</h2>
          <nav aria-label="设置分类">${V.map(({id:e,title:n,path:r})=>`
            <button type="button" data-page="${e}" aria-controls="page-${e}" ${e==="general"?'aria-current="page"':""}>
              ${le(r)}<span>${n}</span>
            </button>`).join("")}
          </nav>
          <footer class="panel-footer">
            <div><strong>${m}</strong><span>${N}</span></div>
            <button class="icon-button" id="quit" type="button" aria-label="退出 ${m}" title="退出 ${m}">${le("M12 3v8m-4.5-6a8 8 0 1 0 9 0")}</button>
          </footer>
        </aside>
        <div class="panel-scroll">
          <section id="page-general" aria-labelledby="title-general">
            <h1 id="title-general">通用</h1>
            <h3>外观与动效</h3>
            <div class="pref-group">
              <div class="pref-row">
                <label class="pref-label" for="breed">猫咪品种</label>
                <select id="breed" class="breed-select">
                  ${Object.entries(de).map(([e,n])=>`<option value="${e}">${n}</option>`).join("")}
                </select>
              </div>
              ${w("handoverAnimation")}
              ${w("duelVoice")}
              <div class="pref-row scale-row">
                <label class="pref-label" for="scale">桌宠大小</label>
                <div class="scale-control">
                  <input id="scale" type="range" min="65" max="140" step="5" value="100"/>
                  <output id="scale-value" for="scale">100%</output>
                </div>
              </div>
              ${w("reducedMotion")}
            </div>
            <h3>行为</h3>
            <div class="pref-group">
              <div class="pref-row">
                <div><span class="pref-label" id="label-visible">显示桌宠</span>
                <p>关闭后桌宠会隐藏，可从菜单栏（托盘）图标重新打开设置。</p></div>
                <button class="switch" id="visible-switch" type="button" role="switch" aria-checked="true"
                  aria-labelledby="label-visible"><span></span></button>
              </div>
              ${w("hideInFullscreen",Oe)}
              <div class="fullscreen-add">
                <button class="secondary-button" id="add-fullscreen-app" type="button">添加应用…</button>
                <button class="secondary-button" id="browse-fullscreen-app" type="button" ${C?"":"hidden"}>浏览文件…</button>
              </div>
              <div id="running-apps" class="running-apps-host"></div>
              <div id="fullscreen-apps" class="fullscreen-apps"></div>
            </div>
            <h3>桌面窗口</h3>
            <div class="pref-group">
              ${w("alwaysOnTop")}
              ${w("clickThrough")}
              <div class="pref-row">
                <div><span class="pref-label">桌宠位置</span><p>将小猫移回屏幕可见区域。</p></div>
                <button class="secondary-button" id="reset-position" type="button">找回桌宠</button>
              </div>
            </div>
          </section>
          <section id="page-input" aria-labelledby="title-input" hidden>
            <h1 id="title-input">键鼠同步</h1>
            <h3>连接状态</h3>
            <div class="pref-group">
              <div class="pref-row">
                <div><span class="pref-label">全局键鼠监听</span><p id="permission-description">正在获取连接状态…</p></div>
                <span class="connection-status" id="permission-badge" role="status">检测中</span>
              </div>
              <div class="pref-row connection-help" id="connection-help" hidden>
                <p>在「系统设置 → 隐私与安全性 → 输入监控」中开启 ${m}。</p>
                <button type="button" class="secondary-button" data-open-privacy>查看权限</button>
              </div>
              ${w("paused")}
            </div>
            <h3>键盘反馈</h3>
            <div class="pref-group">${w("showKeyBubbles")}${w("showKeyLabels")}</div>
            <h3>键鼠音效</h3>
            ${H.map(Pe).join("")}
          </section>
          <section id="page-privacy" aria-labelledby="title-privacy" hidden>
            <h1 id="title-privacy">隐私与权限</h1>
            <h3>隐私</h3>
            <div class="pref-group">${w("privacyMode")}</div>
            <p class="pref-note">键鼠状态只在本机内存中处理。系统安全输入生效时，小猫会暂停键盘反馈。</p>
            <h3>启动方式</h3>
            <div class="pref-group">
              <div class="pref-row">
                <div><span class="pref-label" id="label-autostart">开机自启</span>
                <p id="note-autostart">登录系统时自动打开 ${m}。</p></div>
                <button class="switch" id="autostart-switch" type="button" role="switch" aria-checked="false"
                  aria-labelledby="label-autostart" aria-describedby="note-autostart"><span></span></button>
              </div>
            </div>
            <h3>系统权限</h3>
            ${C?'<p class="pref-note">Windows 会在应用启动时连接键鼠。可在「键鼠同步」中暂停，也可以随时开启隐私模式。</p>':""}
            <div class="pref-group" ${C?"hidden":""}>
              <div class="pref-row permission-row">
                <div><span class="pref-label">输入监控</span><p id="input-permission-note">允许小猫在其他应用中跟随键盘和鼠标。</p></div>
                <div class="permission-actions">
                  <button class="primary-button" id="request-input" type="button">开启输入监控</button>
                  <button class="secondary-button" id="open-input-settings" type="button">系统设置 ↗</button>
                </div>
              </div>
              <div class="pref-row permission-row">
                <div><span class="pref-label">辅助功能</span><p>帮助识别部分密码输入框。输入敏感信息时，可主动开启隐私模式。</p></div>
                <button class="secondary-button" id="request-accessibility" type="button">授权辅助功能</button>
              </div>
            </div>
          </section>
          <section id="page-about" aria-labelledby="title-about" hidden>
            <h1 id="title-about">关于</h1>
            <div class="pref-group about-brand">
              <strong>${m}</strong>
              <span>版本 ${N}</span>
              <p>一只陪你敲键盘的猫。</p>
            </div>
            <h3>版本更新</h3>
            <div class="pref-group" id="update-card">
              <div id="update-body" class="update-body"></div>
            </div>
            <h3>下载与反馈</h3>
            <div class="pref-group">
              <div class="pref-row">
                <div><span class="pref-label">国内网络</span><p>gitee.com/chingyim/clack-clack</p></div>
                <button class="secondary-button" type="button" data-link="${oe}">打开</button>
              </div>
              <div class="pref-row">
                <div><span class="pref-label">海外网络</span><p>github.com/Chingyim/Clack-Clack</p></div>
                <button class="secondary-button" type="button" data-link="${re}">打开</button>
              </div>
            </div>
            <h3>关于隐私</h3>
            <div class="pref-group notes">
              <p class="pref-note">Clack Clack 完全免费，不采集任何信息，不保存按键记录，不上传任何数据。</p>
              <p class="pref-note">除本页的「检查更新」外，应用不会发起任何网络请求。检查更新只在你点击时触发，只读取版本清单，不携带设备标识。</p>
              <p class="pref-note">首次打开时系统可能拦截（安装包没有代码签名）。${C?"Windows：点「更多信息」→「仍要运行」。":"macOS：弹窗里点「完成」→ 系统设置 → 隐私与安全性 → 往下滚找到 Clack Clack → 点「仍要打开」→ 输入密码 → 再点一次「打开」。"}</p>
            </div>
          </section>
        </div>
      </div>
      <div class="toast" id="panel-toast" role="status" hidden></div>
    </section>`;const h=t("#settings"),p=t("#scale"),$=t("#breed"),fe=[...h.querySelectorAll("[data-setting]")];function F(e){for(const{id:n}of V){const r=n===e,c=t(`[data-page="${n}"]`);r?c.setAttribute("aria-current","page"):c.removeAttribute("aria-current"),t(`#page-${n}`).hidden=!r}t(".panel-scroll").scrollTop=0}for(const{id:e}of V)t(`[data-page="${e}"]`).addEventListener("click",()=>F(e));t("[data-open-privacy]").addEventListener("click",()=>{F("privacy"),t('[data-page="privacy"]').focus()});function G(e){t("#scale-value").textContent=`${e}%`,p.setAttribute("aria-valuetext",`${e}%`);const n=(e-Number(p.min))/(Number(p.max)-Number(p.min));p.style.setProperty("--filled",`${100*n}%`)}function j(e,n){const r=t(`#${e}-volume`);t(`#${e}-value`).textContent=`${n}%`,r.setAttribute("aria-valuetext",`${n}%`),r.style.setProperty("--filled",`${n}%`)}function k(e){const n=t("#panel-toast");n.textContent=e,n.hidden=!1,clearTimeout(g),g=setTimeout(()=>{n.hidden=!0},4500)}function v(e){console.error(e),k(typeof e=="string"?e:"这次操作没有完成，请从菜单栏重试。")}function W(e){a={...e},$.value=a.breed;for(const r of H){t(`#${r}-tone`).value=a[`${r}Tone`];const c=a[`${r}Volume`];t(`#${r}-volume`).value=String(c),j(r,c)}for(const r of fe){const c=r.dataset.setting;r.setAttribute("aria-checked",String(a[c]))}const n=Math.round(a.scale*100);p.value=String(n),G(n),ve(),l&&z(l)}async function E(e){const n=++u;try{const r=await b.updateSettings(e);n===u&&W(r)}catch(r){v(r),W(a)}}function z(e){const n=e.permissions,r=n.listenerRunning,c=e.paused||a.paused?"同步已暂停，小猫暂时不会响应键鼠。":e.systemPrivacy?"系统安全输入保护中，键盘反馈已暂停。":a.privacyMode?"隐私模式已开启，打字时只显示匿名轻拍。":"小猫正在跟随键盘和鼠标。";t("#permission-description").textContent=f?r?c:C?"正在连接键鼠。如果持续未连接，请退出并重新打开应用。":n.message||"等待输入监控连接。":"浏览器预览仅响应当前页面。";const M=t("#permission-badge");M.textContent=f?r?"已连接":n.inputMonitoring?"连接中":"待授权":"预览",M.classList.toggle("is-ready",f&&r),t("#connection-help").hidden=!f||r||n.inputMonitoring;const A=n.inputMonitoring||r;t("#input-permission-note").textContent=f?A?"已允许小猫在其他应用中监听键鼠。":`在「隐私与安全性 → 输入监控」中开启 ${m}，按系统提示重新打开。`:"桌面版可开启全局监听。",t("#request-input").hidden=!f||A,t("#open-input-settings").disabled=!f;const Q=t("#request-accessibility");Q.disabled=!f||n.accessibility,Q.textContent=n.accessibility?"已授权":"授权辅助功能"}function be(e){l=e,z(e)}for(const e of H){const n=t(`#${e}-tone`),r=t(`#${e}-volume`),c=()=>{o.stop(),o.play(n.value,Number(r.value)).catch(v)};n.addEventListener("change",()=>{c(),E({[`${e}Tone`]:n.value})}),r.addEventListener("input",()=>j(e,Number(r.value))),r.addEventListener("change",()=>{c(),E({[`${e}Volume`]:Number(r.value)})}),t(`#${e}-preview`).addEventListener("click",c)}function ve(){const e=i.querySelector("#fullscreen-apps");if(!e)return;const n=a.fullscreenTargets??[];if(n.length===0){e.innerHTML='<p class="pref-note fullscreen-empty">还没有添加应用。列表为空时，任何应用全屏都不会隐藏。</p>';return}e.innerHTML=`<div class="pill-row">${n.map((r,c)=>`
      <span class="app-pill" title="${r.id}">
        <span class="app-pill-name">${r.name}</span>
        <button class="app-pill-remove" type="button" data-fullscreen-remove="${c}"
          aria-label="移除 ${r.name}">×</button>
      </span>`).join("")}</div>`}i.querySelector("#fullscreen-apps")?.addEventListener("click",e=>{const n=e.target.closest("[data-fullscreen-remove]");if(!n)return;const r=Number(n.dataset.fullscreenRemove),c=(a.fullscreenTargets??[]).filter((M,A)=>A!==r);E({fullscreenTargets:c})});const L=i.querySelector("#running-apps");function ye(){L&&(L.innerHTML="")}async function ge(){if(L)try{const e=(await b.listRunningApps()).filter(n=>!(a.fullscreenTargets??[]).some(r=>r.id===n.id));if(e.length===0){L.innerHTML='<p class="pref-note fullscreen-empty">没有可添加的正在运行的应用，试试「浏览文件…」。</p>';return}L.innerHTML=`<div class="running-apps">
        ${e.map(n=>`<button type="button" class="running-app" data-running-app="${n.id}"
            data-running-name="${n.appName}" data-running-dir="${n.dir??""}" title="${n.title}">
          <span class="running-app-name">${n.appName}</span>
          <span class="running-app-title">${n.title}</span>
        </button>`).join("")}
      </div>`}catch(e){v(e)}}L?.addEventListener("click",e=>{const n=e.target.closest("[data-running-app]");if(!n)return;const r=n.dataset.runningApp,c=(n.dataset.runningName??r).trim(),M=n.dataset.runningDir||void 0,A=[...a.fullscreenTargets??[],{id:r,name:c,dir:M}];ye(),E({fullscreenTargets:A})}),i.querySelector("#add-fullscreen-app")?.addEventListener("click",()=>{if(C){ge();return}b.pickFullscreenApp().then(e=>{e&&k(`已添加：${e.name}`)}).catch(v)}),i.querySelector("#browse-fullscreen-app")?.addEventListener("click",()=>{b.pickFullscreenApp().then(e=>{e&&k(`已添加：${e.name}`)}).catch(v)});const R=t("#visible-switch");function D(e){R.setAttribute("aria-checked",String(e)),R.disabled=!f}async function Z(){if(!f){D(!0);return}try{D(!await b.petHidden())}catch(e){D(!0),v(e)}}R.addEventListener("click",async()=>{if(!f)return;const e=R.getAttribute("aria-checked")!=="true";D(e);try{await b.setPetHidden(!e)}catch(n){D(!e),v(n)}Z()}),Z();const O=t("#autostart-switch"),q=t("#note-autostart");let P=!1;function _(e){O.setAttribute("aria-checked",String(e.enabled)),O.disabled=!f||P,f?e.requiresApproval?q.textContent="已登记，请到「系统设置 → 通用 → 登录项」中允许 Clack Clack。":q.textContent=`登录系统时自动打开 ${m}。`:q.textContent="浏览器预览不支持开机自启。"}async function me(){if(!f){_({enabled:!1,requiresApproval:!1});return}try{_(await b.autostartEnabled())}catch(e){_({enabled:!1,requiresApproval:!1}),v(e)}}O.addEventListener("click",async()=>{if(!f||P)return;const e=O.getAttribute("aria-checked")!=="true";P=!0,_({enabled:!e,requiresApproval:!1});try{const n=await b.setAutostart(e);_(n),n.requiresApproval?k("已登记，请在系统设置里允许它。"):n.enabled&&k("已开启：下次登录系统时会自动打开。")}catch(n){_({enabled:!e,requiresApproval:!1}),v(n)}finally{P=!1;try{_(await b.autostartEnabled())}catch{_({enabled:!1,requiresApproval:!1})}}}),me();let y={kind:"idle"},U=null;function S(e){return e.replace(/[&<>"']/g,n=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[n])}function we(e){return e?e>=1024*1024?`${(e/1024/1024).toFixed(1)} MB`:`${Math.round(e/1024)} KB`:""}function Y(){return`<p class="update-links">去网页下载：
      <button type="button" class="link-button" data-link="${oe}/releases">国内网络 Gitee</button>
      <button type="button" class="link-button" data-link="${re}/releases">海外网络 GitHub</button></p>`}function T(){const e=t("#update-body"),n=y;n.kind==="idle"?e.innerHTML=`<div class="update-row">
        <div><span class="pref-label">当前版本 ${S(N)}</span>
        <p>${f?"检查更新需要联网，只在你点击时请求。":"浏览器预览不支持检查更新。"}</p></div>
        <button class="secondary-button" type="button" data-update="check" ${f?"":"disabled"}>检查更新</button>
      </div>`:n.kind==="checking"?e.innerHTML=`<div class="update-row">
        <div><span class="pref-label">正在检查…</span><p>最多等 10 秒。</p></div>
        <button class="secondary-button" type="button" disabled>检查中</button>
      </div>`:n.kind==="current"?e.innerHTML=`<div class="update-row">
        <div><span class="pref-label">当前版本 ${S(n.version)}</span><p>已是最新版本。</p></div>
        <button class="secondary-button" type="button" data-update="check">重新检查</button>
      </div>`:n.kind==="available"?e.innerHTML=`<div class="update-row">
        <div><span class="pref-label">发现新版本 ${S(n.version)}${n.size?`（${we(n.size)}）`:""}</span>
        ${n.notes?`<p class="update-notes">${S(n.notes)}</p>`:""}</div>
        <button class="primary-button" type="button" data-update="download">下载更新</button>
      </div>${Y()}`:n.kind==="downloading"?e.innerHTML=`<div class="update-row">
        <div><span class="pref-label">正在下载 ${S(n.version)}　${n.percent}%</span>
        <div class="update-progress" role="progressbar" aria-valuenow="${n.percent}" aria-valuemin="0" aria-valuemax="100">
          <span style="width:${n.percent}%"></span></div></div>
        <button class="secondary-button" type="button" data-update="cancel">取消</button>
      </div>`:n.kind==="done"?e.innerHTML=`<div class="update-row">
        <div><span class="pref-label">${S(n.version)} 已下载，通过校验</span>
        <p>安装程序会自动关闭正在运行的 Clack Clack，直接安装即可。</p>
        <p>macOS 若提示「Apple 无法验证」：点「完成」→ 系统设置 → 隐私与安全性 → 仍要打开。</p></div>
        <button class="secondary-button" type="button" data-update="reveal">打开所在文件夹</button>
      </div>`:e.innerHTML=`<div class="update-row">
        <div><span class="pref-label">检查失败</span><p>${S(n.message)}</p></div>
        <button class="secondary-button" type="button" data-update="check">重试</button>
      </div>${Y()}`}async function ke(){y={kind:"checking"},T();try{const e=await b.checkUpdate();e.available&&e.version&&e.file?(U={file:e.file},y={kind:"available",version:e.version,notes:e.notes,size:e.size,file:e.file}):y={kind:"current",version:e.current}}catch(e){y={kind:"failed",message:typeof e=="string"?e:"网络不通，请稍后重试"}}T()}async function $e(){if(!U)return;const e=y.kind==="available"?y.version:"";y={kind:"downloading",version:e,percent:0},T();try{const n=await b.downloadUpdate(U.file);y={kind:"done",version:e,path:n}}catch(n){y={kind:"failed",message:typeof n=="string"?n:"下载没有完成"}}T()}t("#update-body").addEventListener("click",e=>{const n=e.target,r=n.closest("[data-link]");if(r){b.openLink(r.dataset.link).catch(v);return}const c=n.closest("[data-update]")?.dataset.update;c==="check"?ke():c==="download"?$e():c==="cancel"?b.cancelUpdate():c==="reveal"&&y.kind==="done"&&b.revealDownload(y.path).catch(v)}),b.onUpdateProgress(({downloaded:e,total:n})=>{if(y.kind!=="downloading")return;const r=n>0?Math.min(100,Math.round(e/n*100)):0;r!==y.percent&&(y={...y,percent:r},T())}),h.querySelectorAll("[data-link]").forEach(e=>{e.closest("#update-body")||e.addEventListener("click",()=>{b.openLink(e.dataset.link).catch(v)})}),T();function X(){o.dispose(),s()}t("#close-settings").addEventListener("click",X),i.addEventListener("keydown",e=>{if(e.key==="Escape"&&(e.preventDefault(),X()),e.key==="Tab"&&!f){const n=[...h.querySelectorAll("button:enabled, input:enabled, select:enabled")].filter(M=>M.getClientRects().length>0),r=n[0],c=n.at(-1);e.shiftKey&&document.activeElement===r?(e.preventDefault(),c?.focus()):!e.shiftKey&&document.activeElement===c&&(e.preventDefault(),r?.focus())}}),h.addEventListener("click",e=>{const r=e.target.closest("[data-setting]")?.dataset.setting;r&&E({[r]:!a[r]})});let K;function J(){clearTimeout(K);const e=Number(p.value)/100;e!==a.scale&&E({scale:e})}return p.addEventListener("input",()=>{G(Number(p.value)),clearTimeout(K),K=setTimeout(J,120)}),p.addEventListener("change",J),$.addEventListener("change",()=>{E({breed:$.value})}),t("#request-input").addEventListener("click",()=>{b.permission("inputMonitoring").then(()=>k(`请在系统提示或「隐私与安全性 → 输入监控」中开启 ${m}。`)).catch(v)}),t("#open-input-settings").addEventListener("click",()=>{b.permission("inputMonitoring",!0).catch(v)}),t("#request-accessibility").addEventListener("click",()=>{b.permission("accessibility").then(()=>k(`请在系统设置中为 ${m} 开启辅助功能。`)).catch(v)}),t("#reset-position").addEventListener("click",()=>{b.reset().then(()=>k(f?"小猫已回到可见的桌面位置。":"桌面版可找回窗口位置。")).catch(v)}),t("#quit").addEventListener("click",()=>{f?b.quit().catch(v):k("浏览器预览可以直接关闭标签页。")}),{setSettings:W,setStatus:be,report:v}}export{de as B,he as D,f as I,We as R,se as S,te as T,Ve as a,b,xe as c,I as d,Ue as e,Ke as f,d as i,He as l,Be as m,qe as o,m as p};
