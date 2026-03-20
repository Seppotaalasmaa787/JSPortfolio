const API_BASE = "http://localhost:3001/items";

let usersCache = [];

const userDisplay = document.querySelector(".table");

const editArea = document.getElementById("editArea");
const editIdEl = document.getElementById("editId");
const editNimiEl = document.getElementById("editNimi");
const editPuhelinEl = document.getElementById("editPuhelin");
const btnSaveEdit = document.getElementById("btnSaveEdit");
const btnCancelEdit = document.getElementById("btnCancelEdit");

const loadPage = async () => {
  try {
    const res = await fetch(API_BASE);
    const data = await res.json();
    usersCache = data;
    displayUser(data);
  } catch (error) {
    console.error("Tietojen haku epäonnistui:", error);
  }
};

loadPage();

const displayUser = (data) => {
  userDisplay.innerHTML = `
    <thead>
      <tr>
        <th>ID</th>
        <th>Nimi</th>
        <th>Puhelin</th>
        <th>Muokkaa</th>
        <th>Poista</th>
      </tr>
    </thead>
  `;

  displayRow(data);
};

const displayRow = (data) => {
  const rows = data
    .map(
      (user) => `
      <tr>
        <td>${user.id}</td>
        <td>${user.nimi}</td>
        <td>${user.puhelin}</td>
        <td>
          <button class="btn btn-sm btn-warning" onclick="openEdit(${user.id})">
            Muokkaa
          </button>
        </td>
        <td>
          <button class="btn btn-sm btn-danger" onclick="removeRow(${user.id})">
            Poista
          </button>
        </td>
      </tr>
    `,
    )
    .join("");

  userDisplay.innerHTML += `<tbody>${rows}</tbody>`;
};

const removeRow = async (id) => {
  const url = `${API_BASE}/${id}`;

  await fetch(url, { method: "DELETE" });
  await loadPage();
};

const openEdit = (id) => {
  const user = usersCache.find((u) => Number(u.id) === Number(id));
  if (!user) return;

  editIdEl.value = user.id;
  editNimiEl.value = user.nimi;
  editPuhelinEl.value = user.puhelin;

  editArea.style.display = "block";
  editPuhelinEl.focus();
};

btnCancelEdit.addEventListener("click", () => {
  editArea.style.display = "none";
  editIdEl.value = "";
  editNimiEl.value = "";
  editPuhelinEl.value = "";
});

btnSaveEdit.addEventListener("click", async () => {
  const id = editIdEl.value;
  const nimi = editNimiEl.value;
  const puhelin = editPuhelinEl.value;

  if (!id || puhelin.trim() === "") {
    alert("Puhelinnumero ei saa olla tyhjä.");
    return;
  }

  const url = `${API_BASE}/${id}`;

  const updatedUser = {
    id: Number(id),
    nimi,
    puhelin,
  };

  const res = await fetch(url, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(updatedUser),
  });

  if (!res.ok) {
    const msg = await res.text();
    console.error("PUT epäonnistui:", msg);
    alert("Tallennus epäonnistui.");
    return;
  }

  btnCancelEdit.click();
  await loadPage();
});

async function postFormDataAsJson({ url, formData }) {
  const plainFormData = Object.fromEntries(formData.entries());
  const formDataJsonString = JSON.stringify(plainFormData);

  const fetchOptions = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: formDataJsonString,
  };

  const response = await fetch(url, fetchOptions);

  if (!response.ok) {
    const errorMessage = await response.text();
    throw new Error(errorMessage);
  }

  return response.json();
}

async function handleFormSubmit(event) {
  event.preventDefault();

  const form = event.currentTarget;
  const url = form.action;

  try {
    const formData = new FormData(form);
    await postFormDataAsJson({ url, formData });

    form.reset();
    await loadPage();
  } catch (error) {
    console.error("Lisäys epäonnistui:", error);
  }
}

const exampleForm = document.getElementById("puhelintieto_lomake");
exampleForm.addEventListener("submit", handleFormSubmit);
