const REQUESTS_KEY = 'eduspace.roomRequests';
const SESSION_KEY = 'eduspace.currentStudent';
const LOGIN_PAGE = '../STUDENT_LOG-IN/student_log-in.html';

// Send visitors who are not logged in back to the login page.
let currentStudent = null;
try {
    currentStudent = JSON.parse(window.sessionStorage.getItem(SESSION_KEY));
} catch (error) {
    currentStudent = null;
}
if (!currentStudent) {
    window.location.replace(LOGIN_PAGE);
}
const FIRST_HOUR = 7;
const LAST_HOUR = 21;
const STEP = 0.5; // time slots are 30 minutes

/* Sample data: replace with real data from your backend later. */
const ROOMS = [
    { id: '101', name: 'Room 101', group: 'Rooms 101–104', type: 'Lecture room', seats: 40 },
    { id: '102', name: 'Room 102', group: 'Rooms 101–104', type: 'Lecture room', seats: 40 },
    { id: '103', name: 'Room 103', group: 'Rooms 101–104', type: 'Lecture room', seats: 35 },
    { id: '104', name: 'Room 104', group: 'Rooms 101–104', type: 'Lecture room', seats: 35 },
    { id: 'chemlab', name: 'Chem Lab', group: 'Laboratories', type: 'Science lab', seats: 28 },
    { id: 'comlab1', name: 'Comlab 1', group: 'Laboratories', type: 'Computer lab', seats: 30 },
    { id: 'comlab2', name: 'Comlab 2', group: 'Laboratories', type: 'Computer lab', seats: 30 },
    { id: 'comlab3', name: 'Comlab 3', group: 'Laboratories', type: 'Computer lab', seats: 30 },
    { id: '301', name: 'Room 301', group: 'Rooms 301–304', type: 'Lecture room', seats: 40 },
    { id: '302', name: 'Room 302', group: 'Rooms 301–304', type: 'Lecture room', seats: 40 },
    { id: '303', name: 'Room 303', group: 'Rooms 301–304', type: 'Lecture room', seats: 40 },
    { id: '304', name: 'Room 304', group: 'Rooms 301–304', type: 'Lecture room', seats: 40 },
    { id: '401', name: 'Room 401', group: 'Rooms 401–405', type: 'Lecture room', seats: 40 },
    { id: '402', name: 'Room 402', group: 'Rooms 401–405', type: 'Lecture room', seats: 40 },
    { id: '403', name: 'Room 403', group: 'Rooms 401–405', type: 'Lecture room', seats: 40 },
    { id: '404', name: 'Room 404', group: 'Rooms 401–405', type: 'Lecture room', seats: 40 },
    { id: '405', name: 'Room 405', group: 'Rooms 401–405', type: 'Lecture room', seats: 40 },
    { id: 'avr', name: 'AVR', group: 'Common areas', type: 'Audio-visual room', seats: 80 },
    { id: 'hall', name: 'Multipurpose Hall', group: 'Common areas', type: 'Hall', seats: 200 }
];

function roomName(id) {
    const room = ROOMS.find((r) => r.id === id);
    return room ? room.name : `Room ${id}`;
}

// Weekly class schedule. days: 0 = Sunday ... 6 = Saturday. Hours use 24h time.
// Sample sections, subjects and teachers: replace with your real data.
const CLASSES = [
    { room: '102', days: [1, 3, 5], start: 8, end: 11, section: 'ACADS-11', subject: 'Oral Communication', teacher: 'Ms. Reyes' },
    { room: '102', days: [2, 4], start: 13, end: 16, section: 'MERGE-12', subject: 'Contemporary Philippine Arts', teacher: 'Mr. Santos' },
    { room: '103', days: [1, 3, 5], start: 13, end: 14.5, section: 'TECHPRO-11', subject: 'Empowerment Technologies', teacher: 'Mr. Dela Cruz' },
    { room: '104', days: [2, 4], start: 9, end: 12, section: 'MERGE-12', subject: 'Practical Research', teacher: 'Ms. Villanueva' },
    { room: 'chemlab', days: [1, 2, 3, 4, 5], start: 7, end: 9, section: 'STEM-12', subject: 'General Chemistry', teacher: 'Dr. Mercado' },
    { room: 'comlab1', days: [1, 2, 3, 4, 5], start: 13, end: 15, section: 'TECHPRO-11', subject: 'Computer Programming', teacher: 'Mr. Dela Cruz' },
    { room: 'comlab2', days: [2, 4], start: 9, end: 12, section: 'MAWD-12', subject: 'Web Development', teacher: 'Ms. Villanueva' },
    { room: 'comlab3', days: [1, 3], start: 14.5, end: 17, section: 'MAWD-12', subject: 'Multimedia Production', teacher: 'Mr. Lim' },
    { room: '301', days: [3], start: 14, end: 17, section: 'STEM-12', subject: 'Research Methods', teacher: 'Ms. Aquino' },
    { room: '302', days: [1, 3, 5], start: 9, end: 10.5, section: 'ACADS-11', subject: 'Earth Science', teacher: 'Mr. Ramos' },
    { room: '403', days: [1, 3], start: 10, end: 12, section: 'MERGE-12', subject: 'Culture, Society and Politics', teacher: 'Ms. Cruz' },
    { room: 'hall', days: [5], start: 10.5, end: 12, section: 'TECHPRO-11', subject: 'Physical Education', teacher: 'Coach Bautista' }
];

const EVENTS = [
    { offset: 2, title: 'Midterm exam week begins' },
    { offset: 6, title: 'Library orientation for new students' },
    { offset: 9, title: 'Faculty meeting (rooms 101 and 102 unavailable)' },
    { offset: 14, title: 'Enrollment deadline' }
];

const notices = [
    'Chem Lab is closed for maintenance this Friday.',
    'Classroom requests need to be sent at least one day ahead.',
    'Midterm exam week starts soon. Check the calendar for dates.'
];

const $ = (id) => document.getElementById(id);
const today = new Date();
today.setHours(0, 0, 0, 0);

const state = {
    selected: new Date(today),
    viewYear: today.getFullYear(),
    viewMonth: today.getMonth(),
    hour: Math.min(
        Math.max(Math.floor((new Date().getHours() + new Date().getMinutes() / 60) / STEP) * STEP, FIRST_HOUR),
        LAST_HOUR - STEP
    ),
    filter: 'all',
    query: '',
    notice: 0,
    requests: loadRequests()
};

/* ---------- helpers ---------- */
function iso(date) {
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${m}-${d}`;
}

function fromIso(value) {
    const [y, m, d] = value.split('-').map(Number);
    return new Date(y, m - 1, d);
}

function hourLabel(h) {
    const hours = Math.floor(h);
    const minutes = String(Math.round((h - hours) * 60)).padStart(2, '0');
    const suffix = hours >= 12 && hours < 24 ? 'PM' : 'AM';
    const h12 = hours % 12 === 0 ? 12 : hours % 12;
    return `${h12}:${minutes} ${suffix}`;
}

function longDate(date) {
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
}

function loadRequests() {
    try {
        const saved = JSON.parse(window.localStorage.getItem(REQUESTS_KEY));
        return Array.isArray(saved) ? saved : [];
    } catch (error) {
        return [];
    }
}

function saveRequests() {
    try {
        window.localStorage.setItem(REQUESTS_KEY, JSON.stringify(state.requests));
    } catch (error) {
        showRequestFeedback('Your request could not be saved in this browser.', false);
    }
}

function activeRequests() {
    return state.requests.filter((r) => r.status !== 'Cancelled');
}

function eventsOn(isoDate) {
    return EVENTS.filter((e) => {
        const d = new Date(today);
        d.setDate(d.getDate() + e.offset);
        return iso(d) === isoDate;
    });
}

/* ---------- notifications ---------- */
function renderNotice() {
    $('notice-count').textContent = `Notice ${state.notice + 1} of ${notices.length}`;
    $('notice-text').textContent = notices[state.notice];
}

function stepNotice(step) {
    state.notice = (state.notice + step + notices.length) % notices.length;
    renderNotice();
}

function pushNotice(message) {
    notices.unshift(message);
    state.notice = 0;
    $('notice-bar').hidden = false;
    renderNotice();
}

/* ---------- room status ---------- */
function roomStatus(roomId, isoDate, hour) {
    const day = fromIso(isoDate).getDay();
    const current = CLASSES.find((c) => c.room === roomId && c.days.includes(day) && hour >= c.start && hour < c.end);
    if (current) {
        return { key: 'occupied', label: 'Occupied', note: `${current.subject} · ${current.section}`, cls: current };
    }
    const mine = activeRequests().some((r) => r.room === roomId && r.date === isoDate && hour >= r.start && hour < r.end);
    if (mine) {
        return { key: 'pending', label: 'Requested', note: 'Your request is pending' };
    }
    return { key: 'vacant', label: 'Vacant', note: 'Free to request' };
}

function classesFor(roomId, isoDate) {
    const day = fromIso(isoDate).getDay();
    return CLASSES.filter((c) => c.room === roomId && c.days.includes(day)).sort((a, b) => a.start - b.start);
}

function openRoom(room) {
    const isoDate = iso(state.selected);
    $('dialog-title').textContent = room.name;
    $('dialog-sub').textContent = `${room.type} · ${room.seats} seats · ${longDate(state.selected)}`;
    const list = $('dialog-list');
    list.textContent = '';

    const rows = classesFor(room.id, isoDate).map((c) => {
        const now = state.hour >= c.start && state.hour < c.end;
        return `<strong>${hourLabel(c.start)} to ${hourLabel(c.end)}</strong>${now ? '<span class="badge">At selected time</span>' : ''}<br>` +
            `Subject: ${escapeHtml(c.subject)}<br>Section: ${escapeHtml(c.section)}<br>Teacher: ${escapeHtml(c.teacher)}`;
    });
    activeRequests().filter((r) => r.room === room.id && r.date === isoDate).forEach((r) => {
        rows.push(`<strong>${hourLabel(r.start)} to ${hourLabel(r.end)}</strong><span class="badge">${escapeHtml(r.status)}</span><br>Your request: ${escapeHtml(r.purpose)}`);
    });

    if (!rows.length) {
        list.innerHTML = '<li class="empty">No classes scheduled. This room is vacant all day.</li>';
    } else {
        rows.forEach((html) => {
            const li = document.createElement('li');
            li.innerHTML = html;
            list.appendChild(li);
        });
    }
    $('room-dialog').showModal();
}

function matchesQuery(room, status) {
    const query = state.query.trim().toLowerCase();
    if (!query) {
        return true;
    }
    const c = status.cls;
    const text = [room.name, room.type, room.group, c && c.subject, c && c.section, c && c.teacher]
        .filter(Boolean).join(' ').toLowerCase();
    const compact = (value) => value.replace(/\s+/g, '');
    return compact(text).includes(compact(query)) || query.split(/\s+/).every((word) => text.includes(word));
}

function openRoomsDialog() {
    $('rooms-dialog').showModal();
    renderRooms();
}

function setHour(value) {
    state.hour = Number(value);
    $('slot-select').value = String(state.hour);
    $('dialog-slot').value = String(state.hour);
    renderRooms();
}

function renderPreview(available) {
    const preview = $('room-preview');
    preview.textContent = '';

    if (!available.length) {
        const none = document.createElement('p');
        none.className = 'hint';
        none.textContent = 'No rooms are available at this time.';
        preview.appendChild(none);
        return;
    }

    const label = document.createElement('p');
    label.className = 'preview-label';
    label.textContent = 'Available at this time';
    const chips = document.createElement('div');
    chips.className = 'preview-chips';

    available.slice(0, 6).forEach((room) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'preview-chip';
        chip.textContent = room.name;
        chip.addEventListener('click', () => openRoom(room));
        chips.appendChild(chip);
    });
    if (available.length > 6) {
        const more = document.createElement('button');
        more.type = 'button';
        more.className = 'preview-chip more';
        more.textContent = `+${available.length - 6} more`;
        more.addEventListener('click', openRoomsDialog);
        chips.appendChild(more);
    }
    preview.append(label, chips);
}

function renderFullRooms(statuses) {
    const container = $('rooms');
    container.textContent = '';

    const groupNames = [...new Set(ROOMS.map((room) => room.group))];
    groupNames.forEach((groupName) => {
        const rooms = ROOMS.filter((room) => {
            const s = statuses.get(room.id);
            const matches = state.filter === 'all' || (state.filter === 'vacant' ? s.key !== 'occupied' : s.key === 'occupied');
            return room.group === groupName && matches && matchesQuery(room, s);
        });
        if (!rooms.length) {
            return;
        }

        const section = document.createElement('section');
        section.className = 'room-group';
        const heading = document.createElement('h3');
        heading.textContent = groupName;
        const grid = document.createElement('div');
        grid.className = 'room-grid';

        rooms.forEach((room) => {
            const s = statuses.get(room.id);
            const card = document.createElement('button');
            card.type = 'button';
            card.className = `room ${s.key}`;
            card.setAttribute('aria-label', `${room.name}, ${s.label}. View details`);
            card.innerHTML = '<b></b><small></small><span class="status"></span><span class="room-note"></span>';
            card.querySelector('b').textContent = room.name;
            card.querySelector('small').textContent = `${room.type} · ${room.seats} seats`;
            card.querySelector('.status').textContent = s.label;
            card.querySelector('.room-note').textContent = s.note;
            card.addEventListener('click', () => openRoom(room));
            grid.appendChild(card);
        });

        section.append(heading, grid);
        container.appendChild(section);
    });

    if (!container.children.length) {
        const empty = document.createElement('p');
        empty.className = 'hint';
        empty.textContent = state.query.trim()
            ? `No rooms match "${state.query.trim()}" for the selected time.`
            : 'No rooms match this filter for the selected time.';
        container.appendChild(empty);
    }
}

function renderRooms() {
    const isoDate = iso(state.selected);
    const when = `${longDate(state.selected)}, ${hourLabel(state.hour)} to ${hourLabel(state.hour + STEP)}`;
    $('rooms-for').textContent = when;

    const statuses = new Map(ROOMS.map((room) => [room.id, roomStatus(room.id, isoDate, state.hour)]));
    const available = ROOMS.filter((room) => statuses.get(room.id).key !== 'occupied');
    const summary = `${available.length} available · ${ROOMS.length - available.length} occupied`;
    $('rooms-summary').textContent = summary;
    $('rooms-dialog-summary').textContent = `${when} · ${summary}`;

    renderPreview(available);
    if ($('rooms-dialog').open) {
        renderFullRooms(statuses);
    }
}

/* ---------- calendar ---------- */
function renderCalendar() {
    const grid = $('cal-grid');
    grid.textContent = '';
    $('cal-month').textContent = new Date(state.viewYear, state.viewMonth, 1)
        .toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].forEach((name) => {
        const cell = document.createElement('div');
        cell.className = 'cal-dow';
        cell.textContent = name;
        grid.appendChild(cell);
    });

    const first = new Date(state.viewYear, state.viewMonth, 1);
    const start = new Date(first);
    start.setDate(1 - first.getDay());

    for (let i = 0; i < 42; i++) {
        const date = new Date(start);
        date.setDate(start.getDate() + i);
        const key = iso(date);
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'cal-day';
        if (date.getMonth() !== state.viewMonth) button.classList.add('muted');
        if (key === iso(today)) button.classList.add('today');
        if (key === iso(state.selected)) button.classList.add('selected');
        button.textContent = date.getDate();
        button.setAttribute('aria-label', longDate(date));

        const hasEvent = eventsOn(key).length > 0;
        const hasRequest = activeRequests().some((r) => r.date === key);
        if (hasEvent || hasRequest) {
            const dots = document.createElement('span');
            dots.className = 'dots';
            if (hasEvent) dots.innerHTML += '<span class="dot"></span>';
            if (hasRequest) dots.innerHTML += '<span class="dot req"></span>';
            button.appendChild(dots);
        }

        button.addEventListener('click', () => selectDate(date));
        grid.appendChild(button);
    }
    renderDayDetail();
}

function renderDayDetail() {
    const key = iso(state.selected);
    $('day-title').textContent = longDate(state.selected);
    const list = $('day-list');
    list.textContent = '';

    const items = [
        ...eventsOn(key).map((e) => `<strong>Event:</strong> ${escapeHtml(e.title)}`),
        ...activeRequests().filter((r) => r.date === key).map(
            (r) => `<strong>${escapeHtml(roomName(r.room))}</strong> requested, ${hourLabel(r.start)} to ${hourLabel(r.end)} <span class="badge">${escapeHtml(r.status)}</span>`
        )
    ];

    if (!items.length) {
        list.innerHTML = '<li class="empty">Nothing scheduled for this day.</li>';
        return;
    }
    items.forEach((html) => {
        const li = document.createElement('li');
        li.innerHTML = html;
        list.appendChild(li);
    });
}

function escapeHtml(value) {
    const div = document.createElement('div');
    div.textContent = value;
    return div.innerHTML;
}

function selectDate(date) {
    state.selected = new Date(date);
    state.viewYear = date.getFullYear();
    state.viewMonth = date.getMonth();
    if (date >= today) {
        $('req-date').value = iso(date);
    }
    renderCalendar();
    renderRooms();
}

function moveMonth(step) {
    const d = new Date(state.viewYear, state.viewMonth + step, 1);
    state.viewYear = d.getFullYear();
    state.viewMonth = d.getMonth();
    renderCalendar();
}

/* ---------- request form ---------- */
function showRequestFeedback(message, ok) {
    const box = $('request-feedback');
    box.textContent = message;
    box.classList.toggle('success', ok);
    box.hidden = false;
}

function fillSelect(select, from, to, selectedValue, showRange) {
    select.textContent = '';
    for (let h = from; h <= to + 1e-9; h += STEP) {
        const option = document.createElement('option');
        option.value = String(h);
        option.textContent = showRange ? `${hourLabel(h)} to ${hourLabel(h + STEP)}` : hourLabel(h);
        select.appendChild(option);
    }
    select.value = String(selectedValue);
}

function renderRequests() {
    const list = $('request-list');
    list.textContent = '';
    const mine = [...state.requests].reverse();
    if (!mine.length) {
        list.innerHTML = '<li class="empty">No requests yet. Use the form to book a classroom.</li>';
        return;
    }
    mine.forEach((r) => {
        const li = document.createElement('li');
        const when = fromIso(r.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        li.innerHTML = `<strong>${escapeHtml(roomName(r.room))}</strong>, ${when}, ${hourLabel(r.start)} to ${hourLabel(r.end)}` +
            `<span class="badge">${escapeHtml(r.status)}</span><br>${escapeHtml(r.purpose)}`;
        if (r.status === 'Pending') {
            const cancel = document.createElement('button');
            cancel.type = 'button';
            cancel.className = 'cancel-btn';
            cancel.textContent = 'Cancel request';
            cancel.addEventListener('click', () => cancelRequest(r.id));
            li.appendChild(cancel);
        }
        list.appendChild(li);
    });
}

function cancelRequest(id) {
    const request = state.requests.find((r) => r.id === id);
    if (!request) return;
    request.status = 'Cancelled';
    saveRequests();
    pushNotice(`Your request for ${roomName(request.room)} was cancelled.`);
    refreshAll();
}

function submitRequest(event) {
    event.preventDefault();
    $('request-feedback').hidden = true;

    const room = $('req-room').value;
    const date = $('req-date').value;
    const start = Number($('req-start').value);
    const end = Number($('req-end').value);
    const purpose = $('req-purpose').value.trim();

    if (!room || !date || !purpose) {
        showRequestFeedback('Please fill in the room, date, and purpose.', false);
        return;
    }
    if (date < iso(today)) {
        showRequestFeedback('Choose today or a future date.', false);
        return;
    }
    if (end <= start) {
        showRequestFeedback('The end time must be later than the start time.', false);
        return;
    }
    for (let h = start; h < end; h += STEP) {
        if (roomStatus(room, date, h).key === 'occupied') {
            showRequestFeedback(`${roomName(room)} has a class at ${hourLabel(h)}. Pick another time or room.`, false);
            return;
        }
    }
    const overlap = activeRequests().some((r) => r.room === room && r.date === date && start < r.end && end > r.start);
    if (overlap) {
        showRequestFeedback('You already have a request for this room at that time.', false);
        return;
    }

    state.requests.push({ id: String(Date.now()), room, date, start, end, purpose, status: 'Pending' });
    saveRequests();
    $('request-form').reset();
    $('req-date').value = date;
    syncEndOptions();
    showRequestFeedback(`Request sent for ${roomName(room)}. You can track it under My requests.`, true);
    pushNotice(`Request for ${roomName(room)} on ${date} is pending approval.`);
    refreshAll();
}

function syncEndOptions() {
    const start = Number($('req-start').value);
    const previous = Number($('req-end').value);
    fillSelect($('req-end'), start + STEP, LAST_HOUR, previous > start ? previous : Math.min(start + 1, LAST_HOUR));
}

function refreshAll() {
    renderCalendar();
    renderRooms();
    renderRequests();
}

/* ---------- init ---------- */
function init() {
    $('cal-grid').removeAttribute('role');
    $('today-label').textContent = longDate(today);
    if (currentStudent) {
        $('welcome-title').textContent = `Welcome, ${currentStudent.studentName}`;
        $('student-info').textContent = `${currentStudent.studentSection} · Student ID ${currentStudent.studentId}`;
    }
    $('logout-link').addEventListener('click', () => window.sessionStorage.removeItem(SESSION_KEY));

    fillSelect($('slot-select'), FIRST_HOUR, LAST_HOUR - STEP, state.hour, true);
    fillSelect($('dialog-slot'), FIRST_HOUR, LAST_HOUR - STEP, state.hour, true);
    fillSelect($('req-start'), FIRST_HOUR, LAST_HOUR - STEP, state.hour);
    syncEndOptions();

    $('req-room').innerHTML = ROOMS.map((r) => `<option value="${r.id}">${r.name} (${r.type})</option>`).join('');
    $('req-date').min = iso(today);
    $('req-date').value = iso(today);

    $('dialog-close').addEventListener('click', () => $('room-dialog').close());
    $('room-dialog').addEventListener('click', (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); });
    $('notice-prev').addEventListener('click', () => stepNotice(-1));
    $('notice-next').addEventListener('click', () => stepNotice(1));
    $('notice-close').addEventListener('click', () => { $('notice-bar').hidden = true; });
    $('cal-prev').addEventListener('click', () => moveMonth(-1));
    $('cal-next').addEventListener('click', () => moveMonth(1));
    $('rooms-toggle').addEventListener('click', openRoomsDialog);
    $('rooms-dialog-close').addEventListener('click', () => $('rooms-dialog').close());
    $('rooms-dialog').addEventListener('click', (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); });
    $('slot-select').addEventListener('change', (e) => setHour(e.target.value));
    $('dialog-slot').addEventListener('change', (e) => setHour(e.target.value));
    $('room-search').addEventListener('input', (e) => { state.query = e.target.value; renderRooms(); });
    $('req-start').addEventListener('change', syncEndOptions);
    $('request-form').addEventListener('submit', submitRequest);

    document.querySelectorAll('.chip').forEach((chip) => {
        chip.addEventListener('click', () => {
            document.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === chip));
            state.filter = chip.dataset.filter;
            renderRooms();
        });
    });

    renderNotice();
    refreshAll();
}

if (currentStudent) {
    init();
}