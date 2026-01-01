import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import AdminDashboard from './components/AdminDashboard';
import DriverView from './components/DriverView';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<AdminDashboard />} />
          <Route path="/driver" element={<DriverView />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
