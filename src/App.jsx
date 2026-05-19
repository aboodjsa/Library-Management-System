import { useEffect, useState } from "react";
import "./App.css";

class User {
  constructor(id, name) {
    if (this.constructor === User) {
      throw new Error("User is abstract");
    }
    this.id = id;
    this.name = name;
  }

  getBorrowLimit() {
    throw new Error("Must be implemented");
  }

  receiveNotification(message) {
    return `Notification for ${this.name}: ${message}`;
  }
}

class Student extends User {
  getBorrowLimit() {
    return 3;
  }
}

class Teacher extends User {
  getBorrowLimit() {
    return 5;
  }
}

class UserFactory {
  static createUser(type, id, name) {
    if (type === "student") return new Student(id, name);
    if (type === "teacher") return new Teacher(id, name);
    throw new Error("Invalid user type");
  }
}

class Book {
  constructor(id, title, author) {
    this.id = id;
    this.title = title;
    this.author = author;
    this.available = true;
  }
}

class BorrowTransaction {
  constructor(user, book) {
    this.id = Date.now();
    this.user = user;
    this.book = book;
    this.returned = false;
    this.overdue = false;
    this.dueDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toDateString();
    this.fine = 0;
  }
}

class NotificationService {
  notifyOverdue(user, book) {
    return user.receiveNotification(
      `The book "${book.title}" is overdue. Please return it soon.`
    );
  }
}

class LibrarySystem {
  static instance = null;

  constructor() {
    if (LibrarySystem.instance) return LibrarySystem.instance;

    this.users = [];
    this.books = [];
    this.transactions = [];
    this.notificationService = new NotificationService();

    LibrarySystem.instance = this;
  }

  static getInstance() {
    if (!LibrarySystem.instance) {
      LibrarySystem.instance = new LibrarySystem();
    }
    return LibrarySystem.instance;
  }

  addUser(type, name) {
    const id = type === "student" ? `S${Date.now()}` : `T${Date.now()}`;
    const user = UserFactory.createUser(type, id, name);
    this.users.push(user);
    return `User added: ${name}`;
  }

  addBook(title, author) {
    const book = new Book(`B${Date.now()}`, title, author);
    this.books.push(book);
    return `Book added: ${title}`;
  }

  borrowBook(userId, bookId) {
    const user = this.users.find((u) => u.id === userId);
    const book = this.books.find((b) => b.id === bookId);

    if (!user || !book) return "User or book not found.";
    if (!book.available) return "Book is already borrowed.";

    const borrowedCount = this.transactions.filter(
      (t) => t.user.id === userId && !t.returned
    ).length;

    if (borrowedCount >= user.getBorrowLimit()) {
      return `${user.name} has reached the borrowing limit.`;
    }

    book.available = false;
    this.transactions.push(new BorrowTransaction(user, book));

    return `${user.name} borrowed "${book.title}".`;
  }

  returnBook(userId, bookId) {
    const transaction = this.transactions.find(
      (t) => t.user.id === userId && t.book.id === bookId && !t.returned
    );

    if (!transaction) return "No active transaction found.";

    transaction.returned = true;
    transaction.book.available = true;

    return `"${transaction.book.title}" returned successfully. Fine: KSh ${transaction.fine}`;
  }

  markOverdue(userId, bookId) {
    const transaction = this.transactions.find(
      (t) => t.user.id === userId && t.book.id === bookId && !t.returned
    );

    if (!transaction) return "This book is not borrowed by this user.";

    transaction.overdue = true;
    transaction.fine = 100;

    return this.notificationService.notifyOverdue(
      transaction.user,
      transaction.book
    );
  }

  getBorrowedBooks(userId) {
    return this.transactions.filter(
      (t) => t.user.id === userId && !t.returned
    );
  }
}

const library = LibrarySystem.getInstance();

function loadSampleData() {
  if (library.users.length === 0) {
    library.users = [
      UserFactory.createUser("student", "S001", "Abood Jamal"),
      UserFactory.createUser("teacher", "T001", "Mr. Ahmed"),
    ];

    library.books = [
      new Book("B001", "Clean Code", "Robert C. Martin"),
      new Book("B002", "JavaScript Basics", "Brendan Eich"),
      new Book("B003", "Design Patterns", "Gang of Four"),
      new Book("B004", "Object-Oriented Design", "Rebecca Wirfs-Brock"),
    ];
  }
}

function App() {
  const [selectedUserId, setSelectedUserId] = useState("S001");
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState("");
  const [newUserName, setNewUserName] = useState("");
  const [newUserType, setNewUserType] = useState("student");
  const [newBookTitle, setNewBookTitle] = useState("");
  const [newBookAuthor, setNewBookAuthor] = useState("");
  const [, refresh] = useState(0);

  useEffect(() => {
    loadSampleData();
    refresh((v) => v + 1);
  }, []);

  const update = (message) => {
    setLogs((prev) => [message, ...prev]);
    refresh((v) => v + 1);
  };

  const addUser = () => {
    if (!newUserName.trim()) return update("Please enter user name.");
    update(library.addUser(newUserType, newUserName));
    setNewUserName("");
  };

  const addBook = () => {
    if (!newBookTitle.trim() || !newBookAuthor.trim()) {
      return update("Please enter book title and author.");
    }

    update(library.addBook(newBookTitle, newBookAuthor));
    setNewBookTitle("");
    setNewBookAuthor("");
  };

  const selectedUser = library.users.find((u) => u.id === selectedUserId);
  const borrowedBooks = library.getBorrowedBooks(selectedUserId);

  const filteredBooks = library.books.filter(
    (book) =>
      book.title.toLowerCase().includes(search.toLowerCase()) ||
      book.author.toLowerCase().includes(search.toLowerCase())
  );

  const totalBooks = library.books.length;
  const borrowedCount = library.books.filter((b) => !b.available).length;
  const availableCount = library.books.filter((b) => b.available).length;
  const overdueCount = library.transactions.filter(
    (t) => t.overdue && !t.returned
  ).length;

  return (
    <div className="app">
      <header className="hero">
        <h1>Smart Library Management System</h1>
        <p>Advanced OOD Project with Factory, Singleton and Observer Pattern</p>
      </header>

      <section className="dashboard">
        <div>
          <h3>Total Books</h3>
          <p>{totalBooks}</p>
        </div>
        <div>
          <h3>Available</h3>
          <p>{availableCount}</p>
        </div>
        <div>
          <h3>Borrowed</h3>
          <p>{borrowedCount}</p>
        </div>
        <div>
          <h3>Overdue</h3>
          <p>{overdueCount}</p>
        </div>
      </section>

      <section className="panel">
        <h2>Add New User</h2>

        <input
          type="text"
          placeholder="Enter user name"
          value={newUserName}
          onChange={(e) => setNewUserName(e.target.value)}
        />

        <select
          value={newUserType}
          onChange={(e) => setNewUserType(e.target.value)}
        >
          <option value="student">Student</option>
          <option value="teacher">Teacher</option>
        </select>

        <button onClick={addUser}>Add User</button>
      </section>

      <section className="panel">
        <h2>Add New Book</h2>

        <input
          type="text"
          placeholder="Book title"
          value={newBookTitle}
          onChange={(e) => setNewBookTitle(e.target.value)}
        />

        <input
          type="text"
          placeholder="Book author"
          value={newBookAuthor}
          onChange={(e) => setNewBookAuthor(e.target.value)}
        />

        <button onClick={addBook}>Add Book</button>
      </section>

      <section className="panel">
        <h2>User Management</h2>

        <select
          value={selectedUserId}
          onChange={(e) => setSelectedUserId(e.target.value)}
        >
          {library.users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name}
            </option>
          ))}
        </select>

        {selectedUser && (
          <div className="info-box">
            <p>
              <strong>Name:</strong> {selectedUser.name}
            </p>
            <p>
              <strong>Type:</strong>{" "}
              {selectedUser instanceof Student ? "Student" : "Teacher"}
            </p>
            <p>
              <strong>Borrow Limit:</strong> {selectedUser.getBorrowLimit()}
            </p>
          </div>
        )}
      </section>

      <section className="panel">
        <h2>Book Management</h2>

        <input
          type="text"
          placeholder="Search book or author..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="book-grid">
          {filteredBooks.map((book) => (
            <div className="book-card" key={book.id}>
              <h3>{book.title}</h3>
              <p>{book.author}</p>

              <span className={book.available ? "available" : "borrowed"}>
                {book.available ? "Available" : "Borrowed"}
              </span>

              <div className="buttons">
                <button
                  disabled={!book.available}
                  onClick={() =>
                    update(library.borrowBook(selectedUserId, book.id))
                  }
                >
                  Borrow
                </button>

                <button
                  onClick={() =>
                    update(library.returnBook(selectedUserId, book.id))
                  }
                >
                  Return
                </button>

                <button
                  className="danger"
                  onClick={() =>
                    update(library.markOverdue(selectedUserId, book.id))
                  }
                >
                  Mark Overdue
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>Borrowed Books</h2>

        {borrowedBooks.length === 0 ? (
          <p>No borrowed books for this user.</p>
        ) : (
          borrowedBooks.map((transaction) => (
            <div className="borrowed-item" key={transaction.id}>
              <p>
                📘 {transaction.book.title} by {transaction.book.author}
              </p>
              <p>Due Date: {transaction.dueDate}</p>
              <p>
                Status:{" "}
                {transaction.overdue ? (
                  <span className="overdue">Overdue</span>
                ) : (
                  <span className="normal">Not Overdue</span>
                )}
              </p>
              <p>Fine: KSh {transaction.fine}</p>
            </div>
          ))
        )}
      </section>

      <section className="panel">
        <h2>System Logs</h2>

        {logs.length === 0 ? (
          <p>No actions yet.</p>
        ) : (
          logs.map((log, index) => (
            <p className="log" key={index}>
              • {log}
            </p>
          ))
        )}
      </section>
    </div>
  );
}

export default App;