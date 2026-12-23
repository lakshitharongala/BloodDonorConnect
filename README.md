
# 🩸 Blood Donor Connect

Blood Donor Connect is a full-stack web application designed to connect voluntary blood donors with individuals in need of blood. The platform simplifies donor discovery, blood request management, and communication while providing privacy controls for donors.

## 🌐 Live Website

[Visit Blood Donor Connect](https://blooddonorconnect-frontend-production.up.railway.app)

## 📌 Project Overview

Blood Donor Connect aims to bridge the gap between blood donors and recipients through a user-friendly, responsive, and privacy-focused platform.

Users can register as donors, search for available donors based on blood group and location, send blood requests, and manage their donation availability.

## ✨ Key Features

- User registration and authentication
- Personalized donor dashboard
- Donor profile management
- Donor availability ON/OFF control
- Contact sharing privacy control
- Blood group and location-based donor search
- Indian city autocomplete suggestions
- Location-based search assistance
- Send and receive blood requests
- Accept or reject blood requests
- Request-specific contact sharing permissions
- Emergency blood support directory
- Frequently Asked Questions
- Privacy and Security information
- Report an Issue
- Contact Us
- Responsive desktop and mobile interface

## 🛠️ Technology Stack

### Frontend

- Angular
- TypeScript
- HTML5
- CSS3
- Bootstrap
- Bootstrap Icons

### Backend

- Java
- Java Servlets
- JDBC
- REST-style HTTP APIs
- Apache Tomcat

### Database

- PostgreSQL
- Neon Cloud PostgreSQL

### Deployment

- Railway
- Docker
- Nginx

### Development Tools

- Visual Studio Code
- Eclipse IDE
- pgAdmin
- Postman
- Git
- GitHub

## 🏗️ System Architecture

```text
User / Web Browser
        |
        v
Angular Frontend
        |
        v
Nginx Reverse Proxy
        |
        v
Java Servlet Backend
        |
        v
JDBC
        |
        v
Neon PostgreSQL Database
```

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

## 🗄️ Database Design

The application uses PostgreSQL to manage the following tables:

| Table | Description |
|---|---|
| donors | Stores registered donor information and preferences |
| blood_requests | Manages blood requests and their status |
| blood_support_organizations | Stores blood support organization details |
| contact_messages | Stores user enquiries and feedback |
| issue_reports | Stores reported issues |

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

## ⚙️ How It Works

1. Users create an account and log in.
2. Donors manage their profiles and availability.
3. Users search for donors using blood group and city.
4. Users send blood requests to available donors.
5. Donors accept or reject incoming requests.
6. Contact information is shared according to donor permissions.

## 🚀 Local Setup

### Prerequisites

- Node.js and npm
- Angular CLI
- Java JDK 17
- Apache Tomcat 9
- PostgreSQL
- PostgreSQL JDBC Driver

### Clone the Repository

```bash
git clone https://github.com/lakshitharongala/BloodDonorConnect.git
cd BloodDonorConnect
```

### Frontend Setup

```bash
cd frontend
npm install
npm start
```

Frontend URL:

```text
http://localhost:4200
```

### Backend Setup

1. Import the backend project into Eclipse.
2. Configure Apache Tomcat.
3. Configure the PostgreSQL database.
4. Import the database schema.
5. Set the required environment variables.
6. Deploy the application to Tomcat.

### Environment Variables

```text
DB_URL=your_database_jdbc_url
DB_USER=your_database_username
DB_PASSWORD=your_database_password
FRONTEND_ORIGIN=http://localhost:4200
```

Never commit actual database credentials to GitHub.

## ☁️ Cloud Deployment

The Angular frontend and Java Servlet backend are deployed as separate Railway services using Docker.

The frontend uses Nginx to serve the Angular application and forward API requests to the backend.

Neon PostgreSQL provides cloud-based database storage.

## 📈 Learning Outcomes

- Full-stack application development
- Angular component-based architecture
- Java Servlet development
- Frontend and backend API integration
- Relational database design
- Authentication and session management
- Privacy-focused application development
- Responsive web design
- Docker-based cloud deployment
- Git and GitHub version control

## ⚠️ Disclaimer

Blood Donor Connect is a portfolio project designed to facilitate communication between voluntary blood donors and individuals seeking blood.

The platform does not guarantee blood availability, donor eligibility, or emergency assistance. Users should contact qualified healthcare professionals and authorized medical facilities for medical emergencies.

## 👩‍💻 Developer

**Lakshitha Rongala**

Java Full Stack Developer | Software Development Enthusiast

[GitHub Profile](https://github.com/lakshitharongala)

---

### ❤️ Every Drop. A New Hope.

Your donation could be someone's tomorrow.
