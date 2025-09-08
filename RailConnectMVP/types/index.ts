export interface Station {
  station_code: string;
  station_name: string;
  latitude?: number;
  longitude?: number;
}

export interface Train {
  train_number: string;
  train_name: string;
  run_days: string;
}

export interface Route {
  route_id: number;
  train_number: string;
  station_code: string;
  station_name: string; // From join with stations table
  sequence: number;
  scheduled_arrival: string | null;
  scheduled_departure: string | null;
  distance_from_source: number;
}
