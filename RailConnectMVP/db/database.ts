import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabase('railconnect.db');

const createTables = () => {
  db.transaction(tx => {
    tx.executeSql(
      `CREATE TABLE IF NOT EXISTS stations (
        station_code TEXT PRIMARY KEY NOT NULL,
        station_name TEXT NOT NULL,
        latitude REAL,
        longitude REAL
      );`
    );
    tx.executeSql(
      `CREATE TABLE IF NOT EXISTS trains (
        train_number TEXT PRIMARY KEY NOT NULL,
        train_name TEXT NOT NULL,
        run_days TEXT NOT NULL
      );`
    );
    tx.executeSql(
      `CREATE TABLE IF NOT EXISTS routes (
        route_id INTEGER PRIMARY KEY AUTOINCREMENT,
        train_number TEXT NOT NULL,
        station_code TEXT NOT NULL,
        sequence INTEGER NOT NULL,
        scheduled_arrival TEXT,
        scheduled_departure TEXT,
        distance_from_source INTEGER,
        FOREIGN KEY (train_number) REFERENCES trains (train_number),
        FOREIGN KEY (station_code) REFERENCES stations (station_code)
      );`
    );
  });
};

// NOTE: This is a simplified seeding mechanism for the MVP.
// In a production app, this data would ideally be pre-populated in the
// database file or loaded from a bundled asset on the first run.
const seedDatabase = () => {
  db.transaction(tx => {
    // Check if stations are already seeded
    tx.executeSql(
      'SELECT count(*) as count FROM stations;',
      [],
      (_, { rows }) => {
        if (rows._array[0].count === 0) {
          // Seed stations
          tx.executeSql('INSERT INTO stations (station_code, station_name) VALUES (?, ?), (?, ?), (?, ?);', ['SBC', 'Bengaluru City', 'MAS', 'Chennai Central', 'CBE', 'Coimbatore']);
          // Seed trains
          tx.executeSql('INSERT INTO trains (train_number, train_name, run_days) VALUES (?, ?, ?);', ['12678', 'SBC-MAS Express', 'YYYYYYY']);
          // Seed routes
          tx.executeSql('INSERT INTO routes (train_number, station_code, sequence, scheduled_arrival, scheduled_departure, distance_from_source) VALUES (?, ?, ?, ?, ?, ?), (?, ?, ?, ?, ?, ?), (?, ?, ?, ?, ?, ?);',
            [
              '12678', 'SBC', 1, null, '09:00', 0,
              '12678', 'CBE', 2, '12:00', '12:05', 200,
              '12678', 'MAS', 3, '15:00', null, 400
            ]
          );
        }
      }
    )
  });
};

export const initDatabase = () => {
  createTables();
  seedDatabase();
};

import { Station, Train, Route } from '../types';

export const findTrains = (fromStationCode: string, toStationCode:string): Promise<Train[]> => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        `SELECT
          t.train_number,
          t.train_name,
          t.run_days
         FROM trains t
         JOIN routes r1 ON t.train_number = r1.train_number
         JOIN routes r2 ON t.train_number = r2.train_number
         WHERE r1.station_code = ? AND r2.station_code = ? AND r1.sequence < r2.sequence;`,
        [fromStationCode, toStationCode],
        (_, { rows }) => {
          resolve(rows._array as Train[]);
        },
        (_, error) => {
          reject(error);
          return true;
        }
      );
    });
  });
};

export const getAllStations = (): Promise<Station[]> => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        `SELECT * FROM stations;`,
        [],
        (_, { rows }) => {
          resolve(rows._array as Station[]);
        },
        (_, error) => {
          reject(error);
          return true;
        }
      );
    });
  });
};

export const getTrainDetails = (trainNumber: string): Promise<Train> => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        `SELECT * FROM trains WHERE train_number = ?;`,
        [trainNumber],
        (_, { rows }) => {
          resolve(rows._array[0] as Train);
        },
        (_, error) => {
          reject(error);
          return true;
        }
      );
    });
  });
};

export const getTrainRoute = (trainNumber: string): Promise<Route[]> => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        `SELECT
          r.sequence,
          s.station_name,
          r.scheduled_arrival,
          r.scheduled_departure,
          r.distance_from_source,
          r.train_number,
          r.station_code,
          r.route_id
         FROM routes r
         JOIN stations s ON r.station_code = s.station_code
         WHERE r.train_number = ?
         ORDER BY r.sequence;`,
        [trainNumber],
        (_, { rows }) => {
          resolve(rows._array as Route[]);
        },
        (_, error) => {
          reject(error);
          return true;
        }
      );
    });
  });
};
