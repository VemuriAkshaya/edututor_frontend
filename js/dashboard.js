// EduTutor AI Dashboard Data Controller

document.addEventListener('DOMContentLoaded', () => {
    const user = JSON.parse(localStorage.getItem('loggedInUser'));
    if (!user) return; // Protected by auth.js redirect

    // Fetch quiz history for this specific student
    const historyKey = `quizHistory_${user.name}`;
    const quizHistory = JSON.parse(localStorage.getItem(historyKey)) || [];

    // DOM Elements
    const totalQuizzesEl = document.getElementById('stat-total-quizzes');
    const avgScoreEl = document.getElementById('stat-avg-score');
    const highestScoreEl = document.getElementById('stat-highest-score');
    const activityListEl = document.getElementById('dashboard-recent-activity-list');

    // 1. Calculate statistics
    const totalCount = quizHistory.length;
    let totalScoreSum = 0;
    let highestScore = 0;

    quizHistory.forEach(quiz => {
        totalScoreSum += quiz.percentage;
        if (quiz.percentage > highestScore) {
            highestScore = quiz.percentage;
        }
    });

    const averageScore = totalCount > 0 ? Math.round(totalScoreSum / totalCount) : 0;

    // 2. Render statistics onto Dashboard
    if (totalQuizzesEl) totalQuizzesEl.textContent = totalCount;
    if (avgScoreEl) avgScoreEl.textContent = `${averageScore}%`;
    if (highestScoreEl) highestScoreEl.textContent = `${highestScore}%`;

    // 3. Populate Recent Activity List (max 4 recent attempts)
    if (activityListEl) {
        if (totalCount === 0) {
            activityListEl.innerHTML = `
                <div style="text-align: center; padding: 30px; color: var(--text-muted);">
                    <i class="fas fa-info-circle" style="font-size: 1.8rem; margin-bottom: 8px; color: var(--primary-color);"></i>
                    <p style="font-size: 0.9rem; font-weight: 500;">No quizzes taken yet.</p>
                    <a href="quiz.html" class="btn btn-outline" style="margin-top: 12px; padding: 6px 16px; font-size: 0.8rem;">Generate AI Quiz <i class="fas fa-arrow-right"></i></a>
                </div>
            `;
        } else {
            activityListEl.innerHTML = '';
            
            // Sort history by date descending
            const sortedHistory = [...quizHistory].sort((a, b) => new Date(b.date) - new Date(a.date));
            const recentHistory = sortedHistory.slice(0, 4);

            recentHistory.forEach(quiz => {
                const activityItem = document.createElement('div');
                activityItem.className = 'activity-item';

                // Determine icon color based on performance
                let iconClass = 'fa-check';
                let iconBg = 'var(--success-light)';
                let iconColor = 'var(--success-color)';

                if (quiz.percentage >= 80) {
                    iconClass = 'fa-trophy';
                    iconBg = 'var(--warning-light)';
                    iconColor = 'var(--warning-color)';
                } else if (quiz.percentage >= 50) {
                    iconClass = 'fa-clipboard-check';
                    iconBg = 'var(--primary-light)';
                    iconColor = 'var(--primary-color)';
                } else {
                    iconClass = 'fa-exclamation-triangle';
                    iconBg = 'var(--error-light)';
                    iconColor = 'var(--error-color)';
                }

                // Format time string
                const quizDate = new Date(quiz.date);
                const timeString = formatRelativeTime(quizDate);

                activityItem.innerHTML = `
                    <div class="activity-avatar" style="background-color: ${iconBg}; color: ${iconColor};">
                        <i class="fas ${iconClass}"></i>
                    </div>
                    <div class="activity-details">
                        <h5 style="font-weight: 600; font-size: 0.9rem; margin-bottom: 2px;">Generated ${quiz.subject} Quiz</h5>
                        <p style="font-size: 0.75rem; color: var(--text-secondary);">Topic: <strong>${quiz.topic}</strong> &bull; Score: <strong>${quiz.score}/${quiz.total} (${quiz.percentage}%)</strong></p>
                    </div>
                    <span class="activity-time" style="font-size: 0.75rem; color: var(--text-muted); font-weight: 500;">${timeString}</span>
                `;

                activityListEl.appendChild(activityItem);
            });
        }
    }
});

// Helper: Format date relatively (e.g. Just now, 5 mins ago, 2 hours ago, Yesterday, or Date string)
function formatRelativeTime(date) {
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffHours < 48) return 'Yesterday';
    
    // Default format DD/MM/YYYY
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
}
