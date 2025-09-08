import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface FavoritesState {
  favoriteTrainNumbers: string[];
  addFavorite: (trainNumber: string) => void;
  removeFavorite: (trainNumber: string) => void;
  isFavorite: (trainNumber: string) => boolean;
}

export const useFavoritesStore = create(
  persist<FavoritesState>(
    (set, get) => ({
      favoriteTrainNumbers: [],
      addFavorite: (trainNumber) =>
        set((state) => ({
          favoriteTrainNumbers: [...state.favoriteTrainNumbers, trainNumber],
        })),
      removeFavorite: (trainNumber) =>
        set((state) => ({
          favoriteTrainNumbers: state.favoriteTrainNumbers.filter(
            (tn) => tn !== trainNumber
          ),
        })),
      isFavorite: (trainNumber) =>
        get().favoriteTrainNumbers.includes(trainNumber),
    }),
    {
      name: 'favorites-storage', // name of the item in the storage (must be unique)
      storage: createJSONStorage(() => AsyncStorage), // (optional) by default, 'localStorage' is used
    }
  )
);
