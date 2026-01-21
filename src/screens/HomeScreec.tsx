// src/screens/HomeScreen.tsx
import React from "react";
import {useState} from "react";
import { View, Text, StyleSheet,Modal, TouchableOpacity, Button, TextInput } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { useCapsuleRadar } from "../hooks/useCapsuleRadar"
import { formatDateJP } from "../utils/time";
import CreateScreen from "./CreateScreen";
import type { Capsule } from "../types/types"; 


const HomeScreen = () => {
  const { region, setRegion, capsules, errorMsg } = useCapsuleRadar();
  const [selectedCapsule, setSelectedCapsule] = useState<Capsule | null>(null);
  const [isCreating, setIsCreating] = useState(false); 

  const closeModal = () => setSelectedCapsule(null);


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
              description={capsule.isUnlockable ? "開封可能！" : "まだ遠いです"}
              pinColor={capsule.isUnlockable ? 'green' : 'red'}
              onPress={()=>setSelectedCapsule(capsule)}
            />

          ))}
        </MapView>
      )}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setIsCreating(true)}
      >
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>

      <Modal visible={selectedCapsule !== null} 
      animationType= "slide"
      onRequestClose={closeModal}
      >
        <View>
          <View>
          {selectedCapsule && (
              <>
                <Text>{selectedCapsule.title}</Text>
                
                <Text>
                  開封予定日: {formatDateJP(selectedCapsule.openDate)}
                </Text>
                {selectedCapsule.isUnlockable ? (
                  <View>
                    <Text >開封成功！</Text>
                    
                    <Text>{selectedCapsule.message}</Text>
                  </View>
                ) : (
                  <View>
                    <Text > まだ開けられません</Text>
                    <Text>
                      場所が遠いか、まだ日付になっていません。
                    </Text>
                  </View>
                )}
                <View>
                  <Button title="閉じる" onPress={closeModal} />
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* 投稿画面モーダル */}
      <Modal visible={isCreating} animationType="slide">
        <CreateScreen onClose={() => setIsCreating(false)} />
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { width: '100%', height: '100%' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  // ... existing styles ...
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    width: 60,
    height: 60,
    backgroundColor: '#007AFF',
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },
  fabText: {
    color: 'white',
    fontSize: 30,
    fontWeight: 'bold',
  },
});

export default HomeScreen;