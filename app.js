import { auth, database, storage } from "./firebase.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

import {
  ref, set, push, onValue, remove
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js";

let usuarioAtual = null;
let tipoUsuario = null;

// Navegação
window.showScreen = (id) => {
  document.querySelectorAll(".screen").forEach(s => s.classList.add("hidden"));
  document.getElementById(id).classList.remove("hidden");
};

// Cadastro
window.cadastrar = async () => {
  const tipo = tipoUsuario = document.getElementById("tipoUsuario").value;
  const codigo = document.getElementById("codigo").value;

  if (tipo === "gestor" && codigo !== "IEMA") {
    alert("Código de gestor inválido");
    return;
  }

  const email = document.getElementById("email").value;
  const senha = document.getElementById("senha").value;

  const cred = await createUserWithEmailAndPassword(auth, email, senha);
  await set(ref(database, "usuarios/" + cred.user.uid), {
    email, tipo
  });
};

// Login
window.login = async () => {
  await signInWithEmailAndPassword(
    auth,
    loginEmail.value,
    loginSenha.value
  );
};

// Sessão
onAuthStateChanged(auth, user => {
  if (user) {
    usuarioAtual = user;
    document.getElementById("menu").classList.remove("hidden");
    showScreen("painel");

    onValue(ref(database, "usuarios/" + user.uid), snap => {
      tipoUsuario = snap.val().tipo;
      if (tipoUsuario !== "gestor") {
        document.getElementById("btnUsuarios").style.display = "none";
      }
    });
  }
});

// Criar turma
window.criarTurma = () => {
  const codigo = codigoTurma.value;
  set(ref(database, "turma"), { codigo });
};

// Listar usuários
onValue(ref(database, "usuarios"), snap => {
  listaUsuarios.innerHTML = "";
  snap.forEach(u => {
    const li = document.createElement("li");
    li.textContent = u.val().email;
    li.onclick = () => remove(ref(database,"usuarios/"+u.key));
    listaUsuarios.appendChild(li);
  });
});

// Logout
window.logout = () => signOut(auth);