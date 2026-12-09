import React from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';

jest.mock('./services/mangaService', () => ({
  ...jest.requireActual('./services/mangaService'),
  listMangas: () => Promise.resolve({ items: [], total: 0 }),
}));

test('renderiza a navegação principal', () => {
  render(<App />);
  expect(screen.getByText('Explorar')).toBeInTheDocument();
  expect(screen.getByText('Biblioteca')).toBeInTheDocument();
});
