// src/hooks/useCapsuleRadar.ts
import { useState, useEffect } from 'react';
import * as Location from 'expo-location';
import { Region } from 'react-native-maps';
// ★Firebaseと時間判定のツールを追加
import { collection, onSnapshot, query } from 'firebase/firestore'; 
import { db } from '../lib/firebase'; 
import { getDistance } from '../utils/geo';
import { isPastDate } from '../utils/time';
import type { Capsule } from '../types/types';


export const useCapsuleRadar = () => {
  const [region, setRegion] = useState<Region | undefined>(undefined);
  const [capsules, setCapsules] = useState<Capsule[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // ★Firestoreからno保存場所
  const [rawCapsules, setRawCapsules] = useState<Capsule[]>([]);

  useEffect(() => {
    const q = query(collection(db, "capsules"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedCapsules: Capsule[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        fetchedCapsules.push({
          id: doc.id,
          title: data.title || "No Title",
          lat: data.latitude,
          lng: data.longitude,
          message: data.message || "",
          // ★TimestampをDateに変換（データがない場合は現在時刻にして即開封）
          openDate: data.openDate ? data.openDate.toDate() : new Date(),
        });
      });
      setRawCapsules(fetchedCapsules);
    });

    return () => unsubscribe();
  }, []);

 
  const checkUnlockStatus = (currentLat: number, currentLng: number) => {
    if (rawCapsules.length === 0) return;

    const updatedCapsules = rawCapsules.map((cap) => {
      // 場所のチェック
      const distance = getDistance(currentLat, currentLng, cap.lat, cap.lng);
      const isLocationOK = distance <= 50;

      // 時間のチェック
      const isTimeOK = isPastDate(cap.openDate);

      // 両方OKなら解除
      return { ...cap, isUnlockable: isLocationOK && isTimeOK };
    });
    setCapsules(updatedCapsules);
  };

  // 3. 位置情報監視
  useEffect(() => {
    let subscription: Location.LocationSubscription | null = null;

    const startWatching = async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setErrorMsg("位置情報の許可がありません");
          return;
        }

        const location = await Location.getCurrentPositionAsync({});
        setRegion({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          latitudeDelta: 0.005,
          longitudeDelta: 0.005,
        });

        // 初回チェック
        checkUnlockStatus(location.coords.latitude, location.coords.longitude);

        subscription = await Location.watchPositionAsync(
          { accuracy: Location.Accuracy.High, distanceInterval: 5 },
          (newLocation) => {
            // 移動するたびにチェック
            checkUnlockStatus(newLocation.coords.latitude, newLocation.coords.longitude);
          }
        );

      } catch (err) {
        console.error(err);
        setErrorMsg("エラーが発生しました");
      }
    };

    startWatching();

    return () => {
      if (subscription) subscription.remove();
    };
  }, [rawCapsules]); // ★データ更新時も再計算

  return { region, setRegion, capsules, errorMsg };
};