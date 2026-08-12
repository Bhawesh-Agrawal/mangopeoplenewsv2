#!/bin/bash
# =============================================================================
# GCP Setup Script for Mango People News Frontend
# Run this ONCE to create all required GCP resources
# =============================================================================
set -euo pipefail

# ======================== CONFIGURATION ========================
# UPDATE THESE VALUES BEFORE RUNNING
export PROJECT_ID="mangopeoplenews"        # Your GCP project ID
export REGION="asia-southeast1"             # Your preferred region
export AR_REPO="mpn-images"               # Artifact Registry repo name
export SA_NAME="mpn-cloudrun-sa"          # Cloud Run service account name
export WIF_POOL="github-pool"             # Workload Identity pool name
export WIF_PROVIDER="github-provider"     # WIF OIDC provider name
export GITHUB_REPO="OWNER/mangopeoplenewsv2"  # <-- REPLACE: your GitHub org/repo

# ======================== COLORS ========================
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

info()  { echo -e "${GREEN}[INFO]${NC} $1"; }
warn()  { echo -e "${YELLOW}[WARN]${NC} $1"; }
error() { echo -e "${RED}[ERROR]${NC} $1"; exit 1; }

# ======================== CHECKS ========================
info "Checking prerequisites..."
command -v gcloud >/dev/null 2>&1 || error "gcloud CLI not found. Install: https://cloud.google.com/sdk/docs/install"
gcloud auth list --filter="status:ACTIVE" --format="value(account)" | grep -q . || error "Not authenticated. Run: gcloud auth login"
info "gcloud authenticated as: $(gcloud auth list --filter='status:ACTIVE' --format='value(account))"

# ======================== STEP 1: Artifact Registry ========================
info "Step 1: Creating Artifact Registry repository..."
if gcloud artifacts repositories describe $AR_REPO --location=$REGION --project=$PROJECT_ID &>/dev/null; then
  warn "Artifact Registry repo '$AR_REPO' already exists, skipping."
else
  gcloud artifacts repositories create $AR_REPO \
    --repository-format=docker \
    --location=$REGION \
    --description="Docker images for Mango People News" \
    --project=$PROJECT_ID
  info "Created Artifact Registry repo: $AR_REPO"
fi

# ======================== STEP 2: Service Account ========================
info "Step 2: Creating Cloud Run service account..."
if gcloud iam service-accounts describe ${SA_NAME}@${PROJECT_ID}.iam.gserviceaccount.com &>/dev/null; then
  warn "Service account '$SA_NAME' already exists, skipping creation."
else
  gcloud iam service-accounts create $SA_NAME \
    --display-name="Cloud Run Service Account - MPN" \
    --project=$PROJECT_ID
  info "Created service account: $SA_NAME"
fi

SA_EMAIL="${SA_NAME}@${PROJECT_ID}.iam.gserviceaccount.com"

# ======================== STEP 3: IAM Bindings ========================
info "Step 3: Assigning IAM roles to service account..."

gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:${SA_EMAIL}" \
  --role="roles/run.developer" \
  --condition=None 2>/dev/null || warn "roles/run.developer binding may already exist"

gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:${SA_EMAIL}" \
  --role="roles/secretmanager.secretAccessor" \
  --condition=None 2>/dev/null || warn "roles/secretmanager.secretAccessor binding may already exist"

info "IAM roles assigned."

# ======================== STEP 4: Workload Identity Federation ========================
info "Step 4: Setting up Workload Identity Federation..."

if gcloud iam workload-identity-pools describe $WIF_POOL --location=global --project=$PROJECT_ID &>/dev/null; then
  warn "WIF pool '$WIF_POOL' already exists, skipping."
else
  gcloud iam workload-identity-pools create $WIF_POOL \
    --location="global" \
    --display-name="GitHub Actions pool" \
    --project=$PROJECT_ID
  info "Created WIF pool: $WIF_POOL"
fi

if gcloud iam workload-identity-pools providers describe-oidc $WIF_PROVIDER \
     --location=global --workload-identity-pool=$WIF_POOL --project=$PROJECT_ID &>/dev/null; then
  warn "WIF provider '$WIF_PROVIDER' already exists, skipping."
else
  gcloud iam workload-identity-pools providers create-oidc $WIF_PROVIDER \
    --location="global" \
    --workload-identity-pool=$WIF_POOL \
    --display-name="GitHub Actions provider" \
    --issuer-uri="https://token.actions.githubusercontent.com" \
    --attribute-mapping="google.subject=assertion.sub,attribute.actor=assertion.actor,attribute.repository=assertion.repository,attribute.repository_owner=assertion.repository_owner" \
    --project=$PROJECT_ID
  info "Created WIF provider: $WIF_PROVIDER"
fi

# ======================== STEP 5: Allow GitHub repo to impersonate SA ========================
info "Step 5: Binding GitHub repo to service account..."

PROJECT_NUM=$(gcloud projects describe $PROJECT_ID --format='value(projectNumber)')

gcloud iam service-accounts add-iam-policy-binding $SA_EMAIL \
  --role="roles/iam.workloadIdentityUser" \
  --member="principalSet://iam.googleapis.com/projects/${PROJECT_NUM}/locations/global/workloadIdentityPools/${WIF_POOL}/attribute.repository/${GITHUB_REPO}" \
  2>/dev/null || warn "WIF binding may already exist"

info "GitHub repo ${GITHUB_REPO} can now impersonate ${SA_EMAIL}"

# ======================== STEP 6: Secret Manager Secrets ========================
info "Step 6: Creating Secret Manager secrets..."

SECRETS=("backend-api-url" "site-url" "google-client-id" "turnstile-site-key")
SECRET_VALUES=(
  "https://api.mangopeoplenews.com/api/v1"
  "https://www.mangopeoplenews.com"
  ""
  ""
)

for i in "${!SECRETS[@]}"; do
  SECRET_NAME="${SECRETS[$i]}"
  if gcloud secrets describe $SECRET_NAME --project=$PROJECT_ID &>/dev/null; then
    warn "Secret '$SECRET_NAME' already exists, skipping creation."
  else
    echo -n "${SECRET_VALUES[$i]}" | gcloud secrets create $SECRET_NAME --data-file=- --project=$PROJECT_ID
    info "Created secret: $SECRET_NAME"
  fi
done

# Grant SA access to read secrets
for SECRET_NAME in "${SECRETS[@]}"; do
  gcloud secrets add-iam-policy-binding $SECRET_NAME \
    --member="serviceAccount:${SA_EMAIL}" \
    --role="roles/secretmanager.secretAccessor" \
    --project=$PROJECT_ID \
    2>/dev/null || warn "Secret IAM binding for '$SECRET_NAME' may already exist"
done

# ======================== SUMMARY ========================
echo ""
echo "============================================="
echo "  GCP SETUP COMPLETE"
echo "============================================="
echo ""
echo "Resources created:"
echo "  Artifact Registry:  ${REGION}-docker.pkg.dev/${PROJECT_ID}/${AR_REPO}"
echo "  Service Account:    ${SA_EMAIL}"
echo "  WIF Pool:           ${WIF_POOL}"
echo "  WIF Provider:       ${WIF_PROVIDER}"
echo "  Secrets:            ${SECRETS[*]}"
echo ""
echo "Next steps:"
echo "  1. Update secret values if needed:"
echo "     echo -n 'YOUR_VALUE' | gcloud secrets versions add SECRET_NAME --data-file=-"
echo ""
echo "  2. Add these GitHub repository secrets:"
echo "     GCP_PROJECT_ID = ${PROJECT_ID}"
echo "     GCP_REGION     = ${REGION}"
echo "     GCP_AR_REPO    = ${AR_REPO}"
echo "     GCP_SA_EMAIL   = ${SA_EMAIL}"
echo "     GCP_WIF_POOL   = ${WIF_POOL}"
echo ""
echo "  3. Push to main branch to trigger deployment:"
echo "     git push origin main"
echo ""
