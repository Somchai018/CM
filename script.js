
/* ==================================================
   CHRISTMAS MIRACLE 2026 V3.0
   Interactive Hologram Christmas Tree
   ================================================== */


// ==================================================
// 01. ตัวแปรพื้นฐาน
// ==================================================

const $ = id => document.getElementById(id);

const c = $('scene');
const ctx = c.getContext('2d');

const rand = Math.random;

let W, H, dpr;

let angle = 0;
let zoom = 1;
let burst = 0;
let burstTarget = 0;

let drag = false;
let lastX = 0;


// ==================================================
// 02. ระบบธีมทั้งหมด 8 รูปแบบ
// ==================================================

const themes = [
    ['#53f6ad', '#ffe3a0'],
    ['#ffc85a', '#fff3c7'],
    ['#6edbff', '#e7faff'],
    ['#b58aff', '#ffb9e9'],
    ['#ff7b92', '#f9ddff'],
    ['#ff334f', '#ffd38a'],
    ['#cbd5e1', '#ffffff'],
    ['#52ffbf', '#ff80db']
];

const themeData = [
    {
        name: 'Emerald Christmas',
        background: '#030b10',
        glow: '#123b30',
        snow: '#d9fff0'
    },
    {
        name: 'Royal Gold',
        background: '#171005',
        glow: '#634b13',
        snow: '#fff3c7'
    },
    {
        name: 'Frozen Night',
        background: '#031325',
        glow: '#164b80',
        snow: '#d9f5ff'
    },
    {
        name: 'Galaxy Christmas',
        background: '#130821',
        glow: '#502879',
        snow: '#ead5ff'
    },
    {
        name: 'Candy Christmas',
        background: '#230b18',
        glow: '#762b51',
        snow: '#ffd5ed'
    },
    {
        name: 'Crimson Night',
        background: '#200508',
        glow: '#7d1825',
        snow: '#ffe0e0'
    },
    {
        name: 'Silver Moon',
        background: '#10151f',
        glow: '#495c75',
        snow: '#ffffff'
    },
    {
        name: 'Rainbow Miracle',
        background: '#08091b',
        glow: '#382b75',
        snow: '#e8e0ff'
    }
];


// ==================================================
// 03. ระบบบันทึกข้อมูล LocalStorage
// ==================================================

let save = {
    total: 0,
    unlocked: [0],
    theme: 0
};

try {

    Object.assign(
        save,
        JSON.parse(
            localStorage.getItem('christmas-miracle') || '{}'
        )
    );

} catch (error) {

    console.warn('ไม่สามารถโหลดข้อมูลได้', error);

}


// เปิดให้ใช้งานได้ทุกธีม
save.unlocked = themes.map((_, index) => index);


// ตรวจสอบธีมที่บันทึกไว้
if (
    !Number.isInteger(save.theme) ||
    !themeData[save.theme]
) {
    save.theme = 0;
}


// ตรวจสอบจำนวนของขวัญ
if (
    !Number.isInteger(save.total) ||
    save.total < 0
) {
    save.total = 0;
}


// ฟังก์ชันบันทึกข้อมูล
function persist() {

    try {

        localStorage.setItem(
            'christmas-miracle',
            JSON.stringify(save)
        );

    } catch (error) {

        console.warn('ไม่สามารถบันทึกข้อมูลได้', error);

    }

    $('total').textContent =
        String(save.total).padStart(2, '0');

}

persist();


// ==============================================
// ภารกิจรายวันและรางวัลต่อเนื่อง
// ==============================================

let dailyState = {
    date: '',
    streak: 0,
    progress: 0,
    completed: false
};

try {
    dailyState = Object.assign(
        dailyState,
        JSON.parse(localStorage.getItem('christmas-daily') || '{}')
    );
} catch (error) {
    console.warn('ไม่สามารถโหลดภารกิจรายวันได้', error);
}

function updateDailyStatus(giftOpened = false) {
    const today = new Date().toISOString().slice(0, 10);

    if (dailyState.date !== today) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayKey = yesterday.toISOString().slice(0, 10);

        dailyState.streak =
            dailyState.date === yesterdayKey ?
                dailyState.streak :
                0;
        dailyState.date = today;
        dailyState.progress = 0;
        dailyState.completed = false;
    }

    if (giftOpened) {
        dailyState.progress = Math.min(3, dailyState.progress + 1);
        if (dailyState.progress === 3 && !dailyState.completed) {
            dailyState.completed = true;
            dailyState.streak++;
        }
    }

    try {
        localStorage.setItem('christmas-daily', JSON.stringify(dailyState));
    } catch (error) {
        console.warn('ไม่สามารถบันทึกภารกิจรายวันได้', error);
    }

    const status = $('dailyStatus');
    if (status) {
        status.textContent =
            `DAY ${Math.max(1, dailyState.streak)} · ${dailyState.progress}/3`;
    }
}

updateDailyStatus();

// ==============================================
// ภารกิจรายวัน, สมุดสะสม และระบบแต่งต้นไม้
// ==============================================

const albumCatalog = [
    { id: 'star', name: 'Golden Star', icon: '⭐', rarity: 'RARE', points: 20 },
    { id: 'bell', name: 'Silver Bell', icon: '🔔', rarity: 'COMMON', points: 10 },
    { id: 'gift', name: 'Magic Gift', icon: '🎁', rarity: 'RARE', points: 20 },
    { id: 'reindeer', name: 'Tiny Reindeer', icon: '🦌', rarity: 'EPIC', points: 35 },
    { id: 'snowman', name: 'Snow Friend', icon: '⛄', rarity: 'COMMON', points: 10 },
    { id: 'candy', name: 'Candy Cane', icon: '🍬', rarity: 'RARE', points: 20 },
    { id: 'santa', name: 'Santa Key', icon: '🎅', rarity: 'LEGENDARY', points: 50 },
    { id: 'sled', name: 'Flying Sled', icon: '🛷', rarity: 'EPIC', points: 35 },
    { id: 'sock', name: 'Warm Sock', icon: '🧦', rarity: 'COMMON', points: 10 },
    { id: 'snowflake', name: 'Crystal Snow', icon: '❄️', rarity: 'EPIC', points: 35 },
    { id: 'pine', name: 'Little Pine', icon: '🌲', rarity: 'RARE', points: 20 },
    { id: 'rainbow', name: 'Rainbow Spark', icon: '🌈', rarity: 'SECRET', points: 100 }
];

let albumState = { owned: ['bell', 'snowman', 'sock'], points: 30 };
let missionState = {
    date: '',
    streak: 0,
    rewardClaimed: false,
    progress: { gift: 0, memory: 0, santa: 0, wish: 0 }
};
let decorationState = { topper: 'star', ornament: 'red' };

try {
    const storedAlbum = JSON.parse(localStorage.getItem('christmas-album') || 'null');
    if (storedAlbum && Array.isArray(storedAlbum.owned)) albumState = storedAlbum;
} catch (error) {
    console.warn('ไม่สามารถโหลดสมุดสะสมได้', error);
}

try {
    const storedMissions = JSON.parse(localStorage.getItem('christmas-missions') || 'null');
    if (storedMissions) missionState = { ...missionState, ...storedMissions };
} catch (error) {
    console.warn('ไม่สามารถโหลดภารกิจได้', error);
}

try {
    const storedDecorations = JSON.parse(localStorage.getItem('christmas-decorations') || 'null');
    if (storedDecorations) decorationState = storedDecorations;
} catch (error) {
    console.warn('ไม่สามารถโหลดการแต่งต้นไม้ได้', error);
}

function persistAlbum() {
    albumState.points = albumCatalog.reduce((sum, item) =>
        albumState.owned.includes(item.id) ? sum + item.points : sum, 0);
    try {
        localStorage.setItem('christmas-album', JSON.stringify(albumState));
    } catch (error) {
        console.warn('ไม่สามารถบันทึกสมุดสะสมได้', error);
    }
}

function collectAlbumItem(id) {
    if (!albumCatalog.some(item => item.id === id)) return;
    if (albumState.owned.includes(id)) return;
    albumState.owned.push(id);
    persistAlbum();
    renderAlbum();
}

function getMissionDateReset() {
    const today = new Date().toISOString().slice(0, 10);
    if (missionState.date !== today) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayKey = yesterday.toISOString().slice(0, 10);
        missionState.streak =
            missionState.date === yesterdayKey ? missionState.streak : 0;
        missionState.date = today;
        missionState.rewardClaimed = false;
        missionState.progress = { gift: 0, memory: 0, santa: 0, wish: 0 };
    }
}

function saveMissions() {
    try {
        localStorage.setItem('christmas-missions', JSON.stringify(missionState));
    } catch (error) {
        console.warn('ไม่สามารถบันทึกภารกิจได้', error);
    }
}

function completeMission(type) {
    getMissionDateReset();
    missionState.progress[type] = Math.min(1, missionState.progress[type] + 1);

    const complete = Object.values(missionState.progress).every(value => value >= 1);
    if (complete && !missionState.rewardClaimed) {
        missionState.rewardClaimed = true;
        missionState.streak++;
        save.total += 5;
        persist();
        collectAlbumItem('rainbow');
        for (let i = 0; i < 10; i++) {
            setTimeout(() => createFirework(
                randomRange(W * 0.2, W * 0.8),
                randomRange(H * 0.12, H * 0.55)
            ), i * 180);
        }
        show('LEGENDARY', 'Daily Miracle Complete!', 'ได้รับ 5 กล่องและ Rainbow Spark');
    }
    saveMissions();
    renderMissions();
}

function renderMissions() {
    getMissionDateReset();
    const missions = [
        { type: 'gift', icon: '🎁', title: 'เปิดกล่องของขวัญ', detail: 'ทำภารกิจหนึ่งครั้ง' },
        { type: 'memory', icon: '▦', title: 'ชนะจับคู่คริสต์มาส', detail: 'จับคู่ครบ 6 คู่' },
        { type: 'santa', icon: '🎅', title: 'เล่นกับซานต้า', detail: 'จบมินิเกมซานต้า' },
        { type: 'wish', icon: '✦', title: 'ส่งคำอธิษฐาน', detail: 'ทำคำอธิษฐานให้เพื่อน' }
    ];
    $('missionList').innerHTML = missions.map(mission => {
        const done = missionState.progress[mission.type] >= 1;
        return `<div class="mission-row ${done ? 'complete' : ''}">
            <span class="mission-icon">${mission.icon}</span>
            <div class="mission-copy"><strong>${mission.title}</strong><span>${mission.detail}</span></div>
            <span class="mission-state">${done ? 'สำเร็จ ✓' : '0 / 1'}</span>
        </div>`;
    }).join('');
    $('missionStreak').textContent = `${missionState.streak} วันต่อเนื่อง`;
    $('streakDays').innerHTML = Array.from({ length: 7 }, (_, index) =>
        `<span class="streak-day ${index < Math.min(7, missionState.streak) ? 'active' : ''}">${index + 1}</span>`
    ).join('');
}

function renderAlbum() {
    persistAlbum();
    const ownedCount = albumCatalog.filter(item => albumState.owned.includes(item.id)).length;
    $('albumOwned').textContent = `${ownedCount} / ${albumCatalog.length}`;
    $('albumPoints').textContent = `${albumState.points} แต้มสะสม`;
    $('albumGrid').innerHTML = albumCatalog.map(item => {
        const owned = albumState.owned.includes(item.id);
        return `<div class="album-item ${owned ? '' : 'locked'}">
            <span class="album-item-icon">${owned ? item.icon : '?'}</span>
            <strong>${owned ? item.name : '???'}</strong>
            <small>${item.rarity} · ${item.points}</small>
        </div>`;
    }).join('');
}

// ==================================================
// 04. ระบบปรับขนาด Canvas
// ==================================================

function resize() {

    W = innerWidth;
    H = innerHeight;

    dpr = Math.min(
        devicePixelRatio || 1,
        2
    );

    c.width = W * dpr;
    c.height = H * dpr;

    ctx.setTransform(
        dpr,
        0,
        0,
        dpr,
        0,
        0
    );

}

resize();

window.addEventListener('resize', resize);


// ==================================================
// 05. สร้างอนุภาคต้นคริสต์มาส
// ==================================================

// มือถือใช้ 4,500 จุด
// คอมพิวเตอร์ใช้ 10,000 จุด

const particleCount =
    innerWidth < 650 ? 4500 : 10000;

const pts = Array.from(
    { length: particleCount },
    () => {

        let t = rand();

        let a = rand() * Math.PI * 2;

        let r =
            t *
            (0.68 + 0.32 * rand()) *
            (0.72 + 0.28 * ((t * 6) % 1));

        return {
            x: Math.cos(a) * r,
            z: Math.sin(a) * r,
            y: t,

            s: 0.35 + rand() * 1.25,

            p: rand() * Math.PI * 2,

            g: rand() < 0.14
        };

    }
);


// ==================================================
// 06. สร้างอนุภาคหิมะ
// ==================================================

const snow = Array.from(
    { length: 130 },
    () => ({

        x: rand(),
        y: rand(),

        s: rand() * 2 + 0.4,

        v: rand() * 0.001 + 0.0002

    })
);


// ==================================================
// 07. ตัวแปรระบบเสียง
// ==================================================

let audio;
let analyser;
let notes;

let playing = false;
let beat = 0;


// ==================================================
// 08. ระบบวาดภาพและ Animation
// ==================================================

function draw(ms) {

    let t = ms / 1000;


    // หมุนต้นไม้อัตโนมัติ
    angle += drag ? 0 : 0.004;


    // ขยายอนุภาคอย่างนุ่มนวลแทนการกระโดดทันที
    burst += (burstTarget - burst) * 0.08;
    burstTarget *= 0.94;


    // ตำแหน่งต้นคริสต์มาส
    let cx = W / 2;

    let top = H * 0.23;

    let sz = Math.min(
        H * 0.49,
        W * 0.72
    ) * zoom;


    // โหลดข้อมูลธีมปัจจุบัน
    const currentTheme =
        themeData[save.theme] || themeData[0];

    let [green, gold] =
        themes[save.theme] || themes[0];


    // ==============================================
    // วาดพื้นหลังตามธีม
    // ==============================================

    ctx.globalAlpha = 1;

    ctx.globalCompositeOperation = 'source-over';

    ctx.fillStyle = currentTheme.background;

    ctx.fillRect(0, 0, W, H);


    // ==============================================
    // สร้างแสงออร่ารอบต้นไม้
    // ==============================================

    let glow = ctx.createRadialGradient(
        cx,
        top + sz * 0.65,
        0,
        cx,
        top + sz * 0.65,
        sz * 0.95
    );

    glow.addColorStop(
        0,
        currentTheme.glow + '99'
    );

    glow.addColorStop(
        1,
        currentTheme.background + '00'
    );

    ctx.fillStyle = glow;

    ctx.fillRect(0, 0, W, H);


    // ==============================================
    // ระบบหิมะตก
    // ==============================================

    for (const s of snow) {

        s.y = (s.y + s.v) % 1;

        s.x = (
            s.x +
            0.00015 * Math.sin(t + s.y * 20) +
            1
        ) % 1;


        // เปลี่ยนสีหิมะตามธีม
        ctx.fillStyle =
            currentTheme.snow + '88';

        ctx.beginPath();

        ctx.arc(
            s.x * W,
            s.y * H,
            s.s,
            0,
            Math.PI * 2
        );

        ctx.fill();

    }


    // ==============================================
    // วิเคราะห์จังหวะเพลง
    // ==============================================

    if (playing && analyser) {

        analyser.getByteFrequencyData(notes);

        beat = notes
            .slice(0, 20)
            .reduce((a, b) => a + b, 0) / 5100;

    } else {

        beat *= 0.95;

    }


    // ==============================================
    // คำนวณการหมุนสามมิติ
    // ==============================================

    let ca = Math.cos(angle);

    let sa = Math.sin(angle);

    let spread =
        1 +
        burst * 0.22 +
        beat * 0.12;


    // เปิดโหมดแสงแบบ Hologram
    ctx.globalCompositeOperation = 'lighter';


    // ==============================================
    // วาดอนุภาคต้นคริสต์มาส
    // ==============================================

    for (const p of pts) {

        // คำนวณการหมุนแกน X และ Z
        let x =
            p.x * ca -
            p.z * sa;

        let z =
            p.x * sa +
            p.z * ca;


        // คำนวณ Perspective
        let k = 1 / (1 + z * 0.25);


        // ตำแหน่งอนุภาคบนหน้าจอ
        let px =
            cx +
            x * sz * 0.57 * k * spread;

        let py =
            top +
            p.y * sz +
            z * sz * 0.12 +
            (p.y - 0.5) * burst * sz * 0.6;


        // ความสว่างของอนุภาค
        ctx.globalAlpha = Math.min(
            1,
            (
                0.25 +
                0.65 * (
                    0.5 +
                    0.5 * Math.sin(t * 2 + p.p)
                )
            ) * k
        );


        // ==========================================
        // ธีม Rainbow Miracle
        // ==========================================

        if (save.theme === 7) {

            let hue = (
                p.y * 360 +
                t * 45 +
                p.p * 15
            ) % 360;

            ctx.fillStyle =
                `hsl(${hue}, 100%, 70%)`;

        } else {

            ctx.fillStyle =
                p.g ? gold : green;

        }


        // ขนาดอนุภาคตามจังหวะเพลง
        let s =
            p.s *
            k *
            (1 + beat * 0.5);


        // วาดจุดอนุภาค
        ctx.fillRect(
            px,
            py,
            s,
            s
        );

    }


    // ==============================================
    // วาดเส้นแสงเกลียวรอบต้นไม้
    // ==============================================

    ctx.globalAlpha = 0.8;

    for (let i = 0; i < 450; i++) {

        let u = i / 450;

        let a =
            u * 35 +
            angle * 2;

        let r = u * sz * 0.54;


        // เปลี่ยนสีเส้นเกลียว
        if (save.theme === 7) {

            let hue =
                (u * 360 + t * 60) % 360;

            ctx.fillStyle =
                `hsl(${hue}, 100%, 75%)`;

        } else {

            ctx.fillStyle = gold;

        }

        ctx.fillRect(

            cx + Math.cos(a) * r,

            top +
            u * sz +
            Math.sin(a) * r * 0.2,

            1.5,

            1.5

        );

    }


    // ==============================================
    // วงแหวน Hologram ใต้ต้นไม้
    // ==============================================

    ctx.globalAlpha = 0.4;

    ctx.lineWidth = 1;

    for (let i = 0; i < 3; i++) {

        if (save.theme === 7) {

            ctx.strokeStyle =
                `hsl(${(t * 60 + i * 120) % 360}, 100%, 70%)`;

        } else {

            ctx.strokeStyle = green;

        }

        ctx.beginPath();

        ctx.ellipse(

            cx,

            top + sz + 12 + i * 6,

            sz * (0.37 + i * 0.06),

            sz * (0.06 + i * 0.014),

            0,

            0,

            Math.PI * 2

        );

        ctx.stroke();

    }


    // ==============================================
    // ดาวบนยอดต้นคริสต์มาส
    // ==============================================

    ctx.globalAlpha = 1;

    let starColor = gold;

    if (save.theme === 7) {

        starColor =
            `hsl(${(t * 60) % 360}, 100%, 80%)`;

    }


    // แสงดาวตอบสนองต่อเพลง
    ctx.shadowBlur =
        24 + beat * 30;

    ctx.shadowColor = starColor;

    ctx.fillStyle = starColor;

    ctx.beginPath();


    // วาดดาว 5 แฉก
    for (let i = 0; i < 10; i++) {

        let a =
            i * Math.PI / 5 -
            Math.PI / 2;

        let r = i % 2 ? 7 : 18;

        let x =
            cx + Math.cos(a) * r;

        let y =
            top - 10 + Math.sin(a) * r;

        if (i === 0) {

            ctx.moveTo(x, y);

        } else {

            ctx.lineTo(x, y);

        }

    }

    ctx.closePath();

    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.font = '26px system-ui';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const topperIcons = { star: '⭐', bell: '🔔', gift: '🎁', snowflake: '❄️' };
    ctx.fillText(topperIcons[decorationState.topper] || '⭐', cx, top - 14);

    const ornamentIcons = { red: '🔴', gold: '🟡', rainbow: '🌈', blue: '🔵' };
    ctx.font = '16px system-ui';
    for (let i = 0; i < 10; i++) {
        const u = 0.22 + i * 0.065;
        const spread = u * sz * 0.48;
        const ornamentAngle = i * 1.73 + angle;
        const ox = cx + Math.cos(ornamentAngle) * spread;
        const oy = top + u * sz;
        ctx.fillText(ornamentIcons[decorationState.ornament] || '🔴', ox, oy);
    }


    // คืนค่าการวาดภาพ
    ctx.shadowBlur = 0;

    ctx.globalAlpha = 1;

    ctx.globalCompositeOperation = 'source-over';


    // เรียก Animation เฟรมถัดไป
    requestAnimationFrame(draw);

}


// ==================================================
// 09. ระบบควบคุมต้นไม้ด้วยเมาส์
// ==================================================

c.onpointerdown = e => {

    drag = true;

    lastX = e.clientX;

    c.setPointerCapture(e.pointerId);

};


c.onpointermove = e => {

    if (drag) {

        angle +=
            (e.clientX - lastX) * 0.012;

        lastX = e.clientX;

    }

};


c.onpointerup = () => {

    drag = false;

    burstTarget = Math.max(burstTarget, 0.18);

};


c.onpointercancel = () => {

    drag = false;

};


// ==================================================
// 10. ระบบซูมต้นคริสต์มาส
// ==================================================

c.onwheel = e => {

    e.preventDefault();

    zoom = Math.max(

        0.65,

        Math.min(
            1.4,
            zoom - e.deltaY * 0.001
        )

    );

};


// ==================================================
// 11. ระบบนับถอยหลังวันคริสต์มาส
// ==================================================

const GIFT_INTERVAL = 60000;

let next = Date.now() + GIFT_INTERVAL;


function tick() {

    let now = new Date();

    let target = new Date(
        now.getFullYear(),
        11,
        25
    );


    // หากผ่านวันคริสต์มาสแล้ว
    // ให้นับถอยหลังไปปีถัดไป

    if (
        now >= new Date(
            now.getFullYear(),
            11,
            26
        )
    ) {

        target = new Date(
            now.getFullYear() + 1,
            11,
            25
        );

    }


    // คำนวณเวลาที่เหลือ
    let s = Math.max(

        0,

        Math.floor(
            (target - now) / 1000
        )

    );

    let days = Math.floor(s / 86400);

    let hours = Math.floor(s / 3600) % 24;

    let minutes = Math.floor(s / 60) % 60;

    let seconds = s % 60;


    // แสดงเวลานับถอยหลัง
    $('count').textContent = now.getMonth() === 11 && now.getDate() === 25 ? 'MERRY CHRISTMAS!' : [

        days,
        hours,
        minutes,
        seconds

    ]

        .map(x =>
            String(x).padStart(2, '0')
        )

        .join(' : ');


    checkChristmasDay(now);

    // ตรวจสอบเวลาสร้างของขวัญ
    if (Date.now() >= next) {

        gift();

        next = Date.now() + GIFT_INTERVAL;

    }


    // แสดงเวลาของขวัญกล่องถัดไป
    let remaining = Math.max(

        0,

        Math.ceil(
            (next - Date.now()) / 1000
        )

    );

    $('timer').textContent =
        'NEXT GIFT · ' + remaining + 's';

}


// ==================================================
// 12. รายการคำอวยพร
// ==================================================

const wishes = [

    'ขอให้ทุกวันเต็มไปด้วยรอยยิ้ม',

    'ขอให้ความฝันของคุณกลายเป็นจริง',

    'ขอให้ปีใหม่มีแต่เรื่องดี ๆ',

    'ขอให้คุณได้พบความสุขในสิ่งเล็ก ๆ',

    'ขอให้ความรักและความอบอุ่นอยู่กับคุณเสมอ',

    'ขอให้ทุกความพยายามของคุณประสบความสำเร็จ',

    'ขอให้คุณมีสุขภาพแข็งแรงและมีความสุข',

    'ขอให้ปีนี้เป็นปีที่ดีที่สุดของคุณ',

    'ขอให้ทุกความเหนื่อยล้ากลายเป็นความสำเร็จ',

    'ขอให้คุณได้พบเจอผู้คนที่จริงใจ',

    'ขอให้คุณมีความสุขในทุกเส้นทางที่เลือก',

    'ขอให้ทุกปัญหาผ่านพ้นไปด้วยดี',

    'ขอให้โลกใบนี้ใจดีกับคุณเสมอ',

    'ขอให้คุณได้ใช้ชีวิตในแบบที่ฝันไว้',

    'ขอให้คริสต์มาสนี้เต็มไปด้วยความทรงจำดี ๆ',

    'ขอให้คุณพบความรักที่อบอุ่นและจริงใจ',

    'ขอให้ทุกการเริ่มต้นนำไปสู่สิ่งที่สวยงาม',

    'ขอให้คุณมีพลังในการทำตามความฝัน',

    'ขอให้ทุกวันพรุ่งนี้ดีกว่าวันที่ผ่านมา',

    'Merry Christmas and Happy New Year!',

    'May all your dreams come true.',

    'Wishing you love, peace and happiness.',

    '圣诞快乐，愿你每天都幸福！',

    '愿你的所有梦想都能实现！'

];


// สุ่มคำอวยพร
function randomWish() {

    return wishes[
        Math.floor(rand() * wishes.length)
    ];

}


// ==================================================
// 13. ระบบแสดงหน้าต่างข้อความ
// ==================================================

const replayGameButton = $('replayGame');

function show(rarity, message, detail, replay) {
    replayGameButton.hidden = !replay;
    replayGameButton.onclick = replay ? () => {
        $('modal').close();
        replay();
    } : null;

    $('rarity').textContent = rarity;

    $('message').textContent = message;

    $('detail').textContent = detail;


    // สีข้อความตามระดับความหายาก
    const rarityColors = {

        COMMON: '#ffffff',

        RARE: '#6edbff',

        EPIC: '#b58aff',

        LEGENDARY: '#ffc85a',

        SECRET: '#ff7b92',

        'MAKE A WISH': '#ffe3a0'

    };

    $('rarity').style.color =
        rarityColors[rarity] || '#ffffff';


    // เปิดหน้าต่าง
    if (!$('modal').open) {

        $('modal').showModal();

    }


    // เอฟเฟกต์ระเบิดอนุภาค
    burstTarget = Math.max(burstTarget, 1);

}


// ==================================================
// 14. ระบบกล่องของขวัญ
// ==================================================

function gift() {

    const b = document.createElement('button');

    b.type = 'button';

    b.className = 'gift';

    b.textContent = '🎁';

    b.setAttribute(
        'aria-label',
        'เปิดกล่องของขวัญ'
    );


    // สุ่มตำแหน่งกล่องของขวัญ
    b.style.left =
        (8 + rand() * 78) + '%';

    b.style.top =
        (32 + rand() * 27) + '%';


    // เพิ่มกล่องลงในหน้าเว็บไซต์
    $('gifts').appendChild(b);


    // ==============================================
    // เมื่อผู้ใช้เปิดกล่องของขวัญ
    // ==============================================

    b.onclick = () => {

        b.remove();

        save.total++;
        updateDailyStatus(true);
        completeMission('gift');


        // สุ่มระดับความหายาก
        let r = rand();

        let tier =

            r < 0.01 ? 'SECRET' :

            r < 0.05 ? 'LEGENDARY' :

            r < 0.15 ? 'EPIC' :

            r < 0.40 ? 'RARE' :

            'COMMON';


        let detail = 'Merry Christmas ✦';


        // ==========================================
        // Secret Gift : 1%
        // ==========================================

        if (tier === 'SECRET') {

            applyTheme(7);
            collectAlbumItem('rainbow');
            collectAlbumItem('star');

            detail =
                'คุณได้รับพลังแห่งสายรุ้ง Rainbow Miracle!';

        }


        // ==========================================
        // Legendary Gift : 4%
        // ==========================================

        else if (tier === 'LEGENDARY') {

            const specialThemes = [1, 3, 6];

            let index = specialThemes[
                Math.floor(rand() * specialThemes.length)
            ];

            applyTheme(index);

            detail =
                'ได้รับบรรยากาศระดับ Legendary: ' +
                themeData[index].name;
            collectAlbumItem(index === 3 ? 'reindeer' : 'santa');

        }


        // ==========================================
        // Epic Gift : 10%
        // ==========================================

        else if (tier === 'EPIC') {

            let index =
                1 + Math.floor(rand() * 6);

            applyTheme(index);

            detail =
                'ได้รับบรรยากาศพิเศษ: ' +
                themeData[index].name;
            collectAlbumItem('gift');

        }


        // ==========================================
        // Rare Gift : 25%
        // ==========================================

        else if (tier === 'RARE') {

            detail =
                'ขอให้โชคดีและมีความสุขตลอดปี!';
            collectAlbumItem('candy');

        }

        if (tier === 'COMMON') {
            collectAlbumItem('pine');
        }


        // บันทึกจำนวนของขวัญ
        persist();


        // แสดงข้อความอวยพร
        show(

            tier,

            randomWish(),

            detail

        );

    };

}


// ==================================================
// 15. ระบบปิดหน้าต่างข้อความ
// ==================================================

$('close').onclick = () => {

    $('modal').close();

};


// ==================================================
// 16. ระบบขอพร Christmas Wish
// ==================================================

$('wish').onclick = () => {

    show(

        'MAKE A WISH',

        randomWish(),

        'ขอให้คำอธิษฐานของคุณเป็นจริง'

    );

};


// ==================================================
// 17. ระบบ Theme Selector
// ==================================================

const themePanel = $('themePanel');

const themeList = $('themeList');


// ==============================================
// สร้างรายการธีมทั้งหมด
// ==============================================

function renderThemes() {

    if (!themeList) return;

    themeList.innerHTML = '';


    themeData.forEach((theme, index) => {

        const card =
            document.createElement('button');

        card.type = 'button';

        card.className = 'theme-card';


        // ตรวจสอบธีมที่กำลังใช้งาน
        card.setAttribute(

            'aria-pressed',

            String(save.theme === index)

        );

        if (save.theme === index) {

            card.classList.add('selected');

        }


        // ==========================================
        // กำหนดสีตัวอย่างธีม
        // ==========================================

        card.style.setProperty(

            '--card-color',

            themes[index][0]

        );

        card.style.setProperty(

            '--card-secondary',

            themes[index][1]

        );

        card.style.setProperty(

            '--card-bg',

            theme.background

        );

        card.style.setProperty(

            '--card-glow',

            themes[index][0] + '35'

        );


        // ==========================================
        // สร้าง HTML ภายในการ์ด
        // ==========================================

        card.innerHTML = `

            <div class="theme-preview">

                <div class="preview-tree"></div>

            </div>

            <span class="theme-name">

                ${theme.name}

            </span>

            <span class="theme-check">

                ✓

            </span>

        `;


        // เพิ่มสีรุ้งในภาพตัวอย่าง
        if (index === 7) {

            const previewTree =
                card.querySelector('.preview-tree');

            previewTree.style.background = `
                linear-gradient(
                    180deg,
                    #ff5555,
                    #ffad42,
                    #ffe66d,
                    #53f6ad,
                    #6edbff,
                    #b58aff,
                    #ff80db
                )
            `;

        }


        // เมื่อผู้ใช้เลือกธีม
        card.onclick = () => {

            applyTheme(index);

        };


        // เพิ่มการ์ดลงในหน้าต่าง
        themeList.appendChild(card);

    });

}


// ==============================================
// ฟังก์ชันเปลี่ยนธีม
// ==============================================

function applyTheme(index, animate = true) {

    if (
        !Number.isInteger(index) ||
        !themeData[index]
    ) {
        return;
    }


    // กำหนดธีมปัจจุบัน
    save.theme = index;


    // เปลี่ยนสีหลักของ CSS
    document.documentElement.style.setProperty(

        '--theme-primary',

        themes[index][0]

    );


    // เปลี่ยนสีรอง
    document.documentElement.style.setProperty(

        '--theme-secondary',

        themes[index][1]

    );


    // เปลี่ยนสีพื้นหลัง
    document.documentElement.style.setProperty(

        '--theme-background',

        themeData[index].background

    );


    // เปลี่ยนสีแสงออร่า
    document.documentElement.style.setProperty(

        '--theme-glow',

        themeData[index].glow

    );


    // เอฟเฟกต์เมื่อเปลี่ยนธีม
    if (animate) {

        burstTarget = Math.max(burstTarget, 0.55);

    }


    // บันทึกธีม
    persist();


    // อัปเดตการ์ดธีม
    renderThemes();

}


// ==============================================
// เปิดและปิดหน้าต่างเลือกธีม
// ==============================================

$('themes').onclick = () => {

    if (themePanel) {

        const isOpen =
            themePanel.classList.toggle('active');

        $('themes').setAttribute(
            'aria-expanded',
            String(isOpen)
        );

    } else {

        // หากยังไม่ได้เพิ่ม HTML Theme Selector
        // ให้เปลี่ยนธีมแบบวนลูปแทน

        let index =
            (save.theme + 1) % themes.length;

        applyTheme(index);

    }

};


// ==============================================
// ฟังก์ชันปิดหน้าต่างธีม
// ==============================================

function closeThemePanel() {

    if (!themePanel) return;

    themePanel.classList.remove('active');

    $('themes').setAttribute(
        'aria-expanded',
        'false'
    );

}


// ปุ่มปิดหน้าต่าง
if ($('closeTheme')) {

    $('closeTheme').onclick = () => {

        closeThemePanel();

    };

}


// ==============================================
// กด ESC เพื่อปิดหน้าต่างธีม
// ==============================================

document.addEventListener('keydown', event => {

    if (event.key === 'Escape') {

        closeThemePanel();

    }

});


// ==============================================
// คลิกด้านนอกเพื่อปิดหน้าต่างธีม
// ==============================================

document.addEventListener('click', event => {

    if (

        themePanel &&

        themePanel.classList.contains('active') &&

        !themePanel.contains(event.target) &&

        !$('themes').contains(event.target)

    ) {

        closeThemePanel();

    }

});


// ==================================================
// 18. ระบบ Cinematic Mode
// ==================================================

$('cinema').onclick = () => {

    closeThemePanel();

    document.body.classList.toggle('cinema');

};


// ==================================================
// 19. ระบบ Fullscreen
// ==================================================

$('full').onclick = async () => {

    try {

        if (document.fullscreenElement) {

            await document.exitFullscreen();

        } else if (
            document.documentElement.requestFullscreen
        ) {

            await document.documentElement.requestFullscreen();

        }

    } catch (error) {

        console.warn(
            'ไม่สามารถเปิดโหมดเต็มหน้าจอได้',
            error
        );

    }

};


// ==================================================
// 20. ระบบเพลงประกอบ Web Audio API
// ==================================================

// ทำนองเพลงกระดิ่งสังเคราะห์ต้นฉบับ

const seq = [

    60, 64, 67, 72,

    71, 67, 64, 62,

    65, 69, 74, 72,

    69, 65, 64, 67,

    72, 76, 74, 72,

    67, 64, 62, 60

];

let step = 0;

let clock;

let audioBusy = false;


// ==================================================
// 21. ฟังก์ชันสร้างเสียงกระดิ่ง
// ==================================================

function bell() {

    if (!playing || !audio) return;


    // เวลาปัจจุบันของระบบเสียง
    let now = audio.currentTime;


    // เลือกโน้ตเพลง
    let n =
        seq[step++ % seq.length];


    // แปลงโน้ตเป็นความถี่
    let f =
        440 * 2 ** ((n - 69) / 12);


    // ==============================================
    // สร้างเสียงกระดิ่งหลายระดับ
    // ==============================================

    for (let [mult, vol] of [

        [1, 0.10],

        [2, 0.025],

        [3, 0.009]

    ]) {


        // สร้าง Oscillator
        let o =
            audio.createOscillator();


        // สร้าง Gain
        let g =
            audio.createGain();


        // ประเภทคลื่นเสียง
        o.type = 'sine';


        // กำหนดความถี่
        o.frequency.value =
            f * mult;


        // ==========================================
        // ปรับระดับเสียง
        // ==========================================

        g.gain.setValueAtTime(

            0.0001,

            now

        );

        g.gain.exponentialRampToValueAtTime(

            vol,

            now + 0.025

        );

        g.gain.exponentialRampToValueAtTime(

            0.0001,

            now + 1.8

        );


        // เชื่อมต่อระบบเสียง
        o.connect(g);

        g.connect(analyser);


        // เริ่มเล่นเสียง
        o.start(now);


        // หยุดเสียง
        o.stop(now + 1.9);


        // คืนทรัพยากรหลังเล่นเสียงเสร็จ
        o.onended = () => {

            o.disconnect();

            g.disconnect();

        };

    }

}


// ==================================================
// 22. ระบบเปิดและปิดเพลง
// ==================================================

$('music').onclick = async () => {

    if (audioBusy) return;

    audioBusy = true;

    try {


        // ==========================================
        // สร้าง Audio Context ครั้งแรก
        // ==========================================

        if (!audio) {

            const AudioContextClass =

                window.AudioContext ||

                window.webkitAudioContext;


            // ตรวจสอบการรองรับระบบเสียง
            if (!AudioContextClass) {

                throw new Error(
                    'เบราว์เซอร์ไม่รองรับ Web Audio API'
                );

            }

            audio = new AudioContextClass();


            // สร้างระบบวิเคราะห์เสียง
            analyser = audio.createAnalyser();

            analyser.fftSize = 256;

            notes = new Uint8Array(
                analyser.frequencyBinCount
            );


            // เชื่อมต่อกับลำโพง
            analyser.connect(audio.destination);

        }


        // ==========================================
        // หยุดเพลง
        // ==========================================

        if (playing) {

            playing = false;

            clearInterval(clock);

            await audio.suspend();

        }


        // ==========================================
        // เริ่มเล่นเพลง
        // ==========================================

        else {

            await audio.resume();

            playing = true;

            bell();

            clock = setInterval(
                bell,
                440
            );

        }

    } catch (error) {

        playing = false;

        clearInterval(clock);

        console.warn(
            'ไม่สามารถเล่นเพลงได้',
            error
        );

    } finally {

        audioBusy = false;


        // เปลี่ยนข้อความบนปุ่ม
        $('music').textContent = playing

            ? 'Ⅱ หยุดเพลง'

            : '♫ เปิดเพลง';

    }

};


let skyEvents = $('skyEvents');
if (!skyEvents) {
    skyEvents = document.createElement('div');
    skyEvents.id = 'skyEvents';
    document.body.append(skyEvents);
}
let starWishModal = $('starWishModal');
if (!starWishModal) {
    starWishModal = document.createElement('dialog');
    starWishModal.id = 'starWishModal';
    starWishModal.className = 'star-wish-modal';
    starWishModal.innerHTML = `
        <div class="wish-star">✦</div>
        <h2>Make a Wish</h2>
        <p>เขียนคำอธิษฐานของคุณ</p>
        <textarea id="starWishInput" maxlength="300" aria-label="คำอธิษฐาน"></textarea>
        <button id="sendStarWish">ส่งคำอธิษฐาน</button>
        <button id="closeStarWish">ปิด</button>
    `;
    document.body.append(starWishModal);
}
const starWishInput = $('starWishInput');
let santaActive = false;
let christmasCelebrated = false;
const randomRange = (min, max) => min + rand() * (max - min);

function createFirework(x, y) {
    const colors = [...themes[save.theme], '#ffffff', '#ff7b92'];
    for (let i = 0; i < (innerWidth < 650 ? 25 : 50); i++) {
        const particle = document.createElement('span');
        particle.className = 'firework-particle';
        const direction = rand() * Math.PI * 2;
        const distance = randomRange(40, 160);
        particle.style.left = x + 'px';
        particle.style.top = y + 'px';
        particle.style.setProperty('--dx', Math.cos(direction) * distance + 'px');
        particle.style.setProperty('--dy', Math.sin(direction) * distance + 'px');
        particle.style.setProperty('--firework-color', colors[Math.floor(rand() * colors.length)]);
        skyEvents.append(particle);
        setTimeout(() => particle.remove(), 1600);
    }
}

function spawnSanta() {
    if (santaActive) return;
    santaActive = true;
    const santa = document.createElement('button');
    santa.type = 'button';
    santa.className = 'santa-event';
    santa.setAttribute('aria-label', 'รับของขวัญจากซานต้า');
    santa.style.top = randomRange(8, 25) + '%';
    santa.innerHTML = santa.innerHTML = `
    <span class="santa-trail"></span>
    <img class="santa-fly-sprite" src="santasprites/png/Walk (1).png" alt="">
    <span class="santa-sled" aria-hidden="true">🛷</span>
`;
    skyEvents.append(santa);
    let flyFrame = 1;
    const flyTimer = setInterval(() => {
        if (!santa.isConnected) {
            clearInterval(flyTimer);
            return;
        }
        flyFrame = flyFrame >= 13 ? 1 : flyFrame + 1;
        const flySprite = santa.querySelector('.santa-fly-sprite');
        if (flySprite) {
            flySprite.src = `santasprites/png/Walk (${flyFrame}).png`;
        }
    }, 110);
    function removeSanta() {
        if (!santa.isConnected) return;
        santa.remove();
        santaActive = false;
    }
    santa.onclick = () => {
        const rect = santa.getBoundingClientRect();
        createFirework(rect.x + rect.width / 2, rect.y + rect.height / 2);
        burstTarget = Math.max(burstTarget, 0.7);
        removeSanta();
        openHeistGame();
    };
    setTimeout(removeSanta, 14100);
}

function scheduleSanta() {
    setTimeout(() => {
        spawnSanta();
        scheduleSanta();
    }, randomRange(30000, 90000));
}

function spawnShootingStar() {
    const star = document.createElement('button');
    star.type = 'button';
    star.className = 'shooting-star';
    star.setAttribute('aria-label', 'ขอพรจากดาวตก');
    star.style.left = randomRange(0, 25) + '%';
    star.style.top = randomRange(3, 20) + '%';
    skyEvents.append(star);
    star.onclick = () => {
        if (starWishModal.open || $('modal').open) return;
        const rect = star.getBoundingClientRect();
        createFirework(rect.x + rect.width / 2, rect.y + rect.height / 2);
        star.remove();
        closeThemePanel();
        starWishInput.value = '';
        starWishModal.showModal();
        starWishInput.focus();
        burstTarget = Math.max(burstTarget, 0.55);
    };
    setTimeout(() => star.remove(), 4100);
}

function scheduleShootingStar() {
    setTimeout(() => {
        spawnShootingStar();
        scheduleShootingStar();
    }, randomRange(8000, 20000));
}

// ==============================================
// มินิเกมเก็บของขวัญกับซานต้า
// ==============================================

const gamesMenu = $('gamesMenu');
const gamesMenuButton = $('openGames');

gamesMenuButton.onclick = () => {
    closeThemePanel();
    gamesMenu.showModal();
    $('santaHeist').focus();
};
$('closeGames').onclick = () => gamesMenu.close();

const santaGameModal = $('santaGameModal');
const santaGameBoard = $('santaGameBoard');
const santaScoreEl = $('santaScore');
const santaComboEl = $('santaCombo');
const santaTimerEl = $('santaTimer');
const santaBestEl = $('santaBest');
let santaGameTimer = null;
let santaItemTimer = null;
let santaGameEndsAt = 0;
let santaGameScore = 0;
let santaGameCombo = 1;
let santaGameRunning = false;

let santaGameBest = 0;
try {
    const storedBest = Number(localStorage.getItem('christmas-santa-best') || 0);
    santaGameBest = Number.isFinite(storedBest) ? storedBest : 0;
} catch (error) {
    console.warn('ไม่สามารถโหลดคะแนนซานต้าได้', error);
}
santaBestEl.textContent = `คะแนนสูงสุด: ${santaGameBest}`;

function stopSantaGame() {
    santaGameRunning = false;
    clearInterval(santaGameTimer);
    clearInterval(santaItemTimer);
    santaGameTimer = null;
    santaItemTimer = null;
    santaGameBoard.querySelectorAll('.santa-item').forEach(item => item.remove());
}

function showSantaItemResult(item, text, good) {
    if (item.classList.contains('hit')) return;
    const fallOffset = item.getBoundingClientRect().top - santaGameBoard.getBoundingClientRect().top;
    item.style.top = `${fallOffset - santaGameBoard.clientTop}px`;
    item.disabled = true;
    item.classList.add('hit');
    item.textContent = text;

    if (good) {
        santaGameCombo = Math.min(santaGameCombo + 1, 5);
        santaComboEl.textContent = `x${santaGameCombo}`;
    } else {
        santaGameCombo = 1;
        santaComboEl.textContent = 'x1';
    }

    setTimeout(() => item.remove(), 180);
}

function spawnSantaItem() {
    if (!santaGameRunning) return;

    const roll = rand();
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'santa-item';

    if (roll < 0.14) {
        item.dataset.kind = 'coal';
        item.textContent = '🪨';
    } else if (roll < 0.28) {
        item.dataset.kind = 'star';
        item.textContent = '⭐';
    } else {
        item.dataset.kind = 'gift';
        item.textContent = '🎁';
    }

    item.style.left = `${randomRange(4, 84)}%`;
    const fallDuration = randomRange(2.2, 3.8);
    item.style.setProperty('--fall-duration', `${fallDuration}s`);
    item.setAttribute('aria-label',
        item.dataset.kind === 'coal' ? 'ถ่านหิมะ' :
        item.dataset.kind === 'star' ? 'ดาวพิเศษ' : 'ของขวัญ');

    item.onclick = event => {
        event.stopPropagation();
        if (!santaGameRunning || item.classList.contains('hit')) return;

        if (item.dataset.kind === 'coal') {
            santaGameScore = Math.max(0, santaGameScore - 8);
            showSantaItemResult(item, '💥', false);
        } else if (item.dataset.kind === 'star') {
            santaGameScore += 25 * santaGameCombo;
            showSantaItemResult(item, '✨', true);
        } else {
            const points = 10 * santaGameCombo;
            santaGameScore += points;
            showSantaItemResult(item, `+${points}`, true);
        }

        santaScoreEl.textContent = santaGameScore;
        burstTarget = Math.max(burstTarget, 0.35);
    };

    santaGameBoard.appendChild(item);
    setTimeout(() => {
        if (item.isConnected && !item.classList.contains('hit')) item.remove();
    }, fallDuration * 1000);
}

function finishSantaGame() {
    if (!santaGameRunning) return;
    stopSantaGame();
    santaTimerEl.textContent = '0';

    if (santaGameScore > santaGameBest) {
        santaGameBest = santaGameScore;
        try {
            localStorage.setItem('christmas-santa-best', String(santaGameBest));
        } catch (error) {
            console.warn('ไม่สามารถบันทึกคะแนนซานต้าได้', error);
        }
        santaBestEl.textContent = `คะแนนสูงสุด: ${santaGameBest}`;
    }

    const reward = santaGameScore >= 180 ? 3 : santaGameScore >= 90 ? 2 : 1;
    save.total += reward;
    updateDailyStatus(true);
    completeMission('santa');
    persist();

    santaGameModal.close();
    burstTarget = 1;
    for (let i = 0; i < 8; i++) {
        setTimeout(() => createFirework(
            randomRange(W * 0.25, W * 0.75),
            randomRange(H * 0.12, H * 0.55)
        ), i * 180);
    }

    show(
        reward === 3 ? 'LEGENDARY' : reward === 2 ? 'EPIC' : 'RARE',
        santaGameScore >= 180 ? 'Santa is impressed!' : 'Great Christmas run!',
        `คะแนน ${santaGameScore} · ได้รับ ${reward} กล่องของขวัญ`,
        openSantaGame
    );
}

function startSantaGame() {
    stopSantaGame();
    santaGameRunning = true;
    santaGameScore = 0;
    santaGameCombo = 1;
    santaGameEndsAt = Date.now() + 30000;
    santaScoreEl.textContent = '0';
    santaComboEl.textContent = 'x1';
    santaTimerEl.textContent = '30';

    const startMessage = santaGameBoard.querySelector('.game-start-message');
    if (startMessage) startMessage.remove();

    spawnSantaItem();
    santaItemTimer = setInterval(spawnSantaItem, 520);
    santaGameTimer = setInterval(() => {
        const remaining = Math.max(0, Math.ceil((santaGameEndsAt - Date.now()) / 1000));
        santaTimerEl.textContent = String(remaining);
        if (remaining <= 0) finishSantaGame();
    }, 100);
}

function openSantaGame() {
    closeThemePanel();
    if ($('modal').open) $('modal').close();
    if (santaGameModal.open) return;

    santaGameBoard.querySelectorAll('.santa-item').forEach(item => item.remove());
    if (!santaGameBoard.querySelector('.game-start-message')) {
        santaGameBoard.insertAdjacentHTML('afterbegin', `
            <div class="game-start-message">
                <span>🎅</span>
                <p>แตะของขวัญและดาว<br>หลบถ่านหิมะ!</p>
            </div>
        `);
    }
    santaScoreEl.textContent = '0';
    santaComboEl.textContent = 'x1';
    santaTimerEl.textContent = '30';
    santaGameModal.showModal();
    $('startSantaGame').focus();
}

$('santaCatch').onclick = () => {
    gamesMenu.close();
    openSantaGame();
};
$('startSantaGame').onclick = startSantaGame;
$('closeSantaGame').onclick = () => {
    stopSantaGame();
    santaGameModal.close();
};

santaGameModal.addEventListener('cancel', event => {
    event.preventDefault();
    stopSantaGame();
    santaGameModal.close();
});

// ==============================================
// เกม Santa Heist ขโมยของขวัญ
// ==============================================

const heistModal = $('heistModal');
const heistBoard = $('heistBoard');
const heistSanta = $('heistSanta');
const heistGuide = $('heistGuide');
const heistStartButton = $('startHeist');
let heistRunning = false;
let heistLane = 1;
let heistScore = 0;
let heistCombo = 1;
let heistLives = 3;
const heistDuration = 45;
const heistAnimations = {
    Idle: { count: 16, duration: 1.6 },
    Run: { count: 11, duration: 0.72 },
    Jump: { count: 16, duration: 0.7 },
    Slide: { count: 11, duration: 0.65 },
    Dead: { count: 17, duration: 0.8 }
};
const heistSprite = heistSanta.querySelector('img');
const heistTimeEl = $('heistTimer');
let heistFrames;
let heistElapsed = 0;
let heistNextSpawn = 0;
let heistFrameId = null;
let heistPreviousFrame = null;
let heistHitUntil = 0;
let heistSwipeStart = null;
let heistAction = 'Run';
let heistActionStart = 0;
let heistPosition = 1;
let heistObjects = [];
let heistBest = 0;

try {
    heistBest = Number(localStorage.getItem('christmas-heist-best') || 0) || 0;
} catch (error) {
    console.warn('ไม่สามารถโหลดคะแนน Santa Heist ได้', error);
}

function loadHeistSprites() {
    if (!heistFrames) {
        heistFrames = Object.fromEntries(Object.entries(heistAnimations).map(([name, { count }]) => [
            name,
            Array.from({ length: count }, (_, index) => {
                const frame = new Image();
                frame.src = `santasprites/png/${name} (${index + 1}).png`;
                frame.decode().catch(() => {});
                return frame;
            })
        ]));
    }
}

function setHeistSprite(name, seconds, loop = false) {
    const { count, duration } = heistAnimations[name];
    const progress = loop ? (seconds % duration) / duration : Math.min(1, seconds / duration);
    const frame = heistFrames[name][Math.min(count - 1, Math.floor(progress * count))];
    if (frame.complete && frame.naturalWidth && heistSprite.src !== frame.src) {
        heistSprite.src = frame.src;
    }
}

function moveHeistLane(direction) {
    if (!heistRunning) return;
    heistLane = Math.max(0, Math.min(2, heistLane + direction));
}

function setHeistAction(action) {
    if (!heistRunning) return;
    const animation = action === 'jump' ? 'Jump' : 'Slide';
    if (heistAction === animation) return;

    heistAction = animation;
    heistActionStart = heistElapsed;
    heistSanta.classList.toggle('jump', animation === 'Jump');
    heistSanta.classList.toggle('slide', animation === 'Slide');
}

function stopHeistGame() {
    heistRunning = false;
    heistSwipeStart = null;
    heistPreviousFrame = null;
    cancelAnimationFrame(heistFrameId);
    heistFrameId = null;
    for (const object of heistObjects) object.el.remove();
    heistObjects = [];
}

function spawnHeistObject() {
    if (!heistRunning) return;

    const roll = rand();
    let kind = 'gift';
    let icon = '🎁';
    if (heistElapsed >= 5 && roll < 0.18) {
        kind = 'coal';
        icon = '🪨';
    } else if (heistElapsed >= 5 && roll < 0.31) {
        kind = 'guard';
        icon = '🚓';
    } else if (roll > 0.82) {
        kind = 'star';
        icon = '⭐';
    }

    const el = document.createElement('div');
    el.className = `heist-object ${kind}`;
    el.textContent = icon;
    const lane = Math.floor(rand() * 3);
    el.style.left = `${16.666 + lane * 33.333}%`;
    heistBoard.appendChild(el);
    heistObjects.push({
        el,
        lane,
        kind,
        y: -70,
        passed: false,
        speed: 175 + heistElapsed * 2 + rand() * 35
    });
}

function finishHeistGame() {
    if (!heistRunning) return;
    stopHeistGame();

    if (heistScore > heistBest) {
        heistBest = heistScore;
        try {
            localStorage.setItem('christmas-heist-best', String(heistBest));
        } catch (error) {
            console.warn('ไม่สามารถบันทึกคะแนน Santa Heist ได้', error);
        }
    }

    const reward = heistScore >= 500 ? 5 : heistScore >= 300 ? 3 : heistScore >= 150 ? 2 : 1;
    save.total += reward;
    updateDailyStatus(true);
    persist();
    collectAlbumItem('sled');
    completeMission('santa');

    heistModal.close();
    burstTarget = 1;
    for (let i = 0; i < 8; i++) {
        setTimeout(() => createFirework(
            randomRange(W * 0.25, W * 0.75),
            randomRange(H * 0.12, H * 0.55)
        ), i * 160);
    }
    show(
        reward >= 5 ? 'LEGENDARY' : reward >= 3 ? 'EPIC' : 'RARE',
        heistLives ? 'ซานต้าทำภารกิจสำเร็จ!' : 'ซานต้าหมดพลังชีวิต',
        `คะแนน ${heistScore} · สถิติ ${heistBest} · ได้รับ ${reward} กล่อง`,
        openHeistGame
    );
}

function heistLoop(now) {
    const delta = heistPreviousFrame === null ? 0 : Math.min(0.05, (now - heistPreviousFrame) / 1000);
    heistPreviousFrame = now;
    heistFrameId = requestAnimationFrame(heistLoop);

    if (!heistRunning) {
        setHeistSprite('Idle', now / 1000, true);
        return;
    }

    heistElapsed += delta;
    const remaining = Math.max(0, Math.ceil(heistDuration - heistElapsed));
    if (heistTimeEl.textContent !== String(remaining)) heistTimeEl.textContent = remaining;
    if (!remaining) {
        finishHeistGame();
        return;
    }

    const actionTime = heistElapsed - heistActionStart;
    if (heistAction !== 'Run' && actionTime >= heistAnimations[heistAction].duration) {
        heistAction = 'Run';
        heistSanta.classList.remove('jump', 'slide');
    }
    const jumping = heistAction === 'Jump';
    const jump = jumping ? Math.sin(Math.PI * actionTime / heistAnimations.Jump.duration) : 0;
    heistPosition += (heistLane - heistPosition) * (1 - Math.exp(-delta * 26));
    heistSanta.style.left = `${(heistPosition + 0.5) * 100 / 3}%`;
    heistSanta.style.setProperty('--jump-height', `${78 * jump}px`);
    heistBoard.style.setProperty('--track-offset', `${(heistElapsed * 170) % 48}px`);
    const recovering = heistElapsed < heistHitUntil;
    heistSanta.classList.toggle('hit', recovering);
    if (recovering) {
        setHeistSprite('Dead', heistElapsed - (heistHitUntil - 0.85));
    } else {
        const running = heistAction === 'Run';
        setHeistSprite(heistAction, running ? heistElapsed : actionTime, running);
    }

    if (heistElapsed >= heistNextSpawn) {
        spawnHeistObject();
        heistNextSpawn += Math.max(0.55, 0.82 - heistElapsed * 0.006);
    }

    const boardHeight = heistBoard.clientHeight;
    const scoringLine = boardHeight - 55;
    for (let i = heistObjects.length - 1; i >= 0; i--) {
        const object = heistObjects[i];
        object.y += object.speed * delta;
        object.el.style.transform = `translate3d(-50%, ${object.y}px, 0)`;

        if (!object.passed && object.y + 29 >= scoringLine) {
            object.passed = true;
            if (Math.abs(object.lane - heistPosition) < 0.5) {
                const collectible = object.kind === 'gift' || object.kind === 'star';
                const dodged = object.kind === 'coal' ? jump >= 0.3 : heistAction === 'Slide';
                let feedback;
                if (collectible || dodged) {
                    const points = (collectible ? (object.kind === 'star' ? 35 : 10) : 15) * heistCombo;
                    heistScore += points;
                    heistCombo = Math.min(5, heistCombo + 1);
                    if (collectible) collectAlbumItem(object.kind);
                    feedback = `+${points}`;
                } else if (heistElapsed >= heistHitUntil) {
                    heistLives--;
                    heistCombo = 1;
                    heistHitUntil = heistElapsed + 0.85;
                    feedback = '−1 ♥';
                }
                if (feedback) {
                    object.el.classList.add('heist-feedback');
                    object.el.textContent = feedback;
                    $('heistScore').textContent = heistScore;
                    $('heistCombo').textContent = `x${heistCombo}`;
                    $('heistLives').textContent = heistLives;
                }
                if (!heistLives) {
                    finishHeistGame();
                    return;
                }
            }
        }
        if (object.y > boardHeight + 12) {
            object.el.remove();
            heistObjects.splice(i, 1);
        }
    }
}

function resetHeistBoard() {
    stopHeistGame();
    heistElapsed = 0;
    heistNextSpawn = 0.35;
    heistHitUntil = 0;
    heistLane = heistPosition = 1;
    heistAction = 'Run';
    heistScore = 0;
    heistCombo = 1;
    heistLives = 3;
    heistSanta.style.left = '50%';
    heistSanta.style.setProperty('--jump-height', '0px');
    heistBoard.style.setProperty('--track-offset', '0px');
    heistSanta.classList.remove('jump', 'slide', 'hit');
    $('heistScore').textContent = '0';
    $('heistCombo').textContent = 'x1';
    heistTimeEl.textContent = heistDuration;
    $('heistLives').textContent = heistLives;
}

function startHeistGame() {
    resetHeistBoard();
    heistRunning = true;
    heistGuide.hidden = true;
    heistStartButton.textContent = 'เริ่มรอบใหม่';
    heistBoard.focus();
    setHeistSprite('Run', 0);
    heistFrameId = requestAnimationFrame(heistLoop);
}

function openHeistGame() {
    closeThemePanel();
    if ($('modal').open) $('modal').close();
    if (heistModal.open) return;
    loadHeistSprites();
    resetHeistBoard();
    heistGuide.hidden = false;
    heistStartButton.textContent = 'เริ่มเล่น';
    heistModal.showModal();
    heistStartButton.focus();
    heistFrameId = requestAnimationFrame(heistLoop);
}

$('santaHeist').onclick = () => {
    gamesMenu.close();
    openHeistGame();
};
heistStartButton.onclick = startHeistGame;
$('closeHeist').onclick = () => {
    stopHeistGame();
    heistModal.close();
};
heistModal.addEventListener('cancel', event => {
    event.preventDefault();
    stopHeistGame();
    heistModal.close();
});
$('heistLeft').onclick = () => moveHeistLane(-1);
$('heistRight').onclick = () => moveHeistLane(1);
$('heistJump').onclick = () => setHeistAction('jump');
$('heistSlide').onclick = () => setHeistAction('slide');

heistBoard.addEventListener('pointerdown', event => {
    if (!heistRunning || !event.isPrimary || event.button !== 0) return;
    heistBoard.setPointerCapture(event.pointerId);
    heistSwipeStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
});
heistBoard.addEventListener('pointerup', event => {
    if (heistSwipeStart?.id !== event.pointerId) return;
    const dx = event.clientX - heistSwipeStart.x;
    const dy = event.clientY - heistSwipeStart.y;
    heistSwipeStart = null;

    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 24) {
        moveHeistLane(dx > 0 ? 1 : -1);
    } else if (Math.abs(dy) > 24) {
        setHeistAction(dy < 0 ? 'jump' : 'slide');
    }
});
heistBoard.addEventListener('lostpointercapture', event => {
    if (heistSwipeStart?.id === event.pointerId) heistSwipeStart = null;
});

const heistKeys = new Map([
    ['ArrowLeft', () => moveHeistLane(-1)],
    ['ArrowRight', () => moveHeistLane(1)],
    ['ArrowUp', () => setHeistAction('jump')],
    ['ArrowDown', () => setHeistAction('slide')]
]);
heistKeys.set('KeyA', heistKeys.get('ArrowLeft'));
heistKeys.set('KeyD', heistKeys.get('ArrowRight'));
heistKeys.set('KeyW', heistKeys.get('ArrowUp'));
heistKeys.set('KeyS', heistKeys.get('ArrowDown'));

heistModal.addEventListener('keydown', event => {
    if (!heistRunning || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
    const action = event.code === 'Space' && !event.target.closest('button')
        ? heistKeys.get('ArrowUp')
        : heistKeys.get(event.code) ?? heistKeys.get(event.key);
    if (!action) return;

    event.preventDefault();
    if (!event.repeat) action();
});

window.testHeist = openHeistGame;

// ==============================================
// เกมจับคู่คริสต์มาส
// ==============================================

const memoryModal = $('memoryModal');
const memoryBoard = $('memoryBoard');
let memoryStartedAt = 0;
let memoryTimer = null;
let memoryMismatchTimer = null;
let memoryMoves = 0;
let memoryPairs = 0;
let memoryLocked = false;

function formatMemoryTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainder = seconds % 60;
    return `${minutes}:${String(remainder).padStart(2, '0')}`;
}

function shuffleMemoryItems(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

function finishMemoryGame() {
    clearInterval(memoryTimer);
    const elapsed = Math.max(1, Math.floor((Date.now() - memoryStartedAt) / 1000));
    $('memoryTime').textContent = formatMemoryTime(elapsed);

    const reward = elapsed <= 45 && memoryMoves <= 10 ? 2 : 1;
    save.total += reward;
    updateDailyStatus(true);
    completeMission('memory');
    persist();
    memoryModal.close();

    for (let i = 0; i < 6; i++) {
        setTimeout(() => createFirework(
            randomRange(W * 0.25, W * 0.75),
            randomRange(H * 0.15, H * 0.55)
        ), i * 150);
    }

    show(
        reward === 2 ? 'LEGENDARY' : 'EPIC',
        'จับคู่ครบแล้ว!',
        `เปิดไพ่ ${memoryMoves} ครั้ง · เวลา ${formatMemoryTime(elapsed)} · ได้รับ ${reward} กล่องของขวัญ`,
        openMemoryGame
    );
}

function stopMemoryGame() {
    clearInterval(memoryTimer);
    clearTimeout(memoryMismatchTimer);
}

function startMemoryGame() {
    stopMemoryGame();
    memoryMoves = 0;
    memoryPairs = 0;
    memoryLocked = false;
    memoryStartedAt = Date.now();
    $('memoryMoves').textContent = '0';
    $('memoryPairs').textContent = '0/6';
    $('memoryTime').textContent = '0:00';
    memoryBoard.innerHTML = '';

    const symbols = ['🎄', '🎁', '🔔', '⭐', '🦌', '⛄'];
    const cards = shuffleMemoryItems([...symbols, ...symbols]);

    cards.forEach((symbol, index) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'memory-card';
        card.dataset.symbol = symbol;
        card.dataset.label = `ไพ่ใบที่ ${index + 1}`;
        const cardLabel = card.dataset.label;
        card.setAttribute('aria-label', cardLabel);
        card.textContent = symbol;
        card.onclick = () => {
            if (
                memoryLocked ||
                card.classList.contains('flipped') ||
                card.classList.contains('matched')
            ) return;

            card.classList.add('flipped');
            card.setAttribute('aria-label', `${cardLabel} ${symbol}`);
            const flipped = [...memoryBoard.querySelectorAll('.memory-card.flipped')];

            if (flipped.length === 1) return;

            memoryMoves++;
            $('memoryMoves').textContent = String(memoryMoves);

            if (flipped[0].dataset.symbol === flipped[1].dataset.symbol) {
                flipped.forEach(matchedCard => {
                    matchedCard.classList.remove('flipped');
                    matchedCard.classList.add('matched');
                    matchedCard.setAttribute('aria-label', `${symbol} จับคู่แล้ว`);
                });
                memoryPairs++;
                $('memoryPairs').textContent = `${memoryPairs}/6`;
                burstTarget = Math.max(burstTarget, 0.4);

                if (memoryPairs === 6) finishMemoryGame();
            } else {
                memoryLocked = true;
                memoryMismatchTimer = setTimeout(() => {
                    flipped.forEach(hiddenCard => {
                        hiddenCard.classList.remove('flipped');
                        hiddenCard.setAttribute('aria-label', hiddenCard.dataset.label);
                    });
                    memoryLocked = false;
                }, 650);
            }
        };
        memoryBoard.appendChild(card);
    });

    memoryTimer = setInterval(() => {
        const elapsed = Math.floor((Date.now() - memoryStartedAt) / 1000);
        $('memoryTime').textContent = formatMemoryTime(elapsed);
    }, 250);
}

function openMemoryGame() {
    closeThemePanel();
    if (memoryModal.open) return;
    memoryModal.showModal();
    startMemoryGame();
    memoryBoard.firstElementChild.focus();
}

$('memory').onclick = () => {
    gamesMenu.close();
    openMemoryGame();
};
$('closeMemory').onclick = () => {
    stopMemoryGame();
    memoryModal.close();
};
$('startMemory').onclick = startMemoryGame;
memoryModal.addEventListener('cancel', event => {
    event.preventDefault();
    stopMemoryGame();
    memoryModal.close();
});

// ==============================================
// หน้าจัดการภารกิจ สมุดสะสม และโลกเพื่อน
// ==============================================

const missionModal = $('missionModal');
const albumModal = $('albumModal');
const decorateModal = $('decorateModal');
const worldModal = $('worldModal');

function openFeatureModal(modal) {
    closeThemePanel();
    if (modal.open) return;
    modal.showModal();
}

$('missions').onclick = () => {
    renderMissions();
    openFeatureModal(missionModal);
};
$('closeMissions').onclick = () => missionModal.close();
missionModal.addEventListener('cancel', event => {
    event.preventDefault();
    missionModal.close();
});

$('collectionAlbum').onclick = () => {
    renderAlbum();
    openFeatureModal(albumModal);
};
$('closeAlbum').onclick = () => albumModal.close();
albumModal.addEventListener('cancel', event => {
    event.preventDefault();
    albumModal.close();
});

function renderDecorator() {
    const topperList = $('topperList');
    const topperOptions = [
        { id: 'star', icon: '⭐', owned: true },
        { id: 'bell', icon: '🔔', owned: albumState.owned.includes('bell') },
        { id: 'gift', icon: '🎁', owned: albumState.owned.includes('gift') },
        { id: 'snowflake', icon: '❄️', owned: albumState.owned.includes('snowflake') }
    ];
    topperList.innerHTML = topperOptions.map(option =>
        `<button type="button" class="decorate-option ${option.owned ? '' : 'locked'} ${decorationState.topper === option.id ? 'selected' : ''}" data-topper="${option.id}" ${option.owned ? '' : 'disabled'}>${option.icon}</button>`
    ).join('');

    topperList.querySelectorAll('[data-topper]').forEach(button => {
        button.onclick = () => {
            decorationState.topper = button.dataset.topper;
            renderDecorator();
        };
    });

    const ornamentList = $('ornamentList');
    const ornamentOptions = [
        { id: 'red', icon: '🔴', owned: true },
        { id: 'gold', icon: '🟡', owned: albumState.owned.includes('star') },
        { id: 'blue', icon: '🔵', owned: albumState.owned.includes('bell') },
        { id: 'rainbow', icon: '🌈', owned: albumState.owned.includes('rainbow') }
    ];
    ornamentList.innerHTML = ornamentOptions.map(option =>
        `<button type="button" class="decorate-option ${option.owned ? '' : 'locked'} ${decorationState.ornament === option.id ? 'selected' : ''}" data-ornament="${option.id}" ${option.owned ? '' : 'disabled'}>${option.icon}</button>`
    ).join('');

    ornamentList.querySelectorAll('[data-ornament]').forEach(button => {
        button.onclick = () => {
            decorationState.ornament = button.dataset.ornament;
            renderDecorator();
        };
    });
}

$('decorate').onclick = () => {
    renderDecorator();
    openFeatureModal(decorateModal);
};
$('closeDecorate').onclick = () => decorateModal.close();
decorateModal.addEventListener('cancel', event => {
    event.preventDefault();
    decorateModal.close();
});
$('saveDecorations').onclick = () => {
    try {
        localStorage.setItem('christmas-decorations', JSON.stringify(decorationState));
    } catch (error) {
        console.warn('ไม่สามารถบันทึกการแต่งต้นไม้ได้', error);
    }
    burstTarget = 0.8;
    decorateModal.close();
    show('EPIC', 'ต้นไม้ของคุณสวยขึ้นแล้ว!', 'บันทึกดาวและเครื่องประดับเรียบร้อย');
};

$('shareWorld').onclick = () => openFeatureModal(worldModal);
$('closeWorld').onclick = () => worldModal.close();
worldModal.addEventListener('cancel', event => {
    event.preventDefault();
    worldModal.close();
});

$('shareWorldLink').onclick = async () => {
    const wish = $('worldWish').value.trim();
    if (!wish) {
        $('worldWish').focus();
        $('shareStatus').textContent = 'กรอกคำอวยพรก่อนส่งลิงก์นะ';
        return;
    }

    completeMission('wish');
    const payload = {
        wish,
        theme: save.theme,
        topper: decorationState.topper,
        ornament: decorationState.ornament
    };
    const url = new URL(location.href);
    url.hash = `world=${encodeURIComponent(JSON.stringify(payload))}`;
    $('shareStatus').textContent = url.href;

    try {
        if (navigator.share) {
            await navigator.share({
                title: 'Christmas Miracle',
                text: wish,
                url: url.href
            });
        } else if (navigator.clipboard) {
            await navigator.clipboard.writeText(url.href);
            $('shareStatus').textContent = 'คัดลอกลิงก์แล้ว: ' + url.href;
        }
    } catch (error) {
        console.warn('ไม่สามารถส่งลิงก์ได้', error);
    }
};

function receiveFriendWorld() {
    if (!location.hash.startsWith('#world=')) return;
    try {
        const payload = JSON.parse(decodeURIComponent(location.hash.slice(7)));
        if (Number.isInteger(payload.theme) && themeData[payload.theme]) {
            applyTheme(payload.theme, false);
        }
        if (payload.topper) decorationState.topper = payload.topper;
        if (payload.ornament) decorationState.ornament = payload.ornament;
        const banner = document.createElement('div');
        banner.className = 'friend-wish-banner';
        banner.innerHTML = `<strong>A LITTLE MIRACLE FROM YOUR FRIEND</strong><span>${String(payload.wish || '').replace(/[<>]/g, '')}</span>`;
        document.body.appendChild(banner);
        setTimeout(() => banner.remove(), 10000);
        burstTarget = 1;
    } catch (error) {
        console.warn('ไม่สามารถโหลดโลกเพื่อนได้', error);
    }
}

getMissionDateReset();
saveMissions();
persistAlbum();
renderMissions();
renderAlbum();
receiveFriendWorld();

let savedWishes = [];
try {
    const stored = JSON.parse(localStorage.getItem('christmas-star-wishes') || '[]');
    if (Array.isArray(stored)) savedWishes = stored;
} catch (error) {
    console.warn('โหลดคำอธิษฐานไม่ได้', error);
}

$('sendStarWish').onclick = () => {
    const wish = starWishInput.value.trim();
    if (!wish) { starWishInput.focus(); return; }
    savedWishes.push({ message: wish, date: new Date().toISOString() });
    let detail = 'บันทึกคำอธิษฐานไว้ในเครื่องแล้ว ✦';
    try {
        localStorage.setItem('christmas-star-wishes', JSON.stringify(savedWishes));
    } catch (error) {
        detail = 'คำอธิษฐานอยู่ในหน้านี้ แต่ไม่สามารถบันทึกลงเครื่องได้';
    }
    starWishModal.close();
    starWishInput.value = '';
    completeMission('wish');
    for (let i = 0; i < 5; i++) {
        setTimeout(() => createFirework(randomRange(W * .2, W * .8), randomRange(H * .1, H * .5)), i * 250);
    }
    show('MAKE A WISH', 'ขอให้คำอธิษฐานของคุณกลายเป็นจริง', detail);
};
$('closeStarWish').onclick = () => starWishModal.close();

function celebrateChristmas() {
    if (christmasCelebrated) return;
    christmasCelebrated = true;
    applyTheme(1);
    if (starWishModal.open) starWishModal.close();
    show('LEGENDARY', 'Merry Christmas! 🎄', 'ขอให้คริสต์มาสปีนี้เป็นวันที่พิเศษที่สุด');
    for (let i = 0; i < 5; i++) setTimeout(gift, i * 700);
    for (let i = 0; i < 15; i++) {
        setTimeout(() => createFirework(randomRange(W * .1, W * .9), randomRange(H * .1, H * .6)), i * 400);
    }
    spawnSanta();
}

function checkChristmasDay(now) {
    if (now.getMonth() === 11 && now.getDate() === 25) {
        $('count').classList.add('christmas-day');
        celebrateChristmas();
    } else {
        $('count').classList.remove('christmas-day');
        christmasCelebrated = false;
    }
}

setTimeout(spawnSanta, 10000);
setTimeout(spawnShootingStar, 5000);
scheduleSanta();
scheduleShootingStar();
window.testSanta = spawnSanta;
window.testStar = spawnShootingStar;
window.testChristmas = () => { christmasCelebrated = false; celebrateChristmas(); };
window.testFirework = () => createFirework(W / 2, H / 3);


window.viewWishes = () => { console.table(savedWishes); return savedWishes; };

// ==================================================
// 23. เริ่มต้นระบบทั้งหมด
// ==================================================

// โหลดธีมล่าสุดที่บันทึกไว้
applyTheme(save.theme, false);


// เริ่มวาดต้นคริสต์มาส
requestAnimationFrame(draw);


// เริ่มระบบนับถอยหลัง
tick();

setInterval(tick, 250);


// สร้างของขวัญแรกหลังเปิดเว็บไซต์ 3.5 วินาที
setTimeout(gift, 3500);


// แสดงข้อความใน Console
console.log(
    '🎄 Christmas Miracle 2026 V3.0'
);

console.log(
    '✨ Theme System Ready'
);

console.log(
    '🎁 Gift System Ready'
);

console.log(
    '🎵 Audio System Ready'
);


/* ==================================================
   END OF CHRISTMAS MIRACLE 2026
   ================================================== */
