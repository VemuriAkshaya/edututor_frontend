// EduTutor AI Base Authentication & Portal UI Script

document.addEventListener('DOMContentLoaded', () => {
    // 1. Session Protection checks
    const studentPages = ['dashboard.html', 'quiz.html', 'history.html'];
    const educatorPages = ['educator-dashboard.html', 'student-analysis.html', 'reports.html', 'announcements.html'];
    const currentPage = window.location.pathname.split('/').pop();
    const user = JSON.parse(localStorage.getItem('loggedInUser'));

    if (studentPages.includes(currentPage)) {
        if (!user || user.role !== 'student') {
            // Mismatched role or no session, redirect to login
            localStorage.removeItem('loggedInUser'); // clean session
            window.location.href = 'login.html';
            return;
        } else {
            populateStudentData(user);
            bridgeStudentNotifications();
        }
    } else if (educatorPages.includes(currentPage)) {
        if (!user || user.role !== 'educator') {
            // Mismatched role or no session, redirect to login
            localStorage.removeItem('loggedInUser'); // clean session
            window.location.href = 'login.html';
            return;
        } else {
            populateStudentData(user);
        }
    }

    // 2. Loading Screen Fader
    const loadingScreen = document.getElementById('loading-screen');
    if (loadingScreen) {
        setTimeout(() => {
            loadingScreen.classList.add('fade-out');
            setTimeout(() => {
                loadingScreen.remove();
            }, 300);
        }, 500); // 500ms delay for premium smooth transitions
    }

    // 3. Dark/Light Theme Toggle
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    if (themeToggleBtn) {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme) {
            document.documentElement.setAttribute('data-theme', savedTheme);
            updateThemeIcon(themeToggleBtn, savedTheme);
        } else {
            const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            const initialTheme = systemPrefersDark ? 'dark' : 'light';
            document.documentElement.setAttribute('data-theme', initialTheme);
            updateThemeIcon(themeToggleBtn, initialTheme);
        }

        themeToggleBtn.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            updateThemeIcon(themeToggleBtn, newTheme);
            
            // Dispatch event for charts or components to react
            window.dispatchEvent(new CustomEvent('themechanged', { detail: { theme: newTheme } }));
        });
    }

    // 4. Dropdown Menu Toggle Utility (Notifications & Profile)
    const dropdownTriggers = document.querySelectorAll('[data-dropdown-trigger]');
    dropdownTriggers.forEach(trigger => {
        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            const targetId = trigger.getAttribute('data-dropdown-trigger');
            const targetMenu = document.getElementById(targetId);
            
            // Close other dropdowns
            document.querySelectorAll('.dropdown-menu').forEach(menu => {
                if (menu.id !== targetId) {
                    menu.classList.remove('show');
                }
            });

            if (targetMenu) {
                targetMenu.classList.toggle('show');
            }
        });
    });

    // Close dropdowns when clicking outside
    document.addEventListener('click', () => {
        document.querySelectorAll('.dropdown-menu').forEach(menu => {
            menu.classList.remove('show');
        });
    });

    // Prevent dropdown closure inside clicks
    document.querySelectorAll('.dropdown-menu').forEach(menu => {
        menu.addEventListener('click', (e) => {
            e.stopPropagation();
        });
    });

    // 5. Sidebar Toggle for Mobile views
    const sidebarToggleBtn = document.getElementById('sidebar-toggle-btn');
    const sidebar = document.getElementById('sidebar');
    const mainContent = document.querySelector('.main-content');
    
    if (sidebarToggleBtn && sidebar) {
        sidebarToggleBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            sidebar.classList.toggle('active');
            if (mainContent) {
                mainContent.classList.toggle('sidebar-active');
            }
        });

        // Click outside closes mobile sidebars
        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 768 && sidebar.classList.contains('active')) {
                if (!sidebar.contains(e.target) && e.target !== sidebarToggleBtn) {
                    sidebar.classList.remove('active');
                    if (mainContent) {
                        mainContent.classList.remove('sidebar-active');
                    }
                }
            }
        });
    }

    // 6. Mark all read for notifications
    const notificationBadge = document.querySelector('.notif-badge-dot');
    const markAllReadBtn = document.getElementById('mark-all-read');
    if (markAllReadBtn) {
        markAllReadBtn.addEventListener('click', () => {
            if (notificationBadge) {
                notificationBadge.style.display = 'none';
            }
            document.querySelectorAll('.dropdown-body .dropdown-item').forEach(item => {
                item.style.opacity = '0.7';
            });
            showToast('All notifications marked as read', 'info');
        });
    }

    // 7. Dynamic Log Out Handler
    const logoutBtn = document.querySelector('.sidebar-logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('loggedInUser');
            showToast('Logging out... Goodbye!', 'info');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1000);
        });
    }

    // Profile Dropdown Log Out
    const profileLogout = document.getElementById('profile-logout');
    if (profileLogout) {
        profileLogout.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('loggedInUser');
            showToast('Logging out... Goodbye!', 'info');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1000);
        });
    }
});

// Helper: Populate student elements with authenticated details
function populateStudentData(user) {
    // Replace studentName
    const nameEls = document.querySelectorAll('.studentName');
    nameEls.forEach(el => {
        el.textContent = user.name;
    });

    // Replace short initials (for avatar displays)
    const avatarEls = document.querySelectorAll('.studentAvatarInitials');
    if (user.name && avatarEls.length > 0) {
        const initials = user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
        avatarEls.forEach(el => {
            el.textContent = initials;
        });
    }

    // Replace studentEmail
    const emailEls = document.querySelectorAll('.studentEmail');
    emailEls.forEach(el => {
        el.textContent = user.email;
    });
}

// Helper: Bridge notifications / announcements sent by Educator into Student Bell List
function bridgeStudentNotifications() {
    const listBody = document.querySelector('#notif-menu .dropdown-body');
    const badgeDot = document.querySelector('.notif-badge-dot');
    const announcements = JSON.parse(localStorage.getItem('classroomAnnouncements')) || [];

    if (listBody && announcements.length > 0) {
        // Clear default or prepend announcements
        const notificationBadge = document.querySelector('.notif-badge-dot');
        if (notificationBadge) notificationBadge.style.display = 'block';

        // Prepend announcements to show them at the top of bell alerts
        announcements.forEach(announcement => {
            // Check if alert already displayed to avoid duplicates
            const alertId = `ann-alert-${announcement.id}`;
            if (document.getElementById(alertId)) return;

            const dropdownItem = document.createElement('div');
            dropdownItem.className = 'dropdown-item';
            dropdownItem.id = alertId;
            dropdownItem.style.backgroundColor = 'var(--primary-light)'; // Highlight announcements
            
            // Format time string
            const relativeTime = formatRelativeTime(new Date(announcement.date));

            dropdownItem.innerHTML = `
                <i class="fas fa-bullhorn" style="color: var(--primary-color);"></i>
                <div class="notif-content">
                    <p><strong>${announcement.sender}</strong> posted announcement: "${announcement.title}"</p>
                    <span style="color: var(--primary-color); font-weight: 500;">${relativeTime}</span>
                </div>
            `;
            listBody.insertBefore(dropdownItem, listBody.firstChild);
        });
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

// Helper: Update Theme Toggle Header Icon
function updateThemeIcon(btn, theme) {
    const icon = btn.querySelector('i');
    if (icon) {
        if (theme === 'dark') {
            icon.className = 'fas fa-sun';
        } else {
            icon.className = 'fas fa-moon';
        }
    }
}

// 8. Generic Toast Notification System
window.showToast = function(message, type = 'info') {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast fade-in`;
    
    let icon = 'fa-info-circle';
    let bg = 'var(--primary-color)';
    if (type === 'success') { icon = 'fa-check-circle'; bg = 'var(--success-color)'; }
    else if (type === 'warning') { icon = 'fa-exclamation-triangle'; bg = 'var(--warning-color)'; }
    else if (type === 'error') { icon = 'fa-exclamation-circle'; bg = 'var(--error-color)'; }

    toast.style.cssText = `
        background-color: var(--bg-secondary);
        border-left: 4px solid ${bg};
        color: var(--text-primary);
        padding: 12px 20px;
        border-radius: var(--border-radius-md);
        box-shadow: var(--shadow-lg);
        display: flex;
        align-items: center;
        gap: 12px;
        min-width: 280px;
        max-width: 400px;
        pointer-events: auto;
        animation: slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    `;

    toast.innerHTML = `
        <i class="fas ${icon}" style="color: ${bg}; font-size: 1.25rem;"></i>
        <span style="font-weight: 500; font-size: 0.9rem;">${message}</span>
        <button style="margin-left: auto; color: var(--text-muted); cursor: pointer;" onclick="this.parentElement.remove()"><i class="fas fa-times"></i></button>
    `;

    container.appendChild(toast);

    // Auto remove toast after 4s
    setTimeout(() => {
        toast.style.transform = 'translateX(120%)';
        toast.style.opacity = '0';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 4000);
};
