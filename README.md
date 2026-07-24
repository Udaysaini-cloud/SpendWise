# SpendWise — Personal Expense Tracker 💳

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Bootstrap 5](https://img.shields.io/badge/Bootstrap_5-7952B3?style=flat&logo=bootstrap&logoColor=white)](https://getbootstrap.com/)
[![Chart.js](https://img.shields.io/badge/Chart.js-FF6384?style=flat&logo=chartdotjs&logoColor=white)](https://www.chartjs.org/)

**SpendWise** is a modern, responsive, and privacy-first Personal Expense Tracker web application built using Vanilla JavaScript, HTML5, CSS3, and Bootstrap 5. It empowers users to easily monitor spending, visualize category breakdowns, track monthly budgets, and export financial reports.

---

## ✨ Features & Key Highlights

- **📊 Visual Dashboard**: Summary cards for Total Spent, Monthly Budget, Remaining Balance, and Expense Counts with intuitive progress indicators.
- **📈 Interactive Analytics Charts**:
  - **Category Breakdown**: Doughnut chart rendering spending distributions across categories.
  - **Spending Trend**: Bar chart showcasing dynamic spending metrics.
- **💡 Real-Time Currency Conversion**: Switch dynamically between **USD ($)**, **EUR (€)**, **GBP (£)**, and **INR (₹)**.
- **🌗 Dark / Light Mode Support**: Seamless toggle with persistent user theme preferences via `localStorage`.
- **🎯 Dynamic Monthly Budget Tracking**: Set customized budgets with visual progress warnings (Safe, Warning >80%, Danger >100%).
- **🔍 Advanced Search & Multi-Filter**: Search by title, filter by category, or sort expenses chronologically or by amount.
- **📄 Data Export & Backup**: Export transaction histories seamlessly to **CSV** or **JSON**, and import saved data backups.
- **📱 Fully Responsive Design**: Mobile-friendly glassmorphism layout tailored for Mobile, Tablet, and Desktop displays.
- **🔒 Privacy-Focused & Offline First**: All financial data remains encrypted locally inside your browser (`localStorage`) with no cloud tracking.

---

## 🖼️ Application Screenshots & UI Showcase

### 1. Desktop Dashboard (Dark Mode & Light Mode)
| Dark Mode View | Light Mode View |
| :---: | :---: |
| ![Desktop Dark Mode](screenshots/01_desktop_dark_with_data.png) | ![Desktop Light Mode](screenshots/02_desktop_light_with_data.png) |

---

### 2. Multi-Currency Support & Modals
| Multi-Currency View (INR ₹) | Set Budget Modal |
| :---: | :---: |
| ![Currency INR](screenshots/03_currency_inr.png) | ![Set Budget Modal](screenshots/05_budget_modal.png) |

---

### 3. Mobile Responsive View
| Mobile Header & Summary | Mobile Transaction Table |
| :---: | :---: |
| ![Mobile Header](screenshots/07_mobile_dark_top.png) | ![Mobile Table](screenshots/08_mobile_dark_table.png) |

---

## 🛠️ Tech Stack & Dependencies

- **Frontend Core**: HTML5, CSS3 (Custom Glassmorphism Design System), JavaScript (ES6+)
- **UI Framework**: [Bootstrap 5.3.3](https://getbootstrap.com/)
- **Charts & Data Visualization**: [Chart.js v4](https://www.chartjs.org/)
- **Icons**: [Lucide Icons](https://lucide.dev/)
- **Storage**: Browser `localStorage` API

---

## 📁 Project Directory Structure

```text
SpendWise/
├── index.html        # Main HTML layout & application structure
├── index.css         # Custom styling, dark/light themes & glassmorphism system
├── app.js            # Main application logic, state management & UI controllers
├── README.md         # Comprehensive project documentation
└── screenshots/      # High-resolution screenshots showcasing UI components
    ├── 01_desktop_dark_with_data.png
    ├── 02_desktop_light_with_data.png
    ├── 03_currency_inr.png
    ├── 04_currency_eur.png
    ├── 05_budget_modal.png
    ├── 06_edit_modal.png
    ├── 07_mobile_dark_top.png
    ├── 08_mobile_dark_table.png
    └── 09_mobile_light_top.png
```

---

## 🚀 Quick Start & Installation

No complex server environment or build step is required!

1. **Clone the Repository**:
   ```bash
   git clone https://github.com/Udaysaini-cloud/SpendWise.git
   cd SpendWise
   ```

2. **Open in Browser**:
   - Double-click `index.html` to open directly in your web browser.
   - Or serve using any static web server (e.g. Live Server extension in VS Code or `npx serve .`).

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for details.
