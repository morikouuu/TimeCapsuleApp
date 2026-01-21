// src/screens/HomeScreen.tsx
import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, Alert } from "react-native"; // Alertを追加
import MapView, { Marker, Region } from "react-native-maps";
import * as Location from 'expo-location';


// 型定義（本来は別ファイル推奨ですが、ここでもOK）
type Capsule = {
  id: string;
  title: string;
  lat: number;
  lng: number;
  isUnlockable?: boolean;
};

const DUMMY_CAPSULES: Capsule[] = [
  { id: '1', title: '未来の自分へ', lat: 35.681236, lng: 139.767125 }, 
  { id: '2', title: '秘密の場所', lat: 35.682000, lng: 139.768000 },
  { id: '3', title: '10年後の約束', lat: 35.680500, lng: 139.766000 },
];

const HomeScreen = () => {
  // regionは初期値をundefinedにしておき、現在地が取れたらセットする
  const [region, setRegion] = useState<Region | undefined>(undefined);
  // 初期値にダミーデータを入れる
  const [capsules, setCapsules] = useState<Capsule[]>(DUMMY_CAPSULES);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  

  useEffect(() => { // ★「=」は要りません
    const startLocationService = async () => { // ★「=」は要りません
      try {
        // 1. 許可のリクエスト
        const { status } = await Location.requestForegroundPermissionsAsync();
        
        // 2. 拒否された場合
        if (status !== 'granted') {
          setErrorMsg("位置情報の使用が拒否されました");
          return;
        }

        // 3. 現在地の取得（初回）
        const location = await Location.getCurrentPositionAsync({});
        
        // 地図の中心を現在地にセット
        setRegion({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          latitudeDelta: 0.005,
          longitudeDelta: 0.005,
        });

      } catch (error) {
        // 5. 予期せぬエラー（GPS故障など）
        console.error("想定外のエラーが発生:", error);
        setErrorMsg("位置情報の取得中にエラーが発生しました");
      }
    };

    startLocationService();
  }, []);

  return (
    <View style={styles.container}>
      {errorMsg ? (
        <View style={styles.center}>
          <Text>{errorMsg}</Text>
        </View>
      ) : (
        <MapView
          style={styles.map}
          region={region}
          onRegionChangeComplete={setRegion}
          showsUserLocation={true} // ★ここはタグの中でないとダメ！
        >
          {/* マーカーの表示 */}
          {capsules.map((capsule) => (
            <Marker
              key={capsule.id}
              coordinate={{ latitude: capsule.lat, longitude: capsule.lng }}
              title={capsule.title}
              description={capsule.isUnlockable ? "★開封可能！" : "まだ遠いです"}
              pinColor={capsule.isUnlockable ? 'green' : 'red'}
            />
          ))}
        </MapView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    width: '100%',
    height: '100%',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  }
});

export default HomeScreen;