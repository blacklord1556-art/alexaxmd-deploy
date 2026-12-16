// ============================================================
//   helper/menu2.js  —  .menu2 app-grid page
//   Renders a phone-style launcher: every app tile opens a
//   sheet of commands, and each command deep-links to wa.me.
//   Used by the /menu2 HTTP route (index.js) and by the
//   .menu2 command in alexa/AlexaXMD.js.  .menu is untouched.
// ============================================================
'use strict';

// ── Shared command catalogue ─────────────────────────────────
// One list drives both renderers (.menu2 text and the /menu2 page),
// so the two menus can never drift apart.
const P = t => ({ t, p: true }); // owner-only
const C = t => ({ t });          // public

const APPS = [
    { label: 'Settings', icon: '⚙️', color: 'linear-gradient(145deg,#667eea,#764ba2)', cmds: [
        P('.addowner'), P('.delowner'), C('.listowner'), C('.block'), C('.unblock'),
        C('.blocklist'), C('.anticall'), C('.joingc'), C('.join'), P('.restart'),
        C('.mode'), C('.edit'), C('.clearall'), C('.autobio'), C('.setpp'),
        C('.autoread'), C('.autotyping'), C('.autorecording'), C('.autorecordtype'),
        C('.autoviewstatus'), C('.autoreact'), C('.autolikestatus'), C('.chatbot'),
        P('.getsession'), P('.backup'), P('.update'), P('.setmenuimage'),
        C('.antidelete'), P('.setprefix'), C('.setfullpp'), C('.reveal'),
        C('.listgroup'), C('.listonline'), C('.setpaypoint'), C('.reportcommand'),
        P('.setbotname'), P('.setownername'), P('.setowner'), P('.setbotpic'),
        P('.setwebsite'), P('.setfont'), P('.seteffect'), C('.fonts'),
        P('.allmenu'), P('.deleteowner'), P('.deletesudo'), C('.delpaypoint'),
        P('.clearsession'), P('.deletesession'), P('.delsession'), P('.session'),
        P('.setbotimage'), P('.setdesk'), P('.setexif'), P('.setname'),
        P('.setppbot'), P('.setfullppp'), P('.settings'), C('.setlikestatus'),
        P('.prefix'), P('.freebot'), C('.disable'), C('.report'), C('.reportcmd'),
        P('.ev'), P('.shell'), C('.paypoint'), P('.addsudo'), P('.listsudo'),
        C('.auto_react'), C('.autostatusview'), C('.autoviewlike'),
        P('.setfullprofilepicture')
    ]},
    { label: 'Groups', icon: '👥', color: 'linear-gradient(145deg,#11998e,#38ef7d)', cmds: [
        C('.add'), C('.addall'), C('.promote'), C('.promoteall'), C('.demote'),
        C('.demoteall'), C('.kick'), C('.kickall'), C('.left'), C('.tagall'),
        C('.hidetag'), C('.totag'), C('.gc'), C('.warn'), C('.unwarn'),
        C('.all'), C('.antistatus'), C('.approve'), C('.reject'), C('.group'),
        C('.gcalert'), C('.addmetaai'), C('.removemetaai'), C('.opentime'),
        C('.closetime'), C('.setdesc'), C('.setgrouppicture'), C('.editinfo'),
        C('.invite'), C('.revoke'), C('.savecontact'), C('.sendcontact'),
        C('.contacttag'), C('.welcome'), C('.antilink'), C('.tagadmin'),
        C('.antibot'), C('.antispam'), C('.bcgc'), C('.bcgroup'), C('.everyone'),
        C('.gclink'), C('.gcstatus'), C('.group-jid'), C('.groupid'),
        C('.groupjid'), C('.grouplink'), C('.grouplist'), C('.groupprofile'),
        C('.groupsettings'), C('.groupstatus'), C('.here'), C('.resetlink'),
        C('.setgrouppp'), C('.setsubject'), C('.togroupstatus'), C('.warnings'),
        C('.contag'), C('.svcontact'), C('.sencontact'), C('.tag'),
        C('.delmetaai'), C('.emptychat'), C('.setppgc')
    ]},
    { label: 'AI', icon: '🤖', color: 'linear-gradient(145deg,#f093fb,#f5576c)', cmds: [
        C('.aivoice'), C('.ai'), C('.search'), C('.chatgpt'), C('.analyze'),
        C('.aimusic'), C('.aisong'), C('.copilot'), C('.gpt'),
        C('.countries'), C('.musicgen')
    ]},
    { label: 'Anime', icon: '🌸', color: 'linear-gradient(145deg,#ff6ec4,#7873f5)', cmds: [
        C('.animeavatar'), C('.animeblush'), C('.animewave'), C('.animesmile'),
        C('.animepoke'), C('.animewink'), C('.animebonk'), C('.animebully'),
        C('.neko'), C('.waifu'), C('.loli'), C('.anime')
    ]},
    { label: 'Img Maker', icon: '🎨', color: 'linear-gradient(145deg,#f7971e,#ffd200)', cmds: [
        C('.create'), C('.ephoto'), C('.brat'), C('.toanime'), C('.ephotolist'),
        C('.imagine'), C('.deepfake'), C('.firelogo'), C('.fakeigstory'),
        C('.carbon'), C('.enhance'), C('.hd'), C('.upscale'), C('.qr')
    ]},
    { label: 'Convert', icon: '🔄', color: 'linear-gradient(145deg,#4facfe,#00f2fe)', cmds: [
        C('.sticker'), C('.take'), C('.toimage'), C('.tovideo'), C('.toaudio'),
        C('.tovideonote'), C('.tomp3'), C('.stickerpack'), C('.rename'),
        C('.zipsearch'), C('.tovn'), C('.togif'), C('.toqr'), C('.addpdf'),
        C('.img2pdf'), C('.clearpdf'), C('.url'), C('.catbox'), C('.img2txt'),
        C('.get'), C('.fliptext'), C('.emojimix'), C('.tiny'), C('.ssweb'),
        C('.imgbb'), C('.tts'), C('.ocr'), C('.qrscan'), C('.vocalremover'),
        C('.colorize'), C('.remini'), C('.translate'), C('.removebg'),
        C('.toviewonce'), C('.image'), C('.image2pdf'), C('.toimg'),
        C('.tomp4'), C('.toaud'), C('.toonce'), C('.tourl'), C('.trt'),
        C('.stickerwm'), C('.swm'), C('.tgpack'), C('.video'),
        C('.videonote'), C('.scanqr'), C('.shorturl'), C('.smeme'),
        C('.steal'), C('.tempurl'), C('.vcf'), C('.tempemail'),
        C('.tempinbox'), C('.resetpdf'), C('.rv'), C('.screenshot'), C('.toptt')
    ]},
    { label: 'Fun', icon: '🎮', color: 'linear-gradient(145deg,#fa709a,#fee140)', cmds: [
        C('.snake'), C('.worm'), C('.readmore'), C('.define'), C('.flux'), C('.tictactoe'), C('.quotes'),
        C('.fact'), C('.truth'), C('.google'), C('.pickupline'), C('.flirt'),
        C('.story'), C('.stickkill'), C('.note'), C('.roast'), C('.listnote'),
        C('.deletenote'), C('.insult'), C('.wasted'), C('.fakechannel'),
        C('.fakedana'), C('.country'), C('.telegramsticker'), C('.rate'),
        C('.ship'), C('.bet'), C('.ttt'), C('.xo'), C('.xp'), C('.level'),
        C('.levelup'), C('.rank'), C('.leaderboard'), C('.lb'), C('.top'),
        C('.dana'), C('.fdana'), C('.fakech'), C('.day'), C('.jam'),
        C('.hour'), C('.menit'), C('.minute'), C('.second'), C('.detik'),
        C('.hari'), C('.del'), C('.ren'), C('.save'), C('.copy')
    ]},
    { label: 'Downloads', icon: '⬇️', color: 'linear-gradient(145deg,#30cfd0,#330867)', cmds: [
        C('.play'), C('.ytmp3'), C('.ytmp4'), C('.mediafire'), C('.wallpaper'),
        C('.hdwallpaper'), C('.pinterest'), C('.tiktok'), C('.instagram'),
        C('.facebook'), C('.img'), C('.aio'), C('.fdroid'), C('.song'),
        C('.twitter'), C('.apk'), C('.spotify'), C('.spotifysearch'),
        C('.gitclone'), C('.splay'), C('.nsfw'), C('.npm'),
        C('.knackvideo'), C('.tiktokstalk'), C('.apkdl'), C('.cloud'),
        C('.fb'), C('.fetch'), C('.fetchaud'), C('.fetchaudio'),
        C('.fetching'), C('.fetchvid'), C('.fetchvideo'), C('.ig'),
        C('.igstory'), C('.npmdl'), C('.npmdownload'), C('.npmdownloader'),
        C('.sc'), C('.sp'), C('.sps'), C('.tiktoksearch'), C('.twit'),
        C('.xdl'), C('.ytsearch')
    ]},
    { label: 'General', icon: '📱', color: 'linear-gradient(145deg,#a8ff78,#78ffd6)', cmds: [
        C('.owner'), C('.menu'), C('.test'), C('.alive'), C('.runtime'),
        C('.script'), C('.clearchat'), C('.delete'), C('.getpp'), C('.gemini'),
        C('.elevenlab'), C('.lyrics'), C('.yts'), C('.vv'), C('.getgrouppp'),
        P('.panel'), C('.vvdm'), C('.8ballpool'), C('.bible'), C('.quran'),
        C('.shazam'), C('.statusd'), C('.audiospeed'), P('.eval'),
        C('.jid'), C('.lid'), C('.tempmail'), C('.poll'), C('.getdevice'),
        C('.channel-id'), C('.group-id'), C('.pair'), C('.av'), C('.bot'),
        C('.device'), C('.getcase'), C('.ping'), C('.profile'), C('.repo'),
        C('.uptime'), C('.channelid')
    ]}
];


function generateSimpleMenu(pushname, botname, version, isOwner = false, botNumber = '') {
    const date = new Date().toLocaleDateString('en-US', {
        timeZone: 'Africa/Nairobi',
        weekday: 'long', month: 'short', day: 'numeric'
    });

    const esc = s => String(s).replace(/[&<>"']/g, c => ({
        '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
    }[c]));

    const apps = APPS

    const appsJson = JSON.stringify(apps).replace(/</g, '\\u003c');
    const botJson  = JSON.stringify(botNumber || '');

    return `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<title>${esc(botname || '🏀...⃪ͥ͢ ᷟ𐏓⃝⃪🏀𝑽𝒂𝒓𝒏𝒐𝒙 𝑿 𝑼𝒍𝒕𝒓𝒂𐏓⋆͙̈⍨⃝🏀')}</title>
<style>
    *{margin:0;padding:0;box-sizing:border-box;-webkit-tap-highlight-color:transparent}
    html,body{background:#000;color:#fff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif}
    body{min-height:100vh;display:flex;justify-content:center;align-items:flex-start;padding:12px 0}

    .phone{
        position:relative;
        width:100%;
        max-width:360px;
        min-height:640px;
        border-radius:38px;
        padding:10px 16px 16px;
        overflow:hidden;
        background:
            radial-gradient(circle at 20% 8%,  rgba(245,87,108,0.22), transparent 45%),
            radial-gradient(circle at 85% 28%, rgba(96,165,250,0.16), transparent 45%),
            radial-gradient(circle at 50% 105%,rgba(56,239,125,0.14), transparent 55%),
            #000;
        border:1px solid rgba(255,255,255,0.08);
        box-shadow:0 0 0 7px #0b0b0b, 0 24px 60px rgba(0,0,0,0.9);
    }

    .statusbar{
        display:flex;justify-content:space-between;align-items:center;
        font-size:11px;color:#fff;padding:2px 4px 0;font-weight:600;
        letter-spacing:0.3px;
    }
    .statusbar .icons{display:flex;gap:6px;font-size:10px;opacity:.85}

    .lock{text-align:center;padding:20px 0 10px}
    .bigclock{font-size:54px;font-weight:200;letter-spacing:-3px;line-height:1;color:#fff}
    .date{font-size:11px;color:#9a9a9a;margin-top:6px;letter-spacing:0.4px}
    .brand{
        margin-top:14px;font-size:18px;font-weight:800;letter-spacing:0.5px;
        background:linear-gradient(135deg,#ff416c,#fbbf24,#38ef7d);
        -webkit-background-clip:text;-webkit-text-fill-color:transparent;
        background-clip:text;
    }
    .user{font-size:10px;color:#8a8a8a;margin-top:6px}
    .user .badge{
        margin-left:4px;padding:1px 7px;border-radius:9px;font-size:8px;
        background:rgba(245,87,108,0.15);color:#ff6b81;
        border:1px solid rgba(245,87,108,0.25);
    }

    .homegrid{
        display:grid;grid-template-columns:repeat(3,1fr);
        gap:14px 8px;margin-top:16px;padding:0 4px;
    }
    .tile{
        background:none;border:none;display:flex;flex-direction:column;
        align-items:center;gap:6px;cursor:pointer;font-family:inherit;
    }
    .tile .icon{
        width:64px;height:64px;border-radius:18px;
        display:flex;align-items:center;justify-content:center;font-size:28px;
        box-shadow:inset 0 1px 0 rgba(255,255,255,0.3), 0 6px 16px rgba(0,0,0,0.55);
        transition:transform .12s ease;
    }
    .tile:active .icon{transform:scale(0.88)}
    .tile .label{font-size:10px;color:#d4d4d4;font-weight:500;text-align:center}

    .hint{text-align:center;font-size:9px;color:#3f3f3f;margin-top:20px;letter-spacing:1px}

    .footer{
        text-align:center;font-size:9px;color:#2e2e2e;
        margin-top:12px;padding-top:10px;
        border-top:1px solid rgba(255,255,255,0.04);
    }

    /* sliding sheet */
    .sheet{
        position:absolute;inset:0;z-index:10;
        background:#000;border-radius:38px;
        padding:14px 16px 16px;
        display:flex;flex-direction:column;
        transform:translateY(100%);
        transition:transform .3s cubic-bezier(.32,.72,0,1);
    }
    .sheet.open{transform:translateY(0)}
    .sheet-head{
        display:flex;align-items:center;gap:10px;
        padding:6px 0 14px;border-bottom:1px solid rgba(255,255,255,0.06);
    }
    .back{
        width:32px;height:32px;border-radius:50%;
        background:rgba(255,255,255,0.07);border:1px solid rgba(255,255,255,0.08);
        color:#fff;font-size:15px;cursor:pointer;
        display:flex;align-items:center;justify-content:center;
    }
    .back:active{transform:scale(0.9)}
    .sheet-title{font-size:14px;font-weight:700;color:#fff}
    .sheet-sub{font-size:9px;color:#666;margin-left:auto;letter-spacing:0.5px}

    .sheet-body{
        display:flex;flex-wrap:wrap;gap:6px;
        padding-top:14px;overflow-y:auto;flex:1;
        align-content:flex-start;
        -webkit-overflow-scrolling:touch;
    }
    .cmd{
        padding:7px 11px;border-radius:10px;font-size:11px;
        font-family:ui-monospace,Menlo,monospace;
        background:rgba(255,255,255,0.06);
        border:1px solid rgba(255,255,255,0.07);
        color:#e2e2e2;text-decoration:none;
        transition:transform .1s ease;
        white-space:nowrap;
    }
    .cmd:active{transform:scale(0.94)}
    .cmd.premium{
        color:#fbbf24;
        background:rgba(251,191,36,0.08);
        border-color:rgba(251,191,36,0.25);
    }
</style>
</head>
<body>
<div class="phone">

    <div class="statusbar">
        <span id="clock">--:--</span>
        <span class="icons">📶 &nbsp;🔋</span>
    </div>

    <div class="lock">
        <div class="bigclock" id="bigclock">--:--</div>
        <div class="date">${date}</div>
        <div class="brand">${esc(botname || '🏀...⃪ͥ͢ ᷟ𐏓⃝⃪🏀𝑽𝒂𝒓𝒏𝒐𝒙 𝑿 𝑼𝒍𝒕𝒓𝒂𐏓⋆͙̈⍨⃝🏀')}</div>
        <div class="user">${esc(pushname || 'User')}<span class="badge">${isOwner ? 'OWNER' : 'USER'}</span></div>
    </div>

    <div class="homegrid" id="homeGrid"></div>

    <div class="hint">TAP AN APP TO UNLOCK</div>
    <div class="footer">Powered by ${esc(botname || '🏀...⃪ͥ͢ ᷟ𐏓⃝⃪🏀𝑽𝒂𝒓𝒏𝒐𝒙 𝑿 𝑼𝒍𝒕𝒓𝒂𐏓⋆͙̈⍨⃝🏀')} · v${esc(version)}</div>

    <div class="sheet" id="sheet">
        <div class="sheet-head">
            <button class="back" id="backBtn">←</button>
            <span class="sheet-title" id="sheetTitle">—</span>
            <span class="sheet-sub" id="sheetCount"></span>
        </div>
        <div class="sheet-body" id="sheetBody"></div>
    </div>

</div>

<script>
(function() {
    var APPS = ${appsJson};
    var BOT  = ${botJson};

    var sheet      = document.getElementById('sheet');
    var sheetTitle = document.getElementById('sheetTitle');
    var sheetBody  = document.getElementById('sheetBody');
    var sheetCount = document.getElementById('sheetCount');
    var grid       = document.getElementById('homeGrid');

    function tick() {
        var now = new Date();
        var t = now.toLocaleTimeString('en-GB', {
            timeZone: 'Africa/Nairobi',
            hour: '2-digit', minute: '2-digit', hour12: false
        });
        document.getElementById('clock').textContent = t;
        document.getElementById('bigclock').textContent = t;
    }
    tick();
    setInterval(tick, 10000);

    APPS.forEach(function(app, i) {
        var tile = document.createElement('button');
        tile.className = 'tile';
        tile.type = 'button';

        var icon = document.createElement('span');
        icon.className = 'icon';
        icon.style.background = app.color;
        icon.textContent = app.icon;

        var label = document.createElement('span');
        label.className = 'label';
        label.textContent = app.label;

        tile.appendChild(icon);
        tile.appendChild(label);
        tile.addEventListener('click', function() { openSheet(i); });
        grid.appendChild(tile);
    });

    function openSheet(i) {
        var app = APPS[i];
        sheetTitle.textContent = app.icon + '  ' + app.label;
        sheetCount.textContent = app.cmds.length + ' CMDS';
        sheetBody.innerHTML = '';
        sheetBody.scrollTop = 0;

        app.cmds.forEach(function(c) {
            var a = document.createElement('a');
            a.className = 'cmd' + (c.p ? ' premium' : '');
            a.href = 'https://wa.me/' + BOT + '?text=' + encodeURIComponent(c.t);
            a.textContent = c.t;
            sheetBody.appendChild(a);
        });

        sheet.classList.add('open');
    }

    document.getElementById('backBtn').addEventListener('click', function() {
        sheet.classList.remove('open');
    });

    var startY = null;
    sheet.addEventListener('touchstart', function(e) {
        startY = e.touches[0].clientY;
    }, { passive: true });
    sheet.addEventListener('touchend', function(e) {
        if (startY === null) return;
        var dy = e.changedTouches[0].clientY - startY;
        if (dy > 80 && sheetBody.scrollTop <= 0) sheet.classList.remove('open');
        startY = null;
    }, { passive: true });
})();
</script>
</body>
</html>
    `;
}

/**
 * WhatsApp-rendered twin of the /menu2 page.
 * Groups the same APPS catalogue by category and wraps each command onto its
 * own line so nothing is cut off in a chat bubble. Owner-only commands get a
 * padlock, but only when the reader is the owner.
 */
function generateTextMenu(pushname, botname, version, isOwner = false, link = '') {
    const date = new Date().toLocaleDateString('en-US', {
        timeZone: 'Africa/Nairobi',
        weekday: 'long', month: 'short', day: 'numeric'
    });

    const PER_LINE = 4;
    const total = APPS.reduce((n, a) => n + a.cmds.length, 0);

    let out = `📱 *${botname} — MENU 2*\n`;
    out += `👤 ${pushname}${isOwner ? ' · OWNER' : ''}\n`;
    out += `🗓 ${date}\n`;
    out += `📦 ${APPS.length} categories · ${total} commands\n`;

    APPS.forEach((app, i) => {
        const list = isOwner ? app.cmds : app.cmds.filter(c => !c.p);
        if (!list.length) return;
        out += `\n━━━━━━━━━━━━━━━\n`;
        out += `${app.icon} *${app.label.toUpperCase()}* · ${list.length}\n`;
        for (let n = 0; n < list.length; n += PER_LINE) {
            const row = list.slice(n, n + PER_LINE)
                .map(c => (c.p ? '🔒' : '') + c.t)
                .join('  ');
            out += row + '\n';
        }
    });

    if (link) out += `\n━━━━━━━━━━━━━━━\n🌐 Tap for the app grid:\n${link}`;
    out += `\n\n_${botname} · v${version}_`;
    return out;
}

module.exports = { generateSimpleMenu, generateTextMenu };

