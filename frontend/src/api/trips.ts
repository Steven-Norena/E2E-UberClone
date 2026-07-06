import { api } from './client';
import type { CreateTripPayload, RateTripPayload, Trip } from '../types';

export async function getMyTrips(): Promise<Trip[]> {
  const { data } = await api.get<Trip[]>('/trips');
  return data;
}

/** DRIVER — trips accepted/completed by the current user. */
export async function getMyDriverTrips(): Promise<Trip[]> {
  const { data } = await api.get<Trip[]>('/trips/my');
  return data;
}

/** DRIVER — all trips currently waiting for a driver. */
export async function getPendingTrips(): Promise<Trip[]> {
  const { data } = await api.get<Trip[]>('/trips/pending');
  return data;
}

export async function getTripById(id: number): Promise<Trip> {
  const { data } = await api.get<Trip>(`/trips/${id}`);
  return data;
}

/** PASSENGER — request a new trip. */
export async function createTrip(payload: CreateTripPayload): Promise<Trip> {
  const { data } = await api.post<Trip>('/trips', payload);
  return data;
}

/** DRIVER — accept a PENDING trip. */
export async function acceptTrip(id: number): Promise<Trip> {
  const { data } = await api.patch<Trip>(`/trips/${id}/accept`);
  return data;
}

/** DRIVER — complete an IN_PROGRESS trip. */
export async function completeTrip(id: number): Promise<Trip> {
  const { data } = await api.patch<Trip>(`/trips/${id}/complete`);
  return data;
}

/** PASSENGER — rate a COMPLETED trip. */
export async function rateTrip(id: number, payload: RateTripPayload): Promise<Trip> {
  const { data } = await api.post<Trip>(`/trips/${id}/rate`, payload);
  return data;
}
