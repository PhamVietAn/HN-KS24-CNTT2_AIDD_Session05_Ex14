import {useEffect, useState} from 'react';
import {isValidDate, todayInVietnam} from './dates.js';

const empty = {roomId: '1', owner: 'Nam', title: '', startTime: '09:00', endTime: '10:00'};

export default function BookingForm({initialRoomId, initialDate}) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(() => ({...empty, date: isValidDate(initialDate) ? initialDate : todayInVietnam(), roomId: initialRoomId ? String(initialRoomId) : empty.roomId}));
  const [message, setMessage] = useState('');
  const [roomState, setRoomState] = useState('loading');
  const [roomError, setRoomError] = useState('');
  const [retry, setRetry] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setRoomState('loading');
    setRoomError('');
    fetch('/api/rooms', {signal: controller.signal})
      .then(async (response) => {
        if (!response.ok) throw new Error('Không tải được danh sách phòng.');
        return response.json();
      })
      .then((data) => {
        if (active) {
          setRooms(data);
          setRoomState('success');
        }
      })
      .catch((error) => {
        if (active && error.name !== 'AbortError') {
          setRoomError(error.message);
          setRoomState('error');
        }
      });
    return () => { active = false; controller.abort(); };
  }, [retry]);

  const field = (name) => ({value: form[name], onChange: (event) => setForm({...form, [name]: event.target.value})});

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setMessage('');
    try {
      const response = await fetch('/api/bookings', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify(form)});
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Không thể đặt phòng. Vui lòng thử lại.');
      setMessage('Đã đặt phòng');
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit}>
      {roomState === 'loading' && <p role="status">Đang tải danh sách phòng…</p>}
      {roomState === 'error' && <div role="alert"><p>{roomError}</p><button type="button" onClick={() => setRetry((value) => value + 1)}>Thử lại</button></div>}
      {roomState === 'success' && rooms.length === 0 && <p>Chưa có phòng họp nào.</p>}
      <label>Phòng <select {...field('roomId')}>{rooms.map((room) => <option key={room.id} value={room.id}>{room.name}</option>)}</select></label>
      <label>Nội dung <input {...field('title')} /></label>
      <label>Ngày <input type="date" {...field('date')} /></label>
      <label>Từ <input type="time" {...field('startTime')} /></label>
      <label>Đến <input type="time" {...field('endTime')} /></label>
      <button disabled={submitting || roomState !== 'success' || rooms.length === 0}>{submitting ? 'Đang đặt phòng…' : 'Đặt phòng'}</button>
      <p role="status">{message}</p>
    </form>
  );
}
