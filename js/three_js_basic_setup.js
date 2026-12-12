/** 使用下列 importmap 來引入 three.js 與 OrbitControls 等 addon 模組，避免使用相對路徑或 CDN 直接引入。這樣可以更方便地管理依賴，並且在需要更新版本時，只需修改 importmap 即可。
<script type="importmap">
    {
        "imports": {
            "three": "https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js",
            "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/"
        }
    }
</script>
 */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// 建立場景
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf4f6f8);

// 建立地板
const grid = new THREE.GridHelper(20, 20, 0x9aa3ad, 0xd7dce1);
scene.add(grid);

// 建立渲染器 + 加入到 DOM
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.outputColorSpace = THREE.SRGBColorSpace;

// 相機與控制器
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
camera.position.copy(new THREE.Vector3(6, 6, 6));
camera.lookAt(new THREE.Vector3(0, 0, 0));
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(0, 1, 0);

// 照明
scene.add(new THREE.HemisphereLight(0xffffff, 0x7b8490, 2));
const keyLight = new THREE.DirectionalLight(0xffffff, 3);
keyLight.position.set(-4, 8, 6);
keyLight.castShadow = true;
// 1. 加上微小的負向深度偏移（數值可依場景大小在 -0.0001 ~ -0.005 之間微調）
// keyLight.shadow.bias = -0.0005;
// 2. 沿著法線方向做偏移（對這種垂直相交的牆面 / BoxGeometry 特別有效）
// keyLight.shadow.normalBias = 0.02;
scene.add(keyLight);

// 渲染迴圈
function render() {
    requestAnimationFrame(render);
    controls.update();
    renderer.render(scene, camera);
}
render();

/**
 * 設定 3D 模型預覽區域：
 * 1. 將渲染器的 DOM 元素加入到指定的 viewer 容器中。
 * 2. 當視窗大小改變時，更新渲染器尺寸與相機的長寬比。
 * @param {Element} viewer 
 */
function setupViewer(viewer) {
    viewer.appendChild(renderer.domElement);
    
    // 在視窗大小改變時，更新渲染器尺寸與相機的長寬比
    function resizeRenderer() {
        const width = viewer.clientWidth;
        const height = viewer.clientHeight;
        if (!width || !height) return;
    
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
    }

    window.addEventListener("resize", resizeRenderer);
    resizeRenderer();
}

/**
 * 設定相機看向指定的目標點
 * @param {THREE.Vector3} eye 
 * @param {THREE.Vector3} target 
 */
function cameraLookat(eye, target) {
    camera.position.copy(eye);
    camera.lookAt(target);
    camera.updateProjectionMatrix();
    controls.target.copy(target);
    controls.update();
}

export { scene, camera, renderer, controls, setupViewer, cameraLookat };
