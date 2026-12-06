
import { Sidebar } from "./components/Sidebar.js";
import { Header } from "./components/Header.js";
import { Dashboard } from "./pages/Dashboard.js";

import "./styles/variables.css";
import "./styles/layout.css";
import "./styles/components.css";
import "./styles/responsive.css";

const app = document.querySelector("#app");

function renderApp() {
  app.innerHTML = `
    <div class="app-layout">
      ${Sidebar()}

      <div class="main-area">
        ${Header()}

        <main class="main-content">
          ${Dashboard()}
        </main>
      </div>
    </div>
  `;

  document.querySelectorAll("[data-page]").forEach(button => {
    button.addEventListener("click", () => {
      const page = button.dataset.page;

      if (page === "Overview") {
        renderApp();
      } else {
        alert(`${page} module will be implemented in the next development phase.`);
      }
    });
  });

  const handleNewEntry = () => {
    alert("Journal editor is coming in the next development phase.");
  };

  document
    .querySelector("#newEntryButton")
    ?.addEventListener("click", handleNewEntry);

  document
    .querySelector("#emptyNewEntryButton")
    ?.addEventListener("click", handleNewEntry);
}

renderApp();

