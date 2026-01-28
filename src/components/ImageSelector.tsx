import * as ImagePicker from "expo-image-picker";
import {
	View,
	Text,
	StyleSheet,
	TouchableOpacity,
	Image,
	Alert,
} from "react-native";

type ImageSelectorProps = {
	value: string | null;
	onChange: (uri: string | null) => void;
};

export const ImageSelector = ({ value, onChange }: ImageSelectorProps) => {
	const pickImageAsync = async () => {
		const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
		if (status !== "granted") {
			Alert.alert("エラー", "写真へのアクセス許可が必要です");
			return;
		}

		// 2. 画像選択の実行
		let result = await ImagePicker.launchImageLibraryAsync({
			mediaTypes: ImagePicker.MediaTypeOptions.Images,
			allowsEditing: false,
			quality: 0.7,
		});

		// 3. 結果の処理
		if (!result.canceled) {
			onChange(result.assets[0].uri);
		}
	};

	return (
		<View style={styles.container}>
			<Text style={styles.label}>写真 (任意)</Text>

			{!value ? (
				<TouchableOpacity style={styles.imagePicker} onPress={pickImageAsync}>
					<Text style={styles.imagePickerText}>📷 写真を選択</Text>
				</TouchableOpacity>
			) : (
				<View>
					<Image source={{ uri: value }} style={styles.thumbnail} />

					{/* 操作ボタン */}
					<View style={styles.actionRow}>
						<TouchableOpacity
							onPress={pickImageAsync}
							style={styles.changeButton}
						>
							<Text style={styles.changeText}>変更</Text>
						</TouchableOpacity>

						<TouchableOpacity
							onPress={() => onChange(null)}
							style={styles.deleteButton}
						>
							<Text style={styles.deleteText}>削除</Text>
						</TouchableOpacity>
					</View>
				</View>
			)}
		</View>
	);
};

const styles = StyleSheet.create({
	container: { marginBottom: 20 },
	label: { fontSize: 16, marginBottom: 5, fontWeight: "bold" },

	// 未選択時のボタンデザイン
	imagePicker: {
		width: "100%",
		height: 200,
		backgroundColor: "#f0f0f0",
		borderRadius: 8,
		justifyContent: "center",
		alignItems: "center",
		borderWidth: 1,
		borderColor: "#ddd",
		overflow: "hidden", // 角丸からはみ出ないように
		borderStyle: "dashed", // 点線にすると「エリア」っぽくなる
	},
	imagePickerText: { color: "#888", fontSize: 16 },

	// ★追加: 選択後の画像スタイル
	thumbnail: {
		width: "100%",
		height: 200,
		borderRadius: 8,
		backgroundColor: "#eee",
	},

	// ボタンの並び
	actionRow: {
		flexDirection: "row",
		justifyContent: "flex-end",
		marginTop: 10,
		gap: 15,
	},
	changeButton: { padding: 5 },
	changeText: { color: "#007AFF", fontWeight: "bold" },
	deleteButton: { padding: 5 },
	deleteText: { color: "red", fontWeight: "bold" },
});
