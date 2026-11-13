// Flashcard App with Spaced Repetition
const STORAGE_PROGRESS = 'flashcard-progress-turkdili1';
const STORAGE_FILTER = 'flashcard-filter-turkdili1';
const RANGE_SIZE = 10;

class FlashcardApp {
    constructor() {
        this.allQuestions = [...QUESTIONS]; // All questions from questions.js
        this.questions = [...QUESTIONS];    // Active filtered questions
        this.weights = {};
        this.history = {}; // per question: { c: correct count, w: wrong count }
        this.statsView = 'weak';
        this.stats = { correct: 0, wrong: 0, streak: 0, bestStreak: 0 };
        // Filter: mode 'unit' (book chapters) or 'range' (1-10, 11-20, ...)
        this.filter = { mode: 'unit', selected: this.groupsFor('unit').map(g => g.key) };
        this.modalMode = this.filter.mode;
        this.currentQuestion = null;
        this.isAnswering = false;
        this.nextTimer = null;
        this.imageReady = false;

        this.init();
    }

    init() {
        this.loadProgress();
        this.loadFilter();
        this.filterQuestions();
        this.initializeWeights();
        this.bindEvents();
        this.showNextQuestion();
        this.updateStatsDisplay();
    }

    // ---------- Groups for the filter ----------
    groupsFor(mode) {
        if (mode === 'unit') {
            const units = [...new Set(this.allQuestions.map(q => q.unit))].sort((a, b) => a - b);
            return units.map(u => {
                const count = this.allQuestions.filter(q => q.unit === u).length;
                const title = (typeof UNITS !== 'undefined' && UNITS[u]) ? ` – ${UNITS[u]}` : '';
                return { key: `u${u}`, label: `Ünite ${u}${title} (${count})`, test: q => q.unit === u };
            });
        }
        const maxId = Math.max(...this.allQuestions.map(q => q.id));
        const groups = [];
        for (let start = 1; start <= maxId; start += RANGE_SIZE) {
            const end = Math.min(start + RANGE_SIZE - 1, maxId);
            groups.push({ key: `${start}-${end}`, label: `Sorular ${start}-${end}`, test: q => q.id >= start && q.id <= end });
        }
        return groups;
    }

    initializeWeights() {
        // Initialize weights for new questions (higher weight = more likely to appear)
        this.allQuestions.forEach(q => {
            const w = this.weights[q.id];
            if (typeof w !== 'number' || !Number.isFinite(w)) {
                this.weights[q.id] = 10; // Default weight (also repairs bad saved data)
            }
        });
    }

    bindEvents() {
        // Answer buttons
        document.querySelectorAll('.answer-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                btn.blur();
                this.handleAnswer(btn.dataset.answer);
            });
        });

        // Keyboard support (ignore shortcuts like Ctrl+C, key repeat, and open modals)
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') { this.hideStatsModal(); this.hideRangeModal(); return; }
            if (this.isAnswering || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
            if (document.querySelector('.modal.show')) return;

            const key = e.key.toLowerCase();
            if (['a', 'b', 'c', 'd', 'e'].includes(key)) {
                this.handleAnswer(key);
            }
        });

        // Control buttons
        document.getElementById('reset-btn').addEventListener('click', () => this.resetProgress());
        document.getElementById('stats-btn').addEventListener('click', () => this.showStatsModal());
        document.getElementById('range-btn').addEventListener('click', () => this.showRangeModal());

        // Filter modal
        document.querySelectorAll('.mode-btn[data-mode]').forEach(btn => {
            btn.addEventListener('click', () => {
                this.modalMode = btn.dataset.mode;
                this.renderRangeList(this.groupsFor(this.modalMode).map(g => g.key));
            });
        });
        document.getElementById('select-all').addEventListener('click', () => this.selectAllRanges(true));
        document.getElementById('select-none').addEventListener('click', () => this.selectAllRanges(false));
        document.getElementById('apply-ranges').addEventListener('click', () => this.applyRangeSelection());

        // Modal close buttons
        document.querySelectorAll('.close-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.getElementById(btn.dataset.modal).classList.remove('show');
            });
        });

        // Click outside modal to close
        document.getElementById('stats-modal').addEventListener('click', (e) => {
            if (e.target.id === 'stats-modal') this.hideStatsModal();
        });

        // Stats modal: weakest / strongest toggle and click-to-practice
        document.querySelectorAll('.stats-view-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.statsView = btn.dataset.view;
                this.renderStats();
            });
        });
        document.getElementById('stats-list').addEventListener('click', (e) => {
            const row = e.target.closest('.stats-item[data-id]');
            if (!row) return;
            const q = this.allQuestions.find(x => x.id === Number(row.dataset.id));
            if (!q) return;
            this.hideStatsModal();
            this.displayQuestion(q);
        });
        document.getElementById('range-modal').addEventListener('click', (e) => {
            if (e.target.id === 'range-modal') this.hideRangeModal();
        });
    }

    selectWeightedQuestion() {
        // Weighted random selection over the ACTIVE questions only
        const totalWeight = this.questions.reduce((sum, q) => sum + this.weights[q.id], 0);
        let random = Math.random() * totalWeight;

        for (const question of this.questions) {
            random -= this.weights[question.id];
            if (random <= 0) {
                return question;
            }
        }
        return this.questions[this.questions.length - 1];
    }

    questionLabel(q) {
        return `Ünite ${q.unit} · Soru ${q.num}`;
    }

    showNextQuestion() {
        clearTimeout(this.nextTimer);
        this.nextTimer = null;
        this.isAnswering = false;
        if (this.questions.length === 0) return;

        // Avoid showing the same question twice in a row if possible
        let nextQuestion;
        let attempts = 0;
        do {
            nextQuestion = this.selectWeightedQuestion();
            attempts++;
        } while (nextQuestion === this.currentQuestion && this.questions.length > 1 && attempts < 10);

        this.displayQuestion(nextQuestion);
    }

    displayQuestion(question) {
        clearTimeout(this.nextTimer);
        this.nextTimer = null;
        this.isAnswering = false;
        this.currentQuestion = question;

        const img = document.getElementById('question-image');
        const card = document.getElementById('flashcard');
        const q = this.currentQuestion;
        // Don't accept answers until the new image is actually on screen
        this.imageReady = false;
        card.classList.add('loading');
        img.onload = () => {
            if (this.currentQuestion !== q) return;
            this.imageReady = true;
            card.classList.remove('loading');
        };
        img.onerror = () => {
            if (this.currentQuestion !== q) return;
            card.classList.remove('loading');
            document.getElementById('question-label').textContent = `${this.questionLabel(q)} — görsel yüklenemedi`;
        };
        img.src = q.image;
        img.alt = this.questionLabel(q);
        if (img.complete && img.naturalWidth) img.onload();
        document.getElementById('question-label').textContent = this.questionLabel(q);

        // Reset button states; questions with fewer than 5 options disable the extra buttons
        const choices = q.choices || 5;
        document.querySelectorAll('.answer-btn').forEach((btn, i) => {
            btn.classList.remove('correct', 'wrong');
            btn.disabled = i >= choices;
            btn.classList.toggle('unused', i >= choices);
        });

        // Hide feedback
        document.getElementById('feedback').classList.remove('show', 'correct', 'wrong');
    }

    handleAnswer(answer) {
        if (this.isAnswering || !this.currentQuestion || !this.imageReady) return;
        if ('abcde'.indexOf(answer) >= (this.currentQuestion.choices || 5)) return;

        this.isAnswering = true;
        const isCorrect = answer === this.currentQuestion.answer;
        const clickedBtn = document.querySelector(`.answer-btn[data-answer="${answer}"]`);
        const correctBtn = document.querySelector(`.answer-btn[data-answer="${this.currentQuestion.answer}"]`);
        const feedback = document.getElementById('feedback');

        // Disable all buttons
        document.querySelectorAll('.answer-btn').forEach(btn => btn.disabled = true);

        if (isCorrect) {
            clickedBtn.classList.add('correct');
            feedback.textContent = '✓ Doğru!';
            feedback.className = 'feedback show correct';

            this.recordHistory(this.currentQuestion.id, true);
            this.stats.correct++;
            this.stats.streak++;
            if (this.stats.streak > this.stats.bestStreak) {
                this.stats.bestStreak = this.stats.streak;
            }
            // Decrease weight (min 1) - correct answers appear less
            this.weights[this.currentQuestion.id] = Math.max(1, this.weights[this.currentQuestion.id] - 2);
        } else {
            clickedBtn.classList.add('wrong');
            correctBtn.classList.add('correct');
            feedback.textContent = `✗ Yanlış! Cevap: ${this.currentQuestion.answer.toUpperCase()}`;
            feedback.className = 'feedback show wrong';

            this.recordHistory(this.currentQuestion.id, false);
            this.stats.wrong++;
            this.stats.streak = 0;
            // Increase weight (max 20) - wrong answers appear more
            this.weights[this.currentQuestion.id] = Math.min(20, this.weights[this.currentQuestion.id] + 3);
        }

        this.updateStatsDisplay();
        this.saveProgress();

        // Show next question after delay
        this.nextTimer = setTimeout(() => this.showNextQuestion(), isCorrect ? 800 : 1500);
    }

    recordHistory(id, correct) {
        const h = this.history[id] || { c: 0, w: 0 };
        if (correct) h.c++; else h.w++;
        this.history[id] = h;
    }

    updateStatsDisplay() {
        document.getElementById('correct-count').textContent = this.stats.correct;
        document.getElementById('wrong-count').textContent = this.stats.wrong;
        document.getElementById('streak').textContent = this.stats.streak;

        const total = this.stats.correct + this.stats.wrong;
        const accuracy = total > 0 ? Math.round((this.stats.correct / total) * 100) : 0;
        document.getElementById('accuracy').textContent = `${accuracy}%`;
    }

    // ---------- Storage ----------
    readJSON(key) {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : null;
        } catch {
            return null;
        }
    }

    writeJSON(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch { /* storage unavailable: keep working in memory */ }
    }

    saveProgress() {
        this.writeJSON(STORAGE_PROGRESS, { weights: this.weights, history: this.history, stats: this.stats });
    }

    loadProgress() {
        const data = this.readJSON(STORAGE_PROGRESS);
        if (data) {
            this.weights = data.weights || {};
            this.history = data.history || {};
            this.stats = { correct: 0, wrong: 0, streak: 0, bestStreak: 0, ...(data.stats || {}) };
        }
    }

    resetProgress() {
        if (confirm('Tüm ilerleme sıfırlansın mı?')) {
            this.weights = {};
            this.history = {};
            this.stats = { correct: 0, wrong: 0, streak: 0, bestStreak: 0 };
            try { localStorage.removeItem(STORAGE_PROGRESS); } catch { /* ignore */ }
            this.initializeWeights();
            this.updateStatsDisplay();
            this.showNextQuestion();
        }
    }

    saveFilter() {
        this.writeJSON(STORAGE_FILTER, this.filter);
    }

    loadFilter() {
        const saved = this.readJSON(STORAGE_FILTER);
        if (saved && (saved.mode === 'unit' || saved.mode === 'range') && Array.isArray(saved.selected)) {
            const valid = new Set(this.groupsFor(saved.mode).map(g => g.key));
            const selected = saved.selected.filter(k => valid.has(k));
            if (selected.length) this.filter = { mode: saved.mode, selected };
        }
    }

    // ---------- Stats modal ----------
    // How well a question is known, from its weight (1 = known well, 20 = struggling)
    masteryOf(q) {
        const h = this.history[q.id] || { c: 0, w: 0 };
        const seen = h.c + h.w > 0 || this.weights[q.id] !== 10;
        const weight = this.weights[q.id];
        const score = Math.round(((20 - weight) / 19) * 100); // 0..100
        let level;
        if (!seen) level = { key: 'unseen', text: 'Görülmedi' };
        else if (weight <= 4) level = { key: 'mastered', text: 'Öğrenildi' };
        else if (weight <= 9) level = { key: 'good', text: 'İyi gidiyor' };
        else if (weight <= 14) level = { key: 'learning', text: 'Gelişiyor' };
        else level = { key: 'struggling', text: 'Zorlanıyor' };
        return { seen, weight, score, level, c: h.c, w: h.w };
    }

    showStatsModal() {
        this.renderStats();
        document.getElementById('stats-modal').classList.add('show');
    }

    renderStats() {
        const rows = this.questions.map(q => ({ q, m: this.masteryOf(q) }));

        // Summary chips
        const counts = { mastered: 0, good: 0, learning: 0, struggling: 0, unseen: 0 };
        rows.forEach(r => counts[r.m.level.key]++);
        const chips = [
            ['struggling', 'Zorlanıyor'], ['learning', 'Gelişiyor'],
            ['good', 'İyi gidiyor'], ['mastered', 'Öğrenildi'], ['unseen', 'Görülmedi'],
        ];
        document.getElementById('stats-summary').innerHTML = chips.map(([key, text]) => `
            <div class="summary-chip ${key}">
                <span class="summary-count">${counts[key]}</span>
                <span class="summary-text">${text}</span>
            </div>`).join('');

        // Overall progress bar (share of seen questions that are "good" or "mastered")
        const known = counts.mastered + counts.good;
        const pct = rows.length ? Math.round((known / rows.length) * 100) : 0;
        document.getElementById('stats-progress-fill').style.width = `${pct}%`;
        document.getElementById('stats-progress-text').textContent = `${known} / ${rows.length} soru iyi biliniyor`;

        document.querySelectorAll('.stats-view-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.view === this.statsView);
        });

        // Weakest first or strongest first; unseen questions always at the end
        const weak = this.statsView === 'weak';
        rows.sort((a, b) => {
            if (a.m.seen !== b.m.seen) return a.m.seen ? -1 : 1;
            const diff = weak ? b.m.weight - a.m.weight : a.m.weight - b.m.weight;
            if (diff) return diff;
            const tie = weak ? (b.m.w - a.m.w) : (b.m.c - a.m.c);
            return tie || a.q.id - b.q.id;
        });

        const list = document.getElementById('stats-list');
        if (!rows.some(r => r.m.seen)) {
            list.innerHTML = '<div class="stats-empty">Henüz hiç soru çözmedin. Birkaç soru çözünce burada en iyi ve en az bildiklerin sıralanacak.</div>';
            return;
        }

        list.innerHTML = rows.map((r, i) => {
            const { q, m } = r;
            const rank = m.seen ? `<span class="stats-rank">${i + 1}</span>` : '<span class="stats-rank muted">–</span>';
            const tally = m.seen ? `<span class="tally"><span class="ok">✓ ${m.c}</span><span class="no">✗ ${m.w}</span></span>` : '';
            return `
                <div class="stats-item ${m.level.key}" data-id="${q.id}" title="Bu soruyu çöz">
                    ${rank}
                    <div class="stats-main">
                        <div class="stats-top">
                            <span class="question-id">${this.questionLabel(q)}</span>
                            <span class="level-pill ${m.level.key}">${m.level.text}</span>
                        </div>
                        <div class="mastery-bar"><div class="mastery-fill ${m.level.key}" style="width:${m.seen ? Math.max(m.score, 4) : 0}%"></div></div>
                    </div>
                    ${tally}
                </div>`;
        }).join('');
    }

    hideStatsModal() {
        document.getElementById('stats-modal').classList.remove('show');
    }

    // ---------- Filter modal ----------
    showRangeModal() {
        this.modalMode = this.filter.mode;
        this.renderRangeList(this.filter.selected);
        document.getElementById('range-modal').classList.add('show');
    }

    hideRangeModal() {
        document.getElementById('range-modal').classList.remove('show');
    }

    renderRangeList(checkedKeys) {
        document.querySelectorAll('.mode-btn[data-mode]').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === this.modalMode);
        });
        const list = document.getElementById('range-list');
        list.classList.toggle('single-column', this.modalMode === 'unit');
        list.innerHTML = '';
        this.groupsFor(this.modalMode).forEach(g => {
            const label = document.createElement('label');
            label.className = 'range-item';
            const cb = document.createElement('input');
            cb.type = 'checkbox';
            cb.dataset.range = g.key;
            cb.checked = checkedKeys.includes(g.key);
            label.append(cb, ' ' + g.label);
            list.appendChild(label);
        });
    }

    selectAllRanges(selectAll) {
        document.querySelectorAll('#range-list input[type="checkbox"]').forEach(cb => {
            cb.checked = selectAll;
        });
    }

    applyRangeSelection() {
        const selected = Array.from(document.querySelectorAll('#range-list input[type="checkbox"]:checked'))
            .map(cb => cb.dataset.range);

        if (selected.length === 0) {
            alert('En az bir seçim yapmalısın!');
            return;
        }

        this.filter = { mode: this.modalMode, selected };
        this.filterQuestions();
        this.saveFilter();
        this.hideRangeModal();
        this.currentQuestion = null;
        this.showNextQuestion();
    }

    filterQuestions() {
        const groups = this.groupsFor(this.filter.mode).filter(g => this.filter.selected.includes(g.key));
        this.questions = this.allQuestions.filter(q => groups.some(g => g.test(q)));
        if (this.questions.length === 0) this.questions = [...this.allQuestions];
    }
}

// Start the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new FlashcardApp();
});
