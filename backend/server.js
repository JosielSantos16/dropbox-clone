const express = require("express");
const cors = require("cors");
const routes = require("./routes");
const path = require("path");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" },
});

const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/api", routes);

io.on("connection", (socket) => {
  console.log("Novo cliente conectado:", socket.id);
});

app.set("io", io);

server.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));
