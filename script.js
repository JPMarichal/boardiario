const MoodTracker = {
    STORAGE_KEY: 'boardiario_moods',
    NOTES_KEY: 'boardiario_notes',
    getAll() { const stored = localStorage.getItem(this.STORAGE_KEY); return stored ? JSON.parse(stored) : {}; },
    set(date, mood) { const data = this.getAll(); data[date] = mood; localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data)); },
    get(date) { return this.getAll()[date] || null; },
    getNote(date) { const stored = localStorage.getItem(this.NOTES_KEY); const notes = stored ? JSON.parse(stored) : {}; return notes[date] || ''; },
    setNote(date, note) { const stored = localStorage.getItem(this.NOTES_KEY); const notes = stored ? JSON.parse(stored) : {}; notes[date] = note; localStorage.setItem(this.NOTES_KEY, JSON.stringify(notes)); },
    clear() { localStorage.removeItem(this.STORAGE_KEY); localStorage.removeItem(this.NOTES_KEY); }
};

const UI = {
    currentDate: new Date(), currentMood: null, currentDateString: '',
    init() { this.updateCurrentDate(); this.attachEventListeners(); this.render(); },
    updateCurrentDate() { const today = new Date(); this.currentDateString = this.formatDate(today); this.currentMood = MoodTracker.get(this.currentDateString); },
    formatDate(date) { const y = date.getFullYear(); const m = String(date.getMonth()+1).padStart(2,'0'); const d = String(date.getDate()).padStart(2,'0'); return y + '-' + m + '-' + d; },
    attachEventListeners() {
        document.querySelectorAll('.mood-btn').forEach(btn => btn.addEventListener('click', (e) => this.handleMoodClick(e)));
        document.getElementById('prev-month').addEventListener('click', () => { this.currentDate.setMonth(this.currentDate.getMonth() - 1); this.renderCalendar(); });
        document.getElementById('next-month').addEventListener('click', () => { this.currentDate.setMonth(this.currentDate.getMonth() + 1); this.renderCalendar(); });
        const noteInput = document.getElementById('note-input');
        noteInput.addEventListener('input', (e) => { document.getElementById('note-count').textContent = e.target.value.length; });
        noteInput.addEventListener('change', (e) => { MoodTracker.setNote(this.currentDateString, e.target.value); });
        document.getElementById('clear-data').addEventListener('click', () => {
            if (confirm('¿Estás seguro? Esta acción no se puede deshacer.')) { MoodTracker.clear(); this.currentMood = null; this.render(); }
        });
    },
    handleMoodClick(e) { const mood = e.target.closest('.mood-btn').getAttribute('data-mood'); this.currentMood = mood; MoodTracker.set(this.currentDateString, mood); this.render(); },
    render() { this.updateMoodButtons(); this.updateNoteInput(); this.renderCalendar(); this.updateStats(); },
    updateMoodButtons() { document.querySelectorAll('.mood-btn').forEach(btn => { btn.classList.toggle('active', btn.getAttribute('data-mood') === this.currentMood); }); },
    updateNoteInput() { const noteInput = document.getElementById('note-input'); const note = MoodTracker.getNote(this.currentDateString); noteInput.value = note; document.getElementById('note-count').textContent = note.length; },
    renderCalendar() {
        const year = this.currentDate.getFullYear(); const month = this.currentDate.getMonth();
        const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
        document.getElementById('month-year').textContent = monthNames[month] + ' ' + year;
        const firstDay = new Date(year, month, 1).getDay(); const adjustedStart = firstDay === 0 ? 6 : firstDay - 1;
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const calendar = document.getElementById('calendar'); calendar.innerHTML = '';
        for (let i = 0; i < adjustedStart; i++) { const d = document.createElement('div'); d.className = 'day empty'; calendar.appendChild(d); }
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, month, day); const dateString = this.formatDate(date); const isToday = dateString === this.currentDateString;
            const dayEl = document.createElement('div'); dayEl.className = 'day'; dayEl.textContent = day;
            if (isToday) dayEl.classList.add('today');
            const mood = MoodTracker.get(dateString);
            if (mood) { dayEl.classList.add('has-mood'); dayEl.setAttribute('data-mood', mood); }
            dayEl.addEventListener('click', () => this.selectDay(dateString)); calendar.appendChild(dayEl);
        }
    },
    selectDay(dateString) {
        const date = new Date(dateString + 'T00:00:00'); const today = new Date(); today.setHours(0,0,0,0);
        if (date.getTime() > today.getTime()) { alert('No puedes seleccionar un día futuro'); return; }
        this.currentDateString = dateString; this.currentMood = MoodTracker.get(dateString); this.render();
    },
    updateStats() {
        const allMoods = MoodTracker.getAll(); const dates = Object.keys(allMoods).sort();
        document.getElementById('total-entries').textContent = dates.length;
        const moodCounts = {}; dates.forEach(d => { const m = allMoods[d]; moodCounts[m] = (moodCounts[m] || 0) + 1; });
        const moodEmojis = { 'terrible': '😢', 'bad': '😔', 'neutral': '😐', 'good': '🙂', 'excellent': '😄' };
        let freq = '-'; if (dates.length > 0) { const max = Object.keys(moodCounts).reduce((a,b) => moodCounts[a] > moodCounts[b] ? a : b); freq = moodEmojis[max]; }
        document.getElementById('frequent-mood').textContent = freq; this.updateStreak(allMoods);
    },
    updateStreak(allMoods) {
        const today = new Date(); let streak = 0;
        for (let i = 0; i < 365; i++) { const d = new Date(today); d.setDate(d.getDate() - i); if (allMoods[this.formatDate(d)]) streak++; else break; }
        document.getElementById('streak').textContent = streak;
    }
};
document.addEventListener('DOMContentLoaded', () => { UI.init(); });
