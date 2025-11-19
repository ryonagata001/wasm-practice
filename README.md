# TypeScript → WebAssembly 実行プロトタイプ

Shopify Functionsのように、TypeScriptからコンパイルされたWebAssembly（WASM）のコードを実行時にロードして実行する機能のプロトタイプです。

## 概要

このプロジェクトでは、AssemblyScriptを使用してTypeScriptライクなコードをWASMにコンパイルし、実行時にNode.jsからロードして実行します。

## アーキテクチャ

```
assembly/index.ts  → [AssemblyScript Compiler] → build/index.wasm
                                                         ↓
src/index.ts  → [TypeScript Compiler] → dist/index.js → [実行時にWASMをロード]
```

## セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. ビルド

```bash
npm run build
```

このコマンドは以下を実行します：
- `assembly/index.ts` をWASMにコンパイル（`build/index.wasm`）
- `src/index.ts` をJavaScriptにコンパイル（`dist/index.js`）

### 3. 実行

```bash
npm start
```

または、ビルドと実行を一度に行う：

```bash
npm run dev
```

## プロジェクト構造

```
.
├── assembly/          # AssemblyScriptで書かれたコード（WASMにコンパイル）
│   └── index.ts
├── src/              # TypeScriptコード（WASMをロードして実行）
│   └── index.ts
├── build/            # コンパイルされたWASMファイル（生成される）
│   └── index.wasm
├── dist/             # コンパイルされたJavaScript（生成される）
│   └── index.js
├── package.json
├── tsconfig.json     # TypeScript設定
├── asconfig.json     # AssemblyScript設定
└── README.md
```

## 実装されている関数

### AssemblyScript側（`assembly/index.ts`）

- `add(a: i32, b: i32): i32` - 2つの数値を加算
- `sumArray(arr: Int32Array): i32` - 数値の配列の合計を計算
- `fibonacci(n: i32): i32` - フィボナッチ数列のn番目の値を計算
- `findMax(arr: Int32Array): i32` - 数値の配列から最大値を求める
- `sortArray(arr: Int32Array): void` - 数値の配列をソート

### TypeScript側（`src/index.ts`）

`WasmRuntime`クラスがWASMモジュールをロードし、上記の関数を呼び出すためのラッパーを提供します。

## カスタマイズ方法

### 新しい関数を追加する

1. `assembly/index.ts`に新しい関数を追加：

```typescript
export function myFunction(x: i32): i32 {
  return x * 2;
}
```

2. `src/index.ts`の`WasmModule`インターフェースに型を追加：

```typescript
interface WasmModule {
  exports: {
    // ... 既存の関数
    myFunction: (x: number) => number;
  };
}
```

3. `WasmRuntime`クラスにラッパーメソッドを追加：

```typescript
myFunction(x: number): number {
  if (!this.module) {
    throw new Error("WASMモジュールがロードされていません");
  }
  return this.module.exports.myFunction(x);
}
```

4. 再ビルドして実行：

```bash
npm run build
npm start
```

## 技術スタック

- **AssemblyScript**: TypeScriptライクな構文でWASMを記述
- **@assemblyscript/loader**: WASMモジュールのロードとインスタンス化
- **TypeScript**: ホストアプリケーションの実装
- **Node.js**: 実行環境

## 注意事項

- AssemblyScriptはTypeScriptのサブセットです。すべてのTypeScript機能が使えるわけではありません
- 型は`i32`、`i64`、`f32`、`f64`などのWASM型を使用します
- 文字列やオブジェクトの扱いは制限があります（主に数値と配列が推奨）

## 参考リンク

- [AssemblyScript公式ドキュメント](https://www.assemblyscript.org/)
- [WebAssembly公式サイト](https://webassembly.org/)
- [Shopify Functions](https://shopify.dev/docs/api/functions)

