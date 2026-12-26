import { createPhotoBoothApp } from './app-photobooth.js';
import { createAlbumApp } from './app-album.js';
import { createCakeMakerApp } from './app-cake-maker.js';
import {
  isRetroMuted,
  setRetroMuted,
  playBootChime,
  playClick,
  playWindowOpen,
  playWindowClose,
} from './retro-sfx.js';

const PIXEL_ICONS = {
  photobooth: `<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
    <rect x="2" y="4" width="12" height="9" fill="#6b564c"/>
    <rect x="3" y="5" width="10" height="7" fill="#efe6d8"/>
    <rect x="5" y="2" width="6" height="2" fill="#6b564c"/>
    <rect x="6" y="3" width="4" height="1" fill="#d88f75"/>
    <rect x="6" y="6" width="4" height="4" fill="#46352e"/>
    <rect x="7" y="7" width="2" height="2" fill="#89a7b8"/>
    <rect x="11" y="6" width="1" height="1" fill="#d65f52"/>
  </svg>`,
  album: `<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
    <rect x="1" y="3" width="14" height="10" fill="#46352e"/>
    <rect x="2" y="4" width="1" height="1" fill="#fffaf2"/>
    <rect x="5" y="4" width="1" height="1" fill="#fffaf2"/>
    <rect x="8" y="4" width="1" height="1" fill="#fffaf2"/>
    <rect x="11" y="4" width="1" height="1" fill="#fffaf2"/>
    <rect x="13" y="4" width="1" height="1" fill="#fffaf2"/>
    <rect x="2" y="11" width="1" height="1" fill="#fffaf2"/>
    <rect x="5" y="11" width="1" height="1" fill="#fffaf2"/>
    <rect x="8" y="11" width="1" height="1" fill="#fffaf2"/>
    <rect x="11" y="11" width="1" height="1" fill="#fffaf2"/>
    <rect x="13" y="11" width="1" height="1" fill="#fffaf2"/>
    <rect x="2" y="6" width="5" height="4" fill="#e8b88a"/>
    <rect x="9" y="6" width="5" height="4" fill="#9ab4c8"/>
    <rect x="4" y="7" width="2" height="2" fill="#fff5d6"/>
    <rect x="10" y="7" width="2" height="2" fill="#f7e3c4"/>
  </svg>`,
  cake: `<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
    <rect x="5" y="2" width="1" height="2" fill="#ffa83d"/>
    <rect x="8" y="1" width="1" height="2" fill="#ffa83d"/>
    <rect x="11" y="2" width="1" height="2" fill="#ffa83d"/>
    <rect x="5" y="4" width="1" height="3" fill="#f29cb0"/>
    <rect x="8" y="3" width="1" height="4" fill="#f5d57a"/>
    <rect x="11" y="4" width="1" height="3" fill="#8bc2b0"/>
    <rect x="2" y="7" width="12" height="2" fill="#fffaf2"/>
    <rect x="3" y="9" width="2" height="1" fill="#fffaf2"/>
    <rect x="7" y="9" width="2" height="2" fill="#fffaf2"/>
    <rect x="11" y="9" width="2" height="1" fill="#fffaf2"/>
    <rect x="2" y="9" width="12" height="5" fill="#e6b685"/>
    <rect x="2" y="11" width="12" height="1" fill="#f6c4ce"/>
    <rect x="1" y="14" width="14" height="1" fill="#9c826c"/>
  </svg>`,
  notepad: `<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
    <rect x="3" y="1" width="10" height="14" fill="#6b564c"/>
    <rect x="4" y="2" width="8" height="12" fill="#fffdf6"/>
    <rect x="4" y="2" width="8" height="2" fill="#c9886b"/>
    <rect x="5" y="6" width="6" height="1" fill="#8b7364"/>
    <rect x="5" y="8" width="5" height="1" fill="#8b7364"/>
    <rect x="5" y="10" width="6" height="1" fill="#8b7364"/>
    <rect x="5" y="12" width="3" height="1" fill="#c46d5e"/>
  </svg>`,
  computer: `<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
    <rect x="2" y="2" width="12" height="9" fill="#6b564c"/>
    <rect x="3" y="3" width="10" height="7" fill="#efe6d8"/>
    <rect x="4" y="4" width="8" height="5" fill="#9ab4c8"/>
    <rect x="5" y="5" width="3" height="1" fill="#fffaf2"/>
    <rect x="6" y="11" width="4" height="2" fill="#a89480"/>
    <rect x="3" y="13" width="10" height="2" fill="#6b564c"/>
    <rect x="4" y="13" width="8" height="1" fill="#efe6d8"/>
  </svg>`,
};

const APP_META = {
  cake: { title: '蛋糕工坊.exe', short: '蛋糕工坊', icon: PIXEL_ICONS.cake, menuHint: '五步互动手作生日蛋糕' },
  photobooth: { title: '复古大头贴.exe', short: '大头贴机', icon: PIXEL_ICONS.photobooth, menuHint: '复古拍立得滤镜与四宫格相纸' },
  album: { title: '胶片相册.exe', short: '胶片相册', icon: PIXEL_ICONS.album, menuHint: '35mm 胶片暗房与拍立得纪念相册' },
  notepad: { title: '生日贺卡.txt - 记事本', short: '生日贺卡.txt', icon: PIXEL_ICONS.notepad, menuHint: '写给今天的生日祝福信' },
  computer: { title: '我的电脑 · 生日桌面 98', short: '我的电脑', icon: PIXEL_ICONS.computer, menuHint: '系统信息与小屋探索进度' },
};

const DEFAULT_NOTE_TEXT = `To：20岁的亲亲babe💕

哎呀好快啊怎么就20岁了啊 我现在有种感觉活了好长时间怎么才20岁和怎么一下子就20岁了的割裂感知道吗… 好恍惚呀。。

整理照片的时候还在想居然认识那么久了吗 但是又觉得有好长好长好长时间的记忆都是空白的 记忆似乎停留在了最鲜活的16岁那一年 真的好幸福好幸福好幸福呀那时候 然后一瞬间就到大学了…？但是我们高中的时候居然一张合照也没有吗好难过呀T.T  23年频繁的吵架加上我出去集训手机里面好像真的一张关于我们的照片都没有 到了24年更是上了大学异地了 但还好那时候还会保持长期的联系放假见面啊 但是我感觉怎么照片那么少啊 但是提起来又有好多事情是关于我们 第一次做饭第一次做蛋糕第一次做杯子第一次学车做美甲第一次写好多好多东西 真的到了后面就是冷不丁冒出来一张那种唉(｡ˊ︿ˋ｡) 

总觉得那个傻乎乎的小柯晴一下子要变得顶天又立地了 记忆中的那个眼睛亮亮的 像小太阳一样的小女孩 现在又是经历了打工又是实习结束还可以开车上路了 怎么那么厉害呢这个小宝宝( ´θ｀) 嗯就是感觉家妻苦味一下子变多了 原先是只有在恋爱上苦苦的 现在是除了恋爱感觉哪里都沾点淡淡的苦味 生活把当初这个圆滚滚的小东西都磨练的瘪瘪的了(T ^ T)(T ^ T) 每次看见你写的随笔都让人心疼 但还是会为你的长大感到开心 尽管过程流了不少眼泪 只希望这个小苦瓜不要再那么忧郁啦 感觉可能是因为你的性格大家似乎很容易被你吸引 可能总是有些奇奇怪怪的想法行为很有趣很可爱 真的就像太阳光一样 出现在现在这些黑白灰苦苦的人类中就会不自觉的被你吸引 而你高敏又共情能力强太照顾别人又把自己弄得累累的流尽了泪水 

但是现在你的身边有泡泡有茸茸还有也像太阳一样可以温暖你的女孩子我也会在 那样就好呀 多多考虑自己一些吧 自己开心最最重要 20岁 不需要很多很多 专心经营自己的小屋还有懵懵懂懂的生活就好 等回去了就不用再顾虑那些奇奇怪怪的人类了 每天结束工作能吃上热乎乎的喜欢食物玩自己喜欢的游戏买喜欢的东西然后窝在暖暖的被子里睡个好觉就好了 把不再流苦涩的眼泪当作20岁的计划之一吧 尽管还没做好准备 但是没关系 想依赖我的话我就在 然后就是我爱你 不管有没有发生什么我都希望你开开心心健健康康幸幸福福的 小柯晴的每一天都要是晴天☀️

                                                                     贴贴💕`;

export function createDesktopOS({ onExit }) {
  const overlay = document.querySelector('#desktop-os');
  if (!overlay) return null;

  const sharedState = {
    boothPhotos: [],
    cakeConfig: null,
    cakePendingDelivery: false,
    muted: isRetroMuted(),
  };

  overlay.innerHTML = `
    <div class="os-bezel">
      <div class="os-screen">
        <div class="os-desktop-area" id="os-desktop-area">
          <!-- Retro Desktop Icons -->
          <div class="os-desktop-icons" id="os-desktop-icons" role="list" aria-label="桌面图标">
            <button type="button" class="os-icon-btn" data-app="cake">
              <span class="os-icon-pic">${PIXEL_ICONS.cake}</span>
              <span class="os-icon-name">蛋糕工坊</span>
            </button>
            <button type="button" class="os-icon-btn" data-app="photobooth">
              <span class="os-icon-pic">${PIXEL_ICONS.photobooth}</span>
              <span class="os-icon-name">大头贴机</span>
            </button>
            <button type="button" class="os-icon-btn" data-app="album">
              <span class="os-icon-pic">${PIXEL_ICONS.album}</span>
              <span class="os-icon-name">胶片相册</span>
            </button>
            <button type="button" class="os-icon-btn" data-app="notepad">
              <span class="os-icon-pic">${PIXEL_ICONS.notepad}</span>
              <span class="os-icon-name">生日贺卡.txt</span>
            </button>
            <button type="button" class="os-icon-btn" data-app="computer">
              <span class="os-icon-pic">${PIXEL_ICONS.computer}</span>
              <span class="os-icon-name">我的电脑</span>
            </button>
          </div>

          <!-- Centered Classic OS Welcome Dialog (hidden when any window is open) -->
          <aside class="os-welcome-card win-bevel-out" id="os-welcome-card" role="dialog" aria-label="生日桌面欢迎窗">
            <div class="os-mini-bar">
              <span>✿ 生日桌面 98 · 欢迎</span>
              <button type="button" class="win-ctrl-btn" id="os-welcome-hide" aria-label="隐藏欢迎窗">×</button>
            </div>
            <div class="os-welcome-body">
              <div class="os-welcome-row">
                <div class="os-welcome-badge" aria-hidden="true">🎂</div>
                <div class="os-welcome-copy">
                  <p>欢迎来到<strong>生日桌面 98</strong>！点击任意图标即可打开：</p>
                  <ul>
                    <li><strong>蛋糕工坊</strong>：烘焙、转盘裱花并端上 3D 书桌！</li>
                    <li><strong>大头贴机</strong> 与 <strong>胶片相册</strong>：拍复古拍立得与冲洗胶片。</li>
                  </ul>
                </div>
              </div>
              <div class="os-welcome-divider"></div>
              <div class="os-welcome-actions">
                <button type="button" class="win-btn win-btn-primary" data-app="cake">🎂 制作生日蛋糕</button>
                <button type="button" class="win-btn" data-app="notepad">📝 阅读生日贺卡</button>
              </div>
            </div>
          </aside>

          <!-- Classic Win95/98 App Window -->
          <section class="os-window win-bevel-out" id="os-window" hidden aria-live="polite">
            <div class="os-window-bar" id="os-window-bar">
              <div class="os-window-title-wrap">
                <span class="os-win-icon" id="os-win-icon"></span>
                <span class="os-window-title" id="os-win-title"></span>
              </div>
              <div class="os-window-controls">
                <button type="button" class="win-ctrl-btn" id="os-win-min" title="最小化" aria-label="最小化">_</button>
                <button type="button" class="win-ctrl-btn" id="os-win-max" title="最大化 / 还原" aria-label="最大化">□</button>
                <button type="button" class="win-ctrl-btn win-ctrl-close" id="os-win-close" title="关闭" aria-label="关闭窗口">×</button>
              </div>
            </div>
            <div class="os-window-menubar">
              <span class="os-menu-item" id="os-menu-hint">生日桌面 98</span>
              <button type="button" class="os-menu-action" id="os-win-back">返回桌面</button>
            </div>
            <div class="os-window-body win-bevel-in">
              <div class="os-app-pane" id="pane-cake" hidden></div>
              <div class="os-app-pane" id="pane-photobooth" hidden></div>
              <div class="os-app-pane" id="pane-album" hidden></div>
              <div class="os-app-pane" id="pane-notepad" hidden>
                <div class="retro-notepad">
                  <div class="retro-notepad-bar">
                    <span>📄 生日贺卡.txt（可编辑纪念）</span>
                    <button type="button" class="win-btn win-btn-sm" id="notepad-reset">重置文字</button>
                  </div>
                  <textarea id="notepad-textarea" class="win-bevel-in" aria-label="生日贺卡正文" spellcheck="false"></textarea>
                </div>
              </div>
              <div class="os-app-pane" id="pane-computer" hidden>
                <div class="retro-computer" id="retro-computer-body"></div>
              </div>
            </div>
          </section>

          <!-- Start Menu Popup -->
          <div class="os-start-menu win-bevel-out" id="os-start-menu" hidden role="menu">
            <div class="os-start-sidebar"><span>生日桌面 <strong>98</strong></span></div>
            <div class="os-start-items">
              <button type="button" class="os-start-item" data-app="cake"><span class="os-start-ico">${PIXEL_ICONS.cake}</span><span>蛋糕工坊</span></button>
              <button type="button" class="os-start-item" data-app="photobooth"><span class="os-start-ico">${PIXEL_ICONS.photobooth}</span><span>大头贴机</span></button>
              <button type="button" class="os-start-item" data-app="album"><span class="os-start-ico">${PIXEL_ICONS.album}</span><span>胶片相册</span></button>
              <div class="os-start-sep"></div>
              <button type="button" class="os-start-item" data-app="notepad"><span class="os-start-ico">${PIXEL_ICONS.notepad}</span><span>生日贺卡.txt</span></button>
              <button type="button" class="os-start-item" data-app="computer"><span class="os-start-ico">${PIXEL_ICONS.computer}</span><span>我的电脑</span></button>
              <div class="os-start-sep"></div>
              <button type="button" class="os-start-item os-start-shutdown" id="os-start-exit"><span>🚪</span><span>离开电脑 · 返回小屋</span></button>
            </div>
          </div>
        </div>

        <!-- Classic Win95/98 Taskbar -->
        <div class="os-taskbar" role="toolbar" aria-label="系统任务栏">
          <button type="button" class="win-btn os-start-btn" id="os-start-btn" aria-expanded="false">
            <span class="os-start-flower">✿</span>
            <span>开始</span>
          </button>
          <span class="os-task-divider"></span>
          <div class="os-task-list" id="os-task-list"></div>
          <div class="os-tray win-bevel-in">
            <button type="button" class="os-tray-btn" id="os-mute-btn" title="开关系统与烘焙音效" aria-label="开关声音">🔊</button>
            <span class="os-clock" id="os-clock">12:00</span>
          </div>
          <button type="button" class="win-btn os-exit-btn" id="os-exit-btn">🚪 返回小屋</button>
        </div>
      </div>

      <div class="os-bezel-footer">
        <span class="os-bezel-brand">生日电脑 98 · 复古显像管</span>
        <span class="os-bezel-led" title="电源已开启"></span>
      </div>
    </div>
  `;

  const desktopArea = overlay.querySelector('#os-desktop-area');
  const welcomeCard = overlay.querySelector('#os-welcome-card');
  const welcomeHideBtn = overlay.querySelector('#os-welcome-hide');
  const winEl = overlay.querySelector('#os-window');
  const winBar = overlay.querySelector('#os-window-bar');
  const winIcon = overlay.querySelector('#os-win-icon');
  const winTitle = overlay.querySelector('#os-win-title');
  const menuHint = overlay.querySelector('#os-menu-hint');
  const winMin = overlay.querySelector('#os-win-min');
  const winMax = overlay.querySelector('#os-win-max');
  const winClose = overlay.querySelector('#os-win-close');
  const winBack = overlay.querySelector('#os-win-back');
  const startBtn = overlay.querySelector('#os-start-btn');
  const startMenu = overlay.querySelector('#os-start-menu');
  const startExitBtn = overlay.querySelector('#os-start-exit');
  const taskList = overlay.querySelector('#os-task-list');
  const muteBtn = overlay.querySelector('#os-mute-btn');
  const clockEl = overlay.querySelector('#os-clock');
  const exitBtn = overlay.querySelector('#os-exit-btn');
  const notepadTextarea = overlay.querySelector('#notepad-textarea');
  const notepadReset = overlay.querySelector('#notepad-reset');
  const computerBody = overlay.querySelector('#retro-computer-body');

  function fitNote() {
    if (!notepadTextarea.clientWidth) return;
    notepadTextarea.style.height = 'auto';
    notepadTextarea.style.height = (notepadTextarea.scrollHeight + notepadTextarea.offsetHeight - notepadTextarea.clientHeight) + 'px';
  }
  notepadTextarea.addEventListener('input', fitNote);
  let noteWidth = 0;
  const noteResize = new ResizeObserver(() => {
    const width = notepadTextarea.clientWidth;
    if (width !== noteWidth) { noteWidth = width; fitNote(); }
  });
  noteResize.observe(notepadTextarea);
  notepadTextarea.value = DEFAULT_NOTE_TEXT;
  notepadReset.addEventListener('click', () => {
    playClick();
    notepadTextarea.value = DEFAULT_NOTE_TEXT;
    fitNote();
  });

  const panes = {
    cake: overlay.querySelector('#pane-cake'),
    photobooth: overlay.querySelector('#pane-photobooth'),
    album: overlay.querySelector('#pane-album'),
    notepad: overlay.querySelector('#pane-notepad'),
    computer: overlay.querySelector('#pane-computer'),
  };

  let isOpen = false;
  let currentApp = null;
  let isMinimized = false;
  let isMaximized = true;
  let welcomeDismissed = false;

  function renderComputerInfo() {
    const photoCount = sharedState.boothPhotos.length;
    const hasCake = Boolean(sharedState.cakeConfig);
    const cakeMsg = sharedState.cakeConfig?.message || '还未制作';
    computerBody.innerHTML = `
      <div class="comp-grid">
        <div class="comp-card win-bevel-out">
          <div class="comp-hero">${PIXEL_ICONS.computer}</div>
          <div>
            <h3>生日桌面 98</h3>
            <p>版本 98.12 · 暖奶油典藏版</p>
            <p>内存：64 MB 鲜奶油内存</p>
            <p>显卡：复古手绘 3D 加速卡</p>
          </div>
        </div>
        <div class="comp-status win-bevel-in">
          <h4>🎂 生日小屋探索进度</h4>
          <ul>
            <li>🎂 生日蛋糕：<strong>${hasCake ? `已完成（${cakeMsg}）` : '等待中 —— 打开蛋糕工坊试试'}</strong></li>
            <li>📸 新拍摄纪念照：<strong>${photoCount}</strong> 张（大头贴 + 蛋糕拍立得）</li>
            <li>🔊 复古合成音效：<strong>${isRetroMuted() ? '已静音' : '已开启'}</strong></li>
          </ul>
          <div class="comp-actions">
            <button type="button" class="win-btn win-btn-primary" data-jump-app="cake">🎂 打开蛋糕工坊</button>
            <button type="button" class="win-btn" data-jump-app="album">🎞️ 打开胶片相册</button>
          </div>
        </div>
      </div>
    `;
    computerBody.querySelectorAll('[data-jump-app]').forEach(btn => {
      btn.addEventListener('click', () => openApp(btn.dataset.jumpApp));
    });
  }

  function updateExitButtonHighlight() {
    if (sharedState.cakePendingDelivery) {
      exitBtn.textContent = '🎂 Leave & See Cake';
      exitBtn.classList.add('highlight');
    } else {
      exitBtn.textContent = '🚪 Leave PC';
      exitBtn.classList.remove('highlight');
    }
  }

  function updateTaskbar() {
    taskList.innerHTML = '';
    if (!currentApp) return;
    const meta = APP_META[currentApp];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'win-btn os-task-btn' + (isMinimized ? '' : ' active');
    btn.innerHTML = `<span class="os-task-ico">${meta.icon}</span><span>${meta.short}</span>`;
    btn.addEventListener('click', () => {
      playClick();
      if (isMinimized) {
        isMinimized = false;
        winEl.hidden = false;
        welcomeCard.hidden = true;
      } else {
        isMinimized = true;
        winEl.hidden = true;
        welcomeCard.hidden = welcomeDismissed;
      }
      updateTaskbar();
    });
    taskList.appendChild(btn);
  }

  function setStartMenuOpen(open) {
    startMenu.hidden = !open;
    startBtn.classList.toggle('active', open);
    startBtn.setAttribute('aria-expanded', String(open));
  }

  function saveCakePolaroidToAlbum(cake) {
    if (!cake?.polaroidDataUrl) return;
    const now = new Date();
    const dateStr = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;
    const caption = cake.message?.trim() ? `🎂 ${cake.message.trim()}` : '🎂 Handmade Birthday Cake';
    const entry = {
      id: 'cake-polaroid-' + Date.now(),
      src: cake.polaroidDataUrl,
      caption,
      date: dateStr,
      isCakePolaroid: true,
    };
    // Keep latest cake polaroid at top without cluttering duplicates
    sharedState.boothPhotos = [
      entry,
      ...sharedState.boothPhotos.filter(p => !p.isCakePolaroid),
    ];
  }

  const apps = {
    photobooth: createPhotoBoothApp({
      container: panes.photobooth,
      sharedState,
      onPhotoAdded: () => {},
    }),
    album: createAlbumApp({
      container: panes.album,
      sharedState,
    }),
    cake: createCakeMakerApp({
      container: panes.cake,
      sharedState,
      onCakeFinished: finalCake => {
        sharedState.cakeConfig = finalCake;
        sharedState.cakePendingDelivery = true;
        saveCakePolaroidToAlbum(finalCake);
        updateExitButtonHighlight();
      },
      onExitToCake: () => close(),
      onBackToDesktop: () => closeCurrentApp(),
    }),
    notepad: { onOpen() { requestAnimationFrame(fitNote); }, onClose() {} },
    computer: {
      onOpen() {
        renderComputerInfo();
      },
      onClose() {},
    },
  };

  function updateClock() {
    const now = new Date();
    clockEl.textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  }
  updateClock();
  setInterval(updateClock, 30000);

  function closeCurrentApp(silent = false) {
    if (currentApp) {
      apps[currentApp]?.onClose?.();
      panes[currentApp].hidden = true;
      currentApp = null;
      if (!silent) playWindowClose();
    }
    isMinimized = false;
    winEl.hidden = true;
    winEl.classList.remove('immersive-darkroom');
    welcomeCard.hidden = welcomeDismissed;
    overlay.querySelectorAll('.os-icon-btn').forEach(b => b.classList.remove('selected'));
    updateTaskbar();
  }

  function openApp(appId) {
    if (!apps[appId]) return;
    setStartMenuOpen(false);

    if (currentApp === appId && isMinimized) {
      isMinimized = false;
      winEl.hidden = false;
      welcomeCard.hidden = true;
      playClick();
      updateTaskbar();
      return;
    }

    if (currentApp && currentApp !== appId) {
      apps[currentApp]?.onClose?.();
      panes[currentApp].hidden = true;
    }

    currentApp = appId;
    isMinimized = false;
    const meta = APP_META[appId];
    winIcon.innerHTML = meta.icon;
    winTitle.textContent = meta.title;
    menuHint.textContent = meta.menuHint;
    welcomeCard.hidden = true;
    winEl.hidden = false;
    winEl.classList.toggle('maximized', isMaximized);
    winEl.classList.toggle('immersive-darkroom', appId === 'album');
    panes[appId].hidden = false;
    overlay.querySelectorAll('.os-icon-btn').forEach(b => {
      b.classList.toggle('selected', b.dataset.app === appId);
    });
    playWindowOpen();
    apps[appId].onOpen?.();
    updateTaskbar();
  }

  // Bind all app launchers (desktop icons, welcome CTA, start menu)
  overlay.querySelectorAll('[data-app]').forEach(btn => {
    btn.addEventListener('click', () => {
      openApp(btn.dataset.app);
    });
  });

  welcomeHideBtn.addEventListener('click', () => {
    playClick();
    welcomeDismissed = true;
    welcomeCard.hidden = true;
  });

  winClose.addEventListener('click', () => closeCurrentApp(false));
  winBack.addEventListener('click', () => closeCurrentApp(false));

  winMin.addEventListener('click', () => {
    if (!currentApp) return;
    playClick();
    isMinimized = true;
    winEl.hidden = true;
    welcomeCard.hidden = welcomeDismissed;
    updateTaskbar();
  });

  winMax.addEventListener('click', () => {
    playClick();
    isMaximized = !isMaximized;
    winEl.classList.toggle('maximized', isMaximized);
    if (isMaximized) {
      winEl.style.left = '';
      winEl.style.top = '';
    }
  });

  // Draggable window titlebar when not maximized (desktop)
  let draggingWin = false;
  let dragOffsetX = 0;
  let dragOffsetY = 0;
  winBar.addEventListener('pointerdown', e => {
    if (e.target.closest('button') || isMaximized || window.innerWidth <= 760) return;
    draggingWin = true;
    const rect = winEl.getBoundingClientRect();
    const areaRect = desktopArea.getBoundingClientRect();
    dragOffsetX = e.clientX - rect.left;
    dragOffsetY = e.clientY - rect.top;
    winEl.style.left = `${rect.left - areaRect.left}px`;
    winEl.style.top = `${rect.top - areaRect.top}px`;
    winBar.setPointerCapture?.(e.pointerId);
  });
  winBar.addEventListener('pointermove', e => {
    if (!draggingWin) return;
    const areaRect = desktopArea.getBoundingClientRect();
    const maxX = Math.max(0, areaRect.width - winEl.offsetWidth);
    const maxY = Math.max(0, areaRect.height - winEl.offsetHeight);
    const nx = Math.max(0, Math.min(maxX, e.clientX - areaRect.left - dragOffsetX));
    const ny = Math.max(0, Math.min(maxY, e.clientY - areaRect.top - dragOffsetY));
    winEl.style.left = `${nx}px`;
    winEl.style.top = `${ny}px`;
  });
  winBar.addEventListener('pointerup', () => {
    draggingWin = false;
  });

  startBtn.addEventListener('click', e => {
    e.stopPropagation();
    playClick();
    setStartMenuOpen(startMenu.hidden);
  });

  desktopArea.addEventListener('click', e => {
    if (!startMenu.hidden && !e.target.closest('#os-start-menu') && !e.target.closest('#os-start-btn')) {
      setStartMenuOpen(false);
    }
  });

  muteBtn.addEventListener('click', () => {
    const next = !isRetroMuted();
    setRetroMuted(next);
    sharedState.muted = next;
    muteBtn.textContent = next ? '🔇' : '🔊';
    if (!next) playClick();
  });

  exitBtn.addEventListener('click', () => {
    playClick();
    close();
  });
  startExitBtn.addEventListener('click', () => {
    playClick();
    close();
  });

  window.addEventListener('keydown', e => {
    if (!isOpen || e.key !== 'Escape') return;
    e.preventDefault();
    if (!startMenu.hidden) {
      setStartMenuOpen(false);
    } else if (currentApp && !isMinimized) {
      if (apps[currentApp]?.handleEscape?.()) return;
      closeCurrentApp(false);
    } else {
      close();
    }
  });

  function open() {
    if (isOpen) return;
    isOpen = true;
    overlay.hidden = false;
    setStartMenuOpen(false);
    updateClock();
    updateExitButtonHighlight();
    playBootChime();
    requestAnimationFrame(() => overlay.classList.add('open'));
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    setStartMenuOpen(false);
    closeCurrentApp(true);
    overlay.classList.remove('open');
    const deliveredCake = sharedState.cakePendingDelivery ? sharedState.cakeConfig : null;
    sharedState.cakePendingDelivery = false;
    updateExitButtonHighlight();
    setTimeout(() => {
      if (!isOpen) overlay.hidden = true;
    }, 240);
    onExit?.({ deliveredCake, boothPhotos: [...sharedState.boothPhotos] });
  }

  return {
    open,
    close,
    openApp,
    isOpen: () => isOpen,
    getSharedState: () => sharedState,
  };
}
