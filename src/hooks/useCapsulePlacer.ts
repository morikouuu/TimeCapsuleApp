// src/hooks/useCapsulePlacer.ts
import { useState } from 'react';
import * as Location from 'expo-location';
import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';

// 埋めるときに必要なデータの型
type CreateCapsuleData = {
  title: string;
  message: string;
  openDate: Date;
};

export const useCapsulePlacer = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const placeCapsule = async (data: CreateCapsuleData) => {
    setLoading(true);
    setError(null);

    try {
      // 1. 今いる場所（緯度・経度）を正確に取得
      // ※埋める時は「High」精度で取ります
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        throw new Error("位置情報の許可がないため、埋められません");
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High
      });

      // 2. Firestoreに保存
      // addDocを使うと、IDを自動で振ってくれます
      await addDoc(collection(db, "capsules"), {
        title: data.title,
        message: data.message,
        openDate: Timestamp.fromDate(data.openDate), // DateをTimestampに変換
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        createdAt: Timestamp.now(), // 作成日も一応入れておく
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