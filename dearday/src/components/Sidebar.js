
const navigation = [
  { label: "Overview", icon: "grid", active: true },
  { label: "My Journal", icon: "book" },
  { label: "Calendar", icon: "calendar" },
  { label: "Mood Tracker", icon: "heart" },
  { label: "Insights", icon: "chart" },
];

const icons = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z"/><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 7h8"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
  heart: '<path d="M20.8 8.6c0 4.5-8.8 10-8.8 10s-8.8-5.5-8.8-10A4.6 4.6 0 0 1 12 6.2a4.6 4.6 0 0 1 8.8 2.4Z"/>',
  chart: '<path d="M3 3v18h18M8 16v-5M13 16V7M18 16v-8"/>',
};

function icon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
}

export function Sidebar() {
  return `
    <aside class="sidebar">
      <a href="#" class="brand" aria-label="DearDay home">
        <span class="brand-mark">d.</span>
        <span>DearDay</span>
      </a>

      <div class="nav-label">WORKSPACE</div>

      <nav class="navigation" aria-label="Main navigation">
        ${navigation.map(item => `
          <button class="nav-item ${item.active ? "active" : ""}"
            data-page="${item.label}">
            ${icon(item.icon)}
            <span>${item.label}</span>
          </button>
        `).join("")}
      </nav>

      <div class="sidebar-bottom">
        <div class="sidebar-note">
          <span class="note-icon">✦</span>
          <p>A little space for everything that matters.</p>
        </div>

        <button class="profile-button">
          <span class="avatar">T</span>
          <span class="profile-details">
            <strong>My Space</strong>
            <small>Personal journal</small>
          </span>
          <span class="profile-menu">···</span>
        </button>
      </div>
    </aside>
  `;
}
