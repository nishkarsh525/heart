const themes = {
    molten: { color: 0xff1493, glow: 0xff69b4, particles: 0xff1493, hexGlow: '#ff69b4' },
    cosmic: { color: 0x9d4edd, glow: 0xc77dff, particles: 0x7209b7, hexGlow: '#c77dff' },
    emerald: { color: 0x10b981, glow: 0x34d399, particles: 0x059669, hexGlow: '#34d399' },
    morph: { color: 0x06b6d4, glow: 0x22d3ee, particles: 0x0891b2, hexGlow: '#22d3ee' }
};

let currentTheme = 'molten';
let isAnimating = true;
let scene, camera, renderer, heart, glow, particlesMesh, time = 0;
let velocities = [];

function initScene() {
    const container = document.getElementById('canvas-container');

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 1);
    container.appendChild(renderer.domElement);

    createHeart();
    camera.position.z = 5;
    animate();
}

function createHeart() {
    // Remove old objects
    if (heart) scene.remove(heart);
    if (glow) scene.remove(glow);
    if (particlesMesh) scene.remove(particlesMesh);

    scene.children = scene.children.filter(child => child instanceof THREE.Light);

    // Create heart shape
    const heartShape = new THREE.Shape();
    const x = 0,
        y = 0;
    heartShape.moveTo(x + 0.5, y + 0.5);
    heartShape.bezierCurveTo(x + 0.5, y + 0.5, x + 0.4, y, x, y);
    heartShape.bezierCurveTo(x - 0.6, y, x - 0.6, y + 0.7, x - 0.6, y + 0.7);
    heartShape.bezierCurveTo(x - 0.6, y + 1.1, x - 0.3, y + 1.54, x + 0.5, y + 1.9);
    heartShape.bezierCurveTo(x + 1.2, y + 1.54, x + 1.6, y + 1.1, x + 1.6, y + 0.7);
    heartShape.bezierCurveTo(x + 1.6, y + 0.7, x + 1.6, y, x + 1.0, y);
    heartShape.bezierCurveTo(x + 0.7, y, x + 0.5, y + 0.5, x + 0.5, y + 0.5);

    const extrudeSettings = {
        depth: 0.4,
        bevelEnabled: true,
        bevelSegments: 10,
        steps: 2,
        bevelSize: 0.1,
        bevelThickness: 0.1
    };

    const geometry = new THREE.ExtrudeGeometry(heartShape, extrudeSettings);
    geometry.center();

    const themeData = themes[currentTheme];
    const material = new THREE.MeshPhongMaterial({
        color: themeData.color,
        emissive: themeData.color,
        emissiveIntensity: 0.5,
        shininess: 100,
        specular: 0xffffff
    });

    heart = new THREE.Mesh(geometry, material);
    heart.rotation.z = Math.PI;
    scene.add(heart);

    // Glow effect
    const glowGeometry = geometry.clone();
    const glowMaterial = new THREE.MeshBasicMaterial({
        color: themeData.glow,
        transparent: true,
        opacity: 0.3,
        side: THREE.BackSide
    });
    glow = new THREE.Mesh(glowGeometry, glowMaterial);
    glow.rotation.z = Math.PI;
    glow.scale.multiplyScalar(1.1);
    scene.add(glow);

    // Particles
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 1500;
    const posArray = new Float32Array(particlesCount * 3);
    velocities = new Float32Array(particlesCount * 3);

    for (let i = 0; i < particlesCount * 3; i += 3) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI;
        const radius = 3 + Math.random() * 2;

        posArray[i] = radius * Math.sin(phi) * Math.cos(theta);
        posArray[i + 1] = radius * Math.sin(phi) * Math.sin(theta);
        posArray[i + 2] = radius * Math.cos(phi);

        velocities[i] = (Math.random() - 0.5) * 0.02;
        velocities[i + 1] = (Math.random() - 0.5) * 0.02;
        velocities[i + 2] = (Math.random() - 0.5) * 0.02;
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const particlesMaterial = new THREE.PointsMaterial({
        size: 0.03,
        color: themeData.particles,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
    });

    particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particlesMesh);

    // Lighting
    scene.children = scene.children.filter(child => !(child instanceof THREE.Light));

    const pointLight1 = new THREE.PointLight(themeData.glow, 2, 100);
    pointLight1.position.set(5, 5, 5);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(themeData.color, 1.5, 100);
    pointLight2.position.set(-5, -5, 5);
    scene.add(pointLight2);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
    scene.add(ambientLight);
}

function animate() {
    requestAnimationFrame(animate);
    time += 0.01;

    if (isAnimating && heart) {
        heart.rotation.y += 0.005;
        glow.rotation.y += 0.005;

        const scale = 1 + Math.sin(time * 2) * 0.05;
        heart.scale.set(scale, scale, scale);
        glow.scale.set(scale * 1.1, scale * 1.1, scale * 1.1);
    }

    if (particlesMesh) {
        const positions = particlesMesh.geometry.attributes.position.array;

        for (let i = 0; i < positions.length; i += 3) {
            positions[i] += velocities[i];
            positions[i + 1] += velocities[i + 1];
            positions[i + 2] += velocities[i + 2];

            const distance = Math.sqrt(
                positions[i] ** 2 +
                positions[i + 1] ** 2 +
                positions[i + 2] ** 2
            );

            if (distance > 6) {
                const theta = Math.random() * Math.PI * 2;
                const phi = Math.random() * Math.PI;
                const radius = 3;

                positions[i] = radius * Math.sin(phi) * Math.cos(theta);
                positions[i + 1] = radius * Math.sin(phi) * Math.sin(theta);
                positions[i + 2] = radius * Math.cos(phi);
            }
        }
        particlesMesh.geometry.attributes.position.needsUpdate = true;
        particlesMesh.rotation.y += 0.001;
    }

    renderer.render(scene, camera);
}

function changeTheme(theme) {
    currentTheme = theme;

    document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`.theme-btn.${theme}`).classList.add('active');

    const themeData = themes[theme];
    document.getElementById('name-text').style.textShadow =
        `0 0 30px ${themeData.hexGlow}, 0 0 60px ${themeData.hexGlow}`;

    createHeart();
}

function toggleAnimation() {
    isAnimating = !isAnimating;
    const dot = document.getElementById('status-dot');
    dot.classList.toggle('inactive');
}

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

initScene();