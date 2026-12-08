const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();


public_users.post("/register", (req,res) => {
  const username = req.body.username;
  const password = req.body.password;

  if (!username || !password) {
    return res.status(400).json({ message: "Unable to register user. Username and password are both required" });
  }
  if (!isValid(username)) {
    return res.status(409).json({ message: "User already exists!" });
  }

  users.push({ username: username, password: password });
  return res.status(200).json({ message: "User successfully registered. Now you can login" });
});

// Get the book list available in the shop
public_users.get('/',function (req, res) {
  return res.status(200).type('application/json').send(JSON.stringify(books, null, 4));
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn',function (req, res) {
  const isbn = req.params.isbn;
  const book = books[isbn];
  if (book) {
    return res.status(200).type('application/json').send(JSON.stringify(book, null, 4));
  }
  return res.status(404).json({ message: `No book found with ISBN ${isbn}` });
 });

// Get book details based on author
public_users.get('/author/:author',function (req, res) {
  const author = req.params.author;
  // Go through every ISBN key and keep the books whose author matches
  const booksbyauthor = Object.keys(books)
    .filter((isbn) => books[isbn].author === author)
    .map((isbn) => ({ isbn: isbn, title: books[isbn].title, reviews: books[isbn].reviews }));

  if (booksbyauthor.length > 0) {
    return res.status(200).type('application/json').send(JSON.stringify({ booksbyauthor }, null, 4));
  }
  return res.status(404).json({ message: `No books found by author ${author}` });
});

// Get all books based on title
public_users.get('/title/:title',function (req, res) {
  const title = req.params.title;
  const booksbytitle = Object.keys(books)
    .filter((isbn) => books[isbn].title === title)
    .map((isbn) => ({ isbn: isbn, author: books[isbn].author, reviews: books[isbn].reviews }));

  if (booksbytitle.length > 0) {
    return res.status(200).type('application/json').send(JSON.stringify({ booksbytitle }, null, 4));
  }
  return res.status(404).json({ message: `No books found with title ${title}` });
});

//  Get book review
public_users.get('/review/:isbn',function (req, res) {
  const isbn = req.params.isbn;
  if (!books[isbn]) {
    return res.status(404).json({ message: `No book found with ISBN ${isbn}` });
  }
  return res.status(200).type('application/json').send(JSON.stringify(books[isbn].reviews, null, 4));
});


/*
 * Tasks 10-13: the same lookups as Tasks 1-4, written with async-await and Axios.
 * Each function requests the routes above over HTTP and returns the data,
 * or throws an error with the server's message.
 * The /async/... routes below call these functions so they can be tried with cURL.
 */
const BASE_URL = process.env.BASE_URL || "http://localhost:5000";

// Task 10: get the list of all books using async-await with Axios
const getAllBooks = async () => {
  const response = await axios.get(`${BASE_URL}/`);
  return response.data;
};

// Task 11: get book details based on ISBN using async-await with Axios
const getBookByISBN = async (isbn) => {
  const response = await axios.get(`${BASE_URL}/isbn/${encodeURIComponent(isbn)}`);
  return response.data;
};

// Task 12: get book details based on author using async-await with Axios
const getBooksByAuthor = async (author) => {
  const response = await axios.get(`${BASE_URL}/author/${encodeURIComponent(author)}`);
  return response.data;
};

// Task 13: get book details based on title using async-await with Axios
const getBooksByTitle = async (title) => {
  const response = await axios.get(`${BASE_URL}/title/${encodeURIComponent(title)}`);
  return response.data;
};

// Send an Axios error back to the client with the original status and message
const sendAxiosError = (res, error) => {
  if (error.response) {
    return res.status(error.response.status).json(error.response.data);
  }
  return res.status(500).json({ message: "Error fetching book data", error: error.message });
};

public_users.get('/async/books', async (req, res) => {
  try {
    const data = await getAllBooks();
    return res.status(200).json(data);
  } catch (error) {
    return sendAxiosError(res, error);
  }
});

public_users.get('/async/isbn/:isbn', async (req, res) => {
  try {
    const data = await getBookByISBN(req.params.isbn);
    return res.status(200).json(data);
  } catch (error) {
    return sendAxiosError(res, error);
  }
});

public_users.get('/async/author/:author', async (req, res) => {
  try {
    const data = await getBooksByAuthor(req.params.author);
    return res.status(200).json(data);
  } catch (error) {
    return sendAxiosError(res, error);
  }
});

public_users.get('/async/title/:title', async (req, res) => {
  try {
    const data = await getBooksByTitle(req.params.title);
    return res.status(200).json(data);
  } catch (error) {
    return sendAxiosError(res, error);
  }
});

module.exports.general = public_users;
module.exports.getAllBooks = getAllBooks;
module.exports.getBookByISBN = getBookByISBN;
module.exports.getBooksByAuthor = getBooksByAuthor;
module.exports.getBooksByTitle = getBooksByTitle;
