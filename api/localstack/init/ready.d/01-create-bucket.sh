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

echo "Configuring S3 bucket CORS..."

awslocal s3api put-bucket-cors \
    --bucket "${S3_BUCKET_NAME}" \
    --cors-configuration '{
        "CORSRules": [
            {
                "AllowedOrigins": [
                    "http://localhost:3000"
                ],
                "AllowedMethods": [
                    "GET",
                    "HEAD"
                ],
                "AllowedHeaders": [
                    "*"
                ],
                "ExposeHeaders": [
                    "ETag",
                    "Content-Length",
                    "Content-Type",
                    "Accept-Ranges",
                    "Content-Range"
                ],
                "MaxAgeSeconds": 3600
            }
        ]
    }'

echo "S3 bucket CORS configured successfully!"
