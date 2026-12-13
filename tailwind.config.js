/** @type {import('tailwindcss').Config} */

// Landing oscura de Syncroniza.
//
// El fondo y las superficies salen de la paleta cerrada de la skill de landing
// (#000, #181818, #1F1F1F, #272727, #313131): el 4D es el protagonista y el
// negro puro es lo único que no compite con sus colores. Los videos se graban
// con el fondo del visor en #000 para fundirse con la página sin borde.
//
// Los azules son los del isotipo (muestreados pixel a pixel en la versión
// anterior) y los colores de ciclo son los MISMOS que pinta el visor 4D
// (gantt.ts / ciclos.ts): un chip rojo en la página es el ciclo rojo del video.
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Tema claro de la landing nueva (13-dic-2026, Matías: «claro y
        // profesional»). Tinta casi negra con un toque azul, grises fríos y el
        // azul del isotipo como acento; las tomas del producto van en marcos.
        tinta: { DEFAULT: "#0B1220", 2: "#344054", 3: "#5B6576", 4: "#8A94A6" },
        linea: "#E4E7EC",
        niebla: "#F5F7FA",
        marca: { DEFAULT: "#1B3F8F", hover: "#15336F", suave: "#EAF1FB" },
        // Noche (13-dic-2026, segunda vuelta): con el héroe de cine y las bandas
        // oscuras, las islas claras partían la página en dos sitios. Toda la
        // landing va de noche; los grises de texto mantienen contraste AA.
        noche: { DEFAULT: "#0A0F1A", 2: "#0E1524", 3: "#141C2E" },
        bruma: { DEFAULT: "#C5CDDA", 2: "#8F9AAE", 3: "#66718A" },
        cielo: "#7AA7F5",
        negro: "#000000",
        carbon: "#181818",
        grafito: "#1F1F1F",
        humo: "#272727",
        ceniza: "#313131",
        texto: {
          DEFAULT: "#FFFFFF",
          2: "#C8C8C8",
          3: "#9B9B9B",
          4: "#6E6E6E",
        },
        iso: {
          navy: "#20366F",
          mid: "#0C699D",
          sky: "#37B6FF",
        },
        ciclo: {
          rojo: "#E53E3E",
          amarillo: "#ECC94B",
          azul: "#4299E1",
          verde: "#48BB78",
          naranjo: "#ED8936",
          morado: "#9F7AEA",
          rosado: "#F687B3",
          turquesa: "#81E6D9",
        },
      },
      fontFamily: {
        sans: ['"Geist Variable"', "system-ui", "sans-serif"],
        mono: ['"Geist Mono Variable"', "ui-monospace", "monospace"],
      },
      transitionTimingFunction: {
        // La curva de la skill: masa y resorte, no la ease de fábrica.
        fluido: "cubic-bezier(0.32, 0.72, 0, 1)",
      },
      transitionDuration: {
        800: "800ms",
        900: "900ms",
        1200: "1200ms",
      },
    },
  },
  plugins: [],
};
