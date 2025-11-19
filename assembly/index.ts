/// <reference path="../node_modules/assemblyscript/std/assembly/index.d.ts" />

// AssemblyScriptで書かれた関数
// このファイルはWASMにコンパイルされます

/**
 * Int32Arrayの型IDをエクスポート（ローダーで使用）
 */
export const Int32Array_ID = idof<Int32Array>();

/**
 * 2つの数値を加算する関数
 */
export function add(a: i32, b: i32): i32 {
    return a + b;
}

/**
 * 数値の配列の合計を計算する関数
 */
export function sumArray(arr: Int32Array): i32 {
    let sum: i32 = 0;
    const len = arr.length;
    for (let i = 0; i < len; i++) {
        sum += arr[i];
    }
    return sum;
}

/**
 * 文字列の長さを返す関数（UTF-16エンコーディング）
 */
export function getStringLength(ptr: usize, len: usize): i32 {
    return <i32>len;
}

/**
 * フィボナッチ数列のn番目の値を計算
 */
export function fibonacci(n: i32): i32 {
    if (n <= 1) {
        return n;
    }
    return fibonacci(n - 1) + fibonacci(n - 2);
}

/**
 * 数値の配列から最大値を求める
 */
export function findMax(arr: Int32Array): i32 {
    const len = arr.length;
    if (len === 0) {
        return 0;
    }
    let max: i32 = arr[0];
    for (let i = 1; i < len; i++) {
        if (arr[i] > max) {
            max = arr[i];
        }
    }
    return max;
}

/**
 * 数値の配列をソートする（バブルソート）
 */
export function sortArray(arr: Int32Array): void {
    const len = arr.length;
    for (let i = 0; i < len - 1; i++) {
        for (let j = 0; j < len - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                const temp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = temp;
            }
        }
    }
}

// ============================================
// 複雑なオブジェクトを扱うサンプル
// ============================================

/**
 * ユーザー情報を表すクラス
 */
export class User {
    id: i32;
    age: i32;
    score: f64;
    name: string;

    constructor(id: i32, name: string, age: i32, score: f64) {
        this.id = id;
        this.name = name;
        this.age = age;
        this.score = score;
    }

    /**
     * ユーザーの総合評価を計算（年齢とスコアから）
     */
    getRating(): f64 {
        // 年齢が若いほど、スコアが高いほど評価が高い
        const ageFactor = 100.0 / (this.age + 1);
        return this.score * ageFactor;
    }
}

/**
 * 座標を表すクラス
 */
export class Point {
    x: f64;
    y: f64;

    constructor(x: f64, y: f64) {
        this.x = x;
        this.y = y;
    }

    /**
     * 原点からの距離を計算
     */
    distance(): f64 {
        return Math.sqrt(this.x * this.x + this.y * this.y);
    }
}

/**
 * 商品情報を表すクラス
 */
export class Product {
    id: i32;
    price: f64;
    quantity: i32;
    name: string;

    constructor(id: i32, name: string, price: f64, quantity: i32) {
        this.id = id;
        this.name = name;
        this.price = price;
        this.quantity = quantity;
    }

    /**
     * 在庫の総価値を計算
     */
    getTotalValue(): f64 {
        return this.price * <f64>this.quantity;
    }
}

/**
 * Userクラスの型IDをエクスポート（ローダーで使用）
 */
export const User_ID = idof<User>();

/**
 * Pointクラスの型IDをエクスポート（ローダーで使用）
 */
export const Point_ID = idof<Point>();

/**
 * Productクラスの型IDをエクスポート（ローダーで使用）
 */
export const Product_ID = idof<Product>();

/**
 * Userオブジェクトを作成するファクトリー関数
 */
export function createUser(id: i32, name: string, age: i32, score: f64): User {
    return new User(id, name, age, score);
}

/**
 * Pointオブジェクトを作成するファクトリー関数
 */
export function createPoint(x: f64, y: f64): Point {
    return new Point(x, y);
}

/**
 * Productオブジェクトを作成するファクトリー関数
 */
export function createProduct(id: i32, name: string, price: f64, quantity: i32): Product {
    return new Product(id, name, price, quantity);
}

/**
 * ユーザー情報を受け取り、評価を計算する関数
 */
export function calculateUserRating(user: User): f64 {
    return user.getRating();
}

/**
 * 2つの座標間の距離を計算する関数
 */
export function calculateDistance(p1: Point, p2: Point): f64 {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    return Math.sqrt(dx * dx + dy * dy);
}

/**
 * 商品の配列を受け取り、在庫の総価値を計算する関数
 */
export function calculateTotalInventoryValue(products: Product[]): f64 {
    let total: f64 = 0.0;
    for (let i = 0; i < products.length; i++) {
        total += products[i].getTotalValue();
    }
    return total;
}

/**
 * ユーザーの配列を受け取り、平均スコアを計算する関数
 */
export function calculateAverageScore(users: User[]): f64 {
    if (users.length === 0) {
        return 0.0;
    }
    let sum: f64 = 0.0;
    for (let i = 0; i < users.length; i++) {
        sum += users[i].score;
    }
    return sum / <f64>users.length;
}
