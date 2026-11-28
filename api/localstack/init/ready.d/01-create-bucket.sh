#!/bin/bash

set -e

echo "Checking S3 bucket..."

if awslocal s3api head-bucket \
    --bucket "${S3_BUCKET_NAME}" 2>/dev/null; then

    echo "Bucket ${S3_BUCKET_NAME} already exists."

else

    echo "Creating bucket ${S3_BUCKET_NAME}..."

    awslocal s3 mb "s3://${S3_BUCKET_NAME}"

    echo "Bucket created successfully!"

fi