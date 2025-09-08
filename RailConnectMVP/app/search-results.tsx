import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { StyleSheet, View, FlatList, TouchableOpacity } from 'react-native';
import { Provider as PaperProvider, Text, Card, Title, ActivityIndicator } from 'react-native-paper';
import { findTrains } from '@/db/database';
import { Train } from '@/types';

export default function SearchResultsScreen() {
  const { fromStation, toStation } = useLocalSearchParams();
  const [trains, setTrains] = useState<Train[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const from = Array.isArray(fromStation) ? fromStation[0] : fromStation ?? '';
    const to = Array.isArray(toStation) ? toStation[0] : toStation ?? '';

    if (from && to) {
      findTrains(from, to)
        .then(setTrains)
        .catch(error => {
          console.error(error);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [fromStation, toStation]);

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
          <Text>Runs on: {item.run_days}</Text>
        </Card.Content>
      </Card>
    </TouchableOpacity>
  );

  return (
    <PaperProvider>
      <View style={styles.container}>
        <Title style={styles.title}>Search Results</Title>
        <Text>From: {fromStation}</Text>
        <Text>To: {toStation}</Text>
        {loading ? (
          <ActivityIndicator animating={true} size="large" style={styles.loader} />
        ) : (
          <FlatList
            data={trains}
            renderItem={renderTrain}
            keyExtractor={item => item.train_number}
            ListEmptyComponent={<Text>No trains found.</Text>}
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
  loader: {
    marginTop: 20,
  },
});
