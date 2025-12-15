import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { eventsAPI } from '../services/api';
import Button from '../components/common/Button';
import styles from './Home.module.css';

const Home = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadEvents();
  }, [filter]);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const params = filter !== 'all' ? { type: filter } : {};
      const response = await eventsAPI.list(params);
      setEvents(response.data || []);
    } catch (error) {
      console.error('Erro ao carregar eventos:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className={styles.loading}>Carregando eventos...</div>;
  }

  return (
    <div className={styles.container}>
      <div className={styles.hero}>
        <h1>Descubra Eventos Incríveis</h1>
        <p>Participe de workshops, palestras e muito mais</p>
      </div>

      <div className={styles.filters}>
        <Button
          variant={filter === 'all' ? 'primary' : 'ghost'}
          size="small"
          onClick={() => setFilter('all')}
        >
          Todos
        </Button>
        <Button
          variant={filter === 'free' ? 'primary' : 'ghost'}
          size="small"
          onClick={() => setFilter('free')}
        >
          Gratuitos
        </Button>
        <Button
          variant={filter === 'paid' ? 'primary' : 'ghost'}
          size="small"
          onClick={() => setFilter('paid')}
        >
          Pagos
        </Button>
      </div>

      <div className={styles.grid}>
        {events.length === 0 ? (
          <div className={styles.empty}>
            <p>Nenhum evento encontrado</p>
          </div>
        ) : (
          events.map((event) => (
            <div key={event.id} className={styles.card}>
              {event.banner_url && (
                <img
                  src={event.banner_url}
                  alt={event.title}
                  className={styles.banner}
                />
              )}
              <div className={styles.content}>
                <h3>{event.title}</h3>
                <p className={styles.description}>
                  {event.description_short}
                </p>
                <div className={styles.meta}>
                  <span>📅 {new Date(event.date_start).toLocaleDateString('pt-BR')}</span>
                  <span>📍 {event.location_address || 'Online'}</span>
                  <span className={styles.price}>
                    {event.price > 0 ? `R$ ${event.price}` : 'Gratuito'}
                  </span>
                </div>
                <Link to={`/events/${event.id}`}>
                  <Button variant="primary" fullWidth>
                    Ver Detalhes
                  </Button>
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Home;