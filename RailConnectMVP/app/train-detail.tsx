import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { StyleSheet, View, FlatList } from 'react-native';
import { Provider as PaperProvider, Text, Card, Title, ActivityIndicator, DataTable, Button } from 'react-native-paper';
import { getTrainRoute } from '@/db/database';
import { useFavoritesStore } from '@/store/favorites';
import { Route } from '@/types';

export default function TrainDetailScreen() {
  const { trainNumber } = useLocalSearchParams();
  const [route, setRoute] = useState<Route[]>([]);
  const [loading, setLoading] = useState(true);

  const { addFavorite, removeFavorite, isFavorite } = useFavoritesStore();
  const trainNumStr = Array.isArray(trainNumber) ? trainNumber[0] : trainNumber ?? '';
  const isFav = isFavorite(trainNumStr);

  useEffect(() => {
    if (trainNumStr) {
      getTrainRoute(trainNumStr)
        .then(setRoute)
        .catch(error => {
          console.error(error);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [trainNumStr]);

  const toggleFavorite = () => {
    if (isFav) {
      removeFavorite(trainNumStr);
    } else {
      addFavorite(trainNumStr);
    }
  };

  const renderStation = ({ item }: { item: Route }) => (
    <DataTable.Row>
      <DataTable.Cell>{item.sequence}</DataTable.Cell>
      <DataTable.Cell>{item.station_name}</DataTable.Cell>
      <DataTable.Cell>{item.scheduled_arrival}</DataTable.Cell>
      <DataTable.Cell>{item.scheduled_departure}</DataTable.Cell>
      <DataTable.Cell numeric>{item.distance_from_source}</DataTable.Cell>
    </DataTable.Row>
  );

  return (
    <PaperProvider>
      <View style={styles.container}>
        <Card>
          <Card.Content>
            <Title>Train Route for #{trainNumber}</Title>
            {loading ? (
              <ActivityIndicator animating={true} size="large" style={styles.loader} />
            ) : (
              <DataTable>
                <DataTable.Header>
                  <DataTable.Title>#</DataTable.Title>
                  <DataTable.Title>Station</DataTable.Title>
                  <DataTable.Title>Arrival</DataTable.Title>
                  <DataTable.Title>Departure</DataTable.Title>
                  <DataTable.Title numeric>Distance (km)</DataTable.Title>
                </DataTable.Header>
                <FlatList
                  data={route}
                  renderItem={renderStation}
                  keyExtractor={item => item.sequence.toString()}
                  ListEmptyComponent={<Text>No route information found.</Text>}
                />
              </DataTable>
            )}
          </Card.Content>
          <Card.Actions>
            <Button onPress={toggleFavorite}>
              {isFav ? 'Remove from Favorites' : 'Add to Favorites'}
            </Button>
          </Card.Actions>
        </Card>
      </View>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  loader: {
    marginTop: 20,
  },
});
