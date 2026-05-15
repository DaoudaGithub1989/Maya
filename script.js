let students = JSON.parse(localStorage.getItem("maya_students")) || [];
let payments = JSON.parse(localStorage.getItem("maya_payments")) || [];

const loginPage = document.getElementById("loginPage");
const appPage = document.getElementById("appPage");

document.getElementById("loginForm").addEventListener("submit", function(e) {
  e.preventDefault();

  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  if (username === "admin" && password === "1234") {
    loginPage.classList.add("hidden");
    appPage.classList.remove("hidden");
    refreshAll();
  } else {
    alert("Identifiant ou mot de passe incorrect.");
  }
});

function logout() {
  appPage.classList.add("hidden");
  loginPage.classList.remove("hidden");
}

function showSection(sectionId) {
  document.querySelectorAll(".section").forEach(section => section.classList.add("hidden"));
  document.getElementById(sectionId).classList.remove("hidden");

  document.querySelectorAll(".sidebar nav button").forEach(button => button.classList.remove("active"));
  event.target.classList.add("active");

  refreshAll();
}

function saveData() {
  localStorage.setItem("maya_students", JSON.stringify(students));
  localStorage.setItem("maya_payments", JSON.stringify(payments));
}

document.getElementById("studentForm").addEventListener("submit", function(e) {
  e.preventDefault();

  const editIndex = document.getElementById("editIndex").value;

  const student = {
    matricule: document.getElementById("matricule").value.trim(),
    nom: document.getElementById("nom").value.trim(),
    prenom: document.getElementById("prenom").value.trim(),
    sexe: document.getElementById("sexe").value,
    classe: document.getElementById("classe").value,
    statut: document.getElementById("statut").value,
    montantTotal: Number(document.getElementById("montantTotal").value),
    montantPaye: Number(document.getElementById("montantPaye").value),
    telephone: document.getElementById("telephone").value.trim(),
    adresse: document.getElementById("adresse").value.trim()
  };

  if (editIndex === "") {
    const exists = students.some(s => s.matricule === student.matricule);
    if (exists) {
      alert("Ce matricule existe déjà.");
      return;
    }
    students.push(student);
  } else {
    students[editIndex] = student;
    document.getElementById("editIndex").value = "";
  }

  saveData();
  this.reset();
  refreshAll();
});

function displayStudents() {
  const table = document.getElementById("studentTable");
  const search = document.getElementById("searchInput").value.toLowerCase();
  const filter = document.getElementById("filterStatut").value;

  table.innerHTML = "";

  students
    .filter(s => {
      const matchSearch =
        s.matricule.toLowerCase().includes(search) ||
        s.nom.toLowerCase().includes(search) ||
        s.prenom.toLowerCase().includes(search) ||
        s.classe.toLowerCase().includes(search);

      const matchFilter = filter === "" || s.statut === filter;
      return matchSearch && matchFilter;
    })
    .forEach((student, index) => {
      const reste = student.montantTotal - student.montantPaye;

      table.innerHTML += `
        <tr>
          <td>${student.matricule}</td>
          <td>${student.nom}</td>
          <td>${student.prenom}</td>
          <td>${student.classe}</td>
          <td class="${student.statut === "Affecté" ? "badge-green" : "badge-red"}">${student.statut}</td>
          <td>${student.montantTotal.toLocaleString()} FCFA</td>
          <td>${student.montantPaye.toLocaleString()} FCFA</td>
          <td>${reste.toLocaleString()} FCFA</td>
          <td>
            <button class="action-btn edit" onclick="editStudent(${index})">Modifier</button>
            <button class="action-btn delete" onclick="deleteStudent(${index})">Supprimer</button>
          </td>
        </tr>
      `;
    });
}

function editStudent(index) {
  const s = students[index];

  document.getElementById("editIndex").value = index;
  document.getElementById("matricule").value = s.matricule;
  document.getElementById("nom").value = s.nom;
  document.getElementById("prenom").value = s.prenom;
  document.getElementById("sexe").value = s.sexe;
  document.getElementById("classe").value = s.classe;
  document.getElementById("statut").value = s.statut;
  document.getElementById("montantTotal").value = s.montantTotal;
  document.getElementById("montantPaye").value = s.montantPaye;
  document.getElementById("telephone").value = s.telephone;
  document.getElementById("adresse").value = s.adresse;

  showSection("students");
}

function deleteStudent(index) {
  if (confirm("Voulez-vous vraiment supprimer cet élève ?")) {
    students.splice(index, 1);
    saveData();
    refreshAll();
  }
}

document.getElementById("paymentForm").addEventListener("submit", function(e) {
  e.preventDefault();

  const matricule = document.getElementById("paymentMatricule").value.trim();
  const amount = Number(document.getElementById("paymentAmount").value);
  const reason = document.getElementById("paymentReason").value;

  const student = students.find(s => s.matricule === matricule);

  if (!student) {
    alert("Aucun élève trouvé avec ce matricule.");
    return;
  }

  student.montantPaye += amount;

  payments.push({
    date: new Date().toLocaleString("fr-FR"),
    matricule,
    studentName: student.nom + " " + student.prenom,
    amount,
    reason
  });

  saveData();
  this.reset();
  refreshAll();
  alert("Paiement ajouté avec succès.");
});

function displayPayments() {
  const table = document.getElementById("paymentTable");
  table.innerHTML = "";

  payments.slice().reverse().forEach(payment => {
    table.innerHTML += `
      <tr>
        <td>${payment.date}</td>
        <td>${payment.matricule}</td>
        <td>${payment.studentName}</td>
        <td>${payment.amount.toLocaleString()} FCFA</td>
        <td>${payment.reason}</td>
      </tr>
    `;
  });
}

function updateDashboard() {
  const totalStudents = students.length;
  const totalAffected = students.filter(s => s.statut === "Affecté").length;
  const totalNonAffected = students.filter(s => s.statut === "Non-affecté").length;
  const totalPaid = students.reduce((sum, s) => sum + s.montantPaye, 0);
  const totalDue = students.reduce((sum, s) => sum + s.montantTotal, 0);
  const totalRemaining = totalDue - totalPaid;

  document.getElementById("totalStudents").textContent = totalStudents;
  document.getElementById("totalAffected").textContent = totalAffected;
  document.getElementById("totalNonAffected").textContent = totalNonAffected;
  document.getElementById("totalPaid").textContent = totalPaid.toLocaleString() + " FCFA";
  document.getElementById("totalRemaining").textContent = totalRemaining.toLocaleString() + " FCFA";
}

function generateReceipt() {
  const matricule = document.getElementById("receiptMatricule").value.trim();
  const student = students.find(s => s.matricule === matricule);

  if (!student) {
    alert("Aucun élève trouvé.");
    return;
  }

  const reste = student.montantTotal - student.montantPaye;

  document.getElementById("receiptBox").innerHTML = `
    <h2>MAYA.Dagnogo</h2>
    <h3>Reçu de paiement scolaire</h3>
    <p><strong>Date :</strong> ${new Date().toLocaleString("fr-FR")}</p>
    <hr>
    <p><strong>Matricule :</strong> ${student.matricule}</p>
    <p><strong>Nom et prénom :</strong> ${student.nom} ${student.prenom}</p>
    <p><strong>Classe :</strong> ${student.classe}</p>
    <p><strong>Statut :</strong> ${student.statut}</p>
    <p><strong>Montant total :</strong> ${student.montantTotal.toLocaleString()} FCFA</p>
    <p><strong>Montant payé :</strong> ${student.montantPaye.toLocaleString()} FCFA</p>
    <p><strong>Reste à payer :</strong> ${reste.toLocaleString()} FCFA</p>
    <hr>
    <p><strong>Signature de l'économe :</strong> __________________________</p>
  `;
}

function exportJSON() {
  const data = {
    students,
    payments,
    exportedAt: new Date().toISOString()
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  downloadFile(blob, "maya_dagnogo_sauvegarde.json");
}

function exportCSV() {
  let csv = "Matricule,Nom,Prenom,Sexe,Classe,Statut,Montant Total,Montant Paye,Reste,Telephone,Adresse\n";

  students.forEach(s => {
    const reste = s.montantTotal - s.montantPaye;
    csv += `${s.matricule},${s.nom},${s.prenom},${s.sexe},${s.classe},${s.statut},${s.montantTotal},${s.montantPaye},${reste},${s.telephone},${s.adresse}\n`;
  });

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  downloadFile(blob, "maya_dagnogo_eleves.csv");
}

function downloadFile(blob, filename) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
}

document.getElementById("importJSON").addEventListener("change", function() {
  const file = this.files[0];

  if (!file) return;

  const reader = new FileReader();

  reader.onload = function(e) {
    try {
      const data = JSON.parse(e.target.result);
      students = data.students || [];
      payments = data.payments || [];
      saveData();
      refreshAll();
      alert("Importation réussie.");
    } catch {
      alert("Fichier invalide.");
    }
  };

  reader.readAsText(file);
});

document.getElementById("searchInput").addEventListener("input", displayStudents);
document.getElementById("filterStatut").addEventListener("change", displayStudents);

function refreshAll() {
  displayStudents();
  displayPayments();
  updateDashboard();
}

refreshAll();
