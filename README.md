# 🩸 Blood Donor Connect

![Angular](https://img.shields.io/badge/Angular-DD0031?style=for-the-badge&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Java](https://img.shields.io/badge/Java-17-orange?style=for-the-badge&logo=openjdk&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Bootstrap](https://img.shields.io/badge/Bootstrap-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white)
![Apache Tomcat](https://img.shields.io/badge/Apache_Tomcat-9-F8DC75?style=for-the-badge&logo=apachetomcat&logoColor=black)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Railway](https://img.shields.io/badge/Railway-131415?style=for-the-badge&logo=railway&logoColor=white)
![Neon](https://img.shields.io/badge/Neon-PostgreSQL-00E599?style=for-the-badge)

Blood Donor Connect is a full-stack web application designed to connect voluntary blood donors with individuals in need of blood. The platform simplifies donor discovery, blood request management, and communication while providing privacy controls for donors.

---

## 🌐 Live Website

[![Live Demo](https://img.shields.io/badge/Live_Demo-Launch_Blood_Donor_Connect-DC3545?style=for-the-badge&logo=googlechrome&logoColor=white)](https://blooddonorconnect-frontend-production.up.railway.app)

[Visit Blood Donor Connect](https://blooddonorconnect-frontend-production.up.railway.app)

---

## 📌 Project Overview

Blood Donor Connect aims to bridge the gap between blood donors and recipients through a user-friendly, responsive, and privacy-focused platform.

Users can register as donors, search for available donors based on blood group and location, send blood requests, and manage their donation availability.

---

## ✨ Key Features

### 👤 User Authentication and Profile

- User registration and authentication
- Personalized donor dashboard
- Donor profile management
- Donor availability ON/OFF control
- Contact sharing privacy control

### 🔍 Donor Search

- Blood group-based donor search
- Location-based donor search
- Indian city autocomplete suggestions
- Location-based search assistance
- Discovery of available blood donors

### 🩸 Blood Request Management

- Send and receive blood requests
- Accept or reject blood requests
- Request-specific contact sharing permissions
- Donor-controlled communication

### 🚑 Emergency Blood Support

- Emergency blood support directory
- Blood support organization information

### 🛡️ Help and Privacy

- Frequently Asked Questions
- Privacy and Security information
- Report an Issue
- Contact Us

### 🎨 User Interface

- Responsive desktop and mobile interface
- User-friendly navigation
- Blood donation-themed design
- Interactive donor dashboard

---

## 🛠️ Technology Stack

### Frontend

![Angular](https://img.shields.io/badge/Angular-DD0031?style=for-the-badge&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![Bootstrap](https://img.shields.io/badge/Bootstrap-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white)
![Bootstrap Icons](https://img.shields.io/badge/Bootstrap_Icons-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white)

### Backend

![Java](https://img.shields.io/badge/Java-17-orange?style=for-the-badge&logo=openjdk&logoColor=white)
![Java Servlets](https://img.shields.io/badge/Java_Servlets-Backend-E76F00?style=for-the-badge)
![JDBC](https://img.shields.io/badge/JDBC-Database_Connectivity-007396?style=for-the-badge)
![REST APIs](https://img.shields.io/badge/REST_Style_HTTP_APIs-02569B?style=for-the-badge)
![Apache Tomcat](https://img.shields.io/badge/Apache_Tomcat-9-F8DC75?style=for-the-badge&logo=apachetomcat&logoColor=black)

### Database

![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Neon](https://img.shields.io/badge/Neon-Cloud_PostgreSQL-00E599?style=for-the-badge)

### Security and Authentication

![PBKDF2](https://img.shields.io/badge/PBKDF2-Password_Hashing-2E7D32?style=for-the-badge)
![Session Authentication](https://img.shields.io/badge/Session_Based-Authentication-1565C0?style=for-the-badge)
![Prepared Statements](https://img.shields.io/badge/Prepared_Statements-SQL-6A1B9A?style=for-the-badge)

### Development Tools

![VS Code](https://img.shields.io/badge/Visual_Studio_Code-007ACC?style=for-the-badge)
![Eclipse IDE](https://img.shields.io/badge/Eclipse_IDE-2C2255?style=for-the-badge&logo=eclipseide&logoColor=white)
![pgAdmin](https://img.shields.io/badge/pgAdmin-336791?style=for-the-badge&logo=postgresql&logoColor=white)
![Postman](https://img.shields.io/badge/Postman-FF6C37?style=for-the-badge&logo=postman&logoColor=white)
![Git](https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white)
![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)
![npm](https://img.shields.io/badge/npm-CB3837?style=for-the-badge&logo=npm&logoColor=white)
![Angular CLI](https://img.shields.io/badge/Angular_CLI-DD0031?style=for-the-badge&logo=angular&logoColor=white)

### Deployment and Hosting

![Railway](https://img.shields.io/badge/Railway-Frontend_and_Backend-131415?style=for-the-badge&logo=railway&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Nginx](https://img.shields.io/badge/Nginx-009639?style=for-the-badge&logo=nginx&logoColor=white)
![Neon](https://img.shields.io/badge/Neon-Cloud_Database-00E599?style=for-the-badge)

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[User Browser] --> B[Angular Frontend]
    B --> C[Nginx Reverse Proxy]
    C --> D[Apache Tomcat]
    D --> E[Java Servlet Backend]
    E --> F[JDBC]
    F --> G[(Neon PostgreSQL Database)]
```

### Architecture Overview

- Angular provides the interactive frontend.
- TypeScript handles frontend application logic.
- Bootstrap supports responsive user interface development.
- Nginx serves the frontend and forwards API requests.
- Apache Tomcat hosts the Java Servlet backend.
- Java Servlets process application requests and business logic.
- JDBC manages database connectivity.
- Neon PostgreSQL stores donor information, blood requests, and application data.

---

## 📂 Project Structure

```text
BloodDonorConnect/
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── angular.json
│   ├── package.json
│   ├── Dockerfile
│   └── nginx.conf
│
├── backend/
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       └── webapp/
│   └── Dockerfile
│
├── database/
│   └── schema.sql
│
├── .gitignore
└── README.md
```

---

## 🗄️ Database Design

The application uses PostgreSQL to manage donor information, blood requests, emergency support organizations, user enquiries, and issue reports.

| Table | Description |
|---|---|
| donors | Stores registered donor information and preferences |
| blood_requests | Manages blood requests and their status |
| blood_support_organizations | Stores blood support organization details |
| contact_messages | Stores user enquiries and feedback |
| issue_reports | Stores reported issues |

---

## 🔐 Security and Privacy Features

- Password hashing using PBKDF2
- Session-based authentication
- Protected backend endpoints
- Prepared SQL statements
- Server-side input validation
- Origin-based request validation
- Environment-based database configuration
- Donor-controlled contact sharing
- Request-specific contact permissions

---

## ⚙️ How It Works

1. Users create an account and log in.
2. Donors manage their profiles and availability.
3. Users search for donors using blood group and city.
4. Users send blood requests to available donors.
5. Donors accept or reject incoming requests.
6. Contact information is shared according to donor permissions.

---

## 🚀 Local Setup

### Prerequisites

Make sure the following software is installed:

- Node.js and npm
- Angular CLI
- Java JDK 17
- Apache Tomcat 9
- PostgreSQL
- PostgreSQL JDBC Driver
- Eclipse IDE
- Visual Studio Code
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/lakshitharongala/BloodDonorConnect.git
cd BloodDonorConnect
```

### Step 2: Frontend Setup

Navigate to the frontend directory:

```bash
cd frontend
npm install
npm start
```

Frontend URL:

```text
http://localhost:4200
```

### Step 3: Backend Setup

1. Import the backend project into Eclipse.
2. Configure Apache Tomcat.
3. Configure the PostgreSQL database.
4. Import the database schema.
5. Set the required environment variables.
6. Deploy the application to Tomcat.

### Step 4: Environment Variables

Configure the following environment variables:

```env
DB_URL=your_database_jdbc_url
DB_USER=your_database_username
DB_PASSWORD=your_database_password
FRONTEND_ORIGIN=http://localhost:4200
```

| Variable | Purpose |
|---|---|
| DB_URL | PostgreSQL JDBC connection URL |
| DB_USER | Database username |
| DB_PASSWORD | Database password |
| FRONTEND_ORIGIN | Allowed frontend origin |

Never commit actual database credentials or sensitive configuration values to GitHub.

---

## ☁️ Cloud Deployment

The Angular frontend and Java Servlet backend are deployed as separate Railway services using Docker.

The frontend uses Nginx to serve the Angular application and forward API requests to the backend.

Neon PostgreSQL provides cloud-based database storage.

| Component | Platform | Technology |
|---|---|---|
| Frontend | Railway | Angular, Docker, Nginx |
| Backend | Railway | Java Servlets, Apache Tomcat, Docker |
| Database | Neon | PostgreSQL |
| Version Control | GitHub | Git |

### Deployment Architecture

```mermaid
flowchart LR
    A[GitHub Repository] --> B[Railway Frontend]
    A --> C[Railway Backend]
    D[User Browser] --> B
    B -->|Nginx Reverse Proxy| C
    C -->|JDBC| E[(Neon PostgreSQL)]
```

---

## 📈 Learning Outcomes

This project demonstrates practical experience in:

- Full-stack application development
- Angular component-based architecture
- TypeScript application development
- Java Servlet development
- JDBC database connectivity
- Frontend and backend API integration
- Relational database design
- PostgreSQL database management
- Authentication and session management
- Privacy-focused application development
- Responsive web design
- Docker-based cloud deployment
- Nginx reverse proxy configuration
- Git and GitHub version control

---

## 🎯 Project Objective

The objective of Blood Donor Connect is to simplify communication between voluntary blood donors and individuals seeking blood through a centralized platform that supports donor discovery, blood request management, and donor-controlled privacy.

---

## ⚠️ Disclaimer

Blood Donor Connect is a portfolio project designed to facilitate communication between voluntary blood donors and individuals seeking blood.

The platform does not guarantee blood availability, donor eligibility, or emergency assistance. Users should contact qualified healthcare professionals and authorized medical facilities for medical emergencies.

---

## 👩‍💻 Developer

**Lakshitha Rongala**

Java Full Stack Developer | Software Development Enthusiast

[![GitHub](https://img.shields.io/badge/GitHub-Lakshitha_Rongala-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/lakshitharongala)

[![Live Website](https://img.shields.io/badge/Live_Website-Blood_Donor_Connect-DC3545?style=for-the-badge)](https://blooddonorconnect-frontend-production.up.railway.app)

---

## ⭐ Support

If you find this project useful, consider giving the repository a star.

---

### ❤️ Every Drop. A New Hope.

Your donation could be someone's tomorrow.
