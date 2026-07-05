// EduTutor AI Educator Dashboard Controller

document.addEventListener('DOMContentLoaded', () => {
    // 1. Unified Student Data Repository
    // Initialize mock database in localStorage if not already present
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

    if (!localStorage.getItem('classroomStudents')) {
        localStorage.setItem('classroomStudents', JSON.stringify(defaultStudents));
    }

    // Load and update student data dynamically based on actual localStorage history
    let students = JSON.parse(localStorage.getItem('classroomStudents')) || defaultStudents;

    // Bridge: Check if Akshaya (or any student) has taken real quizzes in localStorage
    students.forEach(student => {
        const studentHistoryKey = `quizHistory_${student.name}`;
        const localHistory = JSON.parse(localStorage.getItem(studentHistoryKey));

        if (localHistory && localHistory.length > 0) {
            // Update student records based on real attempts
            const addedQuizzes = localHistory.length;
            let scoreSum = 0;
            localHistory.forEach(q => {
                scoreSum += q.percentage;
            });
            
            // Adjust averages
            const totalQuizzes = student.quizzes + addedQuizzes;
            const newAvg = Math.round(((student.score * student.quizzes) + scoreSum) / totalQuizzes);
            
            student.score = newAvg;
            student.quizzes = totalQuizzes;
            student.timeSpent = parseFloat((student.timeSpent + (addedQuizzes * 0.25)).toFixed(1)); // mock 15 mins per quiz
            student.questionsAsked = student.questionsAsked + (addedQuizzes * 3); // mock 3 questions asked
            
            const lastQuiz = localHistory[localHistory.length - 1];
            student.recentActivity = `Completed ${lastQuiz.subject} - ${lastQuiz.topic} Quiz`;
            
            // Adjust weak topic if score was low
            if (lastQuiz.percentage < 60) {
                student.weakTopic = `${lastQuiz.subject} - ${lastQuiz.topic}`;
            }
        }
    });

    // Save bridged changes back
    localStorage.setItem('classroomStudents', JSON.stringify(students));

    // 2. Compute Classroom Analytics
    const totalStudents = students.length;
    let totalQuizzes = 0;
    let scoreSum = 0;

    students.forEach(s => {
        totalQuizzes += s.quizzes;
        scoreSum += s.score;
    });

    const averagePlatformScore = Math.round(scoreSum / totalStudents);

    // Render Stats
    document.getElementById('metric-total-students').textContent = totalStudents;
    document.getElementById('metric-total-quizzes').textContent = totalQuizzes;
    document.getElementById('metric-avg-score').textContent = `${averagePlatformScore}%`;

    // 3. Render intervention list table
    const tableBody = document.getElementById('intervention-table-body');
    if (tableBody) {
        tableBody.innerHTML = '';
        
        // Find students with score < 60%
        const interventionStudents = students.filter(s => s.score < 60);

        if (interventionStudents.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align: center; color: var(--text-muted); padding: 20px;">
                        <i class="fas fa-check-circle" style="color: var(--success-color); font-size: 1.5rem; margin-bottom: 8px; display: block;"></i>
                        All students currently meet the minimum score threshold.
                    </td>
                </tr>
            `;
        } else {
            interventionStudents.forEach(student => {
                const tr = document.createElement('tr');
                
                const badge = student.score < 50 ? 'badge-error' : 'badge-warning';
                const status = student.score < 50 ? 'High Risk' : 'Medium Risk';

                tr.innerHTML = `
                    <td style="font-weight: 600;">${student.name}</td>
                    <td>${student.email}</td>
                    <td style="font-weight: 700; color: var(--error-color);">${student.score}%</td>
                    <td><code style="background-color: var(--bg-tertiary); padding: 4px 8px; border-radius: var(--border-radius-sm); font-family: monospace;">${student.weakTopic}</code></td>
                    <td><span class="badge ${badge}">${status}</span></td>
                    <td style="text-align: right;">
                        <button class="btn btn-outline btn-send-alert" style="padding: 6px 12px; font-size: 0.75rem; margin-right: 6px;">Send Alert</button>
                        <a href="student-analysis.html?student=${student.name}" class="btn btn-primary" style="padding: 6px 12px; font-size: 0.75rem;">Details</a>
                    </td>
                `;

                // Alert button event listener
                const alertBtn = tr.querySelector('.btn-send-alert');
                alertBtn.addEventListener('click', () => {
                    sendStudentNotificationAlert(student.name);
                });

                tableBody.appendChild(tr);
            });
        }
    }

    // 4. Initialize Chart.js Graphs
    function getThemeColors() {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        return {
            text: isDark ? '#cbd5e1' : '#475569',
            grid: isDark ? '#374151' : '#e2e8f0',
            primary: isDark ? '#3b82f6' : '#2563eb',
            secondary: isDark ? '#14b8a6' : '#0d9488',
            warning: '#f59e0b',
            danger: '#ef4444'
        };
    }

    let activityChart = null;
    let completionChart = null;

    function renderCharts() {
        const colors = getThemeColors();

        // Line Chart: Weekly Platform Activity
        const activityCanvas = document.getElementById('weeklyPlatformActivityChart');
        if (activityCanvas) {
            if (activityChart) activityChart.destroy();
            const ctx = activityCanvas.getContext('2d');
            activityChart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                    datasets: [{
                        label: 'Quizzes Taken',
                        data: [5, 12, 8, 15, 18, 22, 14],
                        borderColor: colors.primary,
                        backgroundColor: 'rgba(37, 99, 235, 0.1)',
                        fill: true,
                        tension: 0.4,
                        borderWidth: 3
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        y: {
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

        // Pie/Doughnut Chart: Quiz Completion Rate
        const completionCanvas = document.getElementById('quizPlatformCompletionChart');
        if (completionCanvas) {
            if (completionChart) completionChart.destroy();
            const ctx = completionCanvas.getContext('2d');
            completionChart = new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: ['Passed (>80%)', 'Reviewed (50-79%)', 'Needs Intervention (<50%)'],
                    datasets: [{
                        data: [
                            students.filter(s => s.score >= 80).length,
                            students.filter(s => s.score >= 50 && s.score < 80).length,
                            students.filter(s => s.score < 50).length
                        ],
                        backgroundColor: [colors.success, colors.warning, colors.danger],
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: { color: colors.text, boxWidth: 12 }
                        }
                    }
                }
            });
        }
    }

    renderCharts();

    // Redraw charts on theme change
    window.addEventListener('themechanged', () => {
        renderCharts();
    });

    // Helper: Send warning alert to localStorage alerts
    function sendStudentNotificationAlert(studentName) {
        const announcements = JSON.parse(localStorage.getItem('classroomAnnouncements')) || [];
        const alertId = Date.now();
        
        const newAnnouncement = {
            id: alertId,
            title: `Academic Review Required`,
            sender: `Prof. Martinez`,
            message: `Hi ${studentName}, I reviewed your average quiz progress index. Let's arrange a time to review weak topics during tutorial periods.`,
            recipient: studentName,
            date: new Date().toISOString()
        };

        announcements.push(newAnnouncement);
        localStorage.setItem('classroomAnnouncements', JSON.stringify(announcements));
        showToast(`Warning recommendation alert pushed directly to ${studentName}!`, 'success');
    }
});
