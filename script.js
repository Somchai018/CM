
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


    // ลดเอฟเฟกต์ระเบิดอนุภาค
    burst *= 0.975;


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
        burst * 0.9 +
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

    burst = 0.7;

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

function show(rarity, message, detail) {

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
    burst = 1.5;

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

        }


        // ==========================================
        // Rare Gift : 25%
        // ==========================================

        else if (tier === 'RARE') {

            detail =
                'ขอให้โชคดีและมีความสุขตลอดปี!';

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

        burst = 0.8;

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
    <span>🎅🛷</span>
    <span style="display: inline-block; transform: scaleX(-1);">
        🦌🦌🦌
    </span>
`;
    skyEvents.append(santa);
    function removeSanta() {
        if (!santa.isConnected) return;
        santa.remove();
        santaActive = false;
    }
    santa.onclick = () => {
        const rect = santa.getBoundingClientRect();
        createFirework(rect.x + rect.width / 2, rect.y + rect.height / 2);
        gift();
        burst = 1.2;
        removeSanta();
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
        burst = 0.8;
    };
    setTimeout(() => star.remove(), 4100);
}

function scheduleShootingStar() {
    setTimeout(() => {
        spawnShootingStar();
        scheduleShootingStar();
    }, randomRange(8000, 20000));
}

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
