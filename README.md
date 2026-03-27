# Library Management MERN App

Simple MERN app with:

- Admin Login, User Login, Log Out
- Book search, issue, return, and fine payment
- Reports for books, movies, memberships, active issues, overdue returns, and requests
- Admin maintenance for memberships, books, and users

## Project Structure

- `Client` - React + Vite
- `Server` - Express + MongoDB

## Run

### Server

```bash
cd Server
copy .env.example .env
npm install
npm run seed
npm start
```

### Client

```bash
cd Client
copy .env.example .env
npm install
npm run dev
```

## Demo Login

- Admin: `admin@library.com` / `Admin123!`
- User: `user@library.com` / `User123!`
