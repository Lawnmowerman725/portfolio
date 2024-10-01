const canvas = document.getElementById('animated-bg');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const hexSize = 50; // Size of the hexagons
const hexagons = []; // Array to hold hexagon data

// Function to create a hexagon
function drawHexagon(x, y, size, fillColor) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
        const angle = Math.PI / 3 * i; // 60 degrees
        const xPos = x + size * Math.cos(angle);
        const yPos = y + size * Math.sin(angle);
        ctx.lineTo(xPos, yPos);
    }
    ctx.closePath();
    ctx.fillStyle = fillColor;
    ctx.fill();
}

// Create honeycomb grid of hexagons
function init() {
    for (let y = 0; y < canvas.height + hexSize; y += hexSize * Math.sqrt(3)) {
        for (let x = 0; x < canvas.width + hexSize; x += hexSize * 3) {
            if (Math.floor(Math.random() * 3) != 0) {
                hexagons.push({ x, y });
            }
            if (Math.floor(Math.random() * 3) != 0) {
                let nX = x + (hexSize * 1.5);
                let nY = y + (hexSize * Math.sqrt(3) / 2);
                hexagons.push({ x: nX, y: nY });
            }
        }
    }

}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const time = Date.now() * 0.1; // Time variable for smoother animation

    hexagons.forEach(hex => {
        const darkness = (Math.sin((hex.x + hex.y + time) / 100) * 0.5 + 0.5); // Update darkness
        const fillColor = `rgba(${darkness * 40 + 215}, ${darkness * 40 + 215}, ${darkness * 30 + 225}, 1)`; // Grayscale
        drawHexagon(hex.x, hex.y, hexSize, fillColor); // Use consistent size
    });

    requestAnimationFrame(animate);
}

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    hexagons.length = 0; // Clear hexagons for new size
    init(); // Re-initialize
});

// Start the animation
init();
animate();
