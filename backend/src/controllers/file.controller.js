import { AttachmentBuilder } from "discord.js";
import crypto from "crypto";     
import metaDataModel from "../models/metaData.js";
import client from "../utils/discord.js";
import { encryptChunk, decryptChunk } from "../utils/encryption.js";


export const initaliseFileUpload = async (req, res) => {
  try {
    const { fileName, fileSize, fileType, totalChunks } = req.body;
    const userId = req.userId;

    if (!fileName || !fileSize || !fileType || !totalChunks) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // Save metadata to database
    const metaData = new metaDataModel({
      fileName,
      fileSize,
      fileType,
      ownerId: userId,
      totalChunks,
      channelId: process.env.DISCORD_CHANNEL_ID,
      status: 'uploading',
      isEncrypted: true,
      chunksMetadata: Array.from({ length: totalChunks }, (_, i) => ({
        chunkIndex: i + 1,
        messageId: "",
      })),
    });
    await metaData.save();

    res
      .status(200)
      .json({ message: "File upload initialized", fileId: metaData._id });
  } catch (error) {
    console.error("Error initializing file upload:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// An interrupted send can reach Discord before its message ID reaches MongoDB.
async function findPendingMessages(channel, chunk) {
  const matches = [];
  let before;
  while (true) {
    const page = await channel.messages.fetch({ limit: 100, ...(before && { before }) });
    for (const message of page.values()) {
      if (message.author.id === client.user.id &&
          message.attachments.some(attachment => attachment.name === chunk.pendingName)) {
        matches.push(message.id);
      }
    }
    if (page.size < 100) return matches;
    before = page.last().id;
    if (chunk.searchAfter && BigInt(before) <= BigInt(chunk.searchAfter)) return matches;
  }
}

async function deleteMessage(channel, id) {
  try {
    await channel.messages.delete(id);
  } catch (error) {
    if (error.code !== 10008) throw error;
  }
}

async function markComplete(owner) {
  await metaDataModel.updateOne({
    ...owner, status: "uploading", "chunksMetadata.messageId": { $nin: ["", null] },
  }, { $set: { status: "complete" } });
}

export const uploadChunk = async (req, res) => {
  try {
    const { fileId, chunkIndex, totalChunks } = req.body;
    const chunk = req.file;

    if (!fileId || !chunkIndex || !chunk) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    if (!chunk.buffer) {
      return res.status(400).json({ message: "Chunk buffer missing" });
    }

    const index = Number(chunkIndex);
    const owner = { _id: fileId, ownerId: req.userId };
    const file = await metaDataModel.findOne(owner);
    if (!file) return res.status(404).json({ message: "File not found" });
    if (!Number.isInteger(index) || index < 1 || index > file.totalChunks) {
      return res.status(400).json({ message: "Invalid chunk index" });
    }
    if (file.status === "deleting") return res.status(409).json({ message: "Deletion in progress" });
    const slot = `chunksMetadata.${index - 1}`;
    if (file.chunksMetadata[index - 1]?.messageId) {
      await markComplete(owner);
      return res.json({ message: "Chunk already uploaded", chunkIndex: index });
    }

    console.log(`Uploading chunk ${chunkIndex}/${totalChunks}`);

    const { encrypted, iv } = encryptChunk(chunk.buffer, fileId);

    const obfuscatedName =
      `${crypto.randomBytes(6).toString("hex")}_${chunkIndex}.enc`;

    const channel = await client.channels.fetch(
      file.channelId || process.env.DISCORD_CHANNEL_ID
    );

    if (!channel) {
      return res.status(503).json({ message: "Discord unavailable" });
    }

    const pending = file.chunksMetadata[index - 1];
    const busyUntil = new Date(Date.now() + 10 * 60_000);
    const reservation = {
      ...owner, status: "uploading", [`${slot}.messageId`]: "",
      [`${slot}.pendingName`]: pending.pendingName || null,
      $or: [{ [`${slot}.busyUntil`]: null }, { [`${slot}.busyUntil`]: { $lte: new Date() } }],
    };
    const name = pending.pendingName || obfuscatedName;
    const lock = { [`${slot}.busyUntil`]: busyUntil, [`${slot}.pendingName`]: name };
    if (!pending.pendingName) {
      lock[`${slot}.iv`] = iv;
      lock[`${slot}.searchAfter`] = channel.lastMessageId || null;
    }
    const reserved = await metaDataModel.updateOne(reservation, { $set: lock });
    if (!reserved.modifiedCount) return res.status(409).json({ message: "Chunk is busy. Retry the upload." });

    const locked = { ...owner, status: "uploading", [`${slot}.pendingName`]: name };
    const release = { [`${slot}.busyUntil`]: 1, [`${slot}.pendingName`]: 1, [`${slot}.searchAfter`]: 1 };
    // Keep long Discord rate-limit waits distinct from a crashed worker.
    const renew = setInterval(() => {
      metaDataModel.updateOne(locked, { $set: { [`${slot}.busyUntil`]: new Date(Date.now() + 10 * 60_000) } })
        .catch(error => console.error("Upload reservation renewal failed:", error.message));
    }, 60_000);
    try {
      let messageId;
      if (pending.pendingName) {
        const matches = await findPendingMessages(channel, pending);
        messageId = matches.shift();
        for (const duplicate of matches) await deleteMessage(channel, duplicate);
        if (!messageId) {
          await metaDataModel.updateOne(locked, { $unset: release });
          return res.status(409).json({ message: "Previous send was interrupted. Resume the upload again." });
        }
      } else {
        const message = await channel.send({
          content: `chunk_${chunkIndex}`,
          files: [new AttachmentBuilder(encrypted, { name })],
        });
        messageId = message.id;
      }
      await metaDataModel.updateOne(locked, {
        $set: { [`${slot}.messageId`]: messageId }, $unset: release,
      });
    } finally {
      clearInterval(renew);
    }

    await markComplete(owner);

    // ✅ NOW respond
    res.status(200).json({
      message: "Chunk uploaded successfully",
      chunkIndex: Number(chunkIndex),
    });

  } catch (error) {
    console.error("Upload chunk error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const downloadFile = async (req, res) => {
  const fileId = req.params.fileId;

  try {
    if (!fileId || typeof fileId !== "string") {
      return res.status(400).json({ message: "Invalid file ID" });
    }

    let metaData;
    try {
      metaData = await metaDataModel.findOne({ _id: fileId, ownerId: req.userId });
    } catch (dbError) {
      return res.status(500).json({ message: "Database error" });
    }

    if (!metaData) {
      return res.status(404).json({ message: "File not found" });
    }

    if (metaData.status !== 'complete') {
      return res.status(400).json({ message: "File upload is not complete" });
    }


    if (!metaData.fileName || !metaData.fileType || !metaData.fileSize) {
      return res.status(500).json({ message: "Invalid file metadata" });
    }

    const encodedFilename = encodeURIComponent(metaData.fileName);
    res.setHeader("Content-Type", metaData.fileType);
    res.setHeader(
      "Content-Disposition",
      `attachment; filename*=UTF-8''${encodedFilename}`
    );
    res.setHeader("Content-Length", metaData.fileSize);

    await streamFileFromDiscord(metaData, res);
  } catch (error) {
    console.error("Error downloading file:", error);
    if (!res.headersSent) {
      res.status(500).json({ message: "Internal server error" });
    }
  }
};

const CHUNK_BYTES = 8 * 1024 * 1024;

export const streamFileFromDiscord = async (metaData, res, range) => {
  let channel;
  try {
    console.log(`Streaming file: ${metaData.fileName}`);

    // Fetch Discord channel with error handling
    try {
      channel = await client.channels.fetch(metaData.channelId || process.env.DISCORD_CHANNEL_ID);
      if (!channel) {
        throw new Error("Discord channel not found");
      }
    } catch (channelError) {
      console.error("Failed to fetch Discord channel:", channelError);
      throw new Error("Discord service unavailable");
    }

    // Validate chunks metadata
    if (!metaData.chunksMetadata || metaData.chunksMetadata.length === 0) {
      throw new Error("No chunks metadata found");
    }

    // A seek only needs the encrypted chunks overlapping the requested bytes.
    const first = range ? Math.floor(range.start / CHUNK_BYTES) : 0;
    const last = range ? Math.floor(range.end / CHUNK_BYTES) : metaData.chunksMetadata.length - 1;
    for (let index = first; index <= last; index++) {
      if (res.destroyed) return;
      const chunkMetadata = metaData.chunksMetadata[index];
      try {
        console.log(`Streaming chunk ${chunkMetadata.chunkIndex}...`);

        if (!chunkMetadata.messageId) {
          throw new Error(
            `Missing messageId for chunk ${chunkMetadata.chunkIndex}`
          );
        }

        // Fetch Discord message
        let message;
        try {
          message = await channel.messages.fetch(chunkMetadata.messageId);
        } catch (fetchError) {
          console.error(
            `Failed to fetch message ${chunkMetadata.messageId}:`,
            fetchError
          );
          throw new Error(
            `Chunk ${chunkMetadata.chunkIndex} not found in Discord`
          );
        }

        const attachment = message.attachments.first();
        if (!attachment) {
          throw new Error(
            `No attachment found for chunk ${chunkMetadata.chunkIndex}`
          );
        }

        // Fetch the attachment data with timeout
        let response;
        try {
          response = await fetch(attachment.url);
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
          }
        } catch (fetchError) {
          console.error(
            `Failed to fetch attachment for chunk ${chunkMetadata.chunkIndex}:`,
            fetchError
          );
          throw new Error(
            `Failed to download chunk ${chunkMetadata.chunkIndex}`
          );
        }

        // Convert to buffer
        let chunkBuffer;
        try {
          const arrayBuffer = await response.arrayBuffer();
          chunkBuffer = Buffer.from(arrayBuffer);
        } catch (bufferError) {
          console.error(
            `Failed to convert chunk ${chunkMetadata.chunkIndex} to buffer:`,
            bufferError
          );
          throw new Error(
            `Failed to process chunk ${chunkMetadata.chunkIndex}`
          );
        }

          if (metaData.isEncrypted && chunkMetadata.iv) {
          try {
            chunkBuffer = decryptChunk(
              chunkBuffer,
              metaData._id.toString(),
              chunkMetadata.iv
            );
            console.log(
              `Chunk ${chunkMetadata.chunkIndex} decrypted: ${chunkBuffer.length} bytes`
            );
          } catch (decryptError) {
            console.error(
              `Decryption failed for chunk ${chunkMetadata.chunkIndex}:`,
              decryptError
            );
            throw new Error(
              `Failed to decrypt chunk ${chunkMetadata.chunkIndex}`
            );
          }
        }

        if (res.destroyed) return;
        if (range) {
          const offset = index * CHUNK_BYTES;
          chunkBuffer = chunkBuffer.subarray(Math.max(0, range.start - offset), range.end - offset + 1);
        }
        if (!res.writableEnded) {
          res.write(chunkBuffer);
        } else {
          throw new Error("Response stream already ended");
        }
      } catch (chunkError) {
        console.error(
          `Error processing chunk ${chunkMetadata.chunkIndex}:`,
          chunkError
        );
        throw chunkError;
      }
    }

    // End the response stream
    if (!res.writableEnded) {
      res.end();
    }
    console.log(`File streamed successfully: ${metaData.fileName}`);
  } catch (error) {
    console.error("Error streaming file from Discord:", error);
    // Try to end the response if not already ended
    if (res && !res.writableEnded) {
      res.status(500).end();
    }
    throw error;
  }
};

function thumbnailOwner(req) {
  return {
    _id: req.params.fileId, ownerId: req.userId, status: "complete",
    fileType: /^(image|video)\//,
  };
}

export async function getThumbnail(req, res) {
  res.set("Cache-Control", "private, no-store");
  const file = await metaDataModel.findOne(thumbnailOwner(req)).select("thumbnail thumbnailIv");
  if (!file) return res.sendStatus(404);
  if (!file.thumbnail) return res.sendStatus(204);
  const bytes = decryptChunk(file.thumbnail, `thumbnail:${file._id}`, file.thumbnailIv);
  res.set("X-Content-Type-Options", "nosniff").type("image/jpeg").send(bytes);
}

export async function saveThumbnail(req, res) {
  if (!Buffer.isBuffer(req.body) || req.body[0] !== 255 || req.body[1] !== 216) {
    return res.sendStatus(400);
  }
  const { encrypted, iv } = encryptChunk(req.body, `thumbnail:${req.params.fileId.toLowerCase()}`);
  const result = await metaDataModel.updateOne(thumbnailOwner(req), {
    $set: { thumbnail: encrypted, thumbnailIv: iv },
  });
  res.sendStatus(result.matchedCount ? 204 : 404);
}

export const previewFile = async (req, res) => {
  const { fileId } = req.params;

  const metaData = await metaDataModel.findOne({ _id: fileId, ownerId: req.userId });
  if (!metaData) {
    return res.status(404).json({ message: "File not found" });
  }

   if (metaData.status !== 'complete') {
    return res.status(400).json({ message: "File upload is not complete" });
  }

  let range;
  if (metaData.fileType.startsWith("video/") &&
      Math.ceil(metaData.fileSize / CHUNK_BYTES) === metaData.chunksMetadata.length) {
    res.set("Accept-Ranges", "bytes");
    const ranges = req.range(metaData.fileSize);
    if (ranges === -1) {
      return res.status(416).set("Content-Range", `bytes */${metaData.fileSize}`).end();
    }
    if (ranges?.type === "bytes" && ranges.length === 1) {
      [range] = ranges;
      res.status(206).set("Content-Range", `bytes ${range.start}-${range.end}/${metaData.fileSize}`);
    }
    res.set("Content-Length", String(range ? range.end - range.start + 1 : metaData.fileSize));
  }
  res.setHeader("Content-Security-Policy", "sandbox");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Content-Type", metaData.fileType);
  res.setHeader(
    "Content-Disposition",
    `inline; filename*=UTF-8''${encodeURIComponent(metaData.fileName)}`
  );

  await streamFileFromDiscord(metaData, res, range);
};


export const listALlFiles = async (req, res) => {
  try {
    const userId = req.userId;
    const files = await metaDataModel
      .find({ ownerId: userId })
       .select("fileName fileSize fileType totalChunks uploadDate status chunksMetadata _id")
      .sort({ uploadDate: -1 });
       const formatted = files.map((file) => {
       const chunksUploaded = file.chunksMetadata
        ? file.chunksMetadata.filter((c) => c.messageId && c.messageId !== "").length
        : 0;

      return {
        _id: file._id,
        fileName: file.fileName,
        fileSize: file.fileSize,
        fileType: file.fileType,
        totalChunks: file.totalChunks,
        uploadDate: file.uploadDate,
        status: file.status || 'complete',
        chunksUploaded,
      };
    });
   res.status(200).json({ files: formatted });
  } catch (error) {
    console.error("Error listing files:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const fileDelete = async (req, res) => {
  const { fileIds } = req.body;
  if (!Array.isArray(fileIds) || !fileIds.length || fileIds.some(id => !/^[a-f0-9]{24}$/i.test(id))) {
    return res.status(400).json({ message: "Valid file IDs are required" });
  }

  const deleted = [];
  const failed = [];
  for (const fileId of new Set(fileIds)) {
    const owner = { _id: fileId, ownerId: req.userId };
    try {
      const file = await metaDataModel.findOneAndUpdate(
        { ...owner, chunksMetadata: { $not: { $elemMatch: { busyUntil: { $gt: new Date() } } } } },
        { $set: { status: "deleting", isPublic: false }, $unset: { shareToken: 1, shareExpiresAt: 1 } },
        { new: true }
      );
      if (!file) {
        const busy = await metaDataModel.exists(owner);
        failed.push({ fileId, status: busy ? 409 : 404, reason: busy ? "Upload in progress. Retry deletion." : "File not found" });
        continue;
      }

      const references = file.chunksMetadata.filter(chunk => chunk.messageId || chunk.pendingName);
      if (references.length) {
        const channel = await client.channels.fetch(file.channelId || process.env.DISCORD_CHANNEL_ID);
        for (const chunk of references) {
          const ids = chunk.messageId ? [chunk.messageId] : await findPendingMessages(channel, chunk);
          for (const id of ids) await deleteMessage(channel, id);
          const reference = chunk.messageId ? { messageId: chunk.messageId } : { pendingName: chunk.pendingName };
          await metaDataModel.updateOne({ ...owner, status: "deleting" }, {
            $pull: { chunksMetadata: reference },
          });
        }
      }

      const result = await metaDataModel.deleteOne({
        ...owner, status: "deleting",
        chunksMetadata: { $not: { $elemMatch: { $or: [
          { messageId: { $type: "string", $ne: "" } }, { pendingName: { $type: "string" } },
        ] } } },
      });
      if (!result.deletedCount && await metaDataModel.exists(owner)) throw new Error("Cleanup incomplete");
      deleted.push(fileId);
    } catch (error) {
      console.error("File cleanup interrupted:", error.message);
      failed.push({ fileId, status: 503, reason: "Deletion incomplete. Retry deletion to finish cleanup." });
    }
  }
  if (failed.length) return res.status(failed[0].status).json({ message: failed[0].reason, deleted, failed });
  return res.json({ message: "Files deleted successfully", deleted });
};

export const fileDetails = async (req, res) => {
  const fileId = req.body.fileId;
  try {
    if (!fileId) {
      return res.status(400).json({ message: "File ID is required" });
    }

    const metaData = await metaDataModel.findOne({ _id: fileId, ownerId: req.userId }).select("-chunksMetadata -channelId");
    if (!metaData) {
      return res.status(404).json({ message: "File not found" });
    }

    res.set("Cache-Control", "private, no-store").status(200).json({ fileDetails: metaData });
  }
  catch (error) {
    console.error("Error fetching file details:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};


export const uploadStatus = async (req, res) => {
  try {
    const { fileId } = req.params;
    const userId = req.userId;

    const metaData = await metaDataModel.findById(fileId);
    if (!metaData) {
      return res.status(404).json({ message: "File not found" });
    }

    if (metaData.ownerId?.toString() !== userId) {
      return res.status(403).json({ message: "Not authorized" });
    }

    // Which chunks already have a Discord message (1-based indices)
    const uploadedChunks = metaData.chunksMetadata
      .filter((c) => c.messageId && c.messageId !== "")
      .map((c) => c.chunkIndex);

    res.status(200).json({
      fileId: metaData._id,
      fileName: metaData.fileName,
      fileSize: metaData.fileSize,
      fileType: metaData.fileType,
      totalChunks: metaData.totalChunks,
      uploadedChunks,
      status: metaData.status,
    });
  } catch (error) {
    console.error("Error getting upload status:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const createShareLink = async (req, res) => {
  try {
    const { fileId, expiresIn } = req.body; // expiresIn in hours
    const userId = req.userId;

    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = expiresIn
      ? new Date(Date.now() + expiresIn * 60 * 60 * 1000)
      : null;

    if (expiresIn != null && (!Number.isFinite(Number(expiresIn)) || Number(expiresIn) <= 0 || !Number.isFinite(expiresAt?.getTime()))) {
      return res.status(400).json({ message: "Invalid link expiry" });
    }
    const result = await metaDataModel.updateOne(
      { _id: fileId, ownerId: userId, status: "complete" },
      { $set: { shareToken: token, shareExpiresAt: expiresAt, isPublic: true } }
    );
    if (!result.matchedCount) return res.status(404).json({ message: "Completed file not found" });

    res.status(200).json({
      shareToken: token,
      shareUrl: `${process.env.FRONTEND_URL}/shared/${token}`,
      expiresAt,
    });
  } catch (error) {
    console.error("Error creating share link:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const removeShareLink = async (req, res) => {
  try {
    const { fileId } = req.body;
    const userId = req.userId;

    const result = await metaDataModel.updateOne(
      { _id: fileId, ownerId: userId },
      { $set: { isPublic: false }, $unset: { shareToken: 1, shareExpiresAt: 1 } }
    );
    if (!result.matchedCount) return res.status(404).json({ message: "File not found" });

    res.status(200).json({ message: "Share link removed" });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

export const downloadSharedFile = async (req, res) => {
  try {
    const { token } = req.params;

    const metaData = await metaDataModel.findOne({
      shareToken: token,
      isPublic: true,
    });

    if (!metaData) {
      return res.status(404).json({ message: "Shared file not found" });
    }

    // Check expiry
    if (metaData.shareExpiresAt && metaData.shareExpiresAt <= new Date()) {
      return res.status(410).json({ message: "Share link has expired" });
    }

    if (metaData.status !== "complete") {
      return res.status(400).json({ message: "File not available" });
    }

    const encodedFilename = encodeURIComponent(metaData.fileName);
    res.setHeader("Content-Type", metaData.fileType);
    res.setHeader(
      "Content-Disposition",
      `attachment; filename*=UTF-8''${encodedFilename}`
    );
    res.setHeader("Content-Length", metaData.fileSize);

    await streamFileFromDiscord(metaData, res);
  } catch (error) {
    console.error("Error downloading shared file:", error);
    if (!res.headersSent) {
      res.status(500).json({ message: "Internal server error" });
    }
  }
};

export const getSharedFileInfo = async (req, res) => {
  try {
    const { token } = req.params;

    const metaData = await metaDataModel
      .findOne({ shareToken: token, isPublic: true, status: "complete" })
      .select("fileName fileSize fileType uploadDate shareExpiresAt");

    if (!metaData) {
      return res.status(404).json({ message: "Shared file not found" });
    }

    if (metaData.shareExpiresAt && metaData.shareExpiresAt <= new Date()) {
      return res.status(410).json({ message: "Share link has expired" });
    }

    res.status(200).json({
      fileName: metaData.fileName,
      fileSize: metaData.fileSize,
      fileType: metaData.fileType,
      uploadDate: metaData.uploadDate,
      expiresAt: metaData.shareExpiresAt,
    });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getStorageStats = async (req, res) => {
  try {
    const userId = req.userId;

    const files = await metaDataModel
      .find({ ownerId: userId, status: "complete" })
      .select("fileName fileSize fileType uploadDate")
      .sort({ uploadDate: -1 });

    const totalSize = files.reduce((sum, f) => sum + (f.fileSize || 0), 0);
    const fileCount = files.length;

    // Size AND count by category
    const categories = {};
    files.forEach((f) => {
      const mime = (f.fileType || "").toLowerCase();
      let category = "Other";
      if (mime.startsWith("image/")) category = "Images";
      else if (mime.startsWith("video/")) category = "Videos";
      else if (mime.startsWith("audio/")) category = "Audio";
      else if (mime.includes("pdf")) category = "PDFs";
      else if (mime.includes("text") || mime.includes("json")) category = "Text";
      else if (mime.includes("zip") || mime.includes("rar") || mime.includes("tar")) category = "Archives";
      else if (mime.includes("word") || mime.includes("document") || mime.includes("spreadsheet")) category = "Documents";

      if (!categories[category]) {
        categories[category] = { count: 0, size: 0 };
      }
      categories[category].count++;
      categories[category].size += f.fileSize || 0;
    });

    // Recent uploads
    const recentUploads = files.slice(0, 5).map((f) => ({
      id: f._id,
      name: f.fileName,
      size: f.fileSize,
      type: f.fileType,
      uploadedAt: f.uploadDate,
    }));

    // Largest files
    const largestFiles = [...files]
      .sort((a, b) => (b.fileSize || 0) - (a.fileSize || 0))
      .slice(0, 5)
      .map((f) => ({
        id: f._id,
        name: f.fileName,
        size: f.fileSize,
        type: f.fileType,
      }));

    res.json({
      totalSize,
      fileCount,
      storageLimit: 1073741824, // 1GB — replace with user's actual limit
      categories,
      recentUploads,
      largestFiles,
    });
  } catch (error) {
    console.error("Error getting storage stats:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};