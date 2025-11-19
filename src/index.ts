import { instantiate } from '@assemblyscript/loader';
import { readFileSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// JavaScript側のオブジェクト型定義
interface UserData {
    id: number;
    name: string;
    age: number;
    score: number;
}

interface PointData {
    x: number;
    y: number;
}

interface ProductData {
    id: number;
    name: string;
    price: number;
    quantity: number;
}

// WASMモジュールの型定義
interface WasmModule {
    exports: {
        // 公開関数（基本）
        add: (a: number, b: number) => number;
        sumArray: (arrPtr: number) => number;
        fibonacci: (n: number) => number;
        findMax: (arrPtr: number) => number;
        sortArray: (arrPtr: number) => void;
        // 公開関数（オブジェクト操作）
        createUser: (id: number, name: string, age: number, score: number) => number;
        createPoint: (x: number, y: number) => number;
        createProduct: (id: number, name: string, price: number, quantity: number) => number;
        calculateUserRating: (userPtr: number) => number;
        calculateDistance: (p1Ptr: number, p2Ptr: number) => number;
        calculateTotalInventoryValue: (productsPtr: number) => number;
        calculateAverageScore: (usersPtr: number) => number;
        // 内部API（配列操作用）
        __newArray: (id: number, values: number[]) => number;
        __pin: (ptr: number) => number;
        __unpin: (ptr: number) => void;
        __getArray: (ptr: number) => Int32Array;
        // 内部API（オブジェクト操作用）
        __new: (size: number, id: number) => number;
        __getString: (ptr: number) => string;
        __newString: (str: string) => number;
        // 型ID
        Int32Array_ID?: number;
        User_ID?: number;
        Point_ID?: number;
        Product_ID?: number;
    };
}

/**
 * 配列操作を簡素化するヘルパークラス
 * WASMメモリとの間で配列を安全に受け渡しします
 */
class ArrayHelper {
    constructor(private module: WasmModule) {
        if (!module.exports.Int32Array_ID) {
            throw new Error('Int32Array_IDがエクスポートされていません。\n' + 'assembly/index.tsに "export const Int32Array_ID = idof<Int32Array>();" を追加し、\n' + 'ビルドコマンドに "--exportRuntime" フラグを追加してください。');
        }
    }

    /**
     * JavaScriptの配列をWASMメモリに渡し、使用後に自動的に解放します
     */
    withArray<T>(arr: number[], callback: (arrPtr: number) => T): T {
        const arrPtr = this.createArray(arr);
        try {
            return callback(arrPtr);
        } finally {
            this.releaseArray(arrPtr);
        }
    }

    /**
     * WASMメモリ内の配列をJavaScriptの配列として取得します
     */
    readArray(arrPtr: number): number[] {
        const int32Array = this.module.exports.__getArray(arrPtr);
        return Array.from(int32Array);
    }

    private createArray(arr: number[]): number {
        const typeId = this.module.exports.Int32Array_ID!;
        const arrPtr = this.module.exports.__newArray(typeId, arr);
        return this.module.exports.__pin(arrPtr);
    }

    private releaseArray(arrPtr: number): void {
        this.module.exports.__unpin(arrPtr);
    }
}

/**
 * オブジェクト操作を簡素化するヘルパークラス
 * WASMメモリとの間でオブジェクトを安全に受け渡しします
 */
class ObjectHelper {
    constructor(private module: WasmModule) {
        // 型IDの存在確認
        if (!module.exports.User_ID || !module.exports.Point_ID || !module.exports.Product_ID) {
            throw new Error('オブジェクトの型IDがエクスポートされていません。\n' + 'assembly/index.tsで型IDをエクスポートしてください。');
        }
    }

    /**
     * UserオブジェクトをWASMメモリに作成し、使用後に自動的に解放します
     */
    withUser<T>(userData: UserData, callback: (userPtr: number) => T): T {
        const userPtr = this.createUser(userData);
        try {
            return callback(userPtr);
        } finally {
            this.releaseObject(userPtr);
        }
    }

    /**
     * PointオブジェクトをWASMメモリに作成し、使用後に自動的に解放します
     */
    withPoint<T>(pointData: PointData, callback: (pointPtr: number) => T): T {
        const pointPtr = this.createPoint(pointData);
        try {
            return callback(pointPtr);
        } finally {
            this.releaseObject(pointPtr);
        }
    }

    /**
     * 2つのPointオブジェクトをWASMメモリに作成し、使用後に自動的に解放します
     */
    withTwoPoints<T>(p1: PointData, p2: PointData, callback: (p1Ptr: number, p2Ptr: number) => T): T {
        const p1Ptr = this.createPoint(p1);
        const p2Ptr = this.createPoint(p2);
        try {
            return callback(p1Ptr, p2Ptr);
        } finally {
            this.releaseObject(p1Ptr);
            this.releaseObject(p2Ptr);
        }
    }

    /**
     * Productオブジェクトの配列をWASMメモリに作成し、使用後に自動的に解放します
     * 注意: 現在は未実装です。各Productを個別に作成する必要があります。
     */
    withProducts<T>(products: ProductData[], callback: (productsPtr: number) => T): T {
        // TODO: オブジェクト配列の実装
        throw new Error('Product配列の作成は現在サポートされていません。');
    }

    /**
     * Userオブジェクトの配列をWASMメモリに作成し、使用後に自動的に解放します
     * 注意: 現在は未実装です。各Userを個別に作成する必要があります。
     */
    withUsers<T>(users: UserData[], callback: (usersPtr: number) => T): T {
        // TODO: オブジェクト配列の実装
        throw new Error('User配列の作成は現在サポートされていません。');
    }

    private createUser(userData: UserData): number {
        const userPtr = this.module.exports.createUser(userData.id, userData.name, userData.age, userData.score);
        return this.module.exports.__pin(userPtr);
    }

    private createPoint(pointData: PointData): number {
        const pointPtr = this.module.exports.createPoint(pointData.x, pointData.y);
        return this.module.exports.__pin(pointPtr);
    }

    private createProductArray(products: ProductData[]): number {
        // 注意: オブジェクトの配列を作成するには、より複雑な実装が必要です
        // ここでは簡略化のため、各Productオブジェクトを作成して配列に格納する必要があります
        // 実際の実装では、AssemblyScript側で配列を作成するヘルパー関数を用意することを推奨します
        throw new Error('Product配列の作成は現在サポートされていません。実装を追加してください。');
    }

    private createUserArray(users: UserData[]): number {
        // 注意: オブジェクトの配列を作成するには、より複雑な実装が必要です
        throw new Error('User配列の作成は現在サポートされていません。実装を追加してください。');
    }

    private releaseObject(ptr: number): void {
        this.module.exports.__unpin(ptr);
    }
}

/**
 * WASMモジュールをロードして実行するクラス
 */
class WasmRuntime {
    private module: WasmModule | null = null;
    private arrayHelper: ArrayHelper | null = null;
    private objectHelper: ObjectHelper | null = null;

    /**
     * WASMファイルをロードしてインスタンス化
     */
    async load(wasmPath: string): Promise<void> {
        try {
            const wasmBuffer = readFileSync(wasmPath);
            const wasmModule = await instantiate(wasmBuffer);
            this.module = wasmModule as unknown as WasmModule;
            this.arrayHelper = new ArrayHelper(this.module);
            this.objectHelper = new ObjectHelper(this.module);
            console.log('✅ WASMモジュールのロードに成功しました');
        } catch (error) {
            console.error('❌ WASMモジュールのロードに失敗しました:', error);
            throw error;
        }
    }

    private ensureLoaded(): WasmModule {
        if (!this.module) {
            throw new Error('WASMモジュールがロードされていません。先にload()を呼び出してください。');
        }
        return this.module;
    }

    /**
     * 2つの数値を加算
     */
    add(a: number, b: number): number {
        const module = this.ensureLoaded();
        return module.exports.add(a, b);
    }

    /**
     * 数値の配列の合計を計算
     */
    sumArray(arr: number[]): number {
        const module = this.ensureLoaded();
        return this.arrayHelper!.withArray(arr, (arrPtr) => {
            return module.exports.sumArray(arrPtr);
        });
    }

    /**
     * フィボナッチ数列のn番目の値を計算
     */
    fibonacci(n: number): number {
        const module = this.ensureLoaded();
        return module.exports.fibonacci(n);
    }

    /**
     * 数値の配列から最大値を求める
     */
    findMax(arr: number[]): number {
        const module = this.ensureLoaded();
        return this.arrayHelper!.withArray(arr, (arrPtr) => {
            return module.exports.findMax(arrPtr);
        });
    }

    /**
     * 数値の配列をソート（元の配列は変更されません）
     */
    sortArray(arr: number[]): number[] {
        const module = this.ensureLoaded();
        return this.arrayHelper!.withArray(arr, (arrPtr) => {
            module.exports.sortArray(arrPtr);
            return this.arrayHelper!.readArray(arrPtr);
        });
    }

    /**
     * ユーザー情報から評価を計算
     */
    calculateUserRating(userData: UserData): number {
        const module = this.ensureLoaded();
        return this.objectHelper!.withUser(userData, (userPtr) => {
            return module.exports.calculateUserRating(userPtr);
        });
    }

    /**
     * 2つの座標間の距離を計算
     */
    calculateDistance(p1: PointData, p2: PointData): number {
        const module = this.ensureLoaded();
        return this.objectHelper!.withTwoPoints(p1, p2, (p1Ptr, p2Ptr) => {
            return module.exports.calculateDistance(p1Ptr, p2Ptr);
        });
    }

    /**
     * 商品の配列から在庫の総価値を計算
     * 注意: 現在は未実装です
     */
    calculateTotalInventoryValue(products: ProductData[]): number {
        throw new Error('商品配列の操作は現在サポートされていません。');
    }

    /**
     * ユーザーの配列から平均スコアを計算
     * 注意: 現在は未実装です
     */
    calculateAverageScore(users: UserData[]): number {
        throw new Error('ユーザー配列の操作は現在サポートされていません。');
    }
}

/**
 * メイン実行関数
 */
async function main() {
    console.log('🚀 WASM実行プロトタイプを開始します...\n');

    // WASMファイルのパス
    const wasmPath = join(__dirname, '../build/index.wasm');

    // WASMランタイムを作成
    const runtime = new WasmRuntime();

    try {
        // WASMモジュールをロード
        await runtime.load(wasmPath);

        console.log('\n📊 実行結果:\n');

        // 1. 加算関数のテスト
        console.log('1. 加算関数:');
        const sum = runtime.add(42, 58);
        console.log(`   add(42, 58) = ${sum}`);

        // 2. 配列の合計
        console.log('\n2. 配列の合計:');
        const numbers = [1, 2, 3, 4, 5, 10, 20, 30];
        const total = runtime.sumArray(numbers);
        console.log(`   sumArray([${numbers.join(', ')}]) = ${total}`);

        // 3. フィボナッチ数列
        console.log('\n3. フィボナッチ数列:');
        for (let i = 0; i <= 10; i++) {
            const fib = runtime.fibonacci(i);
            console.log(`   fibonacci(${i}) = ${fib}`);
        }

        // 4. 最大値の検索
        console.log('\n4. 最大値の検索:');
        const testArray = [3, 7, 2, 9, 1, 5, 8, 4];
        const max = runtime.findMax(testArray);
        console.log(`   findMax([${testArray.join(', ')}]) = ${max}`);

        // 5. 配列のソート
        console.log('\n5. 配列のソート:');
        const unsorted = [64, 34, 25, 12, 22, 11, 90];
        console.log(`   ソート前: [${unsorted.join(', ')}]`);
        const sorted = runtime.sortArray([...unsorted]);
        console.log(`   ソート後: [${sorted.join(', ')}]`);

        // 6. オブジェクト操作のサンプル
        console.log('\n6. オブジェクト操作のサンプル:');

        // 6-1. ユーザー評価の計算
        console.log('\n6-1. ユーザー評価の計算:');
        const user1: UserData = { id: 1, name: '山田太郎', age: 25, score: 85.5 };
        const user2: UserData = { id: 2, name: '佐藤花子', age: 30, score: 92.0 };
        const rating1 = runtime.calculateUserRating(user1);
        const rating2 = runtime.calculateUserRating(user2);
        console.log(`   ユーザー1: ${user1.name} (年齢: ${user1.age}, スコア: ${user1.score}) → 評価: ${rating1.toFixed(2)}`);
        console.log(`   ユーザー2: ${user2.name} (年齢: ${user2.age}, スコア: ${user2.score}) → 評価: ${rating2.toFixed(2)}`);

        // 6-2. 座標間の距離計算
        console.log('\n6-2. 座標間の距離計算:');
        const point1: PointData = { x: 0, y: 0 };
        const point2: PointData = { x: 3, y: 4 };
        const distance = runtime.calculateDistance(point1, point2);
        console.log(`   点1: (${point1.x}, ${point1.y})`);
        console.log(`   点2: (${point2.x}, ${point2.y})`);
        console.log(`   距離: ${distance.toFixed(2)}`);

        // 6-3. 商品在庫の総価値計算（単一商品の例）
        console.log('\n6-3. 商品在庫の総価値計算（単一商品）:');
        const product: ProductData = { id: 1, name: 'ノートPC', price: 120000, quantity: 5 };
        console.log(`   商品: ${product.name}`);
        console.log(`   単価: ${product.price.toLocaleString()}円`);
        console.log(`   数量: ${product.quantity}個`);
        console.log(`   総価値: ${(product.price * product.quantity).toLocaleString()}円`);
        console.log('   （注: 配列操作は現在サポートされていません）');

        // 6-4. ユーザーの平均スコア計算（単一ユーザーの例）
        console.log('\n6-4. 複数ユーザーの評価比較:');
        const users: UserData[] = [
            { id: 1, name: '山田太郎', age: 25, score: 85.5 },
            { id: 2, name: '佐藤花子', age: 30, score: 92.0 },
            { id: 3, name: '鈴木一郎', age: 28, score: 78.5 },
            { id: 4, name: '田中次郎', age: 35, score: 88.0 },
        ];
        console.log('   ユーザー評価:');
        users.forEach((u) => {
            const rating = runtime.calculateUserRating(u);
            console.log(`     - ${u.name}: スコア ${u.score}点 → 評価 ${rating.toFixed(2)}`);
        });
        console.log('   （注: 配列操作は現在サポートされていません）');

        console.log('\n✅ すべてのテストが完了しました！');
    } catch (error) {
        console.error('\n❌ エラーが発生しました:', error);
        process.exit(1);
    }
}

// 実行
main();
