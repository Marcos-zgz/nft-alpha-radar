const STORAGE_KEY = "nft_alpha_watchlist_v1";

// --- GESTIÓN DE WATCHLIST ---
function getWatchlist() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
}

function saveWatchlist(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  renderWatchlist();
}

function renderWatchlist() {
  const tbody = document.getElementById("watchlist-body");
  const list = getWatchlist();
  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="py-4 text-center text-slate-500">No hay proyectos en seguimiento todavía.</td></tr>`;
    return;
  }
  tbody.innerHTML = list.map((item, idx) => `
    <tr>
      <td class="py-2.5 font-medium text-white">${item.name}</td>
      <td class="py-2.5 text-slate-300">${item.chain}</td>
      <td class="py-2.5 text-slate-300">${item.date || "-"}</td>
      <td class="py-2.5"><span class="px-2 py-0.5 rounded text-xs bg-slate-800">${item.status}</span></td>
      <td class="py-2.5 text-right">
        <button onclick="removeProject(${idx})" class="text-red-400 hover:underline text-xs">Eliminar</button>
      </td>
    </tr>
  `).join("");
}

document.getElementById("watchlist-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const list = getWatchlist();
  list.push({
    name: document.getElementById("proj-name").value.trim(),
    chain: document.getElementById("proj-chain").value,
    date: document.getElementById("proj-date").value.trim(),
    status: document.getElementById("proj-status").value
  });
  saveWatchlist(list);
  e.target.reset();
});

function removeProject(index) {
  const list = getWatchlist();
  list.splice(index, 1);
  saveWatchlist(list);
}

function clearWatchlist() {
  if (confirm("¿Vaciar toda la lista?")) saveWatchlist([]);
}

function exportWatchlist() {
  const data = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(getWatchlist(), null, 2));
  const a = document.createElement("a");
  a.href = data;
  a.download = "nft-watchlist.json";
  a.click();
}

// --- VERIFICADOR DE CONTRATO ---
function openExplorer() {
  const addr = document.getElementById("contract-input").value.trim();
  const base = document.getElementById("explorer-select").value;
  if (!addr) return alert("Introduce una dirección de contrato válida.");
  window.open(`${base}${addr}#code`, "_blank");
}

// --- DATOS DE MERCADO (COINGECKO) ---
async function fetchMarketData() {
  const status = document.getElementById("market-status");
  const tbody = document.getElementById("market-body");
  status.textContent = "Consultando API pública...";
  try {
    const res = await fetch("https://api.coingecko.com/api/v3/nfts/list?per_page=20&page=1");
    if (!res.ok) throw new Error("Límite de peticiones alcanzado");
    const data = await res.json();
    tbody.innerHTML = data.map(nft => `
      <tr>
        <td class="py-2 text-slate-200 font-sans font-medium">${nft.name}</td>
        <td class="py-2 text-emerald-400">${nft.symbol || "-"}</td>
        <td class="py-2 text-slate-400">${nft.asset_platform_id || "-"}</td>
        <td class="py-2 text-slate-500">${nft.contract_address || "-"}</td>
      </tr>
    `).join("");
    status.textContent = `Actualizado: ${new Date().toLocaleTimeString()}`;
  } catch (err) {
    status.textContent = "API temporalmente limitada (reintenta en 1 minuto).";
  }
}

renderWatchlist();
fetchMarketData();
