// EduTutor AI Student Analysis Page Controller

document.addEventListener('DOMContentLoaded', () => {
    // 1. Fetch classroom students database
    const defaultStudents = [
        {
            name: "Akshaya",
            email: "akshaya@edututor.ai",
            score: 85,
            quizzes: 12,
            timeSpent: 14.5,
            questionsAsked: 15,
            weakTopic: "Operating Systems - Paging",
            recentActivity: "Completed Python OOP Quiz"
        },
        {
            name: "Rahul",
            email: "rahul@edututor.ai",
            score: 58,
            quizzes: 6,
            timeSpent: 8.2,
            questionsAsked: 4,
            weakTopic: "Physics - Newtonian Forces",
            recentActivity: "Completed Mathematics Calculus Quiz"
        },
        {
            name: "Sneha",
            email: "sneha@edututor.ai",
            score: 72,
            quizzes: 9,
            timeSpent: 10.1,
            questionsAsked: 8,
            weakTopic: "Java - Multithreading",
            recentActivity: "Completed DBMS SQL Joins Quiz"
        },
        {
            name: "James",
            email: "james@edututor.ai",
            score: 45,
            quizzes: 3,
            timeSpent: 4.0,
            questionsAsked: 2,
            weakTopic: "ML - Neural Networks",
            recentActivity: "Completed Machine Learning Quiz"
        }
    ];

    let students = JSON.parse(localStorage.getItem('classroomStudents')) || defaultStudents;

    // Student performance subject mappings for dynamic Chart.js rendering
    const studentSubjectScores = {
        "Akshaya": [88, 92, 85, 90, 50, 75],
        "Rahul": [55, 60, 48, 70, 65, 50],
        "Sneha": [70, 75, 55, 80, 72, 68],
        "James": [40, 48, 50, 38, 55, 45]
    };

    // DOM Elements
    const searchInput = document.getElementById('student-search-query');
    const riskFilter = document.getElementById('student-risk-filter');
    const rosterTableBody = document.getElementById('student-list-body');

    // Details Drawer Refs
    const detailsPlaceholder = document.getElementById('details-placeholder');
    const detailsActiveCard = document.getElementById('details-active-card');
    const detailsAvatar = document.getElementById('details-avatar');
    const detailsName = document.getElementById('details-name');
    const detailsEmail = document.getElementById('details-email');
    const detailsStatusBadge = document.getElementById('details-status-badge');
    const detailAvgScore = document.getElementById('detail-avg-score');
    const detailQuizzes = document.getElementById('detail-quizzes');
    const detailTimeSpent = document.getElementById('detail-time-spent');
    const detailQuestionsAsked = document.getElementById('detail-questions-asked');
    const detailsWeakTopic = document.getElementById('details-weak-topic');
    const recommendationForm = document.getElementById('recommendation-form');
    const recommendationMessage = document.getElementById('recommendation-message');

    // Active state tracker
    let selectedStudent = null;
    let masteryChart = null;

    // 2. Load Table
    renderStudentRoster(students);

    function renderStudentRoster(itemsList) {
        if (!rosterTableBody) return;
        rosterTableBody.innerHTML = '';

        if (itemsList.length === 0) {
            rosterTableBody.innerHTML = `
                <tr>
                    <td colspan="4" style="text-align: center; color: var(--text-muted); padding: 20px;">
                        No students found matching your filters.
                    </td>
                </tr>
            `;
            return;
        }

        itemsList.forEach(student => {
            const tr = document.createElement('tr');
            tr.style.cursor = 'pointer';
            
            let gradeColor = 'var(--success-color)';
            if (student.score < 50) gradeColor = 'var(--error-color)';
            else if (student.score < 70) gradeColor = 'var(--warning-color)';

            tr.innerHTML = `
                <td>
                    <div style="font-weight: 600;">${student.name}</div>
                    <div style="font-size: 0.75rem; color: var(--text-secondary);">${student.email}</div>
                </td>
                <td style="font-weight: 700; color: ${gradeColor};">${student.score}%</td>
                <td>${student.quizzes}</td>
                <td>
                    <button class="btn btn-primary btn-load-details" style="padding: 6px 12px; font-size: 0.75rem;">Details <i class="fas fa-arrow-right"></i></button>
                </td>
            `;

            // Row click listener
            tr.addEventListener('click', (e) => {
                // Prevent double trigger if clicking button explicitly
                if (e.target.classList.contains('btn-load-details') || e.target.parentElement.classList.contains('btn-load-details')) return;
                loadStudentDetails(student);
            });

            // Button click listener
            const btn = tr.querySelector('.btn-load-details');
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                loadStudentDetails(student);
            });

            rosterTableBody.appendChild(tr);
        });
    }

    // 3. Search and Filter Mechanisms
    function handleSearchAndFilter() {
        const query = searchInput.value.toLowerCase().trim();
        const filterVal = riskFilter.value;

        const filtered = students.filter(student => {
            const matchesQuery = student.name.toLowerCase().includes(query) || 
                                 student.email.toLowerCase().includes(query) ||
                                 student.weakTopic.toLowerCase().includes(query);
            
            let matchesFilter = true;
            if (filterVal === 'high') {
                matchesFilter = student.score < 50;
            } else if (filterVal === 'medium') {
                matchesFilter = student.score >= 50 && student.score < 70;
            } else if (filterVal === 'track') {
                matchesFilter = student.score >= 70;
            }

            return matchesQuery && matchesFilter;
        });

        renderStudentRoster(filtered);
    }

    if (searchInput) searchInput.addEventListener('input', handleSearchAndFilter);
    if (riskFilter) riskFilter.addEventListener('change', handleSearchAndFilter);

    // 4. Load Student details
    function loadStudentDetails(student) {
        selectedStudent = student;

        // Switch panels
        if (detailsPlaceholder) detailsPlaceholder.style.display = 'none';
        if (detailsActiveCard) detailsActiveCard.style.display = 'block';

        // Set info
        detailsName.textContent = student.name;
        detailsEmail.textContent = student.email;
        
        const initials = student.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
        detailsAvatar.textContent = initials;

        // Status badges
        if (detailsStatusBadge) {
            detailsStatusBadge.className = 'badge'; // reset
            if (student.score >= 70) {
                detailsStatusBadge.classList.add('badge-success');
                detailsStatusBadge.textContent = "On Track";
            } else if (student.score >= 50) {
                detailsStatusBadge.classList.add('badge-warning');
                detailsStatusBadge.textContent = "Medium Risk";
            } else {
                detailsStatusBadge.classList.add('badge-error');
                detailsStatusBadge.textContent = "High Risk";
            }
        }

        // Metrics counters
        detailAvgScore.textContent = `${student.score}%`;
        detailQuizzes.textContent = student.quizzes;
        detailTimeSpent.textContent = `${student.timeSpent}h`;
        detailQuestionsAsked.textContent = student.questionsAsked;
        
        detailsWeakTopic.textContent = student.weakTopic;

        // Reset recommendation textarea
        if (recommendationMessage) recommendationMessage.value = '';

        // Draw mastery bar chart
        renderMasteryChart(student.name);
    }

    // 5. Chart.js Mastery Bar Chart
    function renderMasteryChart(studentName) {
        const colors = getThemeColors();
        const canvas = document.getElementById('subjectMasteryBarChart');
        if (!canvas) return;

        if (masteryChart) {
            masteryChart.destroy();
        }

        const scores = studentSubjectScores[studentName] || [70, 70, 70, 70, 70, 70];
        const ctx = canvas.getContext('2d');

        masteryChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Math', 'Python', 'Java', 'DBMS', 'OS', 'ML'],
                datasets: [{
                    label: 'Score Percentage',
                    data: scores,
                    backgroundColor: scores.map(s => {
                        if (s >= 80) return colors.success;
                        if (s >= 50) return colors.warning;
                        return colors.danger;
                    }),
                    borderRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: {
                        max: 100,
                        grid: { color: colors.grid },
                        ticks: { color: colors.text }
                    },
                    x: {
                        grid: { display: false },
                        ticks: { color: colors.text }
                    }
                }
            }
        });
    }

    function getThemeColors() {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        return {
            text: isDark ? '#cbd5e1' : '#475569',
            grid: isDark ? '#374151' : '#e2e8f0',
            primary: isDark ? '#3b82f6' : '#2563eb',
            secondary: isDark ? '#14b8a6' : '#0d9488',
            success: isDark ? '#10b981' : '#0d9488',
            warning: '#f59e0b',
            danger: '#ef4444'
        };
    }

    // Handle theme shift redraw
    window.addEventListener('themechanged', () => {
        if (selectedStudent) {
            renderMasteryChart(selectedStudent.name);
        }
    });

    // 6. Submit Message Recommendation Form
    if (recommendationForm) {
        recommendationForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (!selectedStudent) return;

            const text = recommendationMessage.value.trim();
            if (!text) return;

            const announcements = JSON.parse(localStorage.getItem('classroomAnnouncements')) || [];
            const alertId = Date.now();

            const newAnnouncement = {
                id: alertId,
                title: `Recommendations for ${selectedStudent.name}`,
                sender: `Prof. Martinez`,
                message: text,
                recipient: selectedStudent.name,
                date: new Date().toISOString()
            };

            announcements.push(newAnnouncement);
            localStorage.setItem('classroomAnnouncements', JSON.stringify(announcements));

            showToast(`Personalized message sent successfully to ${selectedStudent.name}!`, 'success');
            recommendationMessage.value = '';
        });
    }

    // 7. Bridge check for URL parameters (student-analysis.html?student=Rahul)
    const urlParams = new URLSearchParams(window.location.search);
    const paramName = urlParams.get('student');
    if (paramName) {
        const found = students.find(s => s.name.toLowerCase() === paramName.toLowerCase());
        if (found) {
            loadStudentDetails(found);
        }
    }
});
