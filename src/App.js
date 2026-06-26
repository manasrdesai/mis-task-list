import React from 'react';
import { ThemeProvider } from './utils/theme';
import { DataProvider } from './utils/DataContext';
import Layout from './components/Layout';
import './styles/global.css';

export default function App() {
  return (
    <ThemeProvider>
      <DataProvider>
        <Layout />
      </DataProvider>
    </ThemeProvider>
  );
}
