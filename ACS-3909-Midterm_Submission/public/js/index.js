function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function renderPlayerCard(player, targetElementId) {
    const resultDiv = document.getElementById(targetElementId);
    if (!resultDiv || !player) return;

    const safeId = encodeURIComponent(String(player.id || ""));
    const safeTargetId = escapeHtml(targetElementId);

    resultDiv.innerHTML = `
        <div class="preview-card">
            <button type="button" class="close-btn" onclick="clearResult('${safeTargetId}')">&times;</button>
            <img src="${escapeHtml(player.image)}" alt="${escapeHtml(player.name)}">
            <div class="preview-info">
                <h4>${escapeHtml(player.name)} (#${escapeHtml(player.number)})</h4>
                <p><strong>Position:</strong> ${escapeHtml(player.position)}</p>
                <p><strong>Nationality:</strong> ${escapeHtml(player.nationality)}</p>
                <a href="/player/${safeId}" class="view-profile-btn">View Full Profile →</a>
            </div>
        </div>
    `;
}

async function searchPlayer() {
    const inputEl = document.getElementById("playerName");
    const resultDiv = document.getElementById("searchResult");
    if (!inputEl || !resultDiv) return;

    const input = inputEl.value.trim();

    if (!input) {
        resultDiv.innerHTML = "<p class='error-msg'>Please enter a player name.</p>";
        return;
    }

    try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(input)}`);
        const data = await response.json();

        if (!response.ok || !data.success) {
            resultDiv.innerHTML = `<p class='error-msg'>${escapeHtml(data.message || "Player not found.")}</p>`;
            return;
        }

        renderPlayerCard(data.player, "searchResult");
    } catch (err) {
        console.error("AJAX search error:", err);
        resultDiv.innerHTML = "<p class='error-msg'>Error contacting server.</p>";
    }
}

async function getRandomPlayer() {
    const resultDiv = document.getElementById("randomPlayerResult");
    if (!resultDiv) return;

    try {
        const response = await fetch("/api/random-player");
        const data = await response.json();

        if (!response.ok || !data.success) {
            resultDiv.innerHTML = "<p class='error-msg'>Could not fetch random player.</p>";
            return;
        }

        renderPlayerCard(data.player, "randomPlayerResult");
    } catch (err) {
        console.error("AJAX random player error:", err);
        resultDiv.innerHTML = "<p class='error-msg'>Error contacting server.</p>";
    }
}

function clearResult(elementId) {
    const target = document.getElementById(elementId);
    if (target) {
        target.innerHTML = "";
    }
    if (elementId === "searchResult") {
        const inputEl = document.getElementById("playerName");
        if (inputEl) {
            inputEl.value = "";
        }
    }
}

document.getElementById("playerName")?.addEventListener("keypress", function (event) {
    if (event.key === "Enter") {
        searchPlayer();
    }
});