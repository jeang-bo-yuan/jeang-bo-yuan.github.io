/**
 * 這個檔案包含了一個簡單的資源池（Resource Pool）實現，用於管理 Three.js 中的幾何體和材質資源。資源池可以有效地重複使用資源，避免頻繁創建和銷毀對象，從而提高性能。
 */
import { MTLLoader } from "three/addons/loaders/MTLLoader.js";
import { OBJLoader } from "three/addons/loaders/OBJLoader.js";
import { TextureLoader } from "three";
import * as THREE from 'three';

class MTLResourcePool {
    constructor() {
        this.uuidSet = new Set(); // 用於追蹤已加載的材質 UUID
        this.pool = new Map(); // 使用 Map 來存儲已加載的材質資源
    }

    get(url) {
        if (this.pool.has(url)) {
            return this.pool.get(url); // 如果資源已存在，直接返回
        }
        // 如果資源不存在，則加載並存入資源池
        const mtlLoader = new MTLLoader();
        return new Promise(
            (resolve, reject) => {
                mtlLoader.load(url, (materials) => {
                    materials.uuid = THREE.MathUtils.generateUUID(); // 為材質生成唯一的 UUID
                    this.pool.set(url, materials);
                    this.uuidSet.add(materials.uuid);
                    console.log(`MTL loaded: ${url}(uuid: ${materials.uuid})`);
                    resolve(materials);
                }, undefined, reject);
            }
        );
    }

    insidePool(materials) {
        return this.uuidSet.has(materials.uuid); // 檢查材質是否在資源池中
    }
}

class OBJResourcePool {
    constructor() {
        this.pool = new Map(); // 使用 Map 來存儲已加載的幾何體資源
        this.uuidSet = new Set(); // 用於追蹤已加載的幾何體 UUID
    }

    get(url, materials) {
        const materialInfo = materials?.materialsInfo ?? materials ?? null;
        const cacheKey = JSON.stringify([url, materialInfo]);
        if (this.pool.has(cacheKey)) {
            return this.pool.get(cacheKey); // 如果資源已存在，直接返回
        }

        const objLoader = new OBJLoader();
        if (materials) {
            objLoader.setMaterials(materials);
        }
        return new Promise(
            (resolve, reject) => {
                objLoader.load(url, (object) => {
                    this.pool.set(cacheKey, object);
                    this.uuidSet.add(object.uuid);
                    console.log(`OBJ loaded: ${url} (uuid: ${object.uuid}) with materials (uuid: ${materials?.uuid ?? "N/A"})`);
                    resolve(object);
                }, undefined, reject);
            }
        );
    }

    insidePool(object) {
        return this.uuidSet.has(object.uuid); // 檢查幾何體是否在資源池中
    }
}

class TextureResourcePool {
    constructor() {
        this.pool = new Map(); // 使用 Map 來存儲已加載的紋理資源
        this.uuidSet = new Set(); // 用於追蹤已加載的紋理 UUID
    }

    get(url) {
        if (this.pool.has(url)) {
            return this.pool.get(url); // 如果資源已存在，直接返回
        }
        const textureLoader = new TextureLoader();
        return new Promise(
            (resolve, reject) => {
                textureLoader.load(url, (texture) => {
                    this.pool.set(url, texture);
                    this.uuidSet.add(texture.uuid);
                    console.log(`Texture loaded: ${url}(uuid: ${texture.uuid})`);
                    resolve(texture);
                }, undefined, reject);
            }
        );
    }

    insidePool(texture) {
        return this.uuidSet.has(texture.uuid); // 檢查紋理是否在資源池中
    }
}

export { MTLResourcePool, OBJResourcePool, TextureResourcePool };
