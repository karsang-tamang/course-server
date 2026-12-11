require("dotenv").config();
const {
  S3Client,
  PutObjectCommand,
  GetObjectCommand
} = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");

function normalizeEndpoint(rawEndpoint) {
  const trimmed = (rawEndpoint || "").trim();
  if (!trimmed) {
    throw new Error("Missing B2_ENDPOINT environment variable.");
  }
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  new URL(withProtocol);
  return withProtocol;
}

const s3 = new S3Client({
  endpoint: normalizeEndpoint(process.env.B2_ENDPOINT),
  region: (process.env.B2_REGION || "").trim() || "us-west-004",
  credentials: {
    accessKeyId: (process.env.B2_KEY_ID || "").trim(),
    secretAccessKey: (process.env.B2_APPLICATION_KEY || "").trim()
  }
});

const bucket = (process.env.B2_BUCKET || "").trim();

async function uploadFile(key, body, contentType) {
  if (!bucket) {
    throw new Error("Missing B2_BUCKET environment variable.");
  }
  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    Body: body,
    ContentType: contentType
  });
  await s3.send(command);
}

async function getFileUrl(filename, expiresIn = 600) {
  if (!bucket) {
    throw new Error("Missing B2_BUCKET environment variable.");
  }
  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: filename
  });
  return getSignedUrl(s3, command, { expiresIn });
}

module.exports = { uploadFile, getFileUrl };