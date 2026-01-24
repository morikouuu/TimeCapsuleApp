import { View } from "react-native";
import MapView from "react-native-maps";
import { StyleSheet } from "react-native";


const HomeScreen = () => {
  return(
    <View>
      <MapView
      style = {styles.map}
      initialRegion = {{
        latitude: 37.7749,
        longitude: -122.4194,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }}>
        showsUserLocation={true}
      </MapView>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    width: '100%',
    height: '100%',
  },
})
export default HomeScreen;