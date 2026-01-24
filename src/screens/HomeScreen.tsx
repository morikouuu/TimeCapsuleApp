// src/screens/HomeScreen.tsx
import React from "react";
import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Platform,
} from "react-native";
import MapView, { Marker } from "react-native-maps";
import { useCapsuleRadar } from "../hooks/useCapsuleRadar";
import { useCapsuleActions } from "../hooks/useCapsuleActions";
import { formatDateJP } from "../utils/time";
import CreateScreen from "./CreateScreen";
import type { Capsule } from "../types/types";

const HomeScreen = () => {
  const { region, setRegion, capsules, errorMsg } = useCapsuleRadar();
  const { deleteCapsule, loading: deleteLoading } = useCapsuleActions(); // ★削除フック
  const [selectedCapsule, setSelectedCapsule] = useState<Capsule | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const closeModal = () => setSelectedCapsule(null);

  // ★削除ボタンを押した時の処理
  const handleDelete = () => {
    if (!selectedCapsule) return;

    Alert.alert(
      "カプセルを破棄",
      "本当にこのカプセルを削除しますか？\n（二度と元に戻せません）",
      [
        { text: "キャンセル", style: "cancel" },
        {
          text: "削除する",
          style: "destructive", // 赤文字になる（iOS）
          onPress: async () => {
            const success = await deleteCapsule(selectedCapsule.id);
            if (success) {
              closeModal();
              Alert.alert("完了", "カプセルを削除しました");
            } else {
              Alert.alert("エラー", "削除に失敗しました");
            }
          },
        },
      ],
    );
  };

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
          showsUserLocation={true}
        >
          {capsules.map((capsule) => (
            <Marker
              key={capsule.id}
              coordinate={{ latitude: capsule.lat, longitude: capsule.lng }}
              // ピンの色（緑: 開封可, 赤: ロック中）
              pinColor={capsule.isUnlockable ? "green" : "red"}
              onPress={() => setSelectedCapsule(capsule)}
            />
          ))}
        </MapView>
      )}

      {/* ------------------------------------------- */}
      {/* ① カプセルの中身を表示するモーダル (閲覧用) */}
      {/* ------------------------------------------- */}
      <Modal
        visible={selectedCapsule !== null}
        transparent={true}
        animationType="fade" // ふわっと出るように変更
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          {selectedCapsule && (
            <View style={styles.letterContainer}>
              {/* ▼ 右上の日付 ▼ */}
              <View style={styles.dateBadge}>
                <Text style={styles.dateLabel}>開封予定</Text>
                <Text style={styles.dateText}>
                  {formatDateJP(selectedCapsule.openDate)}
                </Text>
              </View>

              {/* タイトル */}
              <Text style={styles.letterTitle}>{selectedCapsule.title}</Text>
              <View style={styles.divider} />

              {/* 中身（スクロールがないので長い手紙は注意ですが一旦これで） */}
              <View style={styles.contentArea}>
                {selectedCapsule.isUnlockable ? (
                  <>
                    <Text style={styles.successText}>✨ Unlocked ✨</Text>
                    <Text style={styles.messageBody}>
                      {selectedCapsule.message}
                    </Text>
                  </>
                ) : (
                  <View style={styles.lockContainer}>
                    <Text style={styles.lockIcon}>🔒</Text>
                    <Text style={styles.lockedText}>Time Capsule Locked</Text>
                    <Text style={styles.hintText}>
                      この場所で、その時が来るのを待ってください。
                    </Text>
                  </View>
                )}
              </View>

              {/* ▼ フッター（削除 ＆ 閉じる） ▼ */}
              <View style={styles.footerRow}>
                {/* 削除ボタン（ゴミ箱） */}
                <TouchableOpacity
                  onPress={handleDelete}
                  style={styles.deleteButton}
                  disabled={deleteLoading}
                >
                  {deleteLoading ? (
                    <ActivityIndicator color="red" />
                  ) : (
                    <Text style={styles.deleteText}>🗑️ 破棄</Text>
                  )}
                </TouchableOpacity>

                {/* 閉じるボタン */}
                <TouchableOpacity
                  onPress={closeModal}
                  style={styles.closeButton}
                >
                  <Text style={styles.closeText}>閉じる</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </Modal>

      {/* ② 投稿用モーダル */}
      <Modal visible={isCreating} animationType="slide">
        <CreateScreen onClose={() => setIsCreating(false)} />
      </Modal>

      {/* 右下のプラスボタン */}
      <TouchableOpacity style={styles.fab} onPress={() => setIsCreating(true)}>
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { width: "100%", height: "100%" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  // モーダル背景
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  // 📩 手紙風コンテナ
  letterContainer: {
    width: "100%",
    maxWidth: 340,
    backgroundColor: "#fffdf0", // クリーム色（手紙っぽい）
    borderRadius: 12,
    padding: 24,
    paddingTop: 30,
    // 紙の影
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
    borderWidth: 1,
    borderColor: "#e0e0d0", // 紙の縁
  },

  // 右上の日付
  dateBadge: {
    position: "absolute",
    top: 15,
    right: 15,
    alignItems: "flex-end",
  },
  dateLabel: { fontSize: 10, color: "#888", letterSpacing: 1 },
  dateText: { fontSize: 13, color: "#555", fontWeight: "bold" },

  // タイトル
  letterTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#333",
    marginTop: 10,
    marginBottom: 5,
    fontFamily: Platform.OS === "ios" ? "Georgia" : "serif", // 明朝体っぽく
  },
  divider: {
    width: "40%",
    height: 2,
    backgroundColor: "#dcdcdc",
    marginBottom: 20,
  },

  // 本文エリア
  contentArea: {
    minHeight: 120,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  messageBody: {
    fontSize: 17,
    lineHeight: 28,
    color: "#222",
    textAlign: "left",
    width: "100%",
    fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
  },
  successText: {
    fontSize: 12,
    color: "#aaa",
    marginBottom: 10,
    letterSpacing: 2,
    textTransform: "uppercase",
  },

  // ロック状態
  lockContainer: { alignItems: "center", opacity: 0.7 },
  lockIcon: { fontSize: 40, marginBottom: 10 },
  lockedText: {
    fontSize: 18,
    color: "#555",
    fontWeight: "bold",
    marginBottom: 5,
  },
  hintText: {
    fontSize: 13,
    color: "#777",
    textAlign: "center",
    lineHeight: 20,
  },

  // フッター（ボタン類）
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#eee",
    paddingTop: 15,
  },
  deleteButton: {
    padding: 10,
  },
  deleteText: { fontSize: 14, color: "#d9534f" }, // 赤っぽい色
  closeButton: {
    backgroundColor: "#333",
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 30,
  },
  closeText: { color: "#fff", fontWeight: "bold", fontSize: 14 },

  // FAB (マップ上の＋ボタン)
  fab: {
    position: "absolute",
    bottom: 40,
    right: 30,
    width: 60,
    height: 60,
    backgroundColor: "#007AFF",
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
  },
  fabText: { color: "white", fontSize: 30, fontWeight: "bold", marginTop: -2 },
});

export default HomeScreen;
