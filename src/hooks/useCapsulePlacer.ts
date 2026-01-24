// src/hooks/useCapsulePlacer.ts
import { useState } from "react";
import * as Location from "expo-location";
import { collection, addDoc, Timestamp } from "firebase/firestore";
import { db, storage } from "../lib/firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
// 埋めるときに必要なデータの型
type CreateCapsuleData = {
	title: string;
	message: string;
	openDate: Date;
	imageUri?: string | null;
};

export const useCapsulePlacer = () => {
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const uploadImage = async (uri: string): Promise<string | null> => {
		if (!uri) return null;
		try {
			const filename = `capsules/${Date.now()}_${Math.random().toString(36).substring(7)}.jpg`;
			const storageRef = ref(storage, filename);

			// URIからBlob(データの実体)を作成
			const response = await fetch(uri);
			const blob = await response.blob();

			// アップロード実行
			await uploadBytes(storageRef, blob);

			// 公開URLを取得して返す
			const downloadURL = await getDownloadURL(storageRef);
			return downloadURL;
		} catch (err) {
			console.error("Upload failed:", err);
			return null;
		}
	};

	const placeCapsule = async (data: CreateCapsuleData) => {
		setLoading(true);
		setError(null);

		try {
			// 1. 今いる場所（緯度・経度）を正確に取得
			const { status } = await Location.requestForegroundPermissionsAsync();
			if (status !== "granted") {
				throw new Error("位置情報の許可がないため、埋められません");
			}

			const location = await Location.getCurrentPositionAsync({
				accuracy: Location.Accuracy.High,
			});
			let finalImageUrl = null;
			if (data.imageUri) {
				finalImageUrl = await uploadImage(data.imageUri);
			}

			// 2. Firestoreに保存
			// addDocを使うと、IDを自動で振ってくれます
			await addDoc(collection(db, "capsules"), {
				title: data.title,
				message: data.message,
				openDate: Timestamp.fromDate(data.openDate), // DateをTimestampに変換
				latitude: location.coords.latitude,
				longitude: location.coords.longitude,
				createdAt: Timestamp.now(), // 作成日も一応入れておく
				imageUrl: finalImageUrl,
			});

			console.log("カプセル埋設完了！");
			return true;
		} catch (err: any) {
			console.error(err);
			setError(err.message || "カプセルの埋設に失敗しました");
			return false;
		} finally {
			setLoading(false);
		}
	};

	return { placeCapsule, loading, error };
};
