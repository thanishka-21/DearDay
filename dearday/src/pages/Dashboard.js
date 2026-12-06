
const stats = [
  { label: "Total entries", value: "12", detail: "Your memories so far", icon: "✎" },
  { label: "Writing streak", value: "3 days", detail: "Keep the momentum going", icon: "↗" },
  { label: "This month", value: "8", detail: "Entries written in December", icon: "◷" },
];

export function Dashboard() {
  return `
    <section class="welcome-section">
      <div>
        <span class="eyebrow">YOUR PERSONAL SPACE</span>
        <h1>A new day, a new page.</h1>
        <p>Take a moment for yourself. Your thoughts deserve a place.</p>
      </div>

      <button class="primary-button" id="newEntryButton">
        <span>＋</span> Write an entry
      </button>
    </section>

    <section class="stats-grid" aria-label="Journal statistics">
      ${stats.map(stat => `
        <article class="stat-card">
          <div class="stat-top">
            <span>${stat.label}</span>
            <span class="stat-icon">${stat.icon}</span>
          </div>
          <strong class="stat-value">${stat.value}</strong>
          <span class="stat-description">${stat.detail}</span>
        </article>
      `).join("")}
    </section>

    <section class="journal-section">
      <div class="section-heading">
        <div>
          <span class="eyebrow">YOUR STORY</span>
          <h2>Recent memories</h2>
          <p>Your thoughts, collected in one place.</p>
        </div>
        <button class="text-button" data-page="My Journal">
          View all <span>→</span>
        </button>
      </div>

      <div class="empty-state">
        <div class="empty-icon">✎</div>
        <h3>Your story starts here.</h3>
        <p>You haven't written any entries yet. Start with a thought, a feeling, or a little moment from today.</p>
        <button class="secondary-button" id="emptyNewEntryButton">
          Create your first entry
        </button>
      </div>
    </section>

    <section class="reflection-card">
      <span class="reflection-symbol">✦</span>
      <div>
        <span class="eyebrow">A LITTLE REMINDER</span>
        <h3>You don't have to have it all figured out.</h3>
        <p>Some days are for growing. Some days are simply for being.</p>
      </div>
    </section>
  `;
}
