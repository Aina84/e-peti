import { useState, useCallback } from 'react';
import { petitionsAPI } from '@/services/api';
import { Petition, PaginatedResponse } from '@/types';

export function usePetitions() {
  const [petitions, setPetitions] = useState<Petition[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTrending = useCallback(async () => {
    // TODO: fetch trending petitions
  }, []);

  const fetchPetition = useCallback(async (id: string) => {
    // TODO: fetch single petition
  }, []);

  const signPetition = useCallback(async (id: string) => {
    // TODO: sign petition
  }, []);

  return { petitions, loading, error, fetchTrending, fetchPetition, signPetition };
}
