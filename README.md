# Smart Library Management System

## Description

Smart Library Management System is a React-based Object-Oriented Design project.  
It manages users, books, borrowing transactions, overdue notifications, and fines.

This project was created for a Low Level Design / Object-Oriented Design checkpoint.

## Subsystems

### 1. User Management
Handles different types of users such as Students and Teachers.

### 2. Book Management
Handles books, authors, and book availability.

### 3. Borrowing System
Handles borrowing, returning, overdue status, notifications, and fines.

## Classes Used

- User
- Student
- Teacher
- UserFactory
- Book
- BorrowTransaction
- NotificationService
- LibrarySystem

## Object-Oriented Design Concepts

### Abstraction
The `User` class acts like an abstract class and defines shared user behavior.

### Inheritance
`Student` and `Teacher` inherit from the `User` class.

### Encapsulation
Each class stores its own data and contains methods that control its behavior.

### Modularity
The project separates user management, book management, borrowing, and notification logic.

## Design Patterns Used

### Factory Pattern
The `UserFactory` class creates different types of users.

### Singleton Pattern
The `LibrarySystem` class ensures there is only one central library system instance.

### Observer-style Notification
The `NotificationService` notifies users when a borrowed book is overdue.

## Features

- Add new users
- Add new books
- Search books
- Borrow books
- Return books
- View borrowed books
- Mark books as overdue
- Notify users about overdue books
- Calculate simple overdue fines
- Dashboard statistics

## Technologies Used

- React
- JavaScript
- Vite
- CSS

## How to Run the Project

Install dependencies:

```bash
npm install


Start the development server:
npm run dev


Open the browser:
http://localhost:5173


Author
Abood Jamal