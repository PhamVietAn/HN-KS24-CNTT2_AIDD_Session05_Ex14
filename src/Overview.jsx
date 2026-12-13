import {useEffect, useState} from 'react';
import {isValidDate, todayInVietnam} from './dates.js';

function dateLabel(value, weekday = false) {
  return new Intl.DateTimeFormat('vi-VN', {day: '2-digit', month: '2-digit', year: 'numeric', ...(weekday ? {weekday: 'long'} : {})}).format(new Date(`${value}T12:00:00`));
}

function duration(minutes) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return hours ? `${hours} giờ${rest ? ` ${rest} phút` : ''}` : `${rest} phút`;
}

function Icon({name, ...props}) {
  const paths = {
    calendar: <><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 11h18m-12 4h.01M15 15h.01M9 18h.01"/></>,
    room: <><path d="M5 21V4a1 1 0 0 1 1-1h12v18M2 21h20M9 7h5m-5 4h5m-5 4h5"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    refresh: <><path d="M20 7v5h-5M4 17v-5h5"/><path d="M6 7a7 7 0 0 1 12-1l2 3M4 15l2 3a7 7 0 0 0 12-1"/></>,
    plus: <path d="M12 5v14M5 12h14"/>,
    people: <><circle cx="9" cy="8" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3m1-16a3 3 0 0 1 0 6m3 10v-3a6 6 0 0 0-3-5"/></>,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name]}</svg>;
}

export default function Overview({onBookRoom}) {
  const [date, setDate] = useState(todayInVietnam);
  const [refresh, setRefresh] = useState(0);
  const [state, setState] = useState({date: '', refresh: -1, status: 'loading'});

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setState({date, refresh, status: 'loading'});
    if (!isValidDate(date)) {
      setState({date, refresh, status: 'error', error: 'Vui lòng chọn ngày để xem tổng quan.'});
      return () => controller.abort();
    }
    fetch(`/api/overview?date=${encodeURIComponent(date)}`, {signal: controller.signal})
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || 'Không tải được tổng quan. Vui lòng thử lại.');
        return data;
      })
      .then((data) => { if (active) setState({date, refresh, status: 'success', data}); })
      .catch((error) => {
        if (active && error.name !== 'AbortError') setState({date, refresh, status: 'error', error: error.message});
      });
    return () => { active = false; controller.abort(); };
  }, [date, refresh]);

  // Hide the previous selection immediately, including before the effect runs.
  const current = state.date === date && state.refresh === refresh ? state : {status: 'loading'};
  const data = current.data;
  return (
    <div className="overview">
      <section className="overview-intro">
        <div><p className="eyebrow">KHÔNG GIAN LÀM VIỆC</p><h1>Một ngày, trong tầm mắt<span>.</span></h1><p className="overview-description">Cùng nắm bắt lịch họp, chủ động chuẩn bị cho một ngày hiệu quả.</p></div>
        <button className="btn-primary overview-book" disabled={!isValidDate(date)} onClick={() => onBookRoom(null, date)}><Icon name="plus"/>Đặt phòng</button>
      </section>

      <section className="overview-toolbar" aria-label="Chọn ngày xem tổng quan">
        <div className="overview-date-control"><Icon name="calendar"/><label htmlFor="overview-date">Ngày xem<input id="overview-date" type="date" value={date} onChange={(event) => setDate(event.target.value)}/></label><button className="today-button" onClick={() => setDate(todayInVietnam())}>Hôm nay</button></div>
        <button className="btn-secondary refresh-button" onClick={() => setRefresh((value) => value + 1)}><Icon name="refresh"/>Làm mới</button>
      </section>

      {current.status === 'loading' && <div className="overview-feedback" role="status"><span className="loading-spinner"/>Đang tải tổng quan…</div>}
      {current.status === 'error' && <div className="overview-feedback overview-error" role="alert"><strong>Chưa thể hiển thị tổng quan</strong><p>{current.error}</p><button className="btn-secondary" onClick={() => setRefresh((value) => value + 1)}>Thử lại</button></div>}
      {current.status === 'success' && <>
        <div className="overview-day"><h2>{dateLabel(date, true)}</h2><span><i/> Chỉ tính lịch còn hiệu lực</span></div>
        <section className="overview-kpis" aria-label="Thống kê trong ngày">
          <article className="overview-kpi"><div className="kpi-label">LỊCH ĐẶT<Icon name="calendar"/></div><p className="kpi-value">{data.summary.bookingCount}<small>lịch</small></p><p>Lịch họp của cả nhóm</p></article>
          <article className="overview-kpi"><div className="kpi-label">PHÒNG CÓ LỊCH<Icon name="room"/></div><p className="kpi-value">{data.summary.bookedRoomCount}<small>/ {data.summary.roomCount} phòng</small></p><p>Phòng cần chuẩn bị trong ngày</p></article>
          <article className="overview-kpi kpi-accent"><div className="kpi-label">THỜI GIAN ĐÃ ĐẶT<Icon name="clock"/></div><p className="kpi-value kpi-duration">{duration(data.summary.totalMinutes)}</p><p>Tổng thời lượng trên tất cả phòng</p></article>
        </section>

        <section className="overview-section" aria-labelledby="room-distribution"><div className="section-heading"><h2 id="room-distribution">Phân bổ theo phòng</h2><span>{data.rooms.length} phòng họp</span></div>
          <div className="overview-rooms">{data.rooms.map((room, index) => <article className="overview-room" key={room.id}>
            <div className={`room-symbol room-color-${index % 3}`}><Icon name="room"/></div>
            <div className="overview-room-top"><h3>{room.name}</h3><p><Icon name="people"/>{room.capacity} người</p></div>
            <div className="overview-room-stats"><span><strong>{room.bookingCount}</strong> lịch đặt</span><span><strong>{room.totalMinutes}</strong> phút</span></div>
            <p className={`room-status ${room.bookingCount ? 'has-bookings' : ''}`}><i/>{room.bookingCount ? 'Có lịch trong ngày' : 'Chưa có lịch trong ngày'}</p>
          </article>)}</div>
        </section>

        <section className="overview-section overview-schedule" aria-labelledby="daily-schedule"><div className="section-heading"><div><h2 id="daily-schedule">Lịch trong ngày</h2><p>Thông tin đầy đủ để mọi cuộc họp sẵn sàng.</p></div><span className="schedule-count">{data.bookings.length} lịch đặt</span></div>
          {data.bookings.length === 0 ? <div className="overview-empty"><Icon name="calendar"/><h3>Ngày này chưa có lịch đặt</h3><p>Các phòng chưa có lịch trong ngày {dateLabel(date)}.</p><button className="btn-secondary" disabled={!isValidDate(date)} onClick={() => onBookRoom(null, date)}>Đặt phòng cho cuộc họp mới</button></div> :
          <div className="overview-table-scroll" tabIndex="0" role="region" aria-label="Bảng lịch trong ngày, có thể cuộn ngang"><table><thead><tr><th scope="col">Thời gian</th><th scope="col">Nội dung cuộc họp</th><th scope="col">Phòng họp</th><th scope="col">Người đặt</th><th scope="col">Ngày</th></tr></thead><tbody>{data.bookings.map((booking) => <tr key={booking.id}><td className="time-cell"><Icon name="clock"/>{booking.startTime} – {booking.endTime}</td><td className="title-cell">{booking.title}</td><td><span className="room-tag">{booking.roomName}</span></td><td><span className="owner-avatar" aria-hidden="true">{booking.owner.slice(0, 1)}</span>{booking.owner}</td><td className="date-cell">{dateLabel(booking.date)}</td></tr>)}</tbody></table></div>}
          <div className="schedule-note"><span aria-hidden="true">ⓘ</span> Lịch đã hủy không hiển thị và không được tính vào tổng quan.</div>
        </section>
      </>}
      <footer className="overview-footer"><span>ROOMLY <span> / </span> Không gian cho những ý tưởng.</span><span>Đồng hành cùng ngày làm việc của bạn</span></footer>
    </div>
  );
}
