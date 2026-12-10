
## Double-Layer Authentication
You need to log in twice. Once as You (the user), and once as the Application (your local code/MCP client).

Terminal window
### 1. User Login (Opens Browser)
gcloud auth login

### 2. Application Default Credentials (ADC) Login
### This allows the MCP server to "impersonate" you securely.
gcloud auth application-default login

## Configure the Project & Permissions
Select your working project and enable the Stitch API. You must also grant your user permission to consume services.

Terminal window
### Replace [YOUR_PROJECT_ID] with your actual Google Cloud Project ID
PROJECT_ID="[YOUR_PROJECT_ID]"

gcloud config set project "$PROJECT_ID"

### Enable the Stitch API
gcloud beta services mcp enable stitch.googleapis.com --project="$PROJECT_ID"

### Grant Service Usage Consumer role
USER_EMAIL=$(gcloud config get-value account)
gcloud projects add-iam-policy-binding "$PROJECT_ID" \
    --member="user:$USER_EMAIL" \
    --role="roles/serviceusage.serviceUsageConsumer" \
    --condition=None


### Print the token

TOKEN=$(gcloud auth application-default print-access-token)

### Append only. Do not overwrite .env — it already stores VITE_SUPABASE_ANON_KEY.

printf '\nGOOGLE_CLOUD_PROJECT=%s\nSTITCH_ACCESS_TOKEN=%s\n' "$PROJECT_ID" "$TOKEN" >> .env

echo "Secrets generated in .env"