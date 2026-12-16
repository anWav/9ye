/* ==========================================================
   ABYSS — Desplegables con el estilo de la página
   ----------------------------------------------------------
   AbyssDesplegable.mejorar(raiz) cambia, dentro de raiz:
   - cada <select> por una lista propia (el select se queda
     escondido y sigue guardando el valor del formulario);
   - cada <input list="…"> por sugerencias propias, en lugar
     del cuadro del navegador.
   Se cambia de valor con clic o con el teclado (flechas, Enter,
   Escape). Al elegir se avisa con los eventos input y change del
   select o del campo, así el resto del código no cambia.
   Estilos en css/cuenta.css (sección Desplegables).
   ========================================================== */

window.AbyssDesplegable = (() => {
  "use strict";

  const FLECHA = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;
  let abierto = null; // el que tiene la lista abierta (solo uno a la vez)
  let cuenta = 0;

  function cerrarAbierto() {
    if (abierto) abierto.cerrar();
  }

  // Un clic fuera de la lista la cierra
  document.addEventListener("pointerdown", (e) => {
    if (abierto && !abierto.raiz.contains(e.target)) cerrarAbierto();
  }, true);

  // La lista: una opción por línea; se marca la elegida
  function crearLista(id) {
    const lista = document.createElement("ul");
    lista.className = "opciones__lista";
    lista.id = id;
    lista.setAttribute("role", "listbox");
    lista.hidden = true;
    return lista;
  }

  function opcion(texto, valor, elegida) {
    const li = document.createElement("li");
    li.setAttribute("role", "option");
    li.tabIndex = -1;
    li.dataset.valor = valor;
    li.textContent = texto;
    li.setAttribute("aria-selected", elegida ? "true" : "false");
    return li;
  }

  // Moverse por las opciones con las flechas
  function mover(lista, paso) {
    const items = [...lista.querySelectorAll("li:not([hidden])")];
    if (!items.length) return null;
    const i = items.indexOf(document.activeElement);
    const sig = items[Math.min(items.length - 1, Math.max(0, i + paso))] || items[0];
    sig.focus();
    return sig;
  }

  /* 1. <select> */
  function mejorarSelect(select) {
    const campo = select.closest(".ventana__campo") || select.parentElement;
    const raiz = document.createElement("div");
    raiz.className = "opciones";
    const id = `opciones-${++cuenta}`;
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "opciones__boton";
    boton.setAttribute("aria-haspopup", "listbox");
    boton.setAttribute("aria-expanded", "false");
    boton.setAttribute("aria-controls", id);
    boton.innerHTML = `<span></span>${FLECHA}`;
    const lista = crearLista(id);
    raiz.append(boton, lista);
    select.after(raiz);
    select.classList.add("opciones__nativo");
    select.tabIndex = -1;
    select.setAttribute("aria-hidden", "true");
    select.required = false; // la revisión la hace quien usa el formulario
    campo.classList.add("con-desplegable");

    const pintar = () => {
      const o = select.selectedOptions[0];
      boton.firstElementChild.textContent = o ? o.textContent : "";
      lista.replaceChildren(...[...select.options].map((x) => opcion(x.textContent, x.value, x.selected)));
    };

    const control = {
      raiz,
      abrir() {
        if (abierto && abierto !== control) cerrarAbierto();
        pintar();
        lista.hidden = false;
        raiz.classList.add("abierto");
        boton.setAttribute("aria-expanded", "true");
        abierto = control;
        (lista.querySelector('[aria-selected="true"]') || lista.firstElementChild)?.focus();
      },
      cerrar(volver) {
        lista.hidden = true;
        raiz.classList.remove("abierto");
        boton.setAttribute("aria-expanded", "false");
        if (abierto === control) abierto = null;
        if (volver) boton.focus();
      },
    };

    const elegir = (li) => {
      if (select.value !== li.dataset.valor) {
        select.value = li.dataset.valor;
        select.dispatchEvent(new Event("input", { bubbles: true }));
        select.dispatchEvent(new Event("change", { bubbles: true }));
      }
      pintar();
      control.cerrar(true);
    };

    // Todo el campo abre la lista (como un select), no solo el botón
    campo.addEventListener("click", (e) => {
      // composedPath: la opción elegida ya se redibujó (no está en la lista), pero el clic vino de ahí.
      // El clic que un <label> le pasa al select escondido tampoco cuenta (ya se contó el de verdad).
      if (e.composedPath().includes(lista) || e.target === select) return;
      e.preventDefault();
      if (lista.hidden) control.abrir();
      else control.cerrar(true);
    });
    lista.addEventListener("click", (e) => {
      const li = e.target.closest("li");
      if (li) elegir(li);
    });
    boton.addEventListener("keydown", (e) => {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        control.abrir();
      }
    });
    lista.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        mover(lista, e.key === "ArrowDown" ? 1 : -1);
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (document.activeElement?.matches("li")) elegir(document.activeElement);
      } else if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation(); // que no se cierre la ventana entera
        control.cerrar(true);
      } else if (e.key === "Tab") {
        control.cerrar(false);
      }
    });
    // Si el código cambia el valor (y lo avisa), se actualiza lo que se ve
    select.addEventListener("change", pintar);
    pintar();
  }

  /* 2. <input list="…">: sugerencias mientras se escribe */
  function mejorarSugerencias(input) {
    const datalist = document.getElementById(input.getAttribute("list"));
    if (!datalist) return;
    const valores = [...datalist.options].map((o) => o.value);
    input.removeAttribute("list");
    input.setAttribute("autocomplete", "off");
    const campo = input.closest(".ventana__campo") || input.parentElement;
    const raiz = document.createElement("div");
    raiz.className = "opciones opciones--sugerencias";
    const id = `opciones-${++cuenta}`;
    const lista = crearLista(id);
    raiz.append(lista);
    input.after(raiz);
    input.setAttribute("aria-controls", id);
    campo.classList.add("con-desplegable");
    // Que el input quede dentro del desplegable para que el clic fuera lo cierre bien
    raiz.prepend(input);

    const control = {
      raiz,
      abrir() {
        if (abierto && abierto !== control) cerrarAbierto();
        const q = input.value.trim().toLowerCase();
        // Con el valor ya escrito se muestran todas; si no, las que lo contienen
        const exacto = valores.some((v) => v.toLowerCase() === q);
        lista.replaceChildren(...valores
          .filter((v) => exacto || !q || v.toLowerCase().includes(q))
          .map((v) => opcion(v, v, v.toLowerCase() === q)));
        if (!lista.children.length) return control.cerrar();
        lista.hidden = false;
        raiz.classList.add("abierto");
        abierto = control;
      },
      cerrar() {
        lista.hidden = true;
        raiz.classList.remove("abierto");
        if (abierto === control) abierto = null;
      },
    };
    const elegir = (li) => {
      input.value = li.dataset.valor;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
      control.cerrar();
      input.focus();
    };

    input.addEventListener("focus", control.abrir);
    input.addEventListener("click", control.abrir);
    input.addEventListener("input", (e) => {
      if (e.isTrusted) control.abrir();
    });
    lista.addEventListener("pointerdown", (e) => e.preventDefault()); // no quitar el foco del campo
    lista.addEventListener("click", (e) => {
      const li = e.target.closest("li");
      if (li) elegir(li);
    });
    const teclas = (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (lista.hidden) control.abrir();
        mover(lista, e.key === "ArrowDown" ? 1 : -1);
      } else if (e.key === "Enter" && document.activeElement?.matches(".opciones__lista li")) {
        e.preventDefault();
        elegir(document.activeElement);
      } else if (e.key === "Escape" && !lista.hidden) {
        e.preventDefault();
        e.stopPropagation();
        control.cerrar();
        input.focus();
      } else if (e.key === "Tab") {
        control.cerrar();
      }
    };
    input.addEventListener("keydown", teclas);
    lista.addEventListener("keydown", teclas);
  }

  function mejorar(raiz = document) {
    raiz.querySelectorAll("select:not([multiple]):not(.opciones__nativo)").forEach(mejorarSelect);
    raiz.querySelectorAll("input[list]").forEach(mejorarSugerencias);
  }

  return { mejorar };
})();
