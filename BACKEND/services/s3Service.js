const AWS = require("aws-sdk");

AWS.config.update({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION,
});

const s3 = new AWS.S3();

async function uploadToS3(data, filename, userId) {
  const params = {
    Bucket: process.env.S3_BUCKET_NAME,
    Key: `expenses/user-${userId}/${filename}`,
    Body: data,
    ContentType: "text/csv",
  };

  const result = await s3.upload(params).promise();
  return params.Key;
}

async function generatePresignedUrl(fileKey) {
  const params = {
    Bucket: process.env.S3_BUCKET_NAME,
    Key: fileKey,
    Expires: 604800, // 7 days
  };

  return await s3.getSignedUrlPromise("getObject", params);
}

module.exports = {
  uploadToS3,
  generatePresignedUrl,
};
