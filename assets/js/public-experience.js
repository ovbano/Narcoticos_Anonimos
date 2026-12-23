/* Public interactions. No accounts, analytics or additional API requests. */
(function (root) {
  'use strict';
  const zone = 'America/Guayaquil';
  function nextMeetings(now = new Date()) {
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
      timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value]));
    const day = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day));
    const dates = [];
    for (let offset = 0; dates.length < 3; offset++) {
      const candidate = new Date(day + offset * 86400000);
      if (![2, 4, 6].includes(candidate.getUTCDay())) continue;
      // Ecuador continental: 20:00 = 01:00 UTC on the following day.
      const start = new Date(candidate.getTime() + 25 * 3600000);
      if (start >= now) dates.push(start);
    }
    return dates;
  }
  const stamp = date => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  function calendarFile(date, now = new Date()) {
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Amigos Verdaderos//Reuniones//ES',
      'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', `UID:reunion-${stamp(date)}@amigos-verdaderos`,
      `DTSTAMP:${stamp(now)}`, `DTSTART:${stamp(date)}`, 'SUMMARY:Reunion - Amigos Verdaderos',
      'LOCATION:Luz de America - Santo Domingo - Ecuador',
      'DESCRIPTION:Horario habitual. Consulta al grupo antes de asistir.',
      'URL:https://narcoticos-anonimos-azure.vercel.app/#ubicacion', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = {nextMeetings, calendarFile};
  if (!root.document) return;
  const init = () => {
    const planner = document.getElementById('meeting-planner');
    if (planner) {
      let dates = [], selected = 0;
      const format = options => new Intl.DateTimeFormat('es-EC', {timeZone: zone, ...options});
      const fullDate = format({weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'});
      const options = document.getElementById('planner-options');
      const update = () => {
        document.getElementById('planner-date').textContent = fullDate.format(dates[selected]);
        options.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === selected)));
        document.getElementById('planner-status').textContent = '';
      };
      const refresh = () => {
        const upcoming = nextMeetings();
        if (dates[0]?.getTime() === upcoming[0].getTime()) return;
        dates = upcoming; selected = 0;
        options.replaceChildren(...dates.map((date, index) => {
          const button = document.createElement('button'); button.type = 'button';
          const day = document.createElement('span'); day.textContent = format({weekday: 'long'}).format(date);
          const number = document.createElement('strong'); number.textContent = format({day: 'numeric', month: 'short'}).format(date);
          const hour = document.createElement('small'); hour.textContent = '20:00';
          button.append(day, number, hour);
          button.addEventListener('click', () => {selected = index; update();});
          options.append(button); return button;
        }));
        update();
      };
      refresh(); planner.hidden = false;
      document.addEventListener('visibilitychange', () => {if (!document.hidden) refresh();});
      document.getElementById('planner-save').addEventListener('click', () => {
        refresh();
        const url = URL.createObjectURL(new Blob([calendarFile(dates[selected])], {type: 'text/calendar;charset=utf-8'}));
        const a = document.createElement('a'); a.href = url; a.download = 'reunion-amigos-verdaderos.ics';
        document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000);
        document.getElementById('planner-status').textContent = 'Archivo preparado. Ábrelo en tu calendario para guardar la reunión.';
      });
    }
    const reading = document.getElementById('reading-tools');
    if (reading) {
      reading.hidden = false;
      const setSize = size => {
        document.querySelector('.sph-daily').classList.toggle('reading-large', size === 'large');
        reading.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.readingSize === size)));
      };
      try {setSize(localStorage.getItem('na-reading-size') || 'normal');} catch {}
      reading.addEventListener('click', e => {
        const button = e.target.closest('[data-reading-size]'); if (!button) return;
        setSize(button.dataset.readingSize);
        try {localStorage.setItem('na-reading-size', button.dataset.readingSize);} catch {}
      });
    }
    // A reset clears both filters, including the hidden effect of the day selector.
    const filters = document.querySelector('.directory-quick');
    if (filters) {
      const reset = document.createElement('button'); reset.type = 'button'; reset.textContent = 'Limpiar filtros';
      reset.addEventListener('click', () => {
        const query = document.getElementById('meeting-query'), day = document.getElementById('meeting-day');
        query.value = ''; day.value = 'all'; day.dispatchEvent(new Event('change')); query.focus();
      });
      filters.append(reset);
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true}); else init();
})(typeof window === 'undefined' ? globalThis : window);
