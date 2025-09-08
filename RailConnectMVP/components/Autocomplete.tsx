import React from 'react';
import { View, FlatList, TouchableOpacity, StyleSheet, ViewStyle } from 'react-native';
import { TextInput, Text } from 'react-native-paper';
import { Station } from '@/types';

interface AutocompleteProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  suggestions: Station[];
  onSuggestionPress: (station: Station) => void;
  containerStyle?: ViewStyle;
}

export const Autocomplete = ({
  label,
  value,
  onChangeText,
  suggestions,
  onSuggestionPress,
  containerStyle,
}: AutocompleteProps) => {
  return (
    <View style={[styles.container, containerStyle]}>
      <TextInput
        label={label}
        value={value}
        onChangeText={onChangeText}
        style={styles.input}
        mode="outlined"
      />
      {suggestions.length > 0 && (
        <FlatList
          data={suggestions}
          renderItem={({ item }) => (
            <TouchableOpacity onPress={() => onSuggestionPress(item)}>
              <Text style={styles.suggestion}>{item.station_name}</Text>
            </TouchableOpacity>
          )}
          keyExtractor={item => item.station_code}
          style={styles.suggestionsList}
          keyboardShouldPersistTaps="handled"
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    zIndex: 1,
    marginBottom: 16,
  },
  input: {
    // No margin bottom here
  },
  suggestionsList: {
    position: 'absolute',
    top: 60, // Adjust this based on your TextInput height
    left: 0,
    right: 0,
    maxHeight: 150,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 4,
    zIndex: 2,
  },
  suggestion: {
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
});
