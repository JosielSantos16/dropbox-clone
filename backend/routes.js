const express = require('express');
const router = express.Router();
const controller = require('./controllers');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

router.post('/upload', upload.array('arquivos'), controller.uploadFiles);
router.get('/files', controller.listFiles);
router.get('/files/download', controller.downloadFile); 
router.post('/folders', controller.createFolder);
router.put('/rename', controller.rename);
router.delete('/delete', controller.deleteItems);

module.exports = router;
