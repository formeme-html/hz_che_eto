import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { FilmPass } from 'three/addons/postprocessing/FilmPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x030308); // почти чёрный
scene.fog = new THREE.FogExp2(0x030308, 0.01);
const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(8, 3.0, 13);
camera.lookAt(0, 0, 0);
const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: "high-performance"
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.9; // снижена экспозиция для более тёмного вида
document.body.appendChild(renderer.domElement);
const renderScene = new RenderPass(scene, camera);
const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 1.5, 0.4, 0.85);
bloomPass.threshold = 0.2;
bloomPass.strength = 0.35;
bloomPass.radius = 0.7;
const filmPass = new FilmPass(0.3, 0.6, 2048, false);
filmPass.renderToScreen = false;
const fxaaPass = new ShaderPass(FXAAShader);
const pixelRatio = renderer.getPixelRatio();
fxaaPass.uniforms['resolution'].value.x = 1 / (window.innerWidth * pixelRatio);
fxaaPass.uniforms['resolution'].value.y = 1 / (window.innerHeight * pixelRatio);
const composer = new EffectComposer(renderer);
composer.addPass(renderScene);
composer.addPass(bloomPass);
composer.addPass(filmPass);
composer.addPass(fxaaPass);
fxaaPass.renderToScreen = true;
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.4;
controls.enableZoom = true;
controls.enablePan = false;
controls.enableTilt = true;
controls.maxPolarAngle = Math.PI / 1.8;
controls.minDistance = 5;
controls.maxDistance = 22;
controls.target.set(0, 0.2, 0);
const ambientLight = new THREE.AmbientLight(0x303850, 0.5);
scene.add(ambientLight);
const keyLight = new THREE.PointLight(0x90a0c0, 0.8, 40);
keyLight.position.set(5, 5, 6);
scene.add(keyLight);
const fillLight = new THREE.PointLight(0x7060a0, 0.6, 40);
fillLight.position.set(-6, 3, -7);
scene.add(fillLight);
const accentLight = new THREE.PointLight(0x5080a0, 0.5, 35);
accentLight.position.set(3, -2, -9);
scene.add(accentLight);
const backLight = new THREE.PointLight(0x8060a0, 0.4, 35);
backLight.position.set(-4, 5, 10);
scene.add(backLight);
const topLight = new THREE.DirectionalLight(0xa0a8c0, 0.3);
topLight.position.set(2, 10, 3);
scene.add(topLight);

function addLightSphere(color, pos, intensity = 0.5, size = 0.12) {
    const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(size, 12, 12),
        new THREE.MeshStandardMaterial({
            color: color,
            emissive: color,
            emissiveIntensity: intensity,
            roughness: 0.6
        })
    );
    sphere.position.copy(pos);
    scene.add(sphere);
}
addLightSphere(0x90a0c0, keyLight.position, 0.6);
addLightSphere(0x7060a0, fillLight.position, 0.5);
addLightSphere(0x5080a0, accentLight.position, 0.4);
addLightSphere(0x8060a0, backLight.position, 0.4);

function createParticleTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, 'rgba(200,210,240,0.9)');
    gradient.addColorStop(0.5, 'rgba(140,160,200,0.5)');
    gradient.addColorStop(0.8, 'rgba(80,100,150,0.15)');
    gradient.addColorStop(1, 'rgba(40,60,100,0)');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);

    return new THREE.CanvasTexture(canvas);
}
const particleTexture = createParticleTexture();
const coreGroup = new THREE.Group();
const knotGeo = new THREE.TorusKnotGeometry(2.0, 0.5, 280, 48);
const knotMat = new THREE.MeshPhysicalMaterial({
    color: 0x1a2a4a,
    emissive: new THREE.Color(0x102030),
    roughness: 0.65,
    metalness: 0.05,
    clearcoat: 0.6,
    clearcoatRoughness: 0.3,
    transparent: true,
    opacity: 0.8,
    emissiveIntensity: 0.5,
    ior: 1.4,
    reflectivity: 0.2
});
const knot = new THREE.Mesh(knotGeo, knotMat);
coreGroup.add(knot);
const innerKnotGeo = new THREE.TorusKnotGeometry(1.4, 0.3, 240, 32);
const innerKnotMat = new THREE.MeshPhysicalMaterial({
    color: 0x2a1a3a,
    emissive: new THREE.Color(0x201030),
    roughness: 0.55,
    metalness: 0.0,
    clearcoat: 0.7,
    clearcoatRoughness: 0.25,
    transparent: true,
    opacity: 0.75,
    emissiveIntensity: 0.4,
    ior: 1.45
});
const innerKnot = new THREE.Mesh(innerKnotGeo, innerKnotMat);
coreGroup.add(innerKnot);
const wireKnotGeo = new THREE.TorusKnotGeometry(2.3, 0.62, 220, 32);
const wireKnotMat = new THREE.MeshStandardMaterial({
    color: 0x304060,
    emissive: new THREE.Color(0x182840),
    wireframe: true,
    transparent: true,
    opacity: 0.2,
    emissiveIntensity: 0.3
});
const wireKnot = new THREE.Mesh(wireKnotGeo, wireKnotMat);
coreGroup.add(wireKnot);
const ringGeo = new THREE.TorusGeometry(3.0, 0.045, 80, 400);
const ringMat = new THREE.MeshStandardMaterial({
    color: 0x284060,
    emissive: new THREE.Color(0x182840),
    transparent: true,
    opacity: 0.4,
    emissiveIntensity: 0.4,
    side: THREE.DoubleSide,
    roughness: 0.7
});
const ring = new THREE.Mesh(ringGeo, ringMat);
ring.rotation.x = Math.PI / 2;
ring.rotation.z = 0.3;
coreGroup.add(ring);
const ring2Geo = new THREE.TorusGeometry(3.5, 0.03, 64, 400);
const ring2Mat = new THREE.MeshPhysicalMaterial({
    color: 0x302050,
    emissive: new THREE.Color(0x201840),
    transparent: true,
    opacity: 0.35,
    emissiveIntensity: 0.35,
    side: THREE.DoubleSide,
    roughness: 0.6,
    clearcoat: 0.4
});
const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
ring2.rotation.x = 1.4;
ring2.rotation.y = 0.6;
coreGroup.add(ring2);
const arcGeo = new THREE.TorusGeometry(4.0, 0.02, 32, 200, Math.PI * 1.5);
const arcMat = new THREE.MeshStandardMaterial({
    color: 0x385070,
    emissive: new THREE.Color(0x203050),
    transparent: true,
    opacity: 0.25,
    side: THREE.DoubleSide,
    emissiveIntensity: 0.3
});
const arc = new THREE.Mesh(arcGeo, arcMat);
arc.rotation.x = 0.8;
arc.rotation.y = 0.9;
coreGroup.add(arc);

scene.add(coreGroup);

const particleGroup = new THREE.Group();

function createParticleField(count, hueRange, satRange, lightRange, sizeBase, type = 'spiral') {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    const color = new THREE.Color();

    for (let i = 0; i < count; i++) {
        let x, y, z;
        const t = i / count;

        if (type === 'spiral') {
            const r = 4.2 + Math.sin(i * 0.03) * 1.8;
            const theta = i * 0.15;
            const phi = Math.sin(i * 0.07) * 0.8;
            x = Math.cos(theta) * r * Math.cos(phi);
            z = Math.sin(theta) * r * Math.cos(phi);
            y = Math.sin(phi) * r * 1.8 + Math.cos(i * 0.12) * 1.2;
        } else if (type === 'shell') {
            const u = Math.random();
            const v = Math.random();
            const theta = 2 * Math.PI * u;
            const phi = Math.acos(2 * v - 1);
            const rad = 4.8 + Math.sin(theta * 5) * 0.8 + Math.cos(phi * 4) * 0.7;
            x = rad * Math.sin(phi) * Math.cos(theta);
            y = rad * Math.sin(phi) * Math.sin(theta) * 0.9;
            z = rad * Math.cos(phi);
        } else {
            const R = 4.5;
            const rTube = 2.0;
            const u = Math.random() * 2 * Math.PI;
            const v = Math.random() * 2 * Math.PI;
            x = (R + rTube * Math.cos(v)) * Math.cos(u);
            y = (R + rTube * Math.cos(v)) * Math.sin(u) * 0.8;
            z = rTube * Math.sin(v) * 1.4 + Math.sin(u * 3) * 0.5;
        }

        x += (Math.random() - 0.5) * 0.3;
        y += (Math.random() - 0.5) * 0.3;
        z += (Math.random() - 0.5) * 0.3;

        positions[i * 3] = x;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = z;

        const hue = (hueRange[0] + (y * 0.03) + (x * 0.02) + t * 0.2) % 1.0;
        const sat = satRange[0] + Math.random() * (satRange[1] - satRange[0]);
        const light = lightRange[0] + Math.random() * (lightRange[1] - lightRange[0]);
        color.setHSL(hue, sat * 0.8, light * 0.7); // снижена насыщенность и светлота

        colors[i * 3] = color.r;
        colors[i * 3 + 1] = color.g;
        colors[i * 3 + 2] = color.b;

        sizes[i] = sizeBase * (0.6 + Math.random() * 0.7);
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const material = new THREE.ShaderMaterial({
        uniforms: {
            pointTexture: { value: particleTexture },
            time: { value: 0 }
        },
        vertexShader: `
          attribute float size;
          attribute vec3 color;
          varying vec3 vColor;
          varying float vAlpha;
          uniform float time;
          
          void main() {
            vColor = color;
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = size * (280.0 / -mvPosition.z) * (0.9 + 0.15 * sin(time * 0.4 + position.x));
            gl_Position = projectionMatrix * mvPosition;
            
            float dist = length(mvPosition.xyz);
            vAlpha = 0.5 * (1.0 - smoothstep(4.0, 18.0, dist));
          }
        `,
        fragmentShader: `
          uniform sampler2D pointTexture;
          varying vec3 vColor;
          varying float vAlpha;
          
          void main() {
            vec4 texColor = texture2D(pointTexture, gl_PointCoord);
            vec3 finalColor = vColor * texColor.rgb;
            gl_FragColor = vec4(finalColor, texColor.a * vAlpha * 0.9);
            gl_FragColor.rgb = pow(gl_FragColor.rgb, vec3(1.0 / 1.2));
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
    });

    return new THREE.Points(geometry, material);
}

const particles1 = createParticleField(6000, [0.55, 0.65], [0.4, 0.6], [0.3, 0.55], 0.1, 'spiral');
const particles2 = createParticleField(3500, [0.7, 0.8], [0.4, 0.6], [0.35, 0.6], 0.08, 'shell');
const particles3 = createParticleField(4500, [0.0, 0.1], [0.5, 0.7], [0.25, 0.5], 0.12, 'torus');
const particles4 = createParticleField(2500, [0.6, 0.7], [0.5, 0.7], [0.4, 0.65], 0.06, 'spiral');

particleGroup.add(particles1, particles2, particles3, particles4);
scene.add(particleGroup);

const starsGeometry = new THREE.BufferGeometry();
const starsCount = 3500;
const starPositions = new Float32Array(starsCount * 3);
const starColors = new Float32Array(starsCount * 3);

for (let i = 0; i < starsCount; i++) {
    const r = 60 + Math.random() * 80;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos((Math.random() * 2) - 1);

    starPositions[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
    starPositions[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * r;
    starPositions[i * 3 + 2] = Math.cos(phi) * r;

    const intensity = 0.15 + Math.random() * 0.3;
    starColors[i * 3] = 0.5 * intensity;
    starColors[i * 3 + 1] = 0.6 * intensity;
    starColors[i * 3 + 2] = 0.8 * intensity;
}
starsGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
starsGeometry.setAttribute('color', new THREE.BufferAttribute(starColors, 3));

const starsMaterial = new THREE.PointsMaterial({
    size: 0.2,
    map: particleTexture,
    vertexColors: true,
    blending: THREE.AdditiveBlending,
    depthWrite: true,
    transparent: true,
    sizeAttenuation: true
});
const stars = new THREE.Points(starsGeometry, starsMaterial);
scene.add(stars);

const linesGroup = new THREE.Group();

function createGlowLine(pointsArray, color, width = 0.025) {
    const curve = new THREE.CatmullRomCurve3(pointsArray);
    const tubeGeo = new THREE.TubeGeometry(curve, 500, width, 24, false);
    const tubeMat = new THREE.MeshPhysicalMaterial({
        color: color,
        emissive: color,
        transparent: true,
        opacity: 0.25,
        side: THREE.DoubleSide,
        emissiveIntensity: 0.4,
        roughness: 0.5,
        clearcoat: 0.4
    });
    return new THREE.Mesh(tubeGeo, tubeMat);
}

const pts1 = [
    new THREE.Vector3(4.2, 1.2, 2.5),
    new THREE.Vector3(2.5, 3.0, 0.8),
    new THREE.Vector3(-0.3, 3.8, -2.0),
    new THREE.Vector3(-3.0, 2.0, -3.2),
    new THREE.Vector3(-3.8, -0.5, -1.8),
    new THREE.Vector3(-2.0, -3.2, 2.0),
    new THREE.Vector3(1.8, -2.8, 3.8),
    new THREE.Vector3(4.2, 1.2, 2.5)
];
linesGroup.add(createGlowLine(pts1, 0x405080, 0.024));

const pts2 = [
    new THREE.Vector3(-2.5, 3.0, 3.8),
    new THREE.Vector3(1.0, 4.0, 2.0),
    new THREE.Vector3(3.5, 1.8, -1.5),
    new THREE.Vector3(2.5, -2.0, -3.5),
    new THREE.Vector3(-1.0, -3.5, -2.8),
    new THREE.Vector3(-3.5, -1.5, 0.8),
    new THREE.Vector3(-3.0, 1.8, 3.0),
    new THREE.Vector3(-2.5, 3.0, 3.8)
];
linesGroup.add(createGlowLine(pts2, 0x503060, 0.020));

const pts3 = [
    new THREE.Vector3(0.2, -1.8, 5.0),
    new THREE.Vector3(3.8, -1.0, 2.8),
    new THREE.Vector3(3.2, 2.8, -0.8),
    new THREE.Vector3(0.8, 3.5, -3.0),
    new THREE.Vector3(-3.0, 1.2, -2.2),
    new THREE.Vector3(-3.2, -2.2, 1.2),
    new THREE.Vector3(-0.8, -3.0, 3.2),
    new THREE.Vector3(0.2, -1.8, 5.0)
];
linesGroup.add(createGlowLine(pts3, 0x306060, 0.018));

scene.add(linesGroup);

const sphereGroup = new THREE.Group();
for (let i = 0; i < 36; i++) {
    const size = 0.07 + Math.random() * 0.1;
    const sphereMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color().setHSL(0.58 + Math.random() * 0.25, 0.5, 0.35),
        emissive: new THREE.Color().setHSL(0.6, 0.6, 0.15),
        emissiveIntensity: 0.4,
        roughness: 0.6
    });
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(size, 12, 12), sphereMat);
    const angle = (i / 36) * Math.PI * 2;
    const radius = 5.2 + Math.random() * 2.5;
    const height = (Math.random() - 0.5) * 6.0;
    sphere.position.x = Math.cos(angle * 2.3) * radius;
    sphere.position.z = Math.sin(angle * 1.8) * radius;
    sphere.position.y = height;
    sphere.userData = {
        baseAngle: angle,
        radius: radius,
        height: height,
        speed: 0.001 + Math.random() * 0.002,
        phase: Math.random() * 10
    };
    sphereGroup.add(sphere);
}
scene.add(sphereGroup);

const clock = new THREE.Clock();

function animate() {
    const delta = clock.getDelta();
    const elapsedTime = performance.now() * 0.001;
    controls.update();
    coreGroup.rotation.y = elapsedTime * 0.06;
    coreGroup.rotation.x = Math.sin(elapsedTime * 0.1) * 0.08;
    coreGroup.rotation.z = elapsedTime * 0.02;
    particleGroup.rotation.y = elapsedTime * 0.015;
    particleGroup.rotation.x = Math.sin(elapsedTime * 0.08) * 0.06;
    linesGroup.rotation.y = elapsedTime * 0.01;
    linesGroup.rotation.x = Math.sin(elapsedTime * 0.09) * 0.04;
    stars.rotation.y = elapsedTime * 0.0015;
    [particles1, particles2, particles3, particles4].forEach(p => {
        if (p.material.uniforms) {
            p.material.uniforms.time.value = elapsedTime * 0.4;
        }
    });

    sphereGroup.children.forEach((sphere, idx) => {
        const data = sphere.userData;
        if (data) {
            const newAngle = data.baseAngle + elapsedTime * data.speed;
            sphere.position.x = Math.cos(newAngle * 2.3) * data.radius;
            sphere.position.z = Math.sin(newAngle * 1.8) * data.radius;
            sphere.position.y = data.height + Math.sin(elapsedTime * 1.1 + data.phase) * 0.6;

            const pulse = 0.4 + 0.2 * Math.sin(elapsedTime * 1.5 + idx);
            sphere.material.emissiveIntensity = pulse * 0.6;
        }
    });

    bloomPass.strength = 0.3 + 0.08 * Math.sin(elapsedTime * 0.25);

    composer.render();
    requestAnimationFrame(animate);
}

animate();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);

    const pixelRatio = renderer.getPixelRatio();
    fxaaPass.uniforms['resolution'].value.x = 1 / (window.innerWidth * pixelRatio);
    fxaaPass.uniforms['resolution'].value.y = 1 / (window.innerHeight * pixelRatio);
});