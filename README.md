# Admin Panel Dashboard

## 🚀 Getting Started

To run this project locally on your machine, follow these steps:

1.  **Open the Project**: Open the `admin-panel` folder in VS Code.
2.  **Open Terminal**: Press `Ctrl + ~` (tilde) to open the terminal.
3.  **Install Dependencies** (if first time):
    ```bash
    npm install
    ```
4.  **Run Development Server**:
    ```bash
    npm run dev
    ```
5.  **Open in Browser**: Visit [http://localhost:3000](http://localhost:3000)

## 🌐 Offline Usage

-   **Code**: Since the application runs on your local machine (`localhost`), you **can** run and edit the code without an internet connection.
-   **Images**: Currently, the dashboard uses images from Unsplash (external URLs). These images **will not load** if you are offline. To fix this, you would need to download images and save them in the `public/` folder.

## 🛑 Stopping the Server

To stop the server, click in the terminal and press `Ctrl + C`.

## 📁 Project Structure

-   `src/app`: Contains all the pages and routes.
-   `src/components`: Reusable UI components like Sidebar.
-   `src/layouts`: Layout wrappers like AdminLayout.
-   `public`: Static assets (images, icons).

## ✨ Features

-   **Dashboard**: Overview of stats.
-   **News Management**: Create, edit, and delete news articles.
-   **Admin Profile**: meaningful profile/settings dropdown in header.
-   **Responsive Design**: Works on desktop and tablet.
