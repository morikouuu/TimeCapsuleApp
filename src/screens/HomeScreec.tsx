// src/screens/HomeScreen.tsx
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { useCapsuleRadar } from "../hooks/useCapsuleRadar"; 

const HomeScreen = () => {
  const { region, setRegion, capsules, errorMsg } = useCapsuleRadar();

  return (
    <View style={styles.container}>
      {errorMsg ? (
        <View style={styles.center}><Text>{errorMsg}</Text></View>
      ) : (
        <MapView
          style={styles.map}
          region={region}
          onRegionChangeComplete={setRegion}
          showsUserLocation={true}
        >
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
  container: { flex: 1 },
  map: { width: '100%', height: '100%' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' }
});

export default HomeScreen;