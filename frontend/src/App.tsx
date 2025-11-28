import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { HomePage } from './pages/Home';
import { DashboardPage } from './pages/Dashboard';
import { DetailPage } from './pages/Detail';
import { ComparePage } from './pages/Compare';
import { RemindersPage } from './pages/Reminders';
import { VersionHistoryPage } from './pages/VersionHistory';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="py-8 px-4 sm:px-6 lg:px-8">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/sow/:id" element={<DetailPage />} />
            <Route path="/sow/:id/history" element={<VersionHistoryPage />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/reminders" element={<RemindersPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
