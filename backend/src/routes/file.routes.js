import { Router, raw } from "express";
import upload from "../utils/multer.js";
import {
  downloadFile,
  initaliseFileUpload,
  uploadChunk,
    uploadStatus,
  listALlFiles,
  fileDelete,
  fileDetails,
  previewFile,
  getThumbnail,
  saveThumbnail,
  getSharedFileInfo,
  downloadSharedFile,
   createShareLink,      
  removeShareLink,
  getStorageStats, 
} from "../controllers/file.controller.js";
import { mediaAuth, issueMediaTicket } from "../middleware/mediaAuth.js";
import { verifyJWT } from "../middleware/verifyJWT.js";

const router = Router();

router.post("/upload/init",verifyJWT, initaliseFileUpload);
// router.post("/upload/init", initaliseFileUpload);
router.post("/upload/chunk", verifyJWT, upload.single("chunk"), uploadChunk);
router.post("/media/:fileId/:action", verifyJWT, issueMediaTicket);
router.get("/download/:fileId", mediaAuth("download"), downloadFile);
router.get("/list",verifyJWT, listALlFiles);
router.get("/thumbnail/:fileId", verifyJWT, getThumbnail);
router.post("/thumbnail/:fileId", verifyJWT, raw({ type: "image/jpeg", limit: "160kb" }), saveThumbnail);
router.get("/preview/:fileId", mediaAuth("preview"), previewFile);
router.delete("/delete",verifyJWT, fileDelete);
router.post("/filedata", verifyJWT, fileDetails);
router.get("/upload/status/:fileId", verifyJWT, uploadStatus);
router.post("/share/create", verifyJWT, createShareLink);
router.post("/share/remove", verifyJWT, removeShareLink);
router.use("/shared", (req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  next();
});
router.get("/shared/:token/info", getSharedFileInfo);  
router.get("/shared/:token/download", downloadSharedFile);
router.get("/stats", verifyJWT, getStorageStats);

export default router;