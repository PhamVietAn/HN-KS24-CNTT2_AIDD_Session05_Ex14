import {useState} from 'react';
import {createRoot} from 'react-dom/client';
import BookingForm from './BookingForm.jsx';
import MyBookings from './MyBookings.jsx';
import Rooms from './Rooms.jsx';
import Overview from './Overview.jsx';
import {todayInVietnam} from './dates.js';
import './styles.css';

const TITLES = {
  overview: 'Tổng quan',
  rooms: 'Phòng họp',
  book: 'Đặt phòng họp',
  my: 'Lịch của tôi',
};

function App() {
  const [screen, setScreen] = useState('overview');
  const [bookingSelection, setBookingSelection] = useState({roomId: null, date: todayInVietnam(), revision: 0});

  const handleBookRoom = (roomId, date = todayInVietnam()) => {
    setBookingSelection((previous) => ({roomId: roomId ?? null, date, revision: previous.revision + 1}));
    setScreen('book');
  };

  return (
    <main className="app-container">
      <header className="app-header">
        <div className="app-brand"><span className="brand-symbol" aria-hidden="true">r.</span><span>roomly<span className="brand-caption">WORKSPACE</span></span></div>
        <nav className="app-nav" aria-label="Điều hướng chính">
          <button type="button" aria-current={screen === 'overview' ? 'page' : undefined} className={screen === 'overview' ? 'nav-btn active' : 'nav-btn'} onClick={() => setScreen('overview')}>Tổng quan</button>
          <button
            type="button"
            className={screen === 'rooms' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => setScreen('rooms')}
          >
            Phòng họp
          </button>
          <button
            type="button"
            className={screen === 'book' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => handleBookRoom()}
          >
            Đặt phòng
          </button>
          <button
            type="button"
            className={screen === 'my' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => setScreen('my')}
          >
            Lịch của tôi
          </button>
        </nav>
      </header>
      {screen !== 'overview' && <h1 className="screen-title">{TITLES[screen]}</h1>}
      {screen === 'overview' && <Overview onBookRoom={handleBookRoom} />}
      {screen === 'rooms' && <Rooms onBookRoom={handleBookRoom} />}
      {screen === 'book' && <BookingForm key={bookingSelection.revision} initialRoomId={bookingSelection.roomId} initialDate={bookingSelection.date} />}
      {screen === 'my' && <MyBookings onBookRoom={() => handleBookRoom()} />}
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
