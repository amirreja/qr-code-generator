let previousEvent;

function utcDateTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw new Error('Choose a valid date and time.');

  const localTime = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  if (localTime.toISOString().slice(0, 16) !== value.slice(0, 16)) {
    throw new Error('That time does not exist in your time zone. Choose a different time.');
  }

  return calendarTimestamp(date);
}

function calendarTimestamp(date) {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function eventText(value) {
  return value.trim().replace(/\\/g, '\\\\').replace(/\r\n|\r|\n/g, '\\n').replace(/[,;]/g, character => `\\${character}`);
}

function foldLine(line) {
  const encoder = new TextEncoder();
  let output = '';
  let width = 0;
  for (const character of line) {
    const bytes = encoder.encode(character).length;
    if (width + bytes > 75) {
      output += '\r\n ';
      width = 1;
    }
    output += character;
    width += bytes;
  }
  return output;
}

export function calendarPayload({ title, start, end, venue }) {
  if (!title.trim() || !start) return '';

  const begins = utcDateTime(start);
  const finishes = end ? utcDateTime(end) : '';
  if (finishes && finishes <= begins) throw new Error('Choose an end time after the start time.');

  const fields = [`SUMMARY:${eventText(title)}`, `DTSTART:${begins}`];
  if (finishes) fields.push(`DTEND:${finishes}`);
  if (venue.trim()) fields.push(`LOCATION:${eventText(venue)}`);
  const details = fields.join('\r\n');

  if (previousEvent?.details === details) return previousEvent.payload;

  const uid = crypto.getRandomValues(new Uint32Array(4)).join('-');
  const payload = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Imprint//QR Calendar Event//EN',
    'BEGIN:VEVENT', `UID:${uid}@imprint.local`, `DTSTAMP:${calendarTimestamp(new Date())}`,
    ...fields, 'END:VEVENT', 'END:VCALENDAR', '',
  ].map(foldLine).join('\r\n');
  previousEvent = { details, payload };
  return payload;
}
