# **WORK CLEAN** CLIENT

> **Work Clean Client** es la interfaz de usuario de la plataforma Work Clean. Una aplicación moderna, intuitiva y responsive diseñada para conectar a trabajadores con clientes de forma sencilla.

[![License: MIT](https://img.shields.io/badge/LICENSE-MIT-6e56cf?style=for-the-badge&labelColor=4c3a9c)](#)
[![React](https://img.shields.io/badge/React_19-61DAFB?style=for-the-badge&logo=react&logoColor=black&labelColor=white)](#)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white&labelColor=1a1a1a)](#)
[![Bootstrap](https://img.shields.io/badge/Bootstrap_5-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white&labelColor=1a1a1a)](#)

[![Leaflet](https://img.shields.io/badge/Leaflet-199903?style=for-the-badge&logo=leaflet&logoColor=white&labelColor=1a1a1a)](#)
[![MapTiler](https://img.shields.io/badge/MapTiler-4285F4?style=for-the-badge&logo=maptiler&logoColor=white&labelColor=1a1a1a)](#)
[![PNPM](https://img.shields.io/badge/PNPM-CB3837?style=for-the-badge&logo=pnpm&logoColor=white&labelColor=1a1a1a)](#)

Esta aplicación permite a los usuarios buscar servicios, gestionar sus solicitudes y realizar pagos, todo integrado con mapas en tiempo real y una experiencia de usuario fluida.

---

### Stack tecnológico

La aplicación está construida utilizando las herramientas más modernas del ecosistema de React para garantizar velocidad y mantenibilidad.

*   **Core**: React 19 y Vite como herramienta de construcción.
*   **Estilos**: Bootstrap 5 y React Bootstrap para un diseño responsive.
*   **Mapas**: Leaflet y MapTiler para geolocalización y visualización de servicios.
*   **Enrutado**: React Router Dom para una navegación SPA eficiente.
*   **Internacionalización**: i18next para soporte multi-idioma.
*   **Iconos**: React Icons para una interfaz visualmente rica.

---

### Configuración local

**Requisitos**: Asegúrate de tener instalados Node.js y pnpm en tu máquina.

1.  **Instalación de dependencias**
    ```bash
    pnpm install
    ```

2.  **Variables de entorno**
    Copia el archivo de ejemplo y configura la URL de la API y las llaves de servicios necesarias.
    ```bash
    cp env.example .env
    ```

---

### Ejecución

**Modo Desarrollo**
Inicia el servidor local con Hot Module Replacement (HMR).
```bash
pnpm dev
```

**Construcción para Producción**
Genera los archivos optimizados y listos para despliegue en la carpeta `dist`.
```bash
pnpm build
```

---

### Referencia de comandos

| Comando | Descripción |
| :--- | :--- |
| `pnpm dev` | Inicia el servidor de desarrollo en http://localhost:5173 |
| `pnpm build` | Compila la aplicación para producción |
| `pnpm lint` | Ejecuta el linter para verificar la calidad del código |
| `pnpm preview` | Previsualiza la compilación de producción localmente |

---

### Arquitectura del proyecto

*   `src/components/`: Componentes reutilizables de la interfaz de usuario.
*   `src/pages/`: Vistas principales de la aplicación.
*   `src/layouts/`: Estructuras de página compartidas.
*   `src/services/`: Capa de servicios para comunicación con la API.
*   `src/hooks/`: Hooks personalizados para lógica reutilizable.
*   `src/router/`: Configuración de rutas de la aplicación.
*   `src/translate/`: Archivos de traducción y configuración de i18next.
*   `src/assets/`: Recursos estáticos como imágenes y estilos globales.
