import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync, rmSync, readFileSync, existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {DatabaseSync} from 'node:sqlite';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const originalPath = resolve(root, 'server/data.db');
const hash = (path) => existsSync(path) ? createHash('sha256').update(readFileSync(path)).digest('hex') : null;
const originalHash = hash(originalPath);
const temporary = mkdtempSync(resolve(root, 'server/.overview-test-'));
const dbPath = resolve(temporary, 'test.db');
const port = 5193;
const server = spawn(process.execPath, ['server/index.js'], {cwd:root, env:{...process.env, PORT:String(port), BOOKING_DB_PATH:dbPath}, stdio:'pipe'});
let log = '';
server.stderr.on('data', (chunk) => { log += chunk; });
const api = async (path, options) => {
  const response = await fetch(`http://localhost:${port}/api/${path}`, options);
  return {status:response.status, body:await response.json()};
};
const overview = async (date) => {
  const response = await api(`overview?date=${date}`);
  assert.equal(response.status, 200);
  return response.body;
};
try {
  let ready = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    try { await api('rooms'); ready = true; break; } catch { await new Promise((done) => setTimeout(done, 50)); }
  }
  assert.ok(ready, `Test server did not start: ${log}`);
  const before = hash(dbPath);
  const first = await overview('2026-12-14');
  assert.deepEqual(first.summary, {bookingCount:2, bookedRoomCount:2, roomCount:3, totalMinutes:120});
  assert.deepEqual(first.bookings.map((booking) => booking.owner), ['Nam', 'Hà']);
  assert.deepEqual(first.rooms.map((room) => room.bookingCount), [1,1,0]);
  assert.deepEqual(first.rooms.map((room) => room.totalMinutes), [60,60,0]);
  assert.deepEqual((await overview('2026-12-15')).summary, {bookingCount:1, bookedRoomCount:1, roomCount:3, totalMinutes:90});
  const empty = await overview('2026-12-16');
  assert.deepEqual(empty.summary, {bookingCount:0, bookedRoomCount:0, roomCount:3, totalMinutes:0});
  assert.equal(empty.rooms.length, 3);
  assert.equal(empty.bookings.length, 0);
  for (const query of ['', '?date=', '?date=2026-02-30', '?date=2026-13-01', '?date=2026-2-03', '?date=not-a-date']) {
    const invalid = await api(`overview${query}`);
    assert.equal(invalid.status, 400);
    assert.equal(invalid.body.error, 'Ngày không hợp lệ');
  }
  await overview('2028-02-29');
  assert.equal(hash(dbPath), before, 'Overview reads must not alter the temporary DB');
  console.log('PASS: read-only, defaults contract, both owners, all rooms, empty, strict calendar validation');

  assert.equal((await api('bookings/1/cancel', {method:'PATCH'})).status, 200);
  assert.deepEqual((await overview('2026-12-14')).summary, {bookingCount:1, bookedRoomCount:1, roomCount:3, totalMinutes:60});
  const changed = await api('bookings/3/reschedule', {method:'PATCH', headers:{'content-type':'application/json'}, body:JSON.stringify({startTime:'13:15',endTime:'14:30'})});
  assert.equal(changed.status, 200);
  const after = await overview('2026-12-14');
  assert.equal(after.summary.bookingCount, 1);
  assert.equal(after.summary.totalMinutes, 75);
  assert.equal(after.bookings[0].startTime, '13:15');
  assert.notEqual(after.bookings[0].id, 3);
  const db = new DatabaseSync(dbPath);
  assert.ok(db.prepare('SELECT cancelled_at FROM bookings WHERE id=1').get().cancelled_at);
  assert.ok(db.prepare('SELECT cancelled_at FROM bookings WHERE id=3').get().cancelled_at);
  assert.equal(db.prepare('SELECT COUNT(*) AS count FROM bookings').get().count, 4);
  console.log('PASS: cancellation and reschedule exclude old records, retain history, preserve exact minutes');

  for (let hour = 15; hour >= 10; hour--) {
    assert.equal((await api('bookings', {method:'POST', body:JSON.stringify({roomId:1,owner:'Nam',title:`Kiểm thử ${hour}`,date:'2026-12-20',startTime:`${hour}:00`,endTime:`${hour}:30`})})).status, 201);
  }
  const many = await overview('2026-12-20');
  assert.equal(many.bookings.length, 6);
  assert.equal(many.summary.totalMinutes, 180);
  assert.deepEqual(many.bookings.map((booking) => booking.startTime), ['10:00','11:00','12:00','13:00','14:00','15:00']);
  assert.equal((await api('rooms')).body.length, 3);
  assert.ok((await api('bookings?owner=Nam')).body.every((booking) => booking.owner === 'Nam'));
  assert.equal((await api('bookings', {method:'POST', body:JSON.stringify({roomId:1,owner:'Nam',title:'Trùng lịch',date:'2026-12-20',startTime:'10:15',endTime:'10:45'})})).status, 409);
  // Force a real SQLite failure only in the disposable database.
  db.exec('ALTER TABLE bookings RENAME TO unavailable_bookings');
  try {
    const failed = await api('overview?date=2026-12-14');
    assert.equal(failed.status, 500);
    assert.equal(failed.body.error, 'Không tải được tổng quan. Vui lòng thử lại.');
  } finally {
    db.exec('ALTER TABLE unavailable_bookings RENAME TO bookings');
  }
  db.close();
  console.log('PASS: full list >5, ascending order, existing room/owner/create/conflict routes');
  console.log('PASS: SQLite failure returns JSON 500 (temporary DB only)');
} finally {
  server.kill();
  await new Promise((done) => server.once('exit', done));
  rmSync(temporary, {recursive:true, force:true});
  assert.equal(hash(originalPath), originalHash, 'Real database must remain unchanged');
}
