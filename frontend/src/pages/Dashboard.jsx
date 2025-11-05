import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import JobList from '../components/JobList';
import NotificationBell from '../components/NotificationBell';
import './Dashboard.scss';

const Dashboard = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="dashboardContainer">
      {/* Header */}
      <header className="header">
        <div className="headerContent">
          <h1>Fuvarozó Rendszer</h1>
          <p>
            {isAdmin() ? 'Adminisztrátor' : 'Fuvarozó'} - {user?.name}
          </p>
        </div>

        <div className="headerActions">
          {isAdmin() && <NotificationBell />}
          <button onClick={handleLogout} className="logoutButton">
            Kijelentkezés
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="main">
        <JobList />
      </main>
    </div>
  );
};

export default Dashboard;