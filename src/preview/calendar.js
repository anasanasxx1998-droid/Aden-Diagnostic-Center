export function calendar(date, repeat = false, appointment = false) {
  const stamp = (d) => d.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const dt = new Date(date - date.getTimezoneOffset() * 60000);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//ADC//Preview//AR',
    'BEGIN:VEVENT',
    'UID:' + Date.now() + '@adc.local',
    'DTSTAMP:' + stamp(new Date()),
    'DTSTART:' + (repeat ? stamp(dt).slice(0, -1) : stamp(date)),
    'SUMMARY:' + (appointment ? 'موعد تجريبي فقط' : 'تذكير شخصي'),
  ];
  if (repeat) lines.push('RRULE:FREQ=DAILY');
  lines.push(
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'DESCRIPTION:تذكير شخصي',
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  );
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }));
  a.download = 'reminder.ics';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
