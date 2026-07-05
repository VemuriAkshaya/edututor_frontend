// EduTutor AI Classroom Announcements Page Controller

document.addEventListener('DOMContentLoaded', () => {
    const user = JSON.parse(localStorage.getItem('loggedInUser'));
    if (!user) return; // Protected by auth.js redirect

    const announcementsKey = 'classroomAnnouncements';

    // DOM Elements
    const postForm = document.getElementById('announcement-post-form');
    const recipientSelect = document.getElementById('announcement-recipient');
    const titleInput = document.getElementById('announcement-title');
    const messageInput = document.getElementById('announcement-message');
    const historyList = document.getElementById('announcements-history-list');

    // 1. Initial Load
    loadAnnouncementsHistory();

    if (postForm) {
        postForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const recipient = recipientSelect.value;
            const title = titleInput.value.trim();
            const message = messageInput.value.trim();

            if (!title || !message) return;

            const existingAnnouncements = JSON.parse(localStorage.getItem(announcementsKey)) || [];
            const newAnnouncement = {
                id: Date.now(),
                title: title,
                message: message,
                recipient: recipient,
                sender: user.name, // Prof. Martinez
                date: new Date().toISOString()
            };

            existingAnnouncements.push(newAnnouncement);
            localStorage.setItem(announcementsKey, JSON.stringify(existingAnnouncements));

            showToast(`Announcement published successfully!`, 'success');
            
            // Reset form
            titleInput.value = '';
            messageInput.value = '';
            recipientSelect.value = 'all';

            // Refresh list
            loadAnnouncementsHistory();
        });
    }

    // 2. Render History Feed
    function loadAnnouncementsHistory() {
        if (!historyList) return;
        historyList.innerHTML = '';

        const mockDefaults = [
            {
                id: 10001,
                title: "Calculus Period 4 - Limits Revision Quiz",
                message: "Hi all, please use the AI Quiz Generator to practice 10 questions on Calculus Limits topic before Friday's classroom review.",
                recipient: "all",
                sender: "Prof. Martinez",
                date: new Date(Date.now() - 172800000).toISOString() // 2 days ago
            },
            {
                id: 10002,
                title: "Newtonian Forces Practice Instructions",
                message: "Hi Rahul, please spend some time generating Newtonian Forces quizzes in operating systems/physics. I sent reference worksheets via class desk.",
                recipient: "Rahul",
                sender: "Prof. Martinez",
                date: new Date(Date.now() - 345600000).toISOString() // 4 days ago
            }
        ];

        // Retrieve existing announcements
        if (!localStorage.getItem(announcementsKey)) {
            localStorage.setItem(announcementsKey, JSON.stringify(mockDefaults));
        }

        const announcements = JSON.parse(localStorage.getItem(announcementsKey)) || mockDefaults;

        if (announcements.length === 0) {
            historyList.innerHTML = `
                <div style="text-align: center; padding: 40px; color: var(--text-muted);">
                    <i class="fas fa-bullhorn" style="font-size: 2rem; margin-bottom: 8px; display: block; color: var(--text-muted);"></i>
                    No announcements published yet.
                </div>
            `;
            return;
        }

        // Sort descending by date
        const sorted = [...announcements].sort((a, b) => new Date(b.date) - new Date(a.date));

        sorted.forEach(ann => {
            const item = document.createElement('div');
            item.className = 'activity-item';
            item.style.flexDirection = 'column';
            item.style.alignItems = 'stretch';
            item.style.padding = '16px';
            item.style.border = '1px solid var(--border-color)';
            item.style.borderRadius = 'var(--border-radius-md)';
            item.style.marginBottom = '12px';

            const relativeTime = formatRelativeTime(new Date(ann.date));
            const targetLabel = ann.recipient === 'all' ? 'All Students' : ann.recipient;
            const badgeClass = ann.recipient === 'all' ? 'badge-primary' : 'badge-warning';

            item.innerHTML = `
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <span class="badge ${badgeClass}"><i class="fas fa-users" style="font-size: 0.75rem; margin-right: 4px;"></i> To: ${targetLabel}</span>
                        <span style="font-size: 0.75rem; color: var(--text-muted); font-weight: 500;">${relativeTime}</span>
                    </div>
                    <button class="btn-icon btn-delete-ann" style="width: 28px; height: 28px; border-radius: 6px; color: var(--error-color); border-color: var(--error-light); background-color: var(--error-light);" aria-label="Delete Announcement">
                        <i class="fas fa-trash-alt" style="font-size: 0.8rem;"></i>
                    </button>
                </div>
                <h4 style="font-size: 0.95rem; font-weight: 700; margin-bottom: 4px; color: var(--text-primary);">${ann.title}</h4>
                <p style="font-size: 0.85rem; color: var(--text-secondary); line-height: 1.5;">${ann.message}</p>
            `;

            // Delete action listener
            const delBtn = item.querySelector('.btn-delete-ann');
            delBtn.addEventListener('click', () => {
                deleteAnnouncementRecord(ann.id);
            });

            historyList.appendChild(item);
        });
    }

    function deleteAnnouncementRecord(annId) {
        if (confirm("Are you sure you want to delete this announcement record?")) {
            const announcements = JSON.parse(localStorage.getItem(announcementsKey)) || [];
            const filtered = announcements.filter(ann => ann.id !== annId);
            localStorage.setItem(announcementsKey, JSON.stringify(filtered));
            showToast("Announcement deleted successfully.", "success");
            loadAnnouncementsHistory();
        }
    }

    // Helper: Format date relatively
    function formatRelativeTime(date) {
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMins / 60);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffHours < 48) return 'Yesterday';
        return date.toLocaleDateString();
    }
});
