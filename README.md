<div align="center">

# 🍔 CraveBite

**A premium, full-stack food delivery web application built with modern web technologies.**

Browse restaurants, manage your cart in real time, and check out securely — all wrapped in a sleek, dark glassmorphism UI.

![Next.js](https://img.shields.io/badge/Next.js%2015-000000?style=for-the-badge&logo=next.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-SQLite-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![NextAuth](https://img.shields.io/badge/NextAuth.js-Auth-7dd3fc?style=for-the-badge&logo=auth0&logoColor=white)
![Razorpay](https://img.shields.io/badge/Razorpay-Payments-0C2451?style=for-the-badge&logo=razorpay&logoColor=white)

</div>

---

## 📖 Overview

CraveBite is a full-stack food delivery platform featuring secure authentication, real-time cart management, and sandboxed Razorpay checkout — built on a relational schema with Prisma and SQLite, and wrapped in a premium dark, glassmorphic UI.

---

## ✨ Features

### 🔐 Authentication
- Secure login & registration powered by **NextAuth.js**

### 🍽️ Browsing & Ordering
- Browse restaurants by cuisine, rating, and delivery time
- Add to cart with real-time quantity management

### 💳 Payments & Orders
- **Razorpay** payment integration with sandbox simulator
- Order tracking with live status updates
- Customer dashboard with full order history

### 🎨 Design
- Premium **dark theme** with glassmorphism styling
- Fully responsive across mobile and desktop

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15, TypeScript, Custom CSS |
| Database | SQLite + Prisma ORM |
| Authentication | NextAuth.js |
| Payments | Razorpay |
| Icons | Lucide React |

---

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/kriti0713/cravebite.git
cd cravebite
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Environment Variables

Create a `.env` file in the root directory with the required variables (database URL, NextAuth secret, Razorpay keys, etc.).

### 4. Set Up the Database

```bash
npx prisma db push
npx prisma db seed
```

### 5. Run the Development Server

```bash
npm run dev
```

### 6. Open the App

Visit [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📂 Project Structure

```
cravebite/
│
├── app/                 # Next.js app router pages & layouts
├── components/          # Reusable UI components
├── prisma/              # Prisma schema & seed file
├── public/              # Static assets
├── .env                 # Environment variables (not committed)
└── README.md            # Project documentation
```

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/kriti0713/cravebite/issues) or open a pull request.

---

## 👩‍💻 Made By

**Kritika Gupta**
[GitHub](https://github.com/kriti0713) · [LinkedIn](https://www.linkedin.com/in/kritikagupta007) · [Email](mailto:gkritika007@gmail.com)
