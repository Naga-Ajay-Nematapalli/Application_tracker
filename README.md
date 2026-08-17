# 🎓 Placement Companion – Job Application Tracker

> A full-stack web application designed to help students organize, track, and analyze their job and internship applications throughout placement season.

![Placement Companion](https://img.shields.io/badge/Frontend-React.js%20%7C%20Axios-blue)
![Placement Companion Backend](https://img.shields.io/badge/Backend-Spring%20Boot%203%20%7C%20MySQL-green)

---

## 🌟 Key Features

* **Visual Kanban Pipeline**: Drag & drop or 1-click status transitions across 5 pipeline stages:
  * 🟦 **Applied**: Submitted applications.
  * 🟪 **Shortlisted**: Passed initial screening / OA.
  * 🟨 **Interview**: Active interview schedules with date & time reminders.
  * 🟩 **Selected**: Secured job offer letters & stipend details.
  * 🟥 **Rejected**: Archived with feedback notes for future interview prep.
* **Full CRUD Operations**: Add new job opportunities, edit details, update status, and remove old applications.
* **Interactive Views**:
  * **Kanban Pipeline**: Board view organized by application lifecycle.
  * **List View**: Structured table view with sorting and direct action buttons.
  * **Analytics Dashboard**: Offer conversion rates, company response rates, and application breakdown charts.
* **Spring Boot REST API Integration**: Built-in Axios client configured to sync with `@RestController` backend endpoints (`http://localhost:8080/api/applications`).
* **Dual Persistence Mode**:
  * **Spring Boot + MySQL Mode**: Connects live to Spring Data JPA backend.
  * **LocalStorage Demo Mode**: Pre-loaded with realistic sample data for instant standalone usage in any web browser without server dependencies.
* **Data Export**: Export your application history to CSV files.

---

## 📁 Repository Structure

```
e:/New_Project/
├── index.html                 # Main SPA entry point (Open in any web browser!)
├── css/
│   └── styles.css             # Glassmorphism, design tokens, status badges
├── js/
│   ├── app.js                 # Complete React SPA logic & Axios REST API handlers
│   └── mockData.js            # Initial sample application dataset
├── src/                       # Modular React Source Code
│   └── services/
│       └── apiService.js      # Axios client module with endpoints
└── backend/                   # Complete Spring Boot + Spring Data JPA Backend
    ├── pom.xml                # Maven configuration
    ├── schema.sql             # MySQL Database DDL & Seed Data
    ├── application.properties # Spring Boot & MySQL connection settings
    └── src/main/java/com/placement/companion/
        ├── PlacementCompanionApplication.java
        ├── model/Application.java
        ├── repository/ApplicationRepository.java
        ├── service/ApplicationService.java
        └── controller/ApplicationController.java
```

---

## 🚀 Getting Started

### 1. Frontend (Web Browser)
Simply double-click or open [index.html](file:///e:/New_Project/index.html) in your browser! The application will automatically boot in interactive **LocalStorage Demo Mode** with pre-configured student applications.

### 2. Spring Boot Backend & MySQL Setup

1. **MySQL Database**:
   Create the database and seed tables using `backend/schema.sql`:
   ```sql
   CREATE DATABASE placement_db;
   ```

2. **Run Spring Boot**:
   Navigate to the `backend` directory and run:
   ```bash
   cd backend
   mvn spring-boot:run
   ```
   The REST API service will start on `http://localhost:8080/api/applications`.

3. **Toggle API Mode**:
   In the top-right header of the web application, click the **"Demo Mode" / "API Connected"** toggle to connect live to your Spring Boot REST API!

---

## 🔌 REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/applications` | Retrieve all job applications |
| `GET` | `/api/applications/{id}` | Get application details by ID |
| `POST` | `/api/applications` | Create a new job application |
| `PUT` | `/api/applications/{id}` | Update existing application |
| `PATCH` | `/api/applications/{id}/status` | Update application status (`Applied`, `Shortlisted`, `Interview`, `Selected`, `Rejected`) |
| `DELETE` | `/api/applications/{id}` | Delete application record |

---

## 🛠️ Tech Stack

* **Frontend**: React.js 18, JavaScript, Tailwind CSS, Lucide Icons, Axios
* **Backend**: Java 17, Spring Boot 3, Spring Data JPA, Hibernate
* **Database**: MySQL 8.0
