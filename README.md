# IS_Capstone_Frontend

Frontend web application built with **React**, **JavaScript**, **Vite**, and **Node.js**.

## Requirements

- **Node.js 20 LTS** (or **22 LTS**)
- **npm** (included with Node.js)

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```

4. **Open in browser:**
   Visit `http://localhost:5173`.

## Project Structure

```text
src/
├── api/             # Axios client & API service modules
├── components/      # Reusable UI components
├── context/         # React Context / global state
├── hooks/           # Custom React hooks
├── layouts/         # Page layouts (MainLayout, AuthLayout...)
├── pages/           # Route pages
├── utils/           # Helper functions
├── App.jsx          # Root component & routing
├── main.jsx         # Application entry point
└── index.css        # Global styles
```
