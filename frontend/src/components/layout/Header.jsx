import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Button from '../common/Button';
import styles from './Header.module.css';

const Header = () => {
  const { isAuthenticated, user, logout } = useAuth();

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <Link to="/" className={styles.logo}>
          <h1>EventSync AI</h1>
        </Link>

        <nav className={styles.nav}>
          {isAuthenticated ? (
            <>
              <Link to="/">Eventos</Link>
              <Link to="/my-registrations">Minhas Inscrições</Link>
              {user?.role === 'organizer' && (
                <>
                  <Link to="/my-events">Meus Eventos</Link>
                  <Link to="/events/create">Criar Evento</Link>
                </>
              )}
              <span className={styles.userName}>{user?.name}</span>
              <Button variant="ghost" size="small" onClick={logout}>
                Sair
              </Button>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="small">
                  Entrar
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="primary" size="small">
                  Criar Conta
                </Button>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;