import { useContext } from 'react';
import { MockDataContext } from '@/context/mockDataContextInstance';

export function useMockData() {
  const ctx = useContext(MockDataContext);
  if (!ctx) {
    throw new Error('useMockData must be used within a MockDataProvider');
  }
  return ctx;
}
