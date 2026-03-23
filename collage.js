const colors = ['#FCCD27', '#0F62FE', '#24A148', '#000000', '#EE0713'];
const collage = document.getElementById('collage');
let logos = [];
let shuffleTimer = null;

function getRandomShuffleInterval() {
    // Random interval between 4 and 10 seconds
    return (4 + Math.random() * 6) * 1000;
}

function scheduleNextShuffle() {
    clearTimeout(shuffleTimer);
    shuffleTimer = setTimeout(() => {
        generateCollage();
        scheduleNextShuffle();
    }, getRandomShuffleInterval());
}

// IBM 8-bar logo SVG path
function createIBMLogo(color) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 565 224');
    svg.innerHTML = `
        <g fill="${color}">
            <path fill-rule="evenodd" clip-rule="evenodd" d="M564.527 208.94V223.864H490.247V208.94H564.527ZM386.255 208.94V223.864H311.975V208.94H386.255ZM444.21 208.94L438.234 223.864L432.337 208.94H444.21ZM277.807 208.94C267.149 218.208 253.092 223.864 237.398 223.864H118.848V208.94H277.807ZM103.992 208.94V223.864H0V208.94H103.992ZM386.255 179.091V194.016H311.975V179.091H386.255ZM455.825 179.091L450.042 194.016H426.522L420.696 179.091H455.825ZM292.663 179.091C291.322 184.398 289.18 189.408 286.423 194.016H118.848V179.091H292.663ZM103.992 179.091V194.016H0V179.091H103.992ZM564.527 179.091V194.016H490.247V179.091H564.527ZM534.815 149.243V164.167H490.247V149.243H534.815ZM386.255 149.243V164.167H341.687V149.243H386.255ZM467.48 149.243L461.643 164.167H414.863L408.98 149.243H467.48ZM290.583 149.243C291.918 154.001 292.663 158.999 292.663 164.167H237.696V149.243H290.583ZM193.128 149.243V164.167H148.56V149.243H193.128ZM74.2799 149.243V164.167H29.7119V149.243H74.2799ZM534.815 119.394V134.318H490.247V119.394H534.815ZM386.255 119.394V134.318H341.687V119.394H386.255ZM479.121 119.394L473.312 134.318H403.043L397.279 119.394H479.121ZM272.31 119.394C277.434 123.607 281.846 128.655 285.235 134.318H148.56V119.394H272.31ZM74.2799 119.394V134.318H29.7119V119.394H74.2799ZM434.09 89.5456L438.251 101.609L442.409 89.5456H534.815V104.47H490.247V90.7559L485.196 104.47H391.158L386.255 90.7545V104.47H341.687V89.5456H434.09ZM74.2799 89.5456V104.47H29.7119V89.5456H74.2799ZM285.235 89.5456C281.846 95.2087 277.434 100.256 272.31 104.47H148.56V89.5456H285.235ZM534.815 59.6971V74.6214H447.564L452.823 59.6971H534.815ZM423.729 59.6971L428.988 74.6214H341.687V59.6971H423.729ZM292.663 59.6971C292.663 64.8636 291.918 69.8619 290.583 74.6214H237.696V59.6971H292.663ZM193.128 59.6971V74.6214H148.56V59.6971H193.128ZM74.2799 59.6971V74.6214H29.7119V59.6971H74.2799ZM413.442 29.8485L418.606 44.7728H311.977L311.975 29.8485H413.442ZM564.527 29.8485V44.7728H457.842L463.208 29.8485H564.527ZM286.423 29.8485C289.18 34.4561 291.322 39.4666 292.663 44.7728H118.848V29.8485H286.423ZM103.992 29.8485V44.7728H0V29.8485H103.992ZM403.011 0L408.272 14.9243H311.977L311.975 0H403.011ZM564.527 0V14.9243H468.351L473.489 0H564.527ZM237.398 0C252.978 0 267.151 5.6563 277.807 14.9243H118.848V0H237.398ZM103.992 0V14.9243H0V0H103.992Z" fill="${color}"/>
        </g>
    `;
    return svg;
}

function randomColor() {
    return colors[Math.floor(Math.random() * colors.length)];
}

function randomRotation() {
    // More dramatic rotation range from -90 to 90 degrees
    return Math.floor(Math.random() * 181) - 90;
}

function checkOverlap(x, y, width, height, rotation) {
    const padding = 10; // Reduced padding for tighter placement
    const corners = getRotatedCorners(x, y, width, height, rotation);

    for (let logo of logos) {
        const existingCorners = getRotatedCorners(
            logo.x, logo.y, logo.width, logo.height, logo.rotation
        );

        // Simple bounding box check with padding
        const box1 = getBoundingBox(corners);
        const box2 = getBoundingBox(existingCorners);

        if (!(box1.right + padding < box2.left ||
              box1.left - padding > box2.right ||
              box1.bottom + padding < box2.top ||
              box1.top - padding > box2.bottom)) {
            return true;
        }
    }
    return false;
}

function getRotatedCorners(x, y, width, height, rotation) {
    const rad = rotation * Math.PI / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const cx = x + width / 2;
    const cy = y + height / 2;

    const corners = [
        {x: x, y: y},
        {x: x + width, y: y},
        {x: x + width, y: y + height},
        {x: x, y: y + height}
    ];

    return corners.map(corner => {
        const dx = corner.x - cx;
        const dy = corner.y - cy;
        return {
            x: cx + dx * cos - dy * sin,
            y: cy + dx * sin + dy * cos
        };
    });
}

function getBoundingBox(corners) {
    const xs = corners.map(c => c.x);
    const ys = corners.map(c => c.y);
    return {
        left: Math.min(...xs),
        right: Math.max(...xs),
        top: Math.min(...ys),
        bottom: Math.max(...ys)
    };
}

function generateCollage() {
    const existingLogos = Array.from(collage.children);
    const existingCount = existingLogos.length;

    const containerWidth = collage.clientWidth;
    const containerHeight = collage.clientHeight;
    const centerX = containerWidth / 2;
    const centerY = containerHeight / 2;

    // Adaptive logo size based on container size - made even smaller
    const baseSize = Math.min(containerWidth, containerHeight) * 0.06;
    const logoWidth = baseSize * 2.5; // IBM logo is wider
    const logoHeight = baseSize;

    // Calculate target number of logos based on area - increased density
    const logoArea = logoWidth * logoHeight * 0.9; // Less space for rotation
    const containerArea = containerWidth * containerHeight;
    const targetCount = Math.max(30, Math.floor(containerArea / logoArea * 1.2)); // Minimum 30, 120% fill attempt

    // Track color usage to ensure at least 2 of each
    const colorCounts = {};
    colors.forEach(c => colorCounts[c] = 0);

    // Weighted random position - higher probability near center
    function getWeightedPosition() {
        // Use normal distribution centered on the middle with strong center bias
        const sigma = 0.16; // Slightly increased to allow more edge coverage
        let x, y, weight;

        do {
            // Box-Muller transform for normal distribution
            const u1 = Math.random();
            const u2 = Math.random();
            const z0 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
            const z1 = Math.sqrt(-2 * Math.log(u1)) * Math.sin(2 * Math.PI * u2);

            x = centerX + z0 * containerWidth * sigma;
            y = centerY + z1 * containerHeight * sigma;

            // Calculate weight based on distance from center with steeper falloff
            const dx = (x - centerX) / containerWidth;
            const dy = (y - centerY) / containerHeight;
            const distFromCenter = Math.sqrt(dx * dx + dy * dy);

            // Moderate exponential falloff to favor center but allow edges
            weight = Math.exp(-(distFromCenter * distFromCenter) / (2 * sigma * sigma * 0.7));

            // Reduce rejection at edges - allow bleeding
            if (distFromCenter > 0.4) {
                weight *= 0.3; // 30% chance for edge positions (up from 10%)
            }

        } while (Math.random() > weight);

        return {x, y};
    }

    // Check if rotation is too similar to nearby logos
    function getVariedRotation(x, y, logoData) {
        const checkRadius = logoWidth * 2;
        const nearbyRotations = logoData
            .filter(logo => {
                const dx = logo.x - x;
                const dy = logo.y - y;
                return Math.sqrt(dx * dx + dy * dy) < checkRadius;
            })
            .map(logo => logo.rotation);

        if (nearbyRotations.length === 0) {
            return randomRotation();
        }

        // Try to find a rotation that differs by at least 30 degrees from nearby logos
        let attempts = 0;
        let rotation;
        do {
            rotation = randomRotation();
            const isSufficientlyDifferent = nearbyRotations.every(r => {
                const diff = Math.abs(rotation - r);
                return diff > 30 && diff < 330; // Account for wrap-around
            });
            if (isSufficientlyDifferent) break;
            attempts++;
        } while (attempts < 20);

        return rotation;
    }

    // Get a color different from nearby logos
    function getVariedColorWithData(x, y, logoData) {
        const checkRadius = logoWidth * 2.5;
        const nearbyColors = logoData
            .filter(logo => {
                const dx = logo.x - x;
                const dy = logo.y - y;
                return Math.sqrt(dx * dx + dy * dy) < checkRadius;
            })
            .map(logo => logo.color);

        if (nearbyColors.length === 0) {
            return randomColor();
        }

        // Try to find a color different from nearby logos
        let attempts = 0;
        let color;
        do {
            color = randomColor();
            if (!nearbyColors.includes(color)) break;
            attempts++;
        } while (attempts < 15);

        return color;
    }

    function checkOverlapWithData(x, y, width, height, rotation, logoData) {
        const padding = 10;
        const corners = getRotatedCorners(x, y, width, height, rotation);

        for (let logo of logoData) {
            const existingCorners = getRotatedCorners(
                logo.x, logo.y, logo.width, logo.height, logo.rotation
            );

            const box1 = getBoundingBox(corners);
            const box2 = getBoundingBox(existingCorners);

            if (!(box1.right + padding < box2.left ||
                  box1.left - padding > box2.right ||
                  box1.bottom + padding < box2.top ||
                  box1.top - padding > box2.bottom)) {
                return true;
            }
        }
        return false;
    }

    let attempts = 0;
    const maxAttempts = targetCount * 100;

    const newLogos = [];
    const newLogoData = [];

    // Generate new logo positions
    while (newLogoData.length < targetCount && attempts < maxAttempts) {
        attempts++;

        // Allow logos to bleed off edges - no strict margin enforcement
        const pos = getWeightedPosition();
        const x = pos.x;
        const y = pos.y;

        const rotation = getVariedRotation(x, y, newLogoData);

        if (!checkOverlapWithData(x, y, logoWidth, logoHeight, rotation, newLogoData)) {
            const color = getVariedColorWithData(x, y, newLogoData);
            colorCounts[color]++;

            newLogoData.push({x, y, width: logoWidth, height: logoHeight, rotation, color});
        }
    }

    // Update existing logos to new positions or fade them out
    existingLogos.forEach((container, index) => {
        if (index < newLogoData.length) {
            // Reuse this logo - move it to new position
            const newData = newLogoData[index];
            container.classList.add('transitioning');
            container.style.left = newData.x + 'px';
            container.style.top = newData.y + 'px';
            container.style.width = newData.width + 'px';
            container.style.height = newData.height + 'px';
            container.style.transform = `rotate(${newData.rotation}deg)`;

            // Update color if different
            const currentColor = container.querySelector('g').getAttribute('fill');
            if (currentColor !== newData.color) {
                container.querySelector('g').setAttribute('fill', newData.color);
            }

            newLogos.push(container);
        } else {
            // Fade out excess logos
            container.classList.add('fade-out');
            setTimeout(() => container.remove(), 300);
        }
    });

    // Create new logos for any additional needed
    for (let i = existingCount; i < newLogoData.length; i++) {
        const data = newLogoData[i];
        const container = document.createElement('div');
        container.className = 'logo-container';
        container.style.left = data.x + 'px';
        container.style.top = data.y + 'px';
        container.style.width = data.width + 'px';
        container.style.height = data.height + 'px';

        // Set rotation immediately so logo fades in already rotated
        container.style.transform = `rotate(${data.rotation}deg)`;

        // Set animation delay based on distance from center for cascade effect
        const dx = (data.x + data.width/2 - centerX) / containerWidth;
        const dy = (data.y + data.height/2 - centerY) / containerHeight;
        const distFromCenter = Math.sqrt(dx * dx + dy * dy);
        const delay = distFromCenter * 0.4;
        container.style.animationDelay = delay + 's';

        const svg = createIBMLogo(data.color);
        container.appendChild(svg);
        collage.appendChild(container);

        // Add transitioning class after fade-in completes for future transitions
        setTimeout(() => {
            container.classList.add('transitioning');
        }, (delay + 0.8) * 1000);

        newLogos.push(container);
    }

    logos = newLogoData;
}

// Initial generation
setTimeout(() => {
    generateCollage();
    scheduleNextShuffle();
}, 100);

// Regenerate on resize with debouncing
let resizeTimeout;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    clearTimeout(shuffleTimer);
    resizeTimeout = setTimeout(() => {
        generateCollage();
        scheduleNextShuffle();
    }, 300);
});
