/**
 * GroundedLife — Main Application Logic
 * Implements client-side state management, localStorage persistence,
 * theme switching, habit CRUD operations, and mood/journal tracking.
 */

document.addEventListener('DOMContentLoaded', () => {
  // ==========================================================================
  // 1. Application State & Storage Keys
  // ==========================================================================
  const STORAGE_KEYS = {
    THEME: 'grounded_theme',
    HABITS: 'grounded_habits',
    MOOD: 'grounded_mood',
    JOURNAL: 'grounded_journal',
    STREAK: 'grounded_streak',
    LAST_COMPLETED_DATE: 'grounded_last_completed_date',
    LAST_ACTIVE_DATE: 'grounded_last_active_date'
  };

  // Default habits for first-time load (to provide a warm, ready welcome)
  const DEFAULT_HABITS = [
    { id: '1', name: 'Drink 8 glasses of water', completed: false },
    { id: '2', name: '10 minutes of deep breathing', completed: false },
    { id: '3', name: 'Stretch and move body', completed: false },
    { id: '4', name: 'Write evening reflection journal', completed: false }
  ];

  let state = {
    theme: localStorage.getItem(STORAGE_KEYS.THEME) || 'light',
    habits: JSON.parse(localStorage.getItem(STORAGE_KEYS.HABITS)) || DEFAULT_HABITS,
    mood: localStorage.getItem(STORAGE_KEYS.MOOD) || '',
    journal: localStorage.getItem(STORAGE_KEYS.JOURNAL) || '',
    streak: parseInt(localStorage.getItem(STORAGE_KEYS.STREAK)) || 0,
    lastCompletedDate: localStorage.getItem(STORAGE_KEYS.LAST_COMPLETED_DATE) || '',
    lastActiveDate: localStorage.getItem(STORAGE_KEYS.LAST_ACTIVE_DATE) || ''
  };

  let currentFilter = 'all'; // 'all', 'active', 'completed'

  // ==========================================================================
  // 2. DOM Elements Selection
  // ==========================================================================
  const themeToggleBtn = document.getElementById('theme-toggle');
  const iconMoon = themeToggleBtn.querySelector('.icon-moon');
  const iconSun = themeToggleBtn.querySelector('.icon-sun');
  
  const currentDateEl = document.getElementById('current-date');
  const greetingHeading = document.getElementById('greeting-heading');
  
  const habitForm = document.getElementById('add-habit-form');
  const habitInput = document.getElementById('habit-input');
  const formError = document.getElementById('form-error');
  const habitList = document.getElementById('habit-list');
  const emptyState = document.getElementById('empty-state');
  
  const filterAll = document.getElementById('filter-all');
  const filterActive = document.getElementById('filter-active');
  const filterCompleted = document.getElementById('filter-completed');
  
  const completionRatioEl = document.getElementById('completion-ratio');
  const progressBarFill = document.getElementById('progress-bar-fill');
  const progressBarAccessibility = document.getElementById('progress-bar-accessibility');
  const streakCountEl = document.getElementById('streak-count');
  const completedCountEl = document.getElementById('completed-count');
  
  const moodButtons = document.querySelectorAll('.mood-btn');
  const journalForm = document.getElementById('journal-form');
  const journalTextarea = document.getElementById('journal-entry');
  const charUsedEl = document.getElementById('char-used');
  const journalSuccess = document.getElementById('journal-success');

  // ==========================================================================
  // 3. Initialization Functions
  // ==========================================================================
  function init() {
    // 3.1 Setup Date and Time-based Greeting
    setupDateTime();

    // 3.2 Initialize Theme
    applyTheme(state.theme);

    // 3.3 Check and reset streak if a day was missed
    validateStreak();

    // 3.4 Load saved mood
    if (state.mood) {
      const activeMoodBtn = document.querySelector(`.mood-btn[data-mood="${state.mood}"]`);
      if (activeMoodBtn) {
        activeMoodBtn.setAttribute('aria-checked', 'true');
      }
    }

    // 3.5 Load saved journal entry
    if (state.journal) {
      journalTextarea.value = state.journal;
      charUsedEl.textContent = state.journal.length;
    }

    // 3.6 Initial Habits Render and Metrics Update
    renderHabits();
    updateMetrics();

    // 3.7 Attach Event Listeners
    attachEventListeners();
  }

  // Set the current date and dynamic greeting in the Hero area
  function setupDateTime() {
    const today = new Date();
    
    // Format Date: e.g. "Tuesday, June 16, 2026"
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    currentDateEl.textContent = today.toLocaleDateString('en-US', options);

    // Time-based greeting
    const hours = today.getHours();
    let greeting = 'Good morning';
    if (hours >= 12 && hours < 18) {
      greeting = 'Good afternoon';
    } else if (hours >= 18) {
      greeting = 'Good evening';
    }
    
    greetingHeading.textContent = `${greeting}, Intern!`;
    
    // Save last active date for streak calculations
    const todayStr = getLocalDateString(today);
    localStorage.setItem(STORAGE_KEYS.LAST_ACTIVE_DATE, todayStr);
    state.lastActiveDate = todayStr;
  }

  // Helper to format Date objects as local YYYY-MM-DD
  function getLocalDateString(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  // ==========================================================================
  // 4. Theme Management
  // ==========================================================================
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
    state.theme = theme;

    if (theme === 'dark') {
      iconMoon.style.display = 'none';
      iconSun.style.display = 'block';
      themeToggleBtn.setAttribute('aria-label', 'Switch to light mode');
    } else {
      iconMoon.style.display = 'block';
      iconSun.style.display = 'none';
      themeToggleBtn.setAttribute('aria-label', 'Toggle dark mode');
    }
  }

  function toggleTheme() {
    const newTheme = state.theme === 'light' ? 'dark' : 'light';
    applyTheme(newTheme);
  }

  // ==========================================================================
  // 5. Habits Logic & Render
  // ==========================================================================
  function renderHabits() {
    // Clear list
    habitList.innerHTML = '';

    // Filter habits list
    const filteredHabits = state.habits.filter(habit => {
      if (currentFilter === 'active') return !habit.completed;
      if (currentFilter === 'completed') return habit.completed;
      return true; // 'all'
    });

    if (filteredHabits.length === 0) {
      habitList.style.display = 'none';
      emptyState.style.display = 'flex';
    } else {
      habitList.style.display = 'flex';
      emptyState.style.display = 'none';

      filteredHabits.forEach(habit => {
        const li = document.createElement('li');
        li.className = `habit-item ${habit.completed ? 'completed' : ''}`;
        li.setAttribute('data-id', habit.id);

        li.innerHTML = `
          <div class="habit-item-left">
            <label class="checkbox-container" aria-label="Mark '${habit.name}' as ${habit.completed ? 'incomplete' : 'complete'}">
              <input type="checkbox" ${habit.completed ? 'checked' : ''}>
              <span class="checkmark"></span>
            </label>
            <span class="habit-text" tabindex="0">${escapeHTML(habit.name)}</span>
          </div>
          <button class="btn-delete" aria-label="Delete habit '${habit.name}'" title="Delete habit">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              <line x1="10" y1="11" x2="10" y2="17"></line>
              <line x1="14" y1="11" x2="14" y2="17"></line>
            </svg>
          </button>
        `;

        // Event listeners for individual items
        const checkbox = li.querySelector('input[type="checkbox"]');
        checkbox.addEventListener('change', () => toggleHabit(habit.id));

        const deleteBtn = li.querySelector('.btn-delete');
        deleteBtn.addEventListener('click', () => deleteHabit(habit.id));

        habitList.appendChild(li);
      });
    }
  }

  function addHabit(name) {
    // Double spaces trim and validation
    const cleanedName = name.replace(/\s+/g, ' ').trim();
    if (!cleanedName) return;

    // Check duplication
    const duplicate = state.habits.some(
      h => h.name.toLowerCase() === cleanedName.toLowerCase()
    );
    if (duplicate) {
      formError.textContent = 'This habit already exists for today.';
      return;
    }

    formError.textContent = ''; // clear error

    const newHabit = {
      id: Date.now().toString(),
      name: cleanedName,
      completed: false
    };

    state.habits.push(newHabit);
    saveHabits();
    renderHabits();
    updateMetrics();

    // Clear and focus back
    habitInput.value = '';
    habitInput.focus();
  }

  function toggleHabit(id) {
    state.habits = state.habits.map(habit => {
      if (habit.id === id) {
        return { ...habit, completed: !habit.completed };
      }
      return habit;
    });

    saveHabits();
    renderHabits();
    updateMetrics();
  }

  function deleteHabit(id) {
    state.habits = state.habits.filter(habit => habit.id !== id);
    saveHabits();
    renderHabits();
    updateMetrics();
  }

  function saveHabits() {
    localStorage.setItem(STORAGE_KEYS.HABITS, JSON.stringify(state.habits));
  }

  function changeFilter(filter) {
    currentFilter = filter;
    
    // Toggle active state classes on tabs
    [filterAll, filterActive, filterCompleted].forEach(btn => btn.classList.remove('active'));
    [filterAll, filterActive, filterCompleted].forEach(btn => btn.setAttribute('aria-selected', 'false'));
    
    if (filter === 'all') {
      filterAll.classList.add('active');
      filterAll.setAttribute('aria-selected', 'true');
    } else if (filter === 'active') {
      filterActive.classList.add('active');
      filterActive.setAttribute('aria-selected', 'true');
    } else if (filter === 'completed') {
      filterCompleted.classList.add('active');
      filterCompleted.setAttribute('aria-selected', 'true');
    }

    renderHabits();
  }

  // ==========================================================================
  // 6. Metrics & Streaks Engine
  // ==========================================================================
  function updateMetrics() {
    const total = state.habits.length;
    const completed = state.habits.filter(h => h.completed).length;
    
    // 6.1 Compute completion percentage
    let percentage = 0;
    if (total > 0) {
      percentage = Math.round((completed / total) * 100);
    }
    
    // Render text and animate bar fill
    completionRatioEl.textContent = `${percentage}%`;
    progressBarFill.style.width = `${percentage}%`;
    progressBarAccessibility.setAttribute('aria-valuenow', percentage);
    completedCountEl.textContent = completed;

    // 6.2 Habit completion streak logic
    handleStreakCalculation(completed, total);
  }

  // Decides whether to increment, decrement, or preserve streaks
  function handleStreakCalculation(completedCount, totalCount) {
    const todayStr = getLocalDateString(new Date());

    if (totalCount > 0 && completedCount === totalCount) {
      // All habits are completed today
      if (state.lastCompletedDate !== todayStr) {
        // We haven't recorded a completion today yet
        if (isYesterday(state.lastCompletedDate)) {
          // Increment streak if completed yesterday as well
          state.streak += 1;
        } else if (state.lastCompletedDate === '') {
          // First time starting a streak
          state.streak = 1;
        } else {
          // Completed it today but missed yesterday, streak resets to 1
          state.streak = 1;
        }
        
        state.lastCompletedDate = todayStr;
        localStorage.setItem(STORAGE_KEYS.LAST_COMPLETED_DATE, todayStr);
        localStorage.setItem(STORAGE_KEYS.STREAK, state.streak);
      }
    } else {
      // Habits are incomplete today
      // If we previously completed them today, but unchecked something, rollback the streak
      if (state.lastCompletedDate === todayStr) {
        state.lastCompletedDate = '';
        localStorage.removeItem(STORAGE_KEYS.LAST_COMPLETED_DATE);
        
        if (state.streak > 0) {
          state.streak -= 1;
          localStorage.setItem(STORAGE_KEYS.STREAK, state.streak);
        }
      }
    }

    streakCountEl.textContent = state.streak;
  }

  // Verifies if the user missed completing habits yesterday, resetting the streak if so
  function validateStreak() {
    const today = new Date();
    const todayStr = getLocalDateString(today);
    
    // If the last active date was not today and not yesterday, they missed a day
    if (state.lastCompletedDate && 
        state.lastCompletedDate !== todayStr && 
        !isYesterday(state.lastCompletedDate)) {
      // Streak broken
      state.streak = 0;
      state.lastCompletedDate = '';
      localStorage.setItem(STORAGE_KEYS.STREAK, 0);
      localStorage.removeItem(STORAGE_KEYS.LAST_COMPLETED_DATE);
    }
    streakCountEl.textContent = state.streak;
  }

  // Helper to check if a YYYY-MM-DD date string was yesterday
  function isYesterday(dateStr) {
    if (!dateStr) return false;
    
    const parts = dateStr.split('-');
    const recordDate = new Date(parts[0], parts[1] - 1, parts[2]); // local timezone
    
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    
    return recordDate.getFullYear() === yesterday.getFullYear() &&
           recordDate.getMonth() === yesterday.getMonth() &&
           recordDate.getDate() === yesterday.getDate();
  }

  // ==========================================================================
  // 7. Mood Tracker & Journal Entry
  // ==========================================================================
  function selectMood(element) {
    // Toggle aria-checked on mood buttons
    moodButtons.forEach(btn => btn.setAttribute('aria-checked', 'false'));
    element.setAttribute('aria-checked', 'true');

    const selectedMood = element.getAttribute('data-mood');
    state.mood = selectedMood;
    localStorage.setItem(STORAGE_KEYS.MOOD, selectedMood);
  }

  function handleJournalSubmit(event) {
    event.preventDefault();
    
    const entryText = journalTextarea.value.trim();
    state.journal = entryText;
    localStorage.setItem(STORAGE_KEYS.JOURNAL, entryText);

    // Trigger visual toast confirmation
    journalSuccess.style.display = 'block';
    setTimeout(() => {
      journalSuccess.style.display = 'none';
    }, 3000);
  }

  // ==========================================================================
  // 8. Event Listeners Coordination
  // ==========================================================================
  function attachEventListeners() {
    // Theme Switcher
    themeToggleBtn.addEventListener('click', toggleTheme);

    // Habit adding
    habitForm.addEventListener('submit', (e) => {
      e.preventDefault();
      addHabit(habitInput.value);
    });

    // Habit filter tab buttons
    filterAll.addEventListener('click', () => changeFilter('all'));
    filterActive.addEventListener('click', () => changeFilter('active'));
    filterCompleted.addEventListener('click', () => changeFilter('completed'));

    // Mood picker buttons
    moodButtons.forEach(btn => {
      btn.addEventListener('click', () => selectMood(btn));
      // Keyboard support: Space/Enter trigger click automatically on <button>
    });

    // Journal reflection form submit
    journalForm.addEventListener('submit', handleJournalSubmit);

    // Journal character count indicator
    journalTextarea.addEventListener('input', (e) => {
      const len = e.target.value.length;
      charUsedEl.textContent = len;
    });
  }

  // Utility to prevent HTML injection in dynamic lists
  function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
      tag => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        "'": '&#39;',
        '"': '&quot;'
      }[tag] || tag)
    );
  }

  // Run initial calculations
  init();
});
