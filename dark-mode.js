// dark-mode.js - Dark mode toggle functionality

class DarkMode {
    constructor() {
        this.toggleButton = document.getElementById('darkModeToggle');
        this.theme = localStorage.getItem('glowskin-theme') || 'light';
        this.init();
    }
    
    init() {
        // Set initial theme
        this.setTheme(this.theme);
        
        // Add event listener to toggle button
        if (this.toggleButton) {
            this.toggleButton.addEventListener('click', () => this.toggleTheme());
        }
        
        // Add event listener for system preference changes
        this.watchSystemPreference();
        
        // Update button icon on page load
        this.updateToggleIcon();
    }
    
    setTheme(theme) {
        this.theme = theme;
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('glowskin-theme', theme);
        
        // Update button icon
        this.updateToggleIcon();
        
        // Dispatch custom event for other components
        document.dispatchEvent(new CustomEvent('themeChanged', { detail: theme }));
    }
    
    toggleTheme() {
        const newTheme = this.theme === 'light' ? 'dark' : 'light';
        this.setTheme(newTheme);
        
        // Add animation class
        document.body.classList.add('theme-transitioning');
        setTimeout(() => {
            document.body.classList.remove('theme-transitioning');
        }, 500);
        
        // Button animation
        if (this.toggleButton) {
            this.toggleButton.classList.add('clicked');
            setTimeout(() => {
                this.toggleButton.classList.remove('clicked');
            }, 300);
        }
    }
    
    updateToggleIcon() {
        if (!this.toggleButton) return;
        
        const icon = this.toggleButton.querySelector('i');
        if (icon) {
            if (this.theme === 'dark') {
                icon.className = 'bi bi-sun-fill';
                icon.style.color = '#ffd700';
                this.toggleButton.title = 'Switch to Light Mode';
            } else {
                icon.className = 'bi bi-moon-fill';
                icon.style.color = '';
                this.toggleButton.title = 'Switch to Dark Mode';
            }
        }
    }
    
    watchSystemPreference() {
        // Check if user prefers dark mode
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
        
        // Set theme based on system preference if no user preference is set
        if (!localStorage.getItem('glowskin-theme')) {
            this.setTheme(prefersDark.matches ? 'dark' : 'light');
        }
        
        // Listen for system preference changes
        prefersDark.addEventListener('change', (e) => {
            if (!localStorage.getItem('glowskin-theme')) {
                this.setTheme(e.matches ? 'dark' : 'light');
            }
        });
    }
    
    // Public method to check current theme
    isDarkMode() {
        return this.theme === 'dark';
    }
    
    // Public method to get current theme
    getCurrentTheme() {
        return this.theme;
    }
}

// Initialize dark mode when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.darkMode = new DarkMode();
    
    // Add CSS for transitions
    const style = document.createElement('style');
    style.textContent = `
        .theme-transitioning * {
            transition: background-color 0.5s ease, 
                       color 0.5s ease, 
                       border-color 0.5s ease,
                       box-shadow 0.5s ease !important;
        }
        
        .dark-mode-toggle.clicked {
            animation: toggleClick 0.3s ease;
        }
        
        @keyframes toggleClick {
            0% { transform: scale(1); }
            50% { transform: scale(0.9); }
            100% { transform: scale(1); }
        }
    `;
    document.head.appendChild(style);
});

// Export for module usage (if needed)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DarkMode;
}