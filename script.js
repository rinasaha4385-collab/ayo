const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const config = {
    branchColor: "#4b2c20",
    heartColors: ["#ff4d6d", "#ff758f", "#ff8fa3", "#ffb3c1", "#ffccd5"],
    heartCount: 60 // Number of hearts falling at once
};

let fallingHearts = [];
let treeSegments = []; // Stores tree data to redraw it every frame

// --- Falling Heart Class ---
class FallingHeart {
    constructor() {
        this.reset();
        this.y = Math.random() * canvas.height; // Start at random height initially
    }

    reset() {
        this.x = Math.random() * canvas.width;
        this.y = -20;
        this.size = Math.random() * 6 + 4;
        this.speed = Math.random() * 1.5 + 1;
        this.drift = Math.random() * 0.02;
        this.angle = Math.random() * Math.PI * 2;
        this.color = config.heartColors[Math.floor(Math.random() * config.heartColors.length)];
    }

    draw() {
        ctx.fillStyle = this.color;
        drawHeartShape(this.x, this.y, this.size / 10);
    }

    update() {
        this.y += this.speed;
        this.x += Math.sin(this.angle) * 0.5; // Swaying motion
        this.angle += this.drift;
        if (this.y > canvas.height) this.reset();
    }
}

function drawHeartShape(x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(0, -3, -5, -3, -5, 0);
    ctx.bezierCurveTo(-5, 3, 0, 5, 0, 7);
    ctx.bezierCurveTo(0, 5, 5, 3, 5, 0);
    ctx.bezierCurveTo(5, -3, 0, -3, 0, 0);
    ctx.fill();
    ctx.restore();
}

// --- Scene Management ---
function startHeartRain() {
    for (let i = 0; i < config.heartCount; i++) {
        fallingHearts.push(new FallingHeart());
    }
    
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Redraw the completed tree segments so they stay visible
        treeSegments.forEach(seg => {
            ctx.beginPath();
            ctx.strokeStyle = config.branchColor;
            ctx.lineWidth = seg.w;
            ctx.lineCap = "round";
            ctx.moveTo(seg.x1, seg.y1);
            ctx.lineTo(seg.x2, seg.y2);
            ctx.stroke();
            if (seg.isTip) drawHeartShape(seg.x2, seg.y2, 1.2);
        });

        // Update and draw falling hearts
        fallingHearts.forEach(heart => {
            heart.update();
            heart.draw();
        });
        
        requestAnimationFrame(animate);
    }
    animate();
}

// --- Tree Growth Logic ---
function growBranch(startX, startY, length, angle, width, depth) {
    let currentLength = 0;
    function animate() {
        if (currentLength < length) {
            ctx.beginPath();
            ctx.strokeStyle = config.branchColor;
            ctx.lineWidth = width;
            ctx.lineCap = "round";
            ctx.moveTo(startX, startY);
            currentLength += 2;
            const endX = startX + Math.sin(angle) * currentLength;
            const endY = startY - Math.cos(angle) * currentLength;
            ctx.lineTo(endX, endY);
            ctx.stroke();
            requestAnimationFrame(animate);
        } else {
            const nextX = startX + Math.sin(angle) * length;
            const nextY = startY - Math.cos(angle) * length;
            
            // Save this segment to the list so the Rain animation can redraw it
            treeSegments.push({x1: startX, y1: startY, x2: nextX, y2: nextY, w: width, isTip: depth === 0});

            if (depth > 0) {
                setTimeout(() => {
                    growBranch(nextX, nextY, length * 0.75, angle - 0.4, width * 0.7, depth - 1);
                    growBranch(nextX, nextY, length * 0.75, angle + 0.4, width * 0.7, depth - 1);
                }, 150);
            } else if (fallingHearts.length === 0) {
                startHeartRain();
            }
        }
    }
    animate();
}

// Start tree on the right
growBranch(canvas.width * 0.75, canvas.height, 120, 0, 15, 7);