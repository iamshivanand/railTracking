import { useRouter } from 'expo-router';
import React, { useState, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Provider as PaperProvider, Button, Card, Title } from 'react-native-paper';
import { getAllStations } from '@/db/database';
import { Station } from '@/types';
import { Autocomplete } from '@/components/Autocomplete';

export default function HomeScreen() {
  const [fromStationName, setFromStationName] = useState('');
  const [toStationName, setToStationName] = useState('');
  const [fromStationCode, setFromStationCode] = useState('');
  const [toStationCode, setToStationCode] = useState('');
  const [stations, setStations] = useState<Station[]>([]);
  const [fromSuggestions, setFromSuggestions] = useState<Station[]>([]);
  const [toSuggestions, setToSuggestions] = useState<Station[]>([]);

  const router = useRouter();

  useEffect(() => {
    getAllStations()
      .then(setStations)
      .catch(error => console.error('Failed to fetch stations:', error));
  }, []);

  const handleSearch = () => {
    router.push({
      pathname: '/search-results',
      params: { fromStation: fromStationCode, toStation: toStationCode },
    });
  };

  const onFromStationChange = (text: string) => {
    setFromStationName(text);
    if (text) {
      const filtered = stations.filter(station =>
        station.station_name.toLowerCase().includes(text.toLowerCase())
      );
      setFromSuggestions(filtered);
    } else {
      setFromSuggestions([]);
    }
    // Hide "To" suggestions when typing in "From"
    setToSuggestions([]);
  };

  const onToStationChange = (text: string) => {
    setToStationName(text);
    if (text) {
      const filtered = stations.filter(station =>
        station.station_name.toLowerCase().includes(text.toLowerCase())
      );
      setToSuggestions(filtered);
    } else {
      setToSuggestions([]);
    }
    // Hide "From" suggestions when typing in "To"
    setFromSuggestions([]);
  };

  const onFromSuggestionPress = (station: Station) => {
    setFromStationName(station.station_name);
    setFromStationCode(station.station_code);
    setFromSuggestions([]);
  };

  const onToSuggestionPress = (station: Station) => {
    setToStationName(station.station_name);
    setToStationCode(station.station_code);
    setToSuggestions([]);
  };

  return (
    <PaperProvider>
      <View style={styles.container}>
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.title}>Find Trains</Title>
            <Autocomplete
              containerStyle={{ zIndex: 2 }}
              label="From Station"
              value={fromStationName}
              onChangeText={onFromStationChange}
              suggestions={fromSuggestions}
              onSuggestionPress={onFromSuggestionPress}
            />
            <Autocomplete
              containerStyle={{ zIndex: 1 }}
              label="To Station"
              value={toStationName}
              onChangeText={onToStationChange}
              suggestions={toSuggestions}
              onSuggestionPress={onToSuggestionPress}
            />
            <Button
              mode="contained"
              onPress={handleSearch}
              style={styles.button}
              disabled={!fromStationCode || !toStationCode}
            >
              Find Trains
            </Button>
          </Card.Content>
        </Card>
      </View>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  card: {
    elevation: 4,
    paddingBottom: 20,
  },
  title: {
    textAlign: 'center',
    marginBottom: 16,
  },
  button: {
    marginTop: 24,
  },
});
