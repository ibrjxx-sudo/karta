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

const TRIX_CARD_ROWS = [
    { key: 'شيخ الكبة', weight: -75 },
    { key: 'شيخ الكبة مدبّل', weight: -150 },
    { key: 'بنت', weight: -25 },
    { key: 'بنت مدبّلة', weight: -50 },
    { key: 'ديناري', weight: -10 },
    { key: 'ديناري مدبّل', weight: -20 },
    { key: 'لطشة', weight: 15 }
];

const IMAGE_EXT = ['jpg', 'jpeg', 'png', 'webp', 'gif'];
const VIDEO_EXT = ['mp4', 'webm', 'mov'];
const ICON_EXT = ['png', 'jpg', 'jpeg', 'webp', 'ico'];
const ICON_BASE = 'icons/1';

function $(id) { return document.getElementById(id); }

function withCacheBust(url) {
    if (!url) return url;
    const cleanUrl = url.split('?')[0].split('#')[0];
    const stamp = Date.now() + '-' + Math.random().toString(16).slice(2, 10);
    const separator = cleanUrl.includes('?') ? '&' : '?';
    return `${cleanUrl}${separator}v=${encodeURIComponent(stamp)}`;
}

/* ============================================
   إدارة أيقونة التطبيق من مجلد icons
   ============================================ */
function getIconMimeType(url) {
    const cleanUrl = url.split('?')[0].split('#')[0];
    const ext = cleanUrl.split('.').pop().toLowerCase();
    const map = {
        ico: 'image/x-icon',
        png: 'image/png',
        jpg: 'image/jpeg',
        jpeg: 'image/jpeg',
        webp: 'image/webp'
    };
    return map[ext] || 'image/png';
}

function probeImageUrl(url) {
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(url);
        img.onerror = () => resolve(null);
        img.src = withCacheBust(url);
    });
}

async function findAppIconUrl() {
    for (const ext of ICON_EXT) {
        const url = `${ICON_BASE}.${ext}`;
        try {
            const found = await probeImageUrl(url);
            if (found) return found;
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
    const splashLogo = $('splashLogo');
    const logoContainer = document.querySelector('.logo-container');
    const aboutWrap = document.querySelector('.about-logo-wrap');
    const freshIconUrl = withCacheBust(iconUrl);

    const applyIcon = (img) => {
        if (!img) return;
        img.src = freshIconUrl;
        img.hidden = false;
    };

    applyIcon(appIcon);
    applyIcon(aboutIcon);
    applyIcon(splashLogo);

    if (logoContainer) logoContainer.classList.add('has-app-icon');
    if (aboutWrap) aboutWrap.classList.add('has-app-icon');
}

async function initAppIcon() {
    const iconUrl = await findAppIconUrl();
    if (!iconUrl) return;

    const freshIconUrl = withCacheBust(iconUrl);
    setHeadIcon('icon', freshIconUrl);
    setHeadIcon('apple-touch-icon', freshIconUrl);
    updateManifestIcons(freshIconUrl);
    showAppIconInUI(freshIconUrl);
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

function getAssetCandidates(url) {
    const list = new Set([url]);
    const normalized = url.replace(/\\/g, '/');
    const slashIndex = normalized.lastIndexOf('/');
    const fileName = slashIndex >= 0 ? normalized.slice(slashIndex + 1) : normalized;
    const dotIndex = fileName.lastIndexOf('.');

    if (dotIndex > -1) {
        const baseName = fileName.slice(0, dotIndex);
        const ext = fileName.slice(dotIndex + 1);
        const variants = Array.from(new Set([ext, ext.toLowerCase(), ext.toUpperCase()]));
        const prefixes = Array.from(new Set([baseName, baseName.toLowerCase(), baseName.toUpperCase()]));
        const directory = normalized.slice(0, slashIndex + 1);

        prefixes.forEach(prefix => {
            variants.forEach(extVariant => {
                list.add(`${directory}${prefix}.${extVariant}`);
            });
        });
    }

    return [...list];
}

function fileExists(url) {
    return new Promise(async (resolve) => {
        const candidates = getAssetCandidates(url);

        for (const candidate of candidates) {
            try {
                const head = await fetch(candidate, { method: 'HEAD', cache: 'no-store' });
                if (head.ok) {
                    resolve(true);
                    return;
                }
            } catch (e) {}

            try {
                const data = await fetch(candidate, { cache: 'no-store' });
                if (data.ok) {
                    resolve(true);
                    return;
                }
            } catch (e) {}
        }

        resolve(false);
    });
}

async function setGameBackground(gameName) {
    clearBackground();
    const num = GAME_TO_NUM[gameName];
    if (!num) return;

    const bg = $('dynamicBg');
    const img = $('dynamicBgImage');
    const video = $('dynamicBgVideo');

    const videoUrl = await (async () => {
        for (const ext of VIDEO_EXT) {
            const url = `backgrounds/${num}.${ext}`;
            if (await fileExists(url)) return url;
        }
        return null;
    })();

    if (videoUrl) {
        video.src = withCacheBust(videoUrl);
        video.style.display = 'block';
        video.play().catch(() => {});
        bg.classList.add('active');
        currentBgVideo = video;
        return;
    }

    const imageUrl = await (async () => {
        for (const ext of IMAGE_EXT) {
            const url = `backgrounds/${num}.${ext}`;
            if (await fileExists(url)) return url;
        }
        return null;
    })();

    if (imageUrl) {
        const freshImageUrl = withCacheBust(imageUrl);
        img.onload = () => {
            img.style.display = 'block';
            bg.classList.add('active');
        };
        img.src = freshImageUrl;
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

function toggleRulesMenu() {
    const menu = $('rulesMenu');
    if (!menu) return;
    const isOpen = menu.classList.toggle('open');
    const wrap = menu.closest('.rules-launcher-wrap');
    if (wrap) wrap.classList.toggle('open', isOpen);
    menu.setAttribute('aria-expanded', String(isOpen));
}

function closeRulesMenu() {
    const menu = $('rulesMenu');
    if (!menu) return;
    menu.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
    const wrap = menu.closest('.rules-launcher-wrap');
    if (wrap) wrap.classList.remove('open');
}

function getRulesText(gameName) {
    const rulesMap = {
        'طرنيب': {
            title: 'قوانين لعبة الطرنيب',
            items: [
                'لعبة الطرنيب تُلعب عادةً بأربعة لاعبين على شكل فريقين، وتوزع بطاقات الـ 52 بطاقة بالتساوي بحيث يحصل كل لاعب على 13 بطاقة.',
                'يبدأ اللاعب الذي يملك أقوى بطاقة في الطلّب أو يختار من يفتح أولاً، وبعد ذلك يتناوب اللعب في اتجاه واحد وفق ترتيب الجولات.',
                'اللون الذي يختاره اللاعب باسم الطرنيب (Trump) يكون أقوى من بقية الألوان، لذلك أي بطاقة من نفس اللون المختار تفوز على أي بطاقة من ألوان أخرى حتى لو كانت قيمتها أقل.',
                'في كل شوطة (Trick)، يلعب كل لاعب بطاقة واحدة، فإذا استطاع اللاعب متابعة نفس لون الورقة الأولى يلزم أن يلعب من نفس اللون، وإذا لم يملك هذا اللون في يده فيجوز له اللعب بأي بطاقة.',
                'تُحسم الشوطة بحسب أعلى قيمة في اللون الأول أو أعلى بطاقة من الطرنيب إذا تم استخدامه، وتُسجل الشوطة لصالح صاحب البطاقة الفائزة.',
                'تُحسب النقاط بناءً على نوع البطاقات التي جمعها اللاعب أو الفريق داخل الجولات، مع مراعاة قيمة كل بطاقة بحسب نظام اللعبة المستخدم في التطبيق.',
                'الفوز في الطرنيب يعتمد على التخطيط الجيد، والقدرة على قراءة البطاقات، والحذر من إهدار بطاقات قوية في الوقت الخطأ، لأن كل شوطة مهمة عند الاقتراب من نهاية الجولة.',
                'عندما يصل مجموع النقاط أو عدد الجولات المحدد في الإعدادات إلى الحد المرسوم، تنتهي اللعبة وتُعلن النتيجة النهائية للفريق أو اللاعب الأعلى رصيداً.'
            ]
        },
        'هاند': {
            title: 'قوانين لعبة الهند',
            items: [
                'لعبة الهند تُلعب بعدد من اللاعبين يتراوح عادةً بين شخصين أو أكثر، وتوزع البطاقات بالتساوي إلى جميع اللاعبين وفق نظام الجولة المختارة في التطبيق.',
                'الهدف الأساسي هو جمع أكبر عدد ممكن من النقاط أو الفوز بأكبر عدد من الأشواط خلال الجولة، ويُحسب الأداء بناءً على نوع النقاط أو عدد الجولات التي يحققها اللاعب أو الفريق.',
                'في كل شوطة، يجب أن يلعب اللاعب بطاقة من نفس لون الورقة الأولى إذا كان عنده مثلها، وهذا ما يُعرف بقاعدة متابعة اللون، وإذا لم يوجد لديه نفس اللون فيجوز له أن يلعب أي بطاقة لتجاوز الشوطة أو حفظ نقاطه.',
                'تُسجل النقاط بحسب قيمة البطاقات التي يتم جمعها، وتُحسب الشوطة لصاحب أعلى قيمة أو حسب القاعدة المتفق عليها بين اللاعبين في نفس الجولة.',
                'من المهم أن يراعي اللاعب ترتيب التهديف، فلا يضيع بطاقاته القوية في بداية الجولة قبل أن تثمر، لأن ذلك قد يسبب خسارة شواطٍ لاحقة ويفتح الطريق للفريق المنافس.',
                'عند انتهاء عدد الجولات المحدد في الإعدادات، تُجمع النتائج، ويُعلن الفائز من جمع أعلى رصيد أو من حقق النجاح في أغلب الشواط وحقق استقراراً أكبر في تسجيل النقاط.',
                'قوة لعبة الهند تكمن في التوازن بين الهجوم والدفاع، كما تعتمد على قراءة التوزيعات ومراعاة ما تبقى من بطاقات الخصم قبل اتخاذ القرار النهائي في كل دار.'
            ]
        },
        'تريكس': {
            title: 'قوانين لعبة التريكس',
            items: [
                'تُلعب لعبة التريكس باستخدام بطاقات الـ 52 بطاقة، وتوزع بالتساوي على اللاعبين بحيث يوزع كل لاعب عدد متساوٍ من البطاقات حسب عدد المشاركين في الجولة.',
                'الهدف من اللعبة هو الفوز بالأشواط أو جمع النقاط اللازمة من خلال الاستفادة من بطاقات عالية القيمة، مع الحفاظ على التوازن بين الهجوم والحماية في كل مرحلة من الجولة.',
                'في كل شوطة، تبدأ ورقة أولى، ثم يلتزم باقي اللاعبين باتباع نفس اللون إذا استطاعوا، وإذا لم يستطيعوا فبإمكانهم اللعب بأي بطاقة أخرى حسب ما يراه مناسباً للحفاظ على المركز أو كسر الشوطة.',
                'تُحدد قيمة الشوطة بحسب البطاقة الأعلى في اللون المختار أو بحسب القاعدة المتفق عليها في اللعبة، ويُسجل الفائز بالشوطة نقطة أو أكثر حسب نظام اللعبة الداخلي.',
                'كما في معظم ألعاب الأوراق الترفيهية، يجب أن يكون اللاعب حريصاً على عدم إهدار البطاقات القوية في المراحل الأولى من الجولة، لأن ذلك قد يفتح المجال للفريق المنافس ليجمع الشواط المتتابعة.',
                'تستمر الجولات حتى الوصول إلى عدد محددٍ من الأشواط أو النقاط وفق إعدادات اللعبة، وعند ذلك تُجمع النتائج، ويُعلن الفائز من حصل على أعلى رصيد في نهاية الجولة النهائية.',
                'قواعد التريكس تعتمد على الخبرة في التقدير، والقدرة على التنبؤ ببطاقات الخصم، والاعتماد على الذكاء في اختيار اللحظة المناسبة لإرسال بطاقة قوية أو حفظها لمرحلة أكثر حساسية.'
            ]
        },
        'بناكل': {
            title: 'قوانين لعبة بناكل',
            items: [
                'لعبة بناكل من ألعاب الورق التي تعتمد على التوزيع المتساوي للبطاقات بين اللاعبين، مع الالتزام بأن يحصل كل مشارك على عدد معين من البطاقات وفق عدد اللاعبين في الجلوس.',
                'الهدف من اللعبة هو جمع أكبر عدد من النقاط أو الفوز بأكثر الأشواط في كل جولة، مع المحافظة على التوازن داخل اليد والحد من الأخطاء في استخدام البطاقات عالية القيمة.',
                'بمجرد توزيع البطاقات، يبدأ اللاعب الذي يملك أول بطاقة مناسبة أو من يفتح الجولة في اللعب، ويتبع الباقون قاعدة متابعة اللون إذا كانت لديهم ورقة من نفس اللون، أما إذا لم تكن لديهم، فله الحق في دفع أي بطاقة حسب خطة اللعب.',
                'تُحسب النقاط أو الشواط بحسب القاعدة المتفق عليها في أثناء اللعب، وعادةً ما تعتمد على قيمة البطاقات التي يتم جمعها أو على عدد الأشواط التي يحققها كل لاعب أو فريق.',
                'من أهم ركائز هذه اللعبة هو اتخاذ القرار بحكمة: إذا كانت لديك ورقة قوية، لا تخرجها مبكراً إلا إذا كان هذا هو أفضل خيار؛ لأن احتفاظك ببطاقات قوية قد يمنحك السيطرة في أوقات حاسمة من الجولة.',
                'في نهاية العدد المحدد للجولات أو عند الوصول إلى نقطة الفوز المقررة، تُجمع النتائج وتُعلن النتيجة النهائية، ويُصبح اللاعب أو الفريق الأعلى رصيداً هو الفائز.',
                'لعبة بناكل تمزج بين الحذر والقدرة على التهديد، فهي تعطي قيمة كبيرة للرد الصحيح في الوقت المناسب، ومراعاة حركة الخصم قبل اتخاذ القرار النهائي في كل شوطة.'
            ]
        }
    };

    return rulesMap[gameName] || {
        title: 'قوانين اللعبة',
        items: ['لا توجد قوانين مضافة لهذا الاسم حاليًا.']
    };
}

function openRulesModal(gameName) {
    const rules = getRulesText(gameName);
    const title = $('rulesModalTitle');
    const content = $('rulesContent');

    if (!title || !content) return;

    title.textContent = rules.title;
    content.innerHTML = `
        <h4>${rules.title}</h4>
        <ul>
            ${rules.items.map(item => `<li>${item}</li>`).join('')}
        </ul>
    `;

    closeRulesMenu();
    $('rulesModal').classList.add('open');
}

function closeRulesModal() {
    const modal = $('rulesModal');
    if (modal) modal.classList.remove('open');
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

function refreshCurrentAppAssets() {
    if (document.visibilityState !== 'visible') return;
    initAppIcon();
    const activeGame = state.currentGame || 'طرنيب';
    setGameBackground(activeGame);
}

function startIntroSequence() {
    const splash = $('appSplash');
    const badge = $('welcomeBadge');
    if (!splash) return;

    splash.classList.add('show');
    splash.classList.remove('hide');

    if (badge) {
        badge.classList.remove('show', 'hide');
    }

    window.setTimeout(() => {
        splash.classList.add('hide');
        if (badge) {
            badge.classList.add('show');
            window.setTimeout(() => badge.classList.add('hide'), 1200);
        }
        window.setTimeout(() => {
            splash.style.display = 'none';
            if (badge) {
                window.setTimeout(() => badge.style.display = 'none', 500);
            }
        }, 800);
    }, 2200);
}

function init() {
    loadFromStorage();
    setupInputs();
    initAppIcon();
    setTimeout(() => {
        const defaultBackgroundGame = state.currentGame || 'طرنيب';
        setGameBackground(defaultBackgroundGame);
        startIntroSequence();
    }, 180);
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) refreshCurrentAppAssets();
    });
    setInterval(refreshCurrentAppAssets, 15000);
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
function formatSignedScore(value) {
    const num = Number(value) || 0;
    return `${num > 0 ? '+' : ''}${num}`;
}

function getTrixBreakdown(total) {
    const numericTotal = Number(total) || 0;
    return {
        positive: Math.max(0, numericTotal),
        deduction: Math.max(0, -numericTotal)
    };
}

function updateScoreDisplay() {
    const sEl = $('scoreS');
    const lEl = $('scoreL');

    sEl.textContent = formatSignedScore(state.scores.s);
    lEl.textContent = formatSignedScore(state.scores.l);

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
    if (state.currentGame === 'تريكس') {
        openTrixScoreModal();
        return;
    }

    $('scoreInputS').value = 0;
    $('scoreInputL').value = 0;
    $('modalRoundLabel').textContent = `الجولة ${state.round}`;
    $('scoreModal').classList.add('open');
    setTimeout(() => $('scoreInputS')?.focus(), 250);
}

function openTrixScoreModal() {
    const rowsContainer = $('trixScoreRows');
    if (!rowsContainer) return;

    if (!window.trixRowValues) {
        window.trixRowValues = {};
        TRIX_CARD_ROWS.forEach(row => {
            window.trixRowValues[row.key] = 0;
        });
    }

    const positiveInput = $('trixPositiveInput');
    if (positiveInput) {
        positiveInput.value = 0;
    }

    renderTrixScoreRows();
    updateTrixCalculatedTotal();
    $('modalRoundLabel').textContent = `الجولة ${state.round}`;
    $('trixScoreModal').classList.add('open');
}

function renderTrixScoreRows() {
    const rowsContainer = $('trixScoreRows');
    if (!rowsContainer) return;

    rowsContainer.innerHTML = TRIX_CARD_ROWS.map((row) => {
        const currentValue = Number(window.trixRowValues?.[row.key] || 0);
        return `
            <div class="trix-score-row" data-row="${row.key}">
                <div class="trix-score-stepper">
                    <button class="trix-step-btn trix-plus" type="button" onclick="setTrixRowValue('${row.key}', ${currentValue + 1})">+</button>
                    <input
                        class="trix-score-value-input"
                        type="number"
                        step="1"
                        min="0"
                        value="${currentValue}"
                        aria-label="${row.key}"
                        oninput="setTrixRowValue('${row.key}', this.value)"
                    >
                    <button class="trix-step-btn trix-minus" type="button" onclick="setTrixRowValue('${row.key}', ${currentValue - 1})">−</button>
                </div>
                <span class="trix-score-label">${row.key}</span>
            </div>
        `;
    }).join('');
}

function setTrixRowValue(rowKey, value) {
    if (!window.trixRowValues) {
        window.trixRowValues = {};
    }

    const nextValue = Number(value);
    const safeValue = Number.isFinite(nextValue) ? Math.max(0, nextValue) : 0;
    window.trixRowValues[rowKey] = safeValue;
    renderTrixScoreRows();
    updateTrixCalculatedTotal();
}

function updateTrixCalculatedTotal() {
    const resultLabel = $('trixCalculatedTotal');
    if (!resultLabel) return;

    const positiveBonus = Math.max(0, Number($('trixPositiveInput')?.value || 0));
    const total = TRIX_CARD_ROWS.reduce((sum, row) => {
        const selected = Number(window.trixRowValues?.[row.key] || 0);
        return sum + (selected * row.weight);
    }, 0) + positiveBonus;

    resultLabel.textContent = formatSignedScore(total);
}

function getTrixScoreValueForRow(rowKey, value) {
    const row = TRIX_CARD_ROWS.find(item => item.key === rowKey);
    if (!row) return 0;

    const signedValue = Number(value) || 0;
    return signedValue * row.weight;
}

function closeScoreModal() {
    $('scoreModal').classList.remove('open');
    $('trixScoreModal').classList.remove('open');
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
    if (state.currentGame === 'تريكس') {
        saveTrixScore();
        return;
    }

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

function saveTrixScore(nextStep = false) {
    const positiveBonus = Math.max(0, Number($('trixPositiveInput')?.value || 0));
    const total = TRIX_CARD_ROWS.reduce((sum, row) => {
        const selected = Number(window.trixRowValues?.[row.key] || 0);
        return sum + (selected * row.weight);
    }, 0) + positiveBonus;

    if (total === 0) {
        showToast('اختر بطاقة واحدة على الأقل أو أدخل قيمة مناسبة', 'info', '⚠️');
        return;
    }

    const sVal = total;
    const lVal = 0;

    state.scores.s += sVal;
    state.scores.l += lVal;

    const breakdown = getTrixBreakdown(sVal);

    state.history.push({
        round: state.round,
        s: sVal,
        l: lVal,
        totalS: state.scores.s,
        totalL: state.scores.l,
        positive: breakdown.positive,
        deduction: breakdown.deduction,
        timestamp: Date.now()
    });

    state.round++;
    $('roundCounter').textContent = `الجولة ${state.round}`;
    $('modalRoundLabel').textContent = `الجولة ${state.round}`;

    updateScoreDisplay();
    bumpScore('S');
    renderHistory();
    saveToStorage();
    showToast(`تم حفظ نقطة التريكس: ${formatSignedScore(sVal)} • نقاط موجبة: ${breakdown.positive} • نقاط خصم: ${breakdown.deduction}`, 'success', '✅');

    if (window.trixRowValues) {
        Object.keys(window.trixRowValues).forEach((key) => {
            window.trixRowValues[key] = 0;
        });
    }
    const positiveInput = $('trixPositiveInput');
    if (positiveInput) {
        positiveInput.value = 0;
    }
    renderTrixScoreRows();
    updateTrixCalculatedTotal();

    if (nextStep) {
        openTrixScoreModal();
        return;
    }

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

    if (state.currentGame === 'تريكس') {
        if (state.scores.s !== 0 || state.scores.l !== 0) {
            setTimeout(showWinner, 250);
        }
        return;
    }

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

    if (state.currentGame === 'تريكس') {
        $('winnerTitle').textContent = '🏆 فائز الجولة';
        $('winnerName').textContent = winnerName;
        $('winnerSubtitle').textContent = `${winnerName} سيطر على الجولة الحالية وحقق أعلى مجموع نقاط!`;
        $('winnerScoreText').textContent = `نهاية الجولة: ${winnerName} ${formatSignedScore(winnerScore)} نقطة • ${loserScore >= 0 ? '+' : ''}${loserScore} نقطة`;
    } else {
        $('winnerTitle').textContent = `🏆 فوز ${gameName}`;
        $('winnerName').textContent = winnerName;
        $('winnerSubtitle').textContent = `${winnerName} وصل إلى هدف الفوز في ${gameName} بنجاح!`;
        $('winnerScoreText').textContent = `حقق ${winnerScore} نقطة من ${requiredPoints} نقطة المطلوبة`;
    }

    $('finalSName').textContent = state.players.s;
    $('finalLName').textContent = state.players.l;
    $('finalSScore').textContent = formatSignedScore(state.scores.s);
    $('finalLScore').textContent = formatSignedScore(state.scores.l);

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
                if (overlay.id === 'rulesModal') closeRulesModal();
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
            closeRulesModal();
            closeRulesMenu();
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
