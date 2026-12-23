const {test} = require('node:test');
const assert = require('node:assert/strict');
const {nextMeetings, calendarFile} = require('../assets/js/public-experience.js');
test('próximas reuniones usan Ecuador, incluso cuando UTC ya cambió de fecha', () => {
  const dates = nextMeetings(new Date('2026-12-30T00:59:00Z'));
  assert.equal(dates[0].toISOString(), '2026-12-30T01:00:00.000Z');
  assert.equal(dates[1].toISOString(), '2027-01-01T01:00:00.000Z');
  assert.equal(dates[2].toISOString(), '2027-01-03T01:00:00.000Z');
});
test('no ofrece una reunión que ya comenzó y cruza cambio de año', () => {
  assert.equal(nextMeetings(new Date('2026-12-30T01:00:01Z'))[0].toISOString(), '2027-01-01T01:00:00.000Z');
  assert.equal(nextMeetings(new Date('2027-01-03T01:01:00Z'))[0].toISOString(), '2027-01-06T01:00:00.000Z');
});
test('calendario exporta la fecha elegida sin inventar duración o recurrencia', () => {
  const file = calendarFile(new Date('2027-01-01T01:00:00Z'), new Date('2026-12-23T12:00:00Z'));
  assert.match(file,/DTSTART:20270101T010000Z\r\n/);
  assert.match(file,/DTSTAMP:20261223T120000Z/);
  assert.match(file,/END:VCALENDAR\r\n$/);
  assert.doesNotMatch(file,/DTEND|RRULE/);
  assert.ok(file.split('\r\n').every(line => Buffer.byteLength(line) <= 75));
});
