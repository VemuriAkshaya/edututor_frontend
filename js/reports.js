// EduTutor AI Classroom Reports Page Controller

document.addEventListener('DOMContentLoaded', () => {
    const user = JSON.parse(localStorage.getItem('loggedInUser'));
    if (!user) return; // Protected by auth.js redirect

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

    // Load actual student array from localStorage if updated
    const students = JSON.parse(localStorage.getItem('classroomStudents')) || defaultStudents;

    // DOM Elements
    const reportTypeSelect = document.getElementById('report-type-select');
    const reportSubjectSelect = document.getElementById('report-subject-select');
    const reportRecipientSelect = document.getElementById('report-recipient-select');
    const reportsConfigForm = document.getElementById('reports-config-form');

    const tableHead = document.getElementById('report-table-head');
    const tableBody = document.getElementById('report-table-body');

    const reportStatAvg = document.getElementById('report-stat-avg');
    const reportStatCount = document.getElementById('report-stat-count');
    const reportStatRisk = document.getElementById('report-stat-risk');

    const btnExportCsv = document.getElementById('btn-export-csv');
    const btnExportPdf = document.getElementById('btn-export-pdf');

    // 1. Initial Load Preview
    generateReportPreview();

    if (reportsConfigForm) {
        reportsConfigForm.addEventListener('submit', (e) => {
            e.preventDefault();
            generateReportPreview();
            showToast("Report preview updated successfully.", "success");
        });
    }

    // 2. Report Generator Logic
    function generateReportPreview() {
        const type = reportTypeSelect.value;
        const subject = reportSubjectSelect.value;
        const recipient = reportRecipientSelect.value;

        if (!tableHead || !tableBody) return;

        // Clear previous
        tableHead.innerHTML = '';
        tableBody.innerHTML = '';

        // Filter student list
        let targetStudents = [...students];
        if (recipient !== 'all') {
            targetStudents = targetStudents.filter(s => s.name === recipient);
        }

        let scoreSum = 0;
        let activeCount = 0;
        let riskAlerts = 0;

        if (type === 'summary') {
            // Class Performance Summary
            tableHead.innerHTML = `
                <tr>
                    <th>Student</th>
                    <th>Email</th>
                    <th>Average Score</th>
                    <th>Quizzes</th>
                    <th>Identified Weakness</th>
                    <th>Status</th>
                </tr>
            `;

            targetStudents.forEach(student => {
                const tr = document.createElement('tr');
                let statusBadge = 'badge-success';
                let statusText = 'On Track';

                if (student.score < 50) {
                    statusBadge = 'badge-error';
                    statusText = 'High Risk';
                    riskAlerts++;
                } else if (student.score < 70) {
                    statusBadge = 'badge-warning';
                    statusText = 'Medium Risk';
                    riskAlerts++;
                }

                tr.innerHTML = `
                    <td style="font-weight: 600;">${student.name}</td>
                    <td>${student.email}</td>
                    <td style="font-weight: 700; color: var(--primary-color);">${student.score}%</td>
                    <td>${student.quizzes}</td>
                    <td><span style="font-size: 0.85rem; font-weight:500; color: var(--text-secondary);">${student.weakTopic}</span></td>
                    <td><span class="badge ${statusBadge}">${statusText}</span></td>
                `;

                scoreSum += student.score;
                activeCount++;
                tableBody.appendChild(tr);
            });

            // Update stats
            const avg = activeCount > 0 ? Math.round(scoreSum / activeCount) : 0;
            reportStatAvg.textContent = `${avg}%`;
            reportStatCount.textContent = `${activeCount} Students`;
            reportStatRisk.textContent = `${riskAlerts} Alerts`;

        } else if (type === 'weakness') {
            // Students Intervention Matrix (Filter for score < 70)
            tableHead.innerHTML = `
                <tr>
                    <th>Student Name</th>
                    <th>Email</th>
                    <th>Weak Subject Area</th>
                    <th>Score Index</th>
                    <th>Intervention Priority</th>
                </tr>
            `;

            const interventionList = targetStudents.filter(s => s.score < 70);

            interventionList.forEach(student => {
                const tr = document.createElement('tr');
                let priorityBadge = 'badge-warning';
                let priorityText = 'Medium Priority';

                if (student.score < 50) {
                    priorityBadge = 'badge-error';
                    priorityText = 'High Priority';
                    riskAlerts++;
                } else {
                    riskAlerts++;
                }

                tr.innerHTML = `
                    <td style="font-weight: 600;">${student.name}</td>
                    <td>${student.email}</td>
                    <td><code style="background-color: var(--bg-tertiary); padding: 4px 8px; border-radius: var(--border-radius-sm);">${student.weakTopic}</code></td>
                    <td style="font-weight: 700; color: var(--error-color);">${student.score}%</td>
                    <td><span class="badge ${priorityBadge}">${priorityText}</span></td>
                `;

                scoreSum += student.score;
                activeCount++;
                tableBody.appendChild(tr);
            });

            const avg = activeCount > 0 ? Math.round(scoreSum / activeCount) : 0;
            reportStatAvg.textContent = `${avg}%`;
            reportStatCount.textContent = `${activeCount} Requiring Intervention`;
            reportStatRisk.textContent = `${riskAlerts} High Priority`;

        } else if (type === 'attempts') {
            // Detailed Attempts Log
            tableHead.innerHTML = `
                <tr>
                    <th>Student</th>
                    <th>Quiz Title</th>
                    <th>Topic Query</th>
                    <th>Correct Count</th>
                    <th>Grade Percentage</th>
                    <th>Status</th>
                </tr>
            `;

            // Compile all logs (both real localStorage logs and mock defaults)
            let attemptsList = [];
            targetStudents.forEach(student => {
                const localKey = `quizHistory_${student.name}`;
                const history = JSON.parse(localStorage.getItem(localKey)) || [];

                if (history.length > 0) {
                    history.forEach(quiz => {
                        attemptsList.push({
                            name: student.name,
                            subject: quiz.subject,
                            topic: quiz.topic,
                            score: quiz.score,
                            total: quiz.total,
                            percent: quiz.percentage,
                            status: quiz.percentage >= 80 ? 'Excellent' : (quiz.percentage >= 50 ? 'Review Needed' : 'Failed')
                        });
                    });
                } else {
                    // Populate default mock attempts for visuals
                    attemptsList.push({
                        name: student.name,
                        subject: student.name === 'Akshaya' ? 'Python' : (student.name === 'Rahul' ? 'Mathematics' : 'Java'),
                        topic: student.name === 'Akshaya' ? 'OOP Inheritance' : 'Calculus Limits',
                        score: student.name === 'Akshaya' ? 4 : 2,
                        total: 5,
                        percent: student.score,
                        status: student.score >= 80 ? 'Excellent' : (student.score >= 50 ? 'Review Needed' : 'Failed')
                    });
                }
            });

            // Filter by subject
            if (subject !== 'all') {
                attemptsList = attemptsList.filter(att => att.subject.toLowerCase() === subject.toLowerCase());
            }

            attemptsList.forEach(att => {
                const tr = document.createElement('tr');
                let badge = 'badge-success';
                if (att.percent < 50) { badge = 'badge-error'; riskAlerts++; }
                else if (att.percent < 80) { badge = 'badge-warning'; }

                tr.innerHTML = `
                    <td style="font-weight:600;">${att.name}</td>
                    <td><strong>${att.subject}</strong></td>
                    <td><code>${att.topic}</code></td>
                    <td>${att.score} / ${att.total}</td>
                    <td style="font-weight: 700; color: var(--primary-color);">${att.percent}%</td>
                    <td><span class="badge ${badge}">${att.status}</span></td>
                `;

                scoreSum += att.percent;
                activeCount++;
                tableBody.appendChild(tr);
            });

            const avg = activeCount > 0 ? Math.round(scoreSum / activeCount) : 0;
            reportStatAvg.textContent = `${avg}%`;
            reportStatCount.textContent = `${activeCount} Submissions`;
            reportStatRisk.textContent = `${riskAlerts} Failures`;
        }
    }

    // 3. Export CSV spreadsheet (blob download)
    if (btnExportCsv) {
        btnExportCsv.addEventListener('click', () => {
            const type = reportTypeSelect.value;
            const rows = tableBody.querySelectorAll('tr');
            
            if (rows.length === 0 || rows[0].innerText.includes('No matching records')) {
                showToast('Cannot export an empty report preview', 'warning');
                return;
            }

            // Compile headers
            const headerCols = tableHead.querySelectorAll('th');
            const headers = Array.from(headerCols).map(th => `"${th.innerText.replace(/"/g, '""')}"`);
            let csvContent = headers.join(',') + '\n';

            // Compile row items
            rows.forEach(tr => {
                const cols = tr.querySelectorAll('td');
                const rowData = Array.from(cols).map(td => `"${td.innerText.replace(/"/g, '""')}"`);
                csvContent += rowData.join(',') + '\n';
            });

            // Create download anchor
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            
            link.setAttribute('href', url);
            link.setAttribute('download', `edututor_classroom_${type}_report.csv`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            showToast('CSV Spreadsheet downloaded successfully!', 'success');
        });
    }

    // 4. Export PDF simulated download
    if (btnExportPdf) {
        btnExportPdf.addEventListener('click', () => {
            const rows = tableBody.querySelectorAll('tr');
            if (rows.length === 0 || rows[0].innerText.includes('No matching records')) {
                showToast('Cannot export an empty report preview', 'warning');
                return;
            }

            showToast('PDF compilation complete! Downloading edututor_report.pdf...', 'success');
        });
    }
});
