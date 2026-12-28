#!/usr/bin/env bash
set -euo pipefail

# One-command deployment script for standard (non-Starter-Tier) GCP projects.
# Usage: ./render-worker/deploy.sh <PROJECT_ID> <REGION>
PROJECT_ID="${1:-decoded-buckeye-c4flp}"
REGION="${2:-asia-east1}"
REPO="ai-content-factory"
JOB_NAME="ai-content-render-worker"
BUCKET="${PROJECT_ID}-renders"
IMAGE="${REGION}-docker.pkg.dev/${PROJECT_ID}/${REPO}/${JOB_NAME}:latest"
PROJECT_NUMBER="$(gcloud projects describe "${PROJECT_ID}" --format='value(projectNumber)')"
SA="${PROJECT_NUMBER}-compute@developer.gserviceaccount.com"

echo "1) Enabling required APIs..."
gcloud services enable \
  run.googleapis.com \
  storage.googleapis.com \
  cloudbuild.googleapis.com \
  artifactregistry.googleapis.com \
  --project="${PROJECT_ID}"

echo "2) Creating GCS bucket ${BUCKET} with CORS + 7-day preview lifecycle..."
gcloud storage buckets create "gs://${BUCKET}" \
  --project="${PROJECT_ID}" \
  --location="${REGION}" \
  --uniform-bucket-level-access || true
gcloud storage buckets add-iam-policy-binding "gs://${BUCKET}" \
  --member="allUsers" \
  --role="roles/storage.objectViewer"
gcloud storage buckets update "gs://${BUCKET}" \
  --cors-file=render-worker/cors.json \
  --lifecycle-file=render-worker/lifecycle.json

echo "3) Granting IAM roles to ${SA}..."
for ROLE in roles/run.invoker roles/storage.objectAdmin roles/datastore.user; do
  gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
    --member="serviceAccount:${SA}" \
    --role="${ROLE}" --quiet
done

echo "4) Creating Artifact Registry repo & building render-worker image..."
gcloud artifacts repositories create "${REPO}" \
  --repository-format=docker \
  --location="${REGION}" \
  --project="${PROJECT_ID}" || true

gcloud builds submit \
  --project="${PROJECT_ID}" \
  --config=/dev/stdin . <<EOF
steps:
  - name: 'gcr.io/cloud-builders/docker'
    args: ['build', '-f', 'render-worker/Dockerfile', '-t', '${IMAGE}', '.']
images: ['${IMAGE}']
EOF

echo "5) Deploying Cloud Run Job ${JOB_NAME} (4 vCPU, 8Gi, 600s timeout, 1 retry)..."
gcloud run jobs deploy "${JOB_NAME}" \
  --project="${PROJECT_ID}" \
  --region="${REGION}" \
  --image="${IMAGE}" \
  --cpu=4 \
  --memory=8Gi \
  --task-timeout=600s \
  --max-retries=1 \
  --set-env-vars="GCS_BUCKET=${BUCKET},GCP_PROJECT_ID=${PROJECT_ID},FIRESTORE_DATABASE_ID=ai-content-factory-db" \
  --quiet

echo "6) Updating cloud-app env vars..."
gcloud run services update ai-content-factory \
  --project="${PROJECT_ID}" \
  --region="${REGION}" \
  --update-env-vars="GCP_PROJECT_ID=${PROJECT_ID},GCP_REGION=${REGION},RENDER_JOB_NAME=${JOB_NAME},GCS_BUCKET=${BUCKET}" \
  --quiet

echo "DONE: ${JOB_NAME} deployed to ${REGION} with bucket gs://${BUCKET}"
