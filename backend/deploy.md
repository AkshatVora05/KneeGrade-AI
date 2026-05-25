# 🚀 Hugging Face Spaces Deployment Playbook

This guide covers step-by-step instructions for deploying your **Knee Osteoarthritis FastAPI backend** containing the **1GB weights file (`best_model.pth`)** to a free **Hugging Face Space (CPU Basic, 16GB RAM)**.

---

## 📋 Prerequisites & Tools

1. **Hugging Face Account:** Register at [huggingface.co](https://huggingface.co) (completely free).
2. **Git installed** on your machine.
3. **Git LFS (Large File Storage):** You **must** install Git LFS to push files larger than 100MB to Hugging Face.
   - **Windows:** Download the installer from [git-lfs.com](https://git-lfs.com) and run it, or install via winget:
     ```powershell
     winget install GitHub.GitLFS
     ```

---

## 🛠️ Step 1: Initialize Git LFS and Prepare Backend Repository

Open your terminal (PowerShell or Git Bash), navigate to the `backend` directory, and initialize a new git repository if it doesn't already have one.

```powershell
# Navigate to the backend directory
cd e:\KneeGrade\backend

# Initialize Git
git init

# Initialize Git LFS in this folder
git lfs install
```

Now, tell Git LFS to track files with the `.pth` extension (your model weights) to prevent standard Git from rejecting the upload:

```powershell
# Register .pth files to Git LFS tracking
git lfs track "*.pth"

# Confirm tracking file is registered
git add .gitattributes
```

---

## 📦 Step 2: Ensure Weights File is in Position

Ensure your `best_model.pth` file is located inside a folder called `Model` directly under the `backend` directory:
- Correct absolute path: `e:\KneeGrade\backend\Model\best_model.pth`

*(Note: Hugging Face runs completely in isolation, so the weights file must reside inside the repository folder you upload).*

---

## ☁️ Step 3: Create a Hugging Face Space

1. Log in to [huggingface.co](https://huggingface.co).
2. Click on your profile picture in the top-right corner and select **"New Space"**.
3. Configure your new Space:
   - **Space Name:** `KneeGrade-API` (or any name you prefer).
   - **License:** Open-source (MIT / Apache 2.0) or private.
   - **SDK/Template:** Select **Docker** (very important!).
   - **Docker Template:** Choose **Blank** (our custom `Dockerfile` handles everything).
   - **Space Hardware:** Select **CPU Basic (Free - 2 vCPU, 16GB RAM)**.
   - **Visibility:** Public (or Private if you prefer, but Public makes Next.js connection simpler).
4. Click **Create Space**.

---

## 🚀 Step 4: Clone Space Repository & Push Backend Code

Hugging Face will give you a Git clone URL for your new Space, which looks like:
`https://huggingface.co/spaces/YOUR_USERNAME/KneeGrade-API`

We will add this URL as a remote destination to our local repository and push:

```powershell
# 1. Stage all files (this includes the 1.03GB best_model.pth!)
git add .

# 2. Commit the codebase
git commit -m "feat: initial FastAPI backend with PyTorch model and Docker configurations"

# 3. Add the Hugging Face Space repository as a remote named 'huggingface'
git remote add huggingface https://huggingface.co/spaces/YOUR_USERNAME/KneeGrade-API

# 4. Push code to Hugging Face
# You will be prompted to enter your Hugging Face username and your Git Access Token (passwords are deprecated).
# You can generate a token in Hugging Face: Settings -> Access Tokens (Write permission required).
git push -u huggingface master --force
```

*Note: Since the model weights are 1GB, the upload might take a few minutes depending on your internet upload speed. Git LFS will display a progress bar as it uploads.*

---

## 🔎 Step 5: Verify Deployment Status

1. Return to your Hugging Face Space page in your web browser.
2. You will see a blue build badge in the top bar: **"Building"** ➡️ **"Running"**.
3. Click the **"Logs"** tab to see your FastAPI container build and launch.
4. Once it displays **"Running"**, your API is live!
5. Test the Healthcheck endpoint. Your Space has a public direct URL structure:
   `https://YOUR_USERNAME-KneeGrade-API.hf.space/api/health`
   
   Visiting it should return:
   ```json
   {
     "status": "healthy",
     "model_status": "loaded",
     "model_path": "/home/user/app/Model/best_model.pth"
   }
   ```

Now, your 100% free production backend is fully operational and ready to receive radiographs from the frontend!
