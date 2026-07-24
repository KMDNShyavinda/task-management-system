import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="navbar-brand">
          <span className="navbar-logo">T</span>
          <span>TaskFlow</span>
        </div>
        <div className="navbar-user">
          <span className="navbar-username">{user?.name}</span>
          <button className="btn btn-ghost" onClick={logout}>
            Logout
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
