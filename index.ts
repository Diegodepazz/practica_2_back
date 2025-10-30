// DIEGO DE PAZ GONZÁLEZ
// PRACTICA_2_BACK

import express from "express";
import cors from "cors";
import axios from "axios";

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

type Book = {
  _id: string,
  title: string,
  author: string,
  pages: number,
  createdAt: string,
  updatedAt: string
};

let book: Book[] = [
  {
    _id: "60f5c2d3e1b8a12b4c9d6e7f",
    title: "string",
    author: "string",
    pages: 123,
    createdAt: "2024-10-30T14:23:01.123Z",
    updatedAt: "2024-10-30T14:23:01.123Z"
  },
  {
    _id: "60f5c2d3e1b8a12b4c9d6e80",
    title: "Otro libro",
    author: "Autor X",
    pages: 250,
    createdAt: "2024-10-30T14:24:15.456Z",
    updatedAt: "2024-10-30T14:24:15.456Z"
  }
];

function genObjectId(): string {
  const hex = "0123456789abcdef";
  let s = "";
  for (let i = 0; i < 24; i++) s += hex[Math.floor(Math.random() * 16)];
  return s;
}

app.get("/", (_req, res) => {
  res.json({ message: "Ey, estás conectado" });
});

app.get("/api/books", (_req, res) => {
  try {
    res.status(200).json(book);
  } catch (error) {
    console.error("Error en GET /api/books:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.get("/api/books/:id", (req, res) => {
  try {
    const id = String(req.params.id);
    const buscado = book.find((b) => b._id === id);

    if (buscado) {
      res.json(buscado);
    } else {
      res.status(404).json({ message: "Not found" });
    }
  } catch (error) {
    console.error("Error en GET /api/books/:id:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.post("/api/books", (req, res) => {
  try {
    const { title, author, pages } = req.body ?? {};

    if (
      typeof title !== "string" ||
      typeof author !== "string" ||
      typeof pages !== "number" ||
      title.trim() === "" ||
      author.trim() === "" ||
      !Number.isFinite(pages) ||
      pages <= 0
    ) {
      return res
        .status(400)
        .json({ message: "Bad Request: invalid or missing fields (title, author, pages)" });
    }

    const now = new Date().toISOString();
    const newBook: Book = {
      _id: genObjectId(),
      title: title.trim(),
      author: author.trim(),
      pages,
      createdAt: now,
      updatedAt: now
    };

    book.push(newBook);
    res.status(201).json(newBook);
  } catch (error) {
    console.error("Error en POST /api/books:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.put("/api/books/:id", (req, res) => {
  try {
    const id = String(req.params.id);
    const target = book.find((b) => b._id === id);

    if (!target) {
      return res.status(404).json({ message: "Not found" });
    }

    const { title, author, pages } = req.body ?? {};

    if (title !== undefined && (typeof title !== "string" || title.trim() === "")) {
      return res.status(400).json({ message: "Bad Request: title must be a non-empty string" });
    }
    if (author !== undefined && (typeof author !== "string" || author.trim() === "")) {
      return res.status(400).json({ message: "Bad Request: author must be a non-empty string" });
    }
    if (pages !== undefined && (typeof pages !== "number" || !Number.isFinite(pages) || pages <= 0)) {
      return res.status(400).json({ message: "Bad Request: pages must be a positive number" });
    }

    const updated: Book = {
      ...target,
      title: title !== undefined ? title.trim() : target.title,
      author: author !== undefined ? author.trim() : target.author,
      pages: pages !== undefined ? pages : target.pages,
      updatedAt: new Date().toISOString()
    };

    book = book.map((b) => (b._id === id ? updated : b));
    res.status(200).json(updated);
  } catch (error) {
    console.error("Error en PUT /api/books/:id:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.delete("/api/books/:id", (req, res) => {
  try {
    const id = String(req.params.id);
    const existe = book.some((b) => b._id === id);

    if (!existe) {
      return res.status(404).json({ message: "Not found" });
    }

    book = book.filter((b) => b._id !== id);
    res.status(200).json({ message: "Deleted successfully" });
  } catch (error) {
    console.error("Error en DELETE /api/books/:id:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.use((_req, res) => {
  res.status(404).json({ message: "Not found" });
});

async function testApi() {
  const baseURL = "http://localhost:3000";
  try {

    const get1 = await axios.get(`${baseURL}/api/books`);
    console.log("Libros iniciales:", get1.data);

    const post = await axios.post(`${baseURL}/api/books`, {
      title: "Otro libro",
      author: "Autor X",
      pages: 250
    });
    console.log("Libro creado:", post.data);

    const get2 = await axios.get(`${baseURL}/api/books`);
    console.log("Libros tras POST:", get2.data);

    const upd = await axios.put(`${baseURL}/api/books/${post.data._id}`, {
      title: "string actualizado",
      author: "autor actualizado",
      pages: 300
    });
    console.log("Libro actualizado:", upd.data);

    const get3 = await axios.get(`${baseURL}/api/books/${post.data._id}`);
    console.log("Libro tras actualizar:", get3.data);

    const del = await axios.delete(`${baseURL}/api/books/${post.data._id}`);
    console.log("DELETE respuesta:", del.data);

    const get4 = await axios.get(`${baseURL}/api/books`);
    console.log("Libros finales:", get4.data);
  } catch (error) {
    console.log("Error en testApi:", (error as any)?.response?.data ?? error);
  }
}

app.listen(port, () => {
  console.log(`Servidor en http://localhost:${port}`);
  setTimeout(() => testApi(), 1000);
});
