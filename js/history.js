// EduTutor AI Quiz History Page Controller

document.addEventListener('DOMContentLoaded', () => {
    const user = JSON.parse(localStorage.getItem('loggedInUser'));
    if (!user) return; // Protected by auth.js redirect

    const historyKey = `quizHistory_${user.name}`;

    // DOM Elements
    const totalAttemptsEl = document.getElementById('history-total-attempts');
    const avgScoreEl = document.getElementById('history-avg-score');
    const peakScoreEl = document.getElementById('history-peak-score');
    const tableBodyEl = document.getElementById('history-table-body');
    const clearHistoryBtn = document.getElementById('clear-history-btn');

    // 1. Populate log list
    loadHistoryData();

    function loadHistoryData() {
        const quizHistory = JSON.parse(localStorage.getItem(historyKey)) || [];

        // Calculate statistics
        const totalCount = quizHistory.length;
        let totalScoreSum = 0;
        let peakScore = 0;

        quizHistory.forEach(quiz => {
            totalScoreSum += quiz.percentage;
            if (quiz.percentage > peakScore) {
                peakScore = quiz.percentage;
            }
        });

        const averageScore = totalCount > 0 ? Math.round(totalScoreSum / totalCount) : 0;

        // Render statistics
        if (totalAttemptsEl) totalAttemptsEl.textContent = totalCount;
        if (avgScoreEl) avgScoreEl.textContent = `${averageScore}%`;
        if (peakScoreEl) peakScoreEl.textContent = `${peakScore}%`;

        // Render Table Rows
        if (!tableBodyEl) return;
        tableBodyEl.innerHTML = '';

        if (totalCount === 0) {
            const emptyRow = document.createElement('tr');
            emptyRow.innerHTML = `
                <td colspan="7" style="text-align: center; color: var(--text-muted); padding: 40px;">
                    <i class="fas fa-history" style="font-size: 2rem; margin-bottom: 12px; color: var(--text-muted); display: block;"></i>
                    No quiz attempts logged yet. Go to the <a href="quiz.html" style="color: var(--primary-color); font-weight: 600;">AI Quiz Generator</a> to take your first test!
                </td>
            `;
            tableBodyEl.appendChild(emptyRow);
            return;
        }

        // Sort history by date descending
        const sortedHistory = [...quizHistory].sort((a, b) => new Date(b.date) - new Date(a.date));

        sortedHistory.forEach(quiz => {
            const tr = document.createElement('tr');
            
            // Format dates
            const dateObj = new Date(quiz.date);
            const dateStr = formatDate(dateObj);

            // Grade badge
            let badgeClass = 'badge-success';
            let statusText = 'Passed';
            if (quiz.percentage >= 80) {
                badgeClass = 'badge-success';
                statusText = 'Excellent';
            } else if (quiz.percentage >= 50) {
                badgeClass = 'badge-warning';
                statusText = 'Review Needed';
            } else {
                badgeClass = 'badge-error';
                statusText = 'Needs Work';
            }

            tr.innerHTML = `
                <td style="font-weight: 500;">${dateStr}</td>
                <td><strong>${quiz.subject}</strong></td>
                <td><code style="background-color: var(--bg-tertiary); padding: 4px 8px; border-radius: var(--border-radius-sm); font-family: monospace;">${quiz.topic}</code></td>
                <td>${quiz.total}</td>
                <td>${quiz.score} / ${quiz.total}</td>
                <td style="font-weight: 700; color: var(--primary-color);">${quiz.percentage}%</td>
                <td><span class="badge ${badgeClass}">${statusText}</span></td>
            `;

            tableBodyEl.appendChild(tr);
        });
    }

    // 2. Clear history log function
    if (clearHistoryBtn) {
        clearHistoryBtn.addEventListener('click', () => {
            const quizHistory = JSON.parse(localStorage.getItem(historyKey)) || [];
            if (quizHistory.length === 0) {
                showToast('Quiz history is already empty', 'info');
                return;
            }

            if (confirm('Are you sure you want to clear your entire quiz history? This action cannot be undone.')) {
                localStorage.removeItem(historyKey);
                showToast('Quiz history cleared successfully', 'success');
                loadHistoryData();
            }
        });
    }

    // Helper: Format date string
    function formatDate(date) {
        const day = date.getDate().toString().padStart(2, '0');
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const year = date.getFullYear();
        
        let hours = date.getHours();
        const mins = date.getMinutes().toString().padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12; // key 0 to 12
        const formattedHours = hours.toString().padStart(2, '0');

        return `${day}/${month}/${year} ${formattedHours}:${mins} ${ampm}`;
    }
});
