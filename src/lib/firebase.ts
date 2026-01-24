// src/lib/firebase.ts
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

// ★ここをあなたのFirebaseコンソールの内容に書き換えてください
const firebaseConfig = {
	apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
	projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
	storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGEBUCKET,
	messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGINGSENDERID,
	appId: process.env.EXPO_PUBLIC_FIREBASE_APPID,
};

// Firebaseを初期化
const app = initializeApp(firebaseConfig);

// データベースと認証機能のエクスポート
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
