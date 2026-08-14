/* ============================================
   كارتا - KARTA - لوظائف البرنامج
   ============================================ */

const state = {
    currentGame: '',
    players: {
        s: 'س',
        l: '١'
    },
    scores: {
        s: 0,
        l: 0
    },
    round: 1,
    history: [],
    isTeams: true,
    settings: {
        trixRounds: 31,
        trixMode: 'standard',
        tricksType: 'complex-single',
        banaklType: 'standard',
        handType: 'normal'
    }
};

const STORAGE_KEY = 'karta_state_v1';
const GAMES_HISTORY_KEY = 'karta_games_history_v1';
const WHATSAPP_NUMBER = '962780471734';
const WHATSAPP_DISPLAY = '00962780471734';

const GAME_TO_NUM = {
    'طرنيب': 1,
    'بناكل': 2,
    'هاند': 3,
    'تريكس': 4
};

const IMAGE_EXT = ['jpg', 'jpeg', 'png', 'webp', 'gif'];
const VIDEO_EXT = ['mp4', 'webm', 'mov'];
const ICON_EXT = ['png', 'jpg', 'jpeg', 'webp', 'ico'];
const ICON_BASE = 'icons/1';

function $(id) { return document.getElementById(id); }

/* ============================================
   إدارة أيقونة التطبيق من مجلد icons
   ============================================ */
function getIconMimeType(url) {
    const ext = url.split('.').pop().toLowerCase();
    const map = {
        ico: 'image/x-icon',
        png: 'image/png',
        jpg: 'image/jpeg',
        jpeg: 'image/jpeg',
        webp: 'image/webp'
    };
    return map[ext] || 'image/png';
}

async function findAppIconUrl() {
    for (const ext of ICON_EXT) {
        const url = `${ICON_BASE}.${ext}`;
        try {
            if (await fileExists(url)) return url;
        } catch (e) {}
    }
    return null;
}

function setHeadIcon(rel, url) {
    let link = document.querySelector(`link[rel="${rel}"]`);
    if (!link) {
        link = document.createElement('link');
        link.rel = rel;
        document.head.appendChild(link);
    }
    link.href = url;
    if (rel === 'icon') {
        link.type = getIconMimeType(url);
    }
}

function updateManifestIcons(iconUrl) {
    const manifest = {
        name: 'كارتا - تسجيل نقاط ألعاب الورق',
        short_name: 'كارتا',
        description: 'تطبيق متكامل لتسجيل نقاط ألعاب الورق الشهيرة',
        start_url: './index.html',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#0d1b2a',
        theme_color: '#0d1b2a',
        lang: 'ar',
        dir: 'rtl',
        icons: [
            {
                src: iconUrl,
                sizes: '192x192',
                type: getIconMimeType(iconUrl),
                purpose: 'any'
            },
            {
                src: iconUrl,
                sizes: '512x512',
                type: getIconMimeType(iconUrl),
                purpose: 'any maskable'
            }
        ]
    };

    const blob = new Blob([JSON.stringify(manifest)], { type: 'application/json' });
    const blobUrl = URL.createObjectURL(blob);
    const link = document.querySelector('link[rel="manifest"]');
    if (link) link.href = blobUrl;
}

function showAppIconInUI(iconUrl) {
    const appIcon = $('appIcon');
    const aboutIcon = $('aboutAppIcon');
    const logoContainer = document.querySelector('.logo-container');
    const aboutWrap = document.querySelector('.about-logo-wrap');

    const applyIcon = (img) => {
        if (!img) return;
        img.src = iconUrl;
        img.hidden = false;
    };

    applyIcon(appIcon);
    applyIcon(aboutIcon);

    if (logoContainer) logoContainer.classList.add('has-app-icon');
    if (aboutWrap) aboutWrap.classList.add('has-app-icon');
}

async function initAppIcon() {
    const iconUrl = await findAppIconUrl();
    if (!iconUrl) return;

    setHeadIcon('icon', iconUrl);
    setHeadIcon('apple-touch-icon', iconUrl);
    updateManifestIcons(iconUrl);
    showAppIconInUI(iconUrl);
}

/* ============================================
   إدارة الخلفيات من مجلد backgrounds
   ============================================ */
let currentBgVideo = null;

function clearBackground() {
    const img = $('dynamicBgImage');
    const video = $('dynamicBgVideo');
    const bg = $('dynamicBg');

    if (img) {
        img.style.display = 'none';
        img.removeAttribute('src');
    }
    if (video) {
        video.style.display = 'none';
        video.pause();
        video.removeAttribute('src');
        video.load();
    }
    if (bg) {
        bg.classList.remove('active');
    }
    currentBgVideo = null;
}

function fileExists(url) {
    return new Promise((resolve) => {
        const xhr = new XMLHttpRequest();
        xhr.open('HEAD', url, true);
        xhr.onreadystatechange = function () {
            if (xhr.readyState === 4) {
                resolve(xhr.status !== 404);
            }
        };
        xhr.onerror = function () { resolve(false); };
        xhr.send();
    });
}

async function setGameBackground(gameName) {
    clearBackground();
    const num = GAME_TO_NUM[gameName];
    if (!num) return;

    const bg = $('dynamicBg');
    const img = $('dynamicBgImage');
    const video = $('dynamicBgVideo');

    for (const ext of VIDEO_EXT) {
        const url = `backgrounds/${num}.${ext}`;
        try {
            const exists = await fileExists(url);
            if (exists) {
                video.src = url;
                video.style.display = 'block';
                video.play().catch(() => {});
                bg.classList.add('active');
                currentBgVideo = video;
                return;
            }
        } catch (e) {}
    }

    for (const ext of IMAGE_EXT) {
        const url = `backgrounds/${num}.${ext}`;
        try {
            const exists = await fileExists(url);
            if (exists) {
                img.onload = () => {
                    img.style.display = 'block';
                    bg.classList.add('active');
                };
                img.src = url;
                return;
            }
        } catch (e) {}
    }
}

/* ============================================
   الواتساب والدعم الفني
   ============================================ */
function openWhatsApp() {
    const msg = encodeURIComponent('مرحباً، أريد المساعدة بخصوص تطبيق كارتا');
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, '_blank');
}

/* ============================================
   قائمة الصفحة الرئيسية
   ============================================ */
function toggleHomeMenu() {
    $('homeMenu').classList.toggle('open');
    $('homeMenuOverlay').classList.toggle('open');
}

function closeHomeMenu() {
    $('homeMenu').classList.remove('open');
    $('homeMenuOverlay').classList.remove('open');
}

function showAbout() {
    closeHomeMenu();
    $('aboutModal').classList.add('open');
}

function closeAboutModal() {
    $('aboutModal').classList.remove('open');
}

/* ============================================
   سجل الألعاب السابقة
   ============================================ */
function getGamesHistory() {
    try {
        const saved = localStorage.getItem(GAMES_HISTORY_KEY);
        return saved ? JSON.parse(saved) : [];
    } catch (e) {
        return [];
    }
}

function saveGamesHistory(list) {
    try {
        localStorage.setItem(GAMES_HISTORY_KEY, JSON.stringify(list));
    } catch (e) {}
}

function saveCompletedGame() {
    if (!state.currentGame || (state.history.length === 0 && state.scores.s === 0 && state.scores.l === 0)) {
        return;
    }

    const record = {
        id: Date.now(),
        game: state.currentGame,
        players: { ...state.players },
        scores: { ...state.scores },
        roundsTotal: state.round - 1,
        settings: { ...state.settings },
        isTeams: state.isTeams,
        endedAt: Date.now(),
        desc: getSettingsDescription(state.currentGame),
        winner: state.scores.s >= state.scores.l ? { name: state.players.s, score: state.scores.s, side: 's' } : { name: state.players.l, score: state.scores.l, side: 'l' }
    };

    const list = getGamesHistory();
    list.unshift(record);
    if (list.length > 100) list.length = 100;
    saveGamesHistory(list);
}

function openGamesHistory() {
    closeHomeMenu();
    renderGamesHistory();
    $('gamesHistoryModal').classList.add('open');
}

function closeGamesHistoryModal() {
    $('gamesHistoryModal').classList.remove('open');
}

function renderGamesHistory() {
    const list = getGamesHistory();
    const container = $('historyGamesList');

    if (!list.length) {
        container.innerHTML = '<p class="empty-history">لا توجد ألعاب سابقة حتى الآن</p>';
        return;
    }

    container.innerHTML = list.map(item => {
        const suitMap = { 'طرنيب': '♠', 'بناكل': '♣', 'هاند': '♥', 'تريكس': '♦' };
        const suit = suitMap[item.game] || '🎴';
        const date = new Date(item.endedAt);
        const dateStr = `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()} - ${String(date.getHours()).padStart(2,'0')}:${String(date.getMinutes()).padStart(2,'0')}`;

        return `
            <div class="game-history-item">
                <div class="gh-head">
                    <div class="gh-game">
                        <span class="gh-suit">${suit}</span>
                        <div>
                            <strong>${item.game}</strong>
                            <small>${item.desc.replace(/^\[|\]$/g, '')}</small>
                        </div>
                    </div>
                    <span class="gh-date">${dateStr}</span>
                </div>
                <div class="gh-scores">
                    <div class="gh-score ${item.winner.side === 's' ? 'gh-winner' : ''}">
                        <span class="gh-name">${item.players.s}</span>
                        <span class="gh-points">${item.scores.s}</span>
                    </div>
                    <div class="gh-vs">VS</div>
                    <div class="gh-score ${item.winner.side === 'l' ? 'gh-winner' : ''}">
                        <span class="gh-name">${item.players.l}</span>
                        <span class="gh-points">${item.scores.l}</span>
                    </div>
                </div>
                <div class="gh-foot">
                    <span class="gh-rounds">${item.roundsTotal} جولة</span>
                    <span class="gh-winner-badge">🏆 ${item.winner.name}</span>
                </div>
            </div>
        `;
    }).join('');
}

function clearGamesHistory() {
    const list = getGamesHistory();
    if (!list.length) {
        showToast('السجل فارغ أصلاً', 'info', 'ℹ️');
        return;
    }

    if (!confirm('هل أنت متأكد من مسح سجل الألعاب بالكامل؟')) return;

    saveGamesHistory([]);
    closeGamesHistoryModal();
    showToast('تم مسح سجل الألعاب', 'success', '🗑️');
    renderGamesHistory();
}

function init() {
    loadFromStorage();
    setupInputs();
    initAppIcon();
}

function setupInputs() {
    document.querySelectorAll('.player-input').forEach(input => {
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') startGame();
        });
    });

    const sInput = $('scoreInputS');
    const lInput = $('scoreInputL');
    if (sInput) sInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') saveScore(); });
    if (lInput) lInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') saveScore(); });
}

/* ============================================
   التنقل بين الصفحات
   ============================================ */
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const target = $(pageId);
    if (target) {
        target.classList.add('active');
        target.style.animation = 'none';
        target.offsetHeight;
        target.style.animation = null;
    }
    window.scrollTo(0, 0);
    saveToStorage();
}

function selectGame(gameName) {
    state.currentGame = gameName;
    state.round = 1;
    state.scores.s = 0;
    state.scores.l = 0;
    state.history = [];
    state.players.s = 'س';
    state.players.l = '١';
    state.isTeams = true;
    state.settings = {
        trixRounds: 31,
        trixMode: 'standard',
        tricksType: 'complex-single',
        banaklType: 'standard',
        handType: 'normal'
    };

    setGameBackground(gameName);
    openGameSettings(gameName);
    saveToStorage();
}

/* ============================================
   إدارة صفحة إعدادات اللعبة
   ============================================ */
function openGameSettings(gameName) {
    $('settingsGameTitle').textContent = `إعدادات ${gameName}`;
    $('settingsGameName').textContent = `إعدادات لعبة ${gameName}`;
    $('settingsSubtitle').textContent = 'اختر الخيارات المناسبة ثم اضغط متابعة';

    const suitMap = { 'طرنيب': '♠', 'بناكل': '♣', 'هاند': '♥', 'تريكس': '♦' };
    $('settingsIcon').textContent = suitMap[gameName] || '♠♥♦♣';

    $('trixRoundsSection').style.display = 'none';
    $('trixModeSection').style.display = 'none';
    $('tricksTypeSection').style.display = 'none';
    $('banaklModeSection').style.display = 'none';
    $('handModeSection').style.display = 'none';

    switch (gameName) {
        case 'طرنيب':
            $('trixRoundsSection').style.display = 'block';
            $('trixModeSection').style.display = 'block';
            resetOptionSelections('#trixRoundsSection .option-btn');
            resetOptionSelections('#trixModeSection .option-btn-wide');
            selectDefaultOption('#trixRoundsSection .option-btn[data-rounds="31"]');
            selectDefaultOption('#trixModeSection .option-btn-wide[data-trix="standard"]');
            $('customRoundsWrap').style.display = 'none';
            break;
        case 'تريكس':
            $('tricksTypeSection').style.display = 'block';
            resetOptionSelections('#tricksTypeSection .option-btn-wide');
            selectDefaultOption('#tricksTypeSection .option-btn-wide[data-tricks="complex-single"]');
            break;
        case 'بناكل':
            $('banaklModeSection').style.display = 'block';
            resetOptionSelections('#banaklModeSection .option-btn-wide');
            selectDefaultOption('#banaklModeSection .option-btn-wide[data-banakl="standard"]');
            break;
        case 'هاند':
            $('handModeSection').style.display = 'block';
            resetOptionSelections('#handModeSection .option-btn-wide');
            selectDefaultOption('#handModeSection .option-btn-wide[data-hand="normal"]');
            break;
    }

    showPage('page-settings');
}

function resetOptionSelections(selector) {
    document.querySelectorAll(selector).forEach(btn => btn.classList.remove('selected'));
}

function selectDefaultOption(selector) {
    const btn = document.querySelector(selector);
    if (btn) btn.classList.add('selected');
}

function selectRounds(btn, rounds) {
    resetOptionSelections('#trixRoundsSection .option-btn');
    btn.classList.add('selected');
    state.settings.trixRounds = rounds;
    $('customRoundsWrap').style.display = 'none';
}

function toggleCustomRounds() {
    resetOptionSelections('#trixRoundsSection .option-btn');
    document.querySelector('#trixRoundsSection .option-btn.option-custom').classList.add('selected');
    $('customRoundsWrap').style.display = 'flex';
    const val = parseInt($('customRoundsInput').value) || 15;
    state.settings.trixRounds = val;
}

function updateCustomRounds() {
    const val = parseInt($('customRoundsInput').value) || 5;
    if (val < 5) $('customRoundsInput').value = 5;
    if (val > 999) $('customRoundsInput').value = 999;
    state.settings.trixRounds = parseInt($('customRoundsInput').value) || 5;
}

function selectTricksType(btn, type) {
    resetOptionSelections('#tricksTypeSection .option-btn-wide');
    btn.classList.add('selected');
    state.settings.tricksType = type;
    if (type === 'complex-team') {
        state.isTeams = true;
    } else {
        state.isTeams = false;
    }
}

function selectBanaklType(btn, type) {
    resetOptionSelections('#banaklModeSection .option-btn-wide');
    btn.classList.add('selected');
    state.settings.banaklType = type;
}

function selectHandType(btn, type) {
    resetOptionSelections('#handModeSection .option-btn-wide');
    btn.classList.add('selected');
    state.settings.handType = type;
}

function selectTrixMode(btn, mode) {
    resetOptionSelections('#trixModeSection .option-btn-wide');
    btn.classList.add('selected');
    state.settings.trixMode = mode;
}

function confirmGameSettings() {
    const gameName = state.currentGame;
    $('currentGameTitle').textContent = gameName;

    const extra = getSettingsDescription(gameName);
    $('registerSubtitle').textContent = `لعبة ${gameName}${extra} - أدخل أسماء اللاعبين`;

    resetPlayersInputs();
    const toggle = $('teamsToggle');
    if (toggle) toggle.checked = state.isTeams;
    updateRegisterFormByGame(gameName);

    showPage('page-register');
    saveToStorage();
    showToast('تم حفظ الإعدادات', 'success', '⚙️');
}

function getSettingsDescription(gameName) {
    switch (gameName) {
        case 'طرنيب':
            const modeNames = { standard: 'قياسي', french: 'فرنسي', baraji: 'براجي' };
            return ` [${state.settings.trixRounds} جولات - ${modeNames[state.settings.trixMode] || ''}]`;
        case 'تريكس':
            const tNames = { 'complex-single': 'كملبس فردي', 'complex-team': 'كملبس شراكة', 'trix-single': 'تريكس فردي' };
            return ` [${tNames[state.settings.tricksType] || ''}]`;
        case 'بناكل':
            const bNames = { standard: 'قياسي', advanced: 'متقدم' };
            return ` [${bNames[state.settings.banaklType] || ''}]`;
        case 'هاند':
            const hNames = { normal: 'عادي', fast: 'سريع' };
            return ` [${hNames[state.settings.handType] || ''}]`;
        default:
            return '';
    }
}

function isFourPlayerGame(game) {
    return ['هاند', 'تريكس', 'بناكل'].includes(game);
}

function updateRegisterFormByGame(game) {
    const teamsWrap = $('teamsToggleWrap');
    const extraGroups = document.querySelectorAll('.player-extra-group');
    const visibleFourPlayers = isFourPlayerGame(game);

    if (teamsWrap) {
        teamsWrap.style.display = visibleFourPlayers ? 'none' : 'flex';
    }

    extraGroups.forEach((group, index) => {
        const show = visibleFourPlayers;
        group.style.display = show ? 'flex' : 'none';
        const input = group.querySelector('.player-input');
        if (input) input.value = '';
        if (show) {
            const label = group.querySelector('.player-label');
            if (label) label.textContent = `اللاعب ${index + 3}`;
        }
    });

    if (visibleFourPlayers) {
        state.isTeams = true;
    } else if (game === 'هاند') {
        state.isTeams = false;
    } else {
        state.isTeams = true;
    }

    updatePlayerLabels();
}

function resetPlayersInputs() {
    ['player1', 'player2', 'player3', 'player4'].forEach((id) => {
        const input = $(id);
        if (input) input.value = '';
    });
    updatePlayerLabels();
}

function updatePlayerLabels() {
    const labels = document.querySelectorAll('.player-label');
    const fourPlayerGame = isFourPlayerGame(state.currentGame);

    if (fourPlayerGame) {
        if (labels[0]) labels[0].textContent = 'اللاعب الأول';
        if (labels[1]) labels[1].textContent = 'اللاعب الثاني';
        if (labels[2]) labels[2].textContent = 'اللاعب الثالث';
        if (labels[3]) labels[3].textContent = 'اللاعب الرابع';
        return;
    }

    if (!state.isTeams) {
        if (labels[0]) labels[0].textContent = 'اللاعب الأول';
        if (labels[1]) labels[1].textContent = 'اللاعب الثاني';
    } else {
        if (labels[0]) labels[0].textContent = 'الفريق الأول (س)';
        if (labels[1]) labels[1].textContent = 'الفريق الثاني (١)';
    }
}

function toggleTeams() {
    const toggle = $('teamsToggle');
    state.isTeams = toggle ? toggle.checked : true;
    updatePlayerLabels();
}

function goToHome() {
    clearBackground();
    showPage('page-home');
    closeGameMenu();
}

function backToSettings() {
    if (state.currentGame) {
        openGameSettings(state.currentGame);
    } else {
        goToHome();
    }
}

/* ============================================
   بدء اللعبة
   ============================================ */
function startGame() {
    const p1Val = $('player1')?.value.trim() || '';
    const p2Val = $('player2')?.value.trim() || '';
    const p3Val = $('player3')?.value.trim() || '';
    const p4Val = $('player4')?.value.trim() || '';

    if (isFourPlayerGame(state.currentGame)) {
        const teamS = [p1Val, p2Val].filter(Boolean).join(' / ') || 'الفريق الأول';
        const teamL = [p3Val, p4Val].filter(Boolean).join(' / ') || 'الفريق الثاني';
        state.players.s = teamS;
        state.players.l = teamL;
    } else if (state.isTeams) {
        state.players.s = p1Val || 'س';
        state.players.l = p2Val || '١';
    } else {
        state.players.s = p1Val || 'لاعب 1';
        state.players.l = p2Val || 'لاعب 2';
    }

    state.scores.s = 0;
    state.scores.l = 0;
    state.round = 1;
    state.history = [];

    setGameBackground(state.currentGame);
    applyGameData();
    renderHistory();
    showPage('page-game');
    saveToStorage();
    showToast(`بدأت لعبة ${state.currentGame}! بالتوفيق`, 'success', '🎮');
}

function applyGameData() {
    $('gameTitleLive').textContent = state.currentGame;
    $('roundCounter').textContent = `الجولة ${state.round}`;
    const badge = $('settingsBadge');
    if (badge && state.currentGame) {
        const desc = getSettingsDescription(state.currentGame);
        badge.textContent = desc.replace(/^\[|\]$/g, '').replace(/^\s+/, '');
        badge.style.display = badge.textContent.trim() ? 'inline-block' : 'none';
    }
    $('teamSName').textContent = state.players.s;
    $('teamLName').textContent = state.players.l;
    $('inputTeamSName').textContent = state.players.s;
    $('inputTeamLName').textContent = state.players.l;
    updateScoreDisplay();
}

/* ============================================
   النقاط
   ============================================ */
function updateScoreDisplay() {
    const sEl = $('scoreS');
    const lEl = $('scoreL');

    sEl.textContent = state.scores.s;
    lEl.textContent = state.scores.l;

    sEl.classList.toggle('negative', state.scores.s < 0);
    lEl.classList.toggle('negative', state.scores.l < 0);
}

function bumpScore(team) {
    const el = team === 'S' ? $('scoreS') : $('scoreL');
    if (!el) return;
    el.classList.remove('bump');
    void el.offsetWidth;
    el.classList.add('bump');
    setTimeout(() => el.classList.remove('bump'), 500);
}

function highlightTeam(team) {
    const el = team === 'S' ? $('teamSCard') : $('teamLCard');
    if (!el) return;
    el.classList.remove('highlight');
    void el.offsetWidth;
    el.classList.add('highlight');
    setTimeout(() => el.classList.remove('highlight'), 1200);
}

function openScoreModal() {
    $('scoreInputS').value = 0;
    $('scoreInputL').value = 0;
    $('modalRoundLabel').textContent = `الجولة ${state.round}`;
    $('scoreModal').classList.add('open');
    setTimeout(() => $('scoreInputS')?.focus(), 250);
}

function closeScoreModal() {
    $('scoreModal').classList.remove('open');
}

function stepScore(team, step) {
    const input = team === 'S' ? $('scoreInputS') : $('scoreInputL');
    if (!input) return;
    let val = parseInt(input.value) || 0;
    val += step;
    input.value = val;
    input.dispatchEvent(new Event('change'));
    pulseInput(input);
}

function setQuickScore(team, value) {
    const input = team === 'S' ? $('scoreInputS') : $('scoreInputL');
    if (!input) return;
    let current = parseInt(input.value) || 0;
    input.value = current + value;
    input.dispatchEvent(new Event('change'));
    pulseInput(input);
}

function pulseInput(input) {
    if (!input) return;
    input.style.transform = 'scale(1.08)';
    input.style.transition = 'transform 0.2s';
    setTimeout(() => {
        input.style.transform = 'scale(1)';
    }, 180);
}

function saveScore() {
    const sVal = parseInt($('scoreInputS').value) || 0;
    const lVal = parseInt($('scoreInputL').value) || 0;

    if (sVal === 0 && lVal === 0) {
        showToast('الرجاء إدخال نقاط أولاً', 'info', '⚠️');
        return;
    }

    const oldS = state.scores.s;
    const oldL = state.scores.l;

    state.scores.s += sVal;
    state.scores.l += lVal;

    state.history.push({
        round: state.round,
        s: sVal,
        l: lVal,
        totalS: state.scores.s,
        totalL: state.scores.l,
        timestamp: Date.now()
    });

    state.round++;
    $('roundCounter').textContent = `الجولة ${state.round}`;
    $('modalRoundLabel').textContent = `الجولة ${state.round}`;

    updateScoreDisplay();
    bumpScore('S');
    bumpScore('L');

    if (sVal > lVal) highlightTeam('S');
    else if (lVal > sVal) highlightTeam('L');

    renderHistory();
    saveToStorage();

    const sDelta = sVal > 0 ? `+${sVal}` : sVal;
    const lDelta = lVal > 0 ? `+${lVal}` : lVal;
    showToast(`تم حفظ الجولة ${state.round - 1}: ${state.players.s} ${sDelta} • ${state.players.l} ${lDelta}`, 'success', '✅');

    closeScoreModal();
    checkWinner();
}

/* ============================================
   سجل الجولات
   ============================================ */
function renderHistory() {
    const list = $('historyList');
    if (!state.history.length) {
        list.innerHTML = '<p class="empty-history">لا توجد جولات مسجلة بعد</p>';
        return;
    }

    list.innerHTML = state.history.map((item, index) => {
        const sSign = item.s > 0 ? '+' : '';
        const lSign = item.l > 0 ? '+' : '';
        return `
            <div class="history-item">
                <span class="history-round">ج.${item.round}</span>
                <div class="history-scores">
                    <span class="history-score-s">${sSign}${item.s}</span>
                    <span class="history-vs">|</span>
                    <span class="history-score-l">${lSign}${item.l}</span>
                </div>
                <button class="history-delete" onclick="deleteHistoryItem(${index})" title="حذف">✕</button>
            </div>
        `;
    }).join('');
}

function deleteHistoryItem(index) {
    if (index < 0 || index >= state.history.length) return;
    const item = state.history[index];

    if (!confirm(`هل تريد حذف الجولة ${item.round}؟\nسيتم خصم نقاطها من المجموع.`)) return;

    state.scores.s -= item.s;
    state.scores.l -= item.l;

    state.history.splice(index, 1);

    state.history = state.history.map((h, i) => ({
        ...h,
        round: i + 1
    }));

    state.round = state.history.length + 1;
    $('roundCounter').textContent = `الجولة ${state.round}`;

    updateScoreDisplay();
    renderHistory();
    saveToStorage();
    showToast('تم حذف الجولة', 'info', '🗑️');
}

function clearHistory() {
    if (!state.history.length) return;
    if (!confirm('هل أنت متأكد من مسح سجل الجولات؟\nسيتم إعادة النقاط للصفر.')) return;

    state.history = [];
    state.scores.s = 0;
    state.scores.l = 0;
    state.round = 1;
    $('roundCounter').textContent = `الجولة ${state.round}`;
    updateScoreDisplay();
    renderHistory();
    saveToStorage();
    showToast('تم مسح السجل وإعادة النقاط', 'success', '🧹');
}

function toggleHistoryPanel() {
    $('historyPanel').classList.toggle('hidden');
    closeGameMenu();
}

/* ============================================
   قائمة اللعبة
   ============================================ */
function toggleGameMenu() {
    $('gameMenu').classList.toggle('open');
    $('gameMenuOverlay').classList.toggle('open');
}

function closeGameMenu() {
    $('gameMenu').classList.remove('open');
    $('gameMenuOverlay').classList.remove('open');
}

function editPlayers() {
    if (isFourPlayerGame(state.currentGame)) {
        const teamSNames = (state.players.s || '').split('/').map(n => n.trim()).filter(Boolean);
        const teamLNames = (state.players.l || '').split('/').map(n => n.trim()).filter(Boolean);

        const p1 = prompt('اسم اللاعب الأول:', teamSNames[0] || '');
        if (p1 === null) return;
        const p2 = prompt('اسم اللاعب الثاني:', teamSNames[1] || '');
        if (p2 === null) return;
        const p3 = prompt('اسم اللاعب الثالث:', teamLNames[0] || '');
        if (p3 === null) return;
        const p4 = prompt('اسم اللاعب الرابع:', teamLNames[1] || '');
        if (p4 === null) return;

        const groupS = [p1.trim(), p2.trim()].filter(Boolean).join(' / ') || 'الفريق الأول';
        const groupL = [p3.trim(), p4.trim()].filter(Boolean).join(' / ') || 'الفريق الثاني';
        state.players.s = groupS;
        state.players.l = groupL;
    } else {
        const p1 = prompt('اسم اللاعب/الفريق الأول:', state.players.s);
        if (p1 === null) return;
        const p1Tr = p1.trim();
        if (p1Tr) state.players.s = p1Tr;

        const p2 = prompt('اسم اللاعب/الفريق الثاني:', state.players.l);
        if (p2 === null) return;
        const p2Tr = p2.trim();
        if (p2Tr) state.players.l = p2Tr;
    }

    applyGameData();
    saveToStorage();
    closeGameMenu();
    showToast('تم تحديث الأسماء', 'success', '✏️');
}

/* ============================================
   الإنهاء والخروج
   ============================================ */
function resetGame() {
    saveCompletedGame();
    state.scores.s = 0;
    state.scores.l = 0;
    state.round = 1;
    state.history = [];
    saveToStorage();
    closeGameMenu();
    goToHome();
    showToast('تم إنهاء اللعبة والعودة للرئيسية', 'info', '🏠');
}

function resetScoresOnly() {
    state.scores.s = 0;
    state.scores.l = 0;
    state.round = 1;
    state.history = [];
    $('roundCounter').textContent = `الجولة ${state.round}`;
    updateScoreDisplay();
    renderHistory();
    saveToStorage();
    closeGameMenu();
    showToast('تمت إعادة تعيين النقاط', 'success', '🔄');
}

function confirmExit() {
    closeGameMenu();
    if (state.history.length > 0 || state.scores.s !== 0 || state.scores.l !== 0) {
        showConfirm(
            'العودة للرئيسية',
            'هل أنت متأكد من الخروج؟\nسيتم حفظ بيانات اللعبة.',
            () => { goToHome(); }
        );
    } else {
        goToHome();
    }
}

/* ============================================
   الفائز
   ============================================ */
function getWinningTarget() {
    const game = state.currentGame || '';

    if (game === 'طرنيب') {
        return Number(state.settings.trixRounds) || 31;
    }

    if (game === 'تريكس') {
        return state.settings.tricksType === 'complex-team' ? 41 : 31;
    }

    if (game === 'بناكل') {
        return 500;
    }

    if (game === 'هاند') {
        return 150;
    }

    return 500;
}

function checkWinner() {
    const target = getWinningTarget();
    if (state.scores.s >= target || state.scores.l >= target) {
        setTimeout(showWinner, 250);
    }
}

function showWinner() {
    let winner, winnerScore, loserScore, winnerName;
    if (state.scores.s >= state.scores.l) {
        winner = 'S';
        winnerScore = state.scores.s;
        loserScore = state.scores.l;
        winnerName = state.players.s;
    } else {
        winner = 'L';
        winnerScore = state.scores.l;
        loserScore = state.scores.s;
        winnerName = state.players.l;
    }

    const requiredPoints = getWinningTarget();
    const gameName = state.currentGame || 'اللعبة';

    $('winnerTitle').textContent = `🏆 فوز ${gameName}`;
    $('winnerName').textContent = winnerName;
    $('winnerSubtitle').textContent = `${winnerName} وصل إلى هدف الفوز في ${gameName} بنجاح!`;
    $('winnerScoreText').textContent = `حقق ${winnerScore} نقطة من ${requiredPoints} نقطة المطلوبة`;
    $('finalSName').textContent = state.players.s;
    $('finalLName').textContent = state.players.l;
    $('finalSScore').textContent = state.scores.s;
    $('finalLScore').textContent = state.scores.l;

    $('winnerModal').classList.add('open');
    highlightTeam(winner);
}

function closeWinnerAndReset() {
    $('winnerModal').classList.remove('open');
    saveCompletedGame();
    state.scores.s = 0;
    state.scores.l = 0;
    state.round = 1;
    state.history = [];
    $('roundCounter').textContent = `الجولة ${state.round}`;
    updateScoreDisplay();
    renderHistory();
    saveToStorage();
    showToast('لعبة جديدة، بالتوفيق!', 'success', '🎴');
}

/* ============================================
   Modal التأكيد
   ============================================ */
function showConfirm(title, message, onYes) {
    $('confirmTitle').textContent = title || 'تأكيد';
    $('confirmMessage').textContent = message || 'هل أنت متأكد؟';
    const btn = $('confirmYesBtn');
    const newBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(newBtn, btn);
    newBtn.addEventListener('click', () => {
        closeConfirm();
        if (typeof onYes === 'function') onYes();
    });
    $('confirmModal').classList.add('open');
}

function closeConfirm() {
    $('confirmModal').classList.remove('open');
}

/* ============================================
   التوستات
   ============================================ */
function showToast(message, type = 'info', icon = 'ℹ️') {
    const container = $('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <span class="toast-icon">${icon}</span>
        <span>${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('fade-out');
        setTimeout(() => toast.remove(), 400);
    }, 3200);
}

/* ============================================
   التخزين المحلي
   ============================================ */
function saveToStorage() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
}

function loadFromStorage() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (!saved) return;
        const data = JSON.parse(saved);
        Object.assign(state, data);
        showPage('page-home');
    } catch (e) {}
}

/* ============================================
   إغلاق المودالات عند النقر خارجها
   ============================================ */
document.addEventListener('DOMContentLoaded', () => {
    init();

    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                if (overlay.id === 'scoreModal') closeScoreModal();
                if (overlay.id === 'confirmModal') closeConfirm();
                if (overlay.id === 'gameMenuOverlay') closeGameMenu();
                if (overlay.id === 'gamesHistoryModal') closeGamesHistoryModal();
                if (overlay.id === 'aboutModal') closeAboutModal();
            }
        });
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeScoreModal();
            closeConfirm();
            closeGameMenu();
            closeHomeMenu();
            closeGamesHistoryModal();
            closeAboutModal();
            if ($('winnerModal').classList.contains('open')) {
                closeWinnerAndReset();
            }
        }
    });

    document.querySelectorAll('.step-btn').forEach(btn => {
        let pressTimer;
        btn.addEventListener('mousedown', startHold);
        btn.addEventListener('touchstart', startHold, { passive: true });
        btn.addEventListener('mouseup', clearHold);
        btn.addEventListener('mouseleave', clearHold);
        btn.addEventListener('touchend', clearHold);
        btn.addEventListener('touchcancel', clearHold);

        function startHold() {
            let count = 0;
            pressTimer = setInterval(() => {
                count++;
                if (count > 8) {
                    const event = new Event('click');
                    btn.dispatchEvent(event);
                }
            }, 80);
        }
        function clearHold() {
            clearInterval(pressTimer);
        }
    });
});
