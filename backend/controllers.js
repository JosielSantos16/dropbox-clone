const fs = require("fs");
const path = require("path");
const pool = require("./database");

const UPLOAD_DIR = path.join(__dirname, "uploads");

exports.uploadFiles = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0)
      return res.status(400).send("Nenhum arquivo enviado");

    const parent = req.body.parent || '';
    const values = req.files.map(f => [
      f.filename,
      f.originalname,
      f.mimetype,
      f.size,
      parent
    ]);

    const query = "INSERT INTO files (filename, originalname, mimetype, size, parent) VALUES ($1,$2,$3,$4,$5)";
    for (let val of values) await pool.query(query, val);

    const io = req.app.get("io");
    io.emit("atualizar_lista");

    res.json({ message: "Arquivos enviados com sucesso", files: req.files.map(f => f.filename) });
  } catch (err) {
    console.error(err);
    res.status(500).send("Erro ao salvar arquivos");
  }
};

exports.listFiles = async (req, res) => {
  try {
    const parent = req.query.parent || '';
    const result = await pool.query("SELECT * FROM files WHERE parent=$1 ORDER BY created_at DESC", [parent]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send("Erro ao listar arquivos");
  }
};

exports.createFolder = async (req, res) => {
  const folderName = req.body.name;
  const parent = req.body.parent || '';
  const folderPath = path.join(UPLOAD_DIR, parent, folderName);

  try {
    if (!fs.existsSync(folderPath)) {
      fs.mkdirSync(folderPath, { recursive: true });

      await pool.query(
        "INSERT INTO files(filename, originalname, mimetype, parent) VALUES ($1,$2,$3,$4)",
        [folderName, folderName, "folder", parent]
      );

      const io = req.app.get("io");
      io.emit("atualizar_lista");

      res.json({ message: "Pasta criada", name: folderName });
    } else res.status(400).send("Pasta já existe");
  } catch (err) {
    console.error(err);
    res.status(500).send("Erro ao criar pasta");
  }
};

exports.rename = async (req, res) => {
  const { oldName, newName, parent } = req.body;
  const oldPath = path.join(UPLOAD_DIR, parent, oldName);
  const newPath = path.join(UPLOAD_DIR, parent, newName);

  try {
    if (fs.existsSync(oldPath)) {
      fs.renameSync(oldPath, newPath);
      await pool.query(
        "UPDATE files SET filename=$1, originalname=$2 WHERE filename=$3 AND parent=$4",
        [newName, newName, oldName, parent]
      );

      const io = req.app.get("io");
      io.emit("atualizar_lista");

      res.json({ message: "Renomeado com sucesso" });
    } else res.status(404).send("Arquivo ou pasta não encontrado");
  } catch (err) {
    console.error(err);
    res.status(500).send("Erro ao renomear item");
  }
};

exports.deleteItems = async (req, res) => {
  const { items, parent } = req.body;

  try {
    for (let name of items) {
      const fullPath = path.join(UPLOAD_DIR, parent, name);
      if (fs.existsSync(fullPath)) {
        const stats = fs.statSync(fullPath);
        if (stats.isDirectory()) fs.rmSync(fullPath, { recursive: true });
        else fs.unlinkSync(fullPath);
        await pool.query("DELETE FROM files WHERE filename=$1 AND parent=$2", [name, parent]);
      }
    }

    const io = req.app.get("io");
    io.emit("atualizar_lista");

    res.json({ message: "Itens excluídos com sucesso" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Erro ao excluir itens");
  }
};

exports.downloadFile = (req, res) => {
  const filePath = path.join(UPLOAD_DIR, req.query.path); 
  if (fs.existsSync(filePath)) res.download(filePath);
  else res.status(404).send("Arquivo não encontrado");
};
