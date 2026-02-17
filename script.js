const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const countdownEl = document.getElementById('countdown');
const finalBoard = document.getElementById('final-board');
const clickOverlay = document.getElementById('click-to-play');
const iframe = document.getElementById('youtube-audio');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let fireworks = [];
let particles = [];
let textParticles = []; 
let stage = 0; 
let timer = 0;
let isStarted = false;
let matrixHue = 0;
const drops = Array(Math.floor(canvas.width / 14)).fill(1);

// CLICK ĐỂ PHÁT NHẠC VÀ CHẠY LUÔN
clickOverlay.addEventListener('click', () => {
    clickOverlay.style.display = 'none';
    // Load nhạc YouTube
    let musicSrc = iframe.src;
    iframe.src = musicSrc + "&autoplay=1";
    startApp();
});

function startApp() {
    let count = 5;
    const countTimer = setInterval(() => {
        if (count > 0) {
            countdownEl.innerText = count--;
        } else {
            countdownEl.innerText = "GO!";
            setTimeout(() => {
                countdownEl.style.display = 'none';
                isStarted = true;
            }, 500);
            clearInterval(countTimer);
        }
    }, 1000);
}

function getTextImagePixels(text) {
    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    tempCtx.fillStyle = "#fff";
    tempCtx.font = "bold 180px Arial"; 
    tempCtx.textAlign = "center";
    tempCtx.fillText(text, canvas.width / 2, canvas.height / 2);
    const imageData = tempCtx.getImageData(0, 0, canvas.width, canvas.height).data;
    const pixels = [];
    for (let y = 0; y < canvas.height; y += 8) {
        for (let x = 0; x < canvas.width; x += 8) {
            if (imageData[(y * canvas.width + x) * 4 + 3] > 128) pixels.push({x, y});
        }
    }
    return pixels;
}

class Particle {
    constructor(x, y, color, target = null) {
        this.x = x; this.y = y; this.color = color;
        this.alpha = 1; this.target = target;
        if (this.target) { this.life = 48; this.arrived = false; }
        else { this.vel = { x: (Math.random() - 0.5) * 12, y: (Math.random() - 0.5) * 12 }; this.decay = Math.random() * 0.03 + 0.015; }
    }
    update() {
        if (this.target) {
            if (!this.arrived) {
                this.x += (this.target.x - this.x) * 0.15;
                this.y += (this.target.y - this.y) * 0.15;
                if(Math.abs(this.x - this.target.x) < 1 && Math.abs(this.y - this.target.y) < 1) this.arrived = true;
            } else {
                this.life--;
                if (this.life <= 0) { this.alpha -= 0.03; this.y += 1; }
            }
        } else { this.x += this.vel.x; this.y += this.vel.y; this.vel.y += 0.15; this.alpha -= this.decay; }
    }
    draw() { ctx.globalAlpha = this.alpha; ctx.fillStyle = this.color; ctx.beginPath(); ctx.arc(this.x, this.y, 2, 0, Math.PI * 2); ctx.fill(); }
}

class Firework {
    constructor(startX, startY, targetX, targetY, color, text = null) {
        this.x = startX; this.y = startY; this.targetX = targetX; this.targetY = targetY;
        this.color = color; this.text = text; this.speed = 12;
    }
    update() {
        let dx = this.targetX - this.x; let dy = this.targetY - this.y;
        let dist = Math.sqrt(dx * dx + dy * dy);
        this.x += (dx / dist) * this.speed; this.y += (dy / dist) * this.speed;
        if (dist < 15) { this.explode(); return true; }
        return false;
    }
    explode() {
        if (this.text) {
            const pixels = getTextImagePixels(this.text);
            pixels.forEach(p => textParticles.push(new Particle(this.x, this.y, this.color, p)));
        } else { for (let i = 0; i < 40; i++) particles.push(new Particle(this.x, this.y, this.color)); }
    }
    draw() { ctx.fillStyle = this.color; ctx.beginPath(); ctx.arc(this.x, this.y, 3, 0, Math.PI * 2); ctx.fill(); }
}

function launchSequence() {
    if (!isStarted) return;
    timer++;
    const words = ["HAPPY", "NEW", "YEAR"];
    if (stage < 3) {
        if (timer === 1) for(let i=1; i<=5; i++) fireworks.push(new Firework(canvas.width/2, canvas.height, (canvas.width/6)*i, 200, `hsl(${Math.random()*360},100%,60%)`));
        if (timer === 80) {
            fireworks.push(new Firework(canvas.width/2, canvas.height, canvas.width/2, canvas.height/2, '#ff0000', words[stage]));
            fireworks.push(new Firework(canvas.width/2, canvas.height, 100, 300, 'gold'));
            fireworks.push(new Firework(canvas.width/2, canvas.height, canvas.width-100, 300, 'gold'));
        }
        if (timer === 200) { stage++; timer = 0; }
    } else {
        finalBoard.style.display = 'block';
        if (timer % 35 === 0) fireworks.push(new Firework(Math.random()*canvas.width, canvas.height, Math.random()*canvas.width, Math.random()*(canvas.height/2), `hsl(${Math.random()*360},100%,60%)`));
    }
}

function loop() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (isStarted) {
        matrixHue += 2;
        ctx.font = "14px Arial";
        drops.forEach((y, i) => {
            ctx.fillStyle = `hsl(${(matrixHue + i * 5) % 360}, 100%, 50%)`;
            ctx.fillText("HAPPY NEW YEAR "[Math.floor(Math.random()*15)], i * 14, y * 14);
            if (y * 14 > canvas.height && Math.random() > 0.98) drops[i] = 0;
            drops[i]++;
        });
        launchSequence();
    }
    fireworks.forEach((fw, i) => { fw.draw(); if (fw.update()) fireworks.splice(i, 1); });
    particles.forEach((p, i) => { p.update(); p.draw(); if (p.alpha <= 0) particles.splice(i, 1); });
    textParticles.forEach((p, i) => { p.update(); p.draw(); if (p.alpha <= 0) textParticles.splice(i, 1); });
    requestAnimationFrame(loop);
}
loop();