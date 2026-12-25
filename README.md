# NOVA AI PWA

Persian RTL installable AI studio for image and video generation.

## Frontend
GitHub Pages → Settings → Pages → Deploy from a branch → `main` → `/(root)`.

## Image engine
The existing `huggingface-backend` folder is a Gradio SDXL-Turbo app. Create a Hugging Face Space (Gradio, ZeroGPU hardware), upload the three files from that folder, wait for it to build, then copy its `https://<user>-<space>.hf.space` URL into Image settings in NOVA.

## Video engine
The `video-backend` folder contains a separate Gradio Space app based on Wan 2.2 TI2V-5B. Create a second Hugging Face Space, choose Gradio and ZeroGPU, upload the files in `video-backend`, wait for the Space to build, then copy its `https://<user>-<space>.hf.space` URL into Video settings in NOVA.

## Free-tier limits
Free is not unlimited. Hugging Face ZeroGPU currently documents 5 minutes of GPU time per day for a free account, with queue priority depending on remaining quota. Video generation is especially GPU-intensive and may take a long time or fail when the shared quota is exhausted. Check the current provider limits before relying on it for regular production.

## Open-source engines
- Image frontend/backend: SDXL Turbo + Diffusers
- Video backend: Wan 2.2 TI2V-5B + Diffusers
- Optional advanced workflow engine: [ComfyUI](https://github.com/Comfy-Org/ComfyUI)

Never put Hugging Face access tokens or other secrets in frontend JavaScript or a public GitHub repository.
