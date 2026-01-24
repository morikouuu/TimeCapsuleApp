import * as ImagePicker from "expo-image-picker";
import type { ChangeEvent } from "react";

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
		let result = await ImagePicker.launchImageLibraryAsync({
			mediaTypes: ["images"],
			allowsEditing: false,
			quality: 1,
		});

		if (!result.canceled) {
			console.log(result);
		} else {
			alert("You did not select any image.");
		}
	};

	return (
		<View style={styles.container}>
			<TouchableOpacity style={styles.imagePicker} onPress={pickImageAsync}>
				{value ? (
					<Image source={{ uri: value }} style={styles.previewImage} />
				) : (
					<Text style={styles.imagePickerText}>📷 写真を選択</Text>
				)}
			</TouchableOpacity>
			{/* 画像がある時だけ削除ボタンを出す */}
			{value && (
				<TouchableOpacity
					onPress={() => onChange(null)}
					style={styles.deleteButton}
				>
					<Text style={styles.deleteText}>写真を削除</Text>
				</TouchableOpacity>
			)}
		</View>
	);
};

const styles = StyleSheet.create({
	container: { marginBottom: 20 },
	label: { fontSize: 16, marginBottom: 5, fontWeight: "bold" },
	imagePicker: {
		width: "100%",
		height: 200,
		backgroundColor: "#f0f0f0",
		borderRadius: 8,
		justifyContent: "center",
		alignItems: "center",
		borderWidth: 1,
		borderColor: "#ddd",
		overflow: "hidden",
	},
	imagePickerText: { color: "#888", fontSize: 16 },
	previewImage: { width: "100%", height: "100%" },
	deleteButton: { marginTop: 10, alignItems: "center" },
	deleteText: { color: "red", fontSize: 14 },
});
