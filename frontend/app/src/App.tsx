import React from 'react';
import { Routes, Route } from 'react-router-dom';
import LoginPage from './pages/LoginPage';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      {/* נוכל להוסיף עוד מסכים כאן בהמשך */}
    </Routes>
  );
}

export default App;
