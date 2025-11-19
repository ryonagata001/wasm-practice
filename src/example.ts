/**
 * より高度な使用例
 * 
 * このファイルは、WASMランタイムをより柔軟に使用する方法を示します
 */

import { instantiate } from "@assemblyscript/loader";
import { readFileSync } from "fs";
import { join } from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * パフォーマンス比較の例
 */
async function performanceComparison() {
  console.log("⚡ パフォーマンス比較テスト\n");

  const wasmPath = join(__dirname, "../build/index.wasm");
  const wasmBuffer = readFileSync(wasmPath);
  const wasmModule = await instantiate(wasmBuffer);

  const wasmAdd = wasmModule.exports.add as (a: number, b: number) => number;
  const jsAdd = (a: number, b: number) => a + b;

  const iterations = 1_000_000;
  const a = 42;
  const b = 58;

  // JavaScript版のベンチマーク
  console.time("JavaScript (加算)");
  for (let i = 0; i < iterations; i++) {
    jsAdd(a, b);
  }
  console.timeEnd("JavaScript (加算)");

  // WASM版のベンチマーク
  console.time("WASM (加算)");
  for (let i = 0; i < iterations; i++) {
    wasmAdd(a, b);
  }
  console.timeEnd("WASM (加算)");

  console.log("\n💡 注意: 単純な加算ではJavaScriptの方が高速な場合があります。");
  console.log("   複雑な計算や大量のデータ処理でWASMの利点が発揮されます。\n");
}

/**
 * 動的ロードの例
 */
async function dynamicLoadExample() {
  console.log("🔄 動的ロードの例\n");

  const wasmPath = join(__dirname, "../build/index.wasm");
  const wasmBuffer = readFileSync(wasmPath);
  
  // 複数のインスタンスを作成可能
  const instance1 = await instantiate(wasmBuffer);
  const instance2 = await instantiate(wasmBuffer);

  const add1 = instance1.exports.add as (a: number, b: number) => number;
  const add2 = instance2.exports.add as (a: number, b: number) => number;

  console.log(`インスタンス1: add(10, 20) = ${add1(10, 20)}`);
  console.log(`インスタンス2: add(30, 40) = ${add2(30, 40)}`);
  console.log("✅ 複数のインスタンスが独立して動作します\n");
}

// 実行
async function main() {
  try {
    await performanceComparison();
    await dynamicLoadExample();
  } catch (error) {
    console.error("❌ エラー:", error);
  }
}

// このファイルを直接実行した場合のみ実行
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

