// src/screens/CreateScreen.tsx
import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, ActivityIndicator, TouchableOpacity, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useCapsulePlacer } from '../hooks/useCapsulePlacer';
import { formatDateJP } from '../utils/time';

const CreateScreen = ({ onClose }: { onClose?: () => void }) => {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  
  // 初期値
  const [targetDate, setTargetDate] = useState(new Date());
  
  // Android用
  const [showPicker, setShowPicker] = useState(false);

  const { placeCapsule, loading } = useCapsulePlacer();

  const onChangeDate = (event: any, selectedDate?: Date) => {
    if (event.type === 'dismissed') {
        setShowPicker(false);
        return;
    }
    const currentDate = selectedDate || targetDate;
    setShowPicker(false);
    setTargetDate(currentDate);
  };

  const handlePress = async () => {
    if (!title || !message) {
      Alert.alert("エラー", "タイトルとメッセージを入力してください");
      return;
    }

    
    // if (targetDate <= new Date()) { ... } 

    const success = await placeCapsule({
      title,
      message,
      openDate: targetDate
    });

    if (success) {
      Alert.alert("成功", "カプセルを埋めました！");
      setTitle("");
      setMessage("");
      if (onClose) onClose();
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.headerTitle}>カプセルを埋める</Text>
        {onClose && (
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.label}>タイトル</Text>
      <TextInput 
        style={styles.input} 
        value={title} 
        onChangeText={setTitle} 
        placeholder="例：タイムカプセルのテスト"
      />

      <Text style={styles.label}>メッセージ</Text>
      <TextInput 
        style={[styles.input, styles.textArea]} 
        value={message} 
        onChangeText={setMessage} 
        multiline 
        placeholder="ここに手紙を書いてください..."
      />

      <Text style={styles.label}>開封予定日</Text>
      <View style={styles.dateContainer}>
        {Platform.OS === 'ios' ? (
            <DateTimePicker
            value={targetDate}
            mode="date" // 時間も選びたい場合は "datetime" に変えてください
            display="default"
            onChange={onChangeDate}
            style={{ width: 120 }}
             // minimumDate={new Date()} ← ★ここを削除したので、いつでも選べます
          />
        ) : (
            <>
                <Button title={formatDateJP(targetDate)} onPress={() => setShowPicker(true)} />
                {showPicker && (
                    <DateTimePicker
                        value={targetDate}
                        mode="date"
                        display="default"
                        onChange={onChangeDate}
                        // minimumDate={new Date()} ← ★ここを削除
                    />
                )}
            </>
        )}
      </View>
      
      {Platform.OS === 'ios' && (
          <Text style={styles.previewText}>
              設定日: {formatDateJP(targetDate)}
          </Text>
      )}

      <View style={styles.buttonContainer}>
        {loading ? (
          <ActivityIndicator size="large" color="#0000ff" />
        ) : (
          <Button title="この場所に埋める" onPress={handlePress} />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff', paddingTop: 50 },
  
  
  headerRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 20 
  },
  headerTitle: { fontSize: 24, fontWeight: 'bold' },
  closeButton: {
    padding: 10,
    backgroundColor: '#eee',
    borderRadius: 20,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: { fontSize: 18, fontWeight: 'bold', color: '#555' },

  label: { fontSize: 16, marginBottom: 5, fontWeight: 'bold', color: '#333' },
  input: { 
    borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, marginBottom: 15, fontSize: 16, backgroundColor: '#f9f9f9'
  },
  textArea: { height: 100, textAlignVertical: 'top' },
  dateContainer: { 
      marginBottom: 10, 
      alignItems: 'flex-start' 
  },
  previewText: {
      fontSize: 14, color: '#666', marginBottom: 20
  },
  buttonContainer: { marginBottom: 10, marginTop: 10 }
});

export default CreateScreen;