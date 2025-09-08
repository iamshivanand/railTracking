import React, { useEffect, useState } from 'react';
import { StyleSheet, View, FlatList, TouchableOpacity } from 'react-native';
import { Provider as PaperProvider, Text, Title, Card, ActivityIndicator } from 'react-native-paper';
import { useFavoritesStore } from '@/store/favorites';
import { getTrainDetails } from '@/db/database';
import { useRouter } from 'expo-router';
import { Train } from '@/types';

export default function FavoritesScreen() {
  const { favoriteTrainNumbers } = useFavoritesStore();
  const [favoriteTrains, setFavoriteTrains] = useState<Train[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchFavoriteTrains = async () => {
      setLoading(true);
      try {
        const trainDetailsPromises = favoriteTrainNumbers.map(trainNumber =>
          getTrainDetails(trainNumber)
        );
        const trains = await Promise.all(trainDetailsPromises);
        setFavoriteTrains(trains.filter((t): t is Train => !!t)); // Filter out any null/undefined results
      } catch (error) {
        console.error('Failed to fetch favorite trains:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFavoriteTrains();
  }, [favoriteTrainNumbers]);

  const handleTrainSelect = (trainNumber: string) => {
    router.push({
      pathname: '/train-detail',
      params: { trainNumber },
    });
  };

  const renderTrain = ({ item }: { item: Train }) => (
    <TouchableOpacity onPress={() => handleTrainSelect(item.train_number)}>
      <Card style={styles.card}>
        <Card.Content>
          <Title>{item.train_name} ({item.train_number})</Title>
        </Card.Content>
      </Card>
    </TouchableOpacity>
  );

  return (
    <PaperProvider>
      <View style={styles.container}>
        <Title style={styles.title}>Favorite Trains</Title>
        {loading ? (
          <ActivityIndicator animating={true} size="large" />
        ) : (
          <FlatList
            data={favoriteTrains}
            renderItem={renderTrain}
            keyExtractor={item => item.train_number}
            ListEmptyComponent={<Text>You have no favorite trains yet.</Text>}
          />
        )}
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
  title: {
    marginBottom: 16,
  },
  card: {
    marginBottom: 16,
  },
});
