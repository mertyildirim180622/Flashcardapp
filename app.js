// Flashcard App with Spaced Repetition
class FlashcardApp {
    constructor() {
        this.allQuestions = [...QUESTIONS]; // All questions from questions.js
        this.questions = [...QUESTIONS]; // Active filtered questions
        this.weights = {};
        this.stats = {
            correct: 0,
            wrong: 0,
            streak: 0,
            bestStreak: 0
        };
        this.selectedRanges = ['1-10', '11-20', '21-30', '31-40', '41-50', '51-60', '61-70', '71-80'];
        this.currentQuestion = null;
        this.isAnswering = false;
        
        this.init();
    }
    
    init() {
        this.loadProgress();
        this.loadSelectedRanges();
        this.filterQuestions();
        this.initializeWeights();
        this.bindEvents();
        this.showNextQuestion();
        this.updateStatsDisplay();
    }
    
    initializeWeights() {
        // Initialize weights for new questions (higher weight = more likely to appear)
        this.questions.forEach(q => {
            if (!(q.id in this.weights)) {
                this.weights[q.id] = 10; // Default weight
            }
        });
    }
    
    bindEvents() {
        // Answer buttons
        document.querySelectorAll('.answer-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleAnswer(e.target.dataset.answer));
        });
        
        // Keyboard support
        document.addEventListener('keydown', (e) => {
            if (this.isAnswering) return;
            
            const key = e.key.toLowerCase();
            if (['a', 'b', 'c', 'd', 'e'].includes(key)) {
                this.handleAnswer(key);
            }
        });
        
        // Control buttons
        document.getElementById('reset-btn').addEventListener('click', () => this.resetProgress());
        document.getElementById('stats-btn').addEventListener('click', () => this.showStatsModal());
        document.getElementById('range-btn').addEventListener('click', () => this.showRangeModal());
        
        // Range selector buttons
        document.getElementById('select-all').addEventListener('click', () => this.selectAllRanges(true));
        document.getElementById('select-none').addEventListener('click', () => this.selectAllRanges(false));
        document.getElementById('apply-ranges').addEventListener('click', () => this.applyRangeSelection());
        
        // Modal close buttons
        document.querySelectorAll('.close-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modalId = e.target.dataset.modal;
                document.getElementById(modalId).classList.remove('show');
            });
        });
        
        // Click outside modal to close
        document.getElementById('stats-modal').addEventListener('click', (e) => {
            if (e.target.id === 'stats-modal') this.hideStatsModal();
        });
        document.getElementById('range-modal').addEventListener('click', (e) => {
            if (e.target.id === 'range-modal') this.hideRangeModal();
        });
    }
    
    selectWeightedQuestion() {
        // Weighted random selection - questions with higher weight are more likely
        const totalWeight = Object.values(this.weights).reduce((sum, w) => sum + w, 0);
        let random = Math.random() * totalWeight;
        
        for (const question of this.questions) {
            random -= this.weights[question.id];
            if (random <= 0) {
                return question;
            }
        }
        
        // Fallback to random question
        return this.questions[Math.floor(Math.random() * this.questions.length)];
    }
    
    showNextQuestion() {
        // Avoid showing the same question twice in a row if possible
        let nextQuestion;
        let attempts = 0;
        
        do {
            nextQuestion = this.selectWeightedQuestion();
            attempts++;
        } while (
            nextQuestion === this.currentQuestion && 
            this.questions.length > 1 && 
            attempts < 10
        );
        
        this.currentQuestion = nextQuestion;
        
        const img = document.getElementById('question-image');
        img.src = this.currentQuestion.image;
        img.alt = `Question ${this.currentQuestion.id}`;
        
        // Reset button states
        document.querySelectorAll('.answer-btn').forEach(btn => {
            btn.classList.remove('correct', 'wrong');
            btn.disabled = false;
        });
        
        // Hide feedback
        const feedback = document.getElementById('feedback');
        feedback.classList.remove('show', 'correct', 'wrong');
    }
    
    handleAnswer(answer) {
        if (this.isAnswering || !this.currentQuestion) return;
        
        this.isAnswering = true;
        const isCorrect = answer === this.currentQuestion.answer;
        const clickedBtn = document.querySelector(`[data-answer="${answer}"]`);
        const correctBtn = document.querySelector(`[data-answer="${this.currentQuestion.answer}"]`);
        const feedback = document.getElementById('feedback');
        
        // Disable all buttons
        document.querySelectorAll('.answer-btn').forEach(btn => btn.disabled = true);
        
        if (isCorrect) {
            clickedBtn.classList.add('correct');
            feedback.textContent = '✓ Correct!';
            feedback.className = 'feedback show correct';
            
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
            feedback.textContent = `✗ Wrong! Answer: ${this.currentQuestion.answer.toUpperCase()}`;
            feedback.className = 'feedback show wrong';
            
            this.stats.wrong++;
            this.stats.streak = 0;
            
            // Increase weight (max 20) - wrong answers appear more
            this.weights[this.currentQuestion.id] = Math.min(20, this.weights[this.currentQuestion.id] + 3);
        }
        
        this.updateStatsDisplay();
        this.saveProgress();
        
        // Show next question after delay
        setTimeout(() => {
            this.isAnswering = false;
            this.showNextQuestion();
        }, isCorrect ? 800 : 1500);
    }
    
    updateStatsDisplay() {
        document.getElementById('correct-count').textContent = this.stats.correct;
        document.getElementById('wrong-count').textContent = this.stats.wrong;
        document.getElementById('streak').textContent = this.stats.streak;
        
        const total = this.stats.correct + this.stats.wrong;
        const accuracy = total > 0 ? Math.round((this.stats.correct / total) * 100) : 0;
        document.getElementById('accuracy').textContent = `${accuracy}%`;
    }
    
    saveProgress() {
        const data = {
            weights: this.weights,
            stats: this.stats
        };
        localStorage.setItem('flashcard-progress', JSON.stringify(data));
    }
    
    loadProgress() {
        const saved = localStorage.getItem('flashcard-progress');
        if (saved) {
            const data = JSON.parse(saved);
            this.weights = data.weights || {};
            this.stats = data.stats || { correct: 0, wrong: 0, streak: 0, bestStreak: 0 };
        }
    }
    
    resetProgress() {
        if (confirm('Are you sure you want to reset all progress?')) {
            this.weights = {};
            this.stats = { correct: 0, wrong: 0, streak: 0, bestStreak: 0 };
            localStorage.removeItem('flashcard-progress');
            this.initializeWeights();
            this.updateStatsDisplay();
            this.showNextQuestion();
        }
    }
    
    showStatsModal() {
        const modal = document.getElementById('stats-modal');
        const statsList = document.getElementById('stats-list');
        
        // Sort questions by weight (highest first - most difficult)
        const sortedQuestions = [...this.questions].sort((a, b) => 
            this.weights[b.id] - this.weights[a.id]
        );
        
        statsList.innerHTML = sortedQuestions.map(q => {
            const weight = this.weights[q.id];
            let weightClass = 'low';
            if (weight >= 12) weightClass = 'high';
            else if (weight >= 6) weightClass = 'medium';
            
            return `
                <div class="stats-item">
                    <span class="question-id">Question ${q.id}</span>
                    <span class="weight ${weightClass}">Weight: ${weight}</span>
                </div>
            `;
        }).join('');
        
        modal.classList.add('show');
    }
    
    hideStatsModal() {
        document.getElementById('stats-modal').classList.remove('show');
    }
    
    // Range Selection Methods
    showRangeModal() {
        const modal = document.getElementById('range-modal');
        // Set checkboxes based on current selection
        document.querySelectorAll('#range-list input[type="checkbox"]').forEach(cb => {
            cb.checked = this.selectedRanges.includes(cb.dataset.range);
        });
        modal.classList.add('show');
    }
    
    hideRangeModal() {
        document.getElementById('range-modal').classList.remove('show');
    }
    
    selectAllRanges(selectAll) {
        document.querySelectorAll('#range-list input[type="checkbox"]').forEach(cb => {
            cb.checked = selectAll;
        });
    }
    
    applyRangeSelection() {
        const checkboxes = document.querySelectorAll('#range-list input[type="checkbox"]:checked');
        this.selectedRanges = Array.from(checkboxes).map(cb => cb.dataset.range);
        
        if (this.selectedRanges.length === 0) {
            alert('Please select at least one question range!');
            return;
        }
        
        this.filterQuestions();
        this.initializeWeights();
        this.saveSelectedRanges();
        this.hideRangeModal();
        this.showNextQuestion();
    }
    
    filterQuestions() {
        this.questions = this.allQuestions.filter(q => {
            return this.selectedRanges.some(range => {
                const [min, max] = range.split('-').map(Number);
                return q.id >= min && q.id <= max;
            });
        });
    }
    
    saveSelectedRanges() {
        localStorage.setItem('flashcard-ranges', JSON.stringify(this.selectedRanges));
    }
    
    loadSelectedRanges() {
        const saved = localStorage.getItem('flashcard-ranges');
        if (saved) {
            this.selectedRanges = JSON.parse(saved);
        }
    }
}

// Start the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new FlashcardApp();
});
