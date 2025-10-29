const botaoEnviar = document.querySelector("#enviar_arquivo");
const inputArquivos = document.querySelector("#arquivos");
const areaArquivos = document.querySelector(".files");
const novaPastaBtn = document.querySelector(".btn.nova-pasta");
const renomearBtn = document.querySelector(".btn.renomear");
const excluirBtn = document.querySelector(".btn.danger");
const searchInput = document.querySelector(".search input");
const menuItems = document.querySelectorAll(".menu li");

let selectedItems = new Set();
let currentFolder = '';
const API_BASE = "http://localhost:3000/api";

const socket = io("http://localhost:3000");
socket.on("atualizar_lista", () => listarArquivos(currentFolder));


async function apiRequest(url, method="GET", body=null) {
  const options = { method, headers: {} };
  if (body) {
    if (body instanceof FormData) options.body = body;
    else {
      options.headers["Content-Type"] = "application/json";
      options.body = JSON.stringify(body);
    }
  }
  const res = await fetch(url, options);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

botaoEnviar.addEventListener("click", () => inputArquivos.click());
inputArquivos.addEventListener("change", async () => {
  const formData = new FormData();
  Array.from(inputArquivos.files).forEach(f => formData.append("arquivos", f));
  formData.append("parent", currentFolder);
  try {
    await apiRequest(`${API_BASE}/upload`, "POST", formData);
    inputArquivos.value = "";
    listarArquivos(currentFolder);
  } catch (err) {
    console.error(err); alert("Erro ao enviar arquivos");
  }
});

novaPastaBtn.addEventListener("click", async () => {
  const nome = prompt("Nome da nova pasta:");
  if (!nome) return;
  try {
    await apiRequest(`${API_BASE}/folders`, "POST", { name: nome, parent: currentFolder });
    listarArquivos(currentFolder);
  } catch (err) {
    console.error(err); alert("Não foi possível criar a pasta.");
  }
});

renomearBtn.addEventListener("click", async () => {
  updateSelection();
  if (selectedItems.size !== 1) return alert("Selecione apenas um item para renomear.");
  const oldName = Array.from(selectedItems)[0];
  const newName = prompt("Novo nome:", oldName);
  if (!newName || newName === oldName) return;
  try {
    await apiRequest(`${API_BASE}/rename`, "PUT", { oldName, newName, parent: currentFolder });
    listarArquivos(currentFolder);
  } catch (err) {
    console.error(err); alert("Não foi possível renomear.");
  }
});

excluirBtn.addEventListener("click", async () => {
  updateSelection();
  if (selectedItems.size === 0) return alert("Selecione ao menos um item para excluir.");
  if (!confirm(`Deseja excluir ${selectedItems.size} item(ns)?`)) return;
  try {
    await apiRequest(`${API_BASE}/delete`, "DELETE", { items: Array.from(selectedItems), parent: currentFolder });
    selectedItems.clear();
    listarArquivos(currentFolder);
  } catch (err) {
    console.error(err); alert("Não foi possível excluir os itens.");
  }
});

menuItems.forEach(li => {
  li.addEventListener("click", async () => {
    const type = li.dataset.type;
    let url = `${API_BASE}/files?parent=${currentFolder}`;
    if (type !== "all") url += `&type=${type}`;
    const arquivos = await apiRequest(url);
    renderFiles(arquivos);
  });
});

searchInput.addEventListener("input", async e => {
  const term = e.target.value.toLowerCase();
  const arquivos = await apiRequest(`${API_BASE}/files?parent=${currentFolder}`);
  renderFiles(arquivos.filter(f => f.originalname.toLowerCase().includes(term)));
});


function updateSelection() {
  selectedItems.clear();
  document.querySelectorAll(".file.selected").forEach(div => selectedItems.add(div.dataset.name));
}

function getFileIcon(file) {
  if (file.type === "folder") return "folder";
  const ext = file.originalname.split(".").pop().toLowerCase();
  const map = { image:["jpg","jpeg","png","gif"], pdf:["pdf"], music:["mp3","wav"], video:["mp4","mov"], blank:["doc","docx","txt","rtf"], sheet:["xls","xlsx","csv"], zip:["zip","rar"] };
  for (let key in map) if (map[key].includes(ext)) return key;
  return "blank";
}

function updateBreadcrumb() {
  const parts = currentFolder.split('/').filter(Boolean);
  const breadcrumbEl = document.getElementById("breadcrumb");
  breadcrumbEl.innerHTML = `<span data-path="">Raiz</span>` + 
    (parts.length ? ' / ' : '') +
    parts.map((p, i) => `<span data-path="${parts.slice(0,i+1).join('/')}">${p}</span>`).join(' / ');

  breadcrumbEl.querySelectorAll('span').forEach(span => {
    span.addEventListener('click', () => listarArquivos(span.dataset.path));
  });
}

function renderFiles(arquivos) {
  areaArquivos.innerHTML = "";
  arquivos.forEach(file => {
    const div = document.createElement("div");
    div.classList.add("file");
    div.dataset.name = file.filename;
    div.dataset.type = file.type;

    const icon = document.createElement("div");
    icon.classList.add("icon", getFileIcon(file));

    const name = document.createElement("p");
    name.textContent = file.originalname;

    div.append(icon, name);
    areaArquivos.appendChild(div);

    div.addEventListener("click", event => {
      if (event.ctrlKey) {
        div.classList.toggle("selected");
      } else if (file.type === "folder") {
        const novaPasta = currentFolder ? currentFolder + '/' + file.filename : file.filename;
        listarArquivos(novaPasta);
      } else {
        const filePath = currentFolder ? currentFolder + '/' + file.filename : file.filename;
        window.open(`http://localhost:3000/uploads/${filePath}`, "_blank");
      }
      updateSelection();
    });
  });
}

async function listarArquivos(parent='') {
  try {
    currentFolder = parent;
    const arquivos = await apiRequest(`${API_BASE}/files?parent=${parent}`);
    renderFiles(arquivos);
    updateBreadcrumb();
  } catch (err) { console.error(err); }
}

window.addEventListener("DOMContentLoaded", () => listarArquivos());
