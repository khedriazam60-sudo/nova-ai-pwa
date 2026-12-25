---
title: NOVA AI Video Engine
emoji: 🎬
colorFrom: purple
colorTo: pink
sdk: gradio
sdk_version: 5.23.1
app_file: app.py
pinned: false
---

# NOVA AI Video Engine

Gradio API backend for the NOVA AI PWA. Uses Wan 2.2 TI2V-5B with Diffusers.

## Deploy
Create a Hugging Face Space with Gradio SDK and select ZeroGPU hardware. Upload `app.py`, `requirements.txt`, and this README. Wait for the build to finish, then copy the Space URL into NOVA AI → Video → Settings.

The app exposes `generate_video` with inputs: prompt, duration (3/5/8 seconds), seed. Output: MP4 video and seed information.

## Important
- Free ZeroGPU has a small daily quota and shared queue. It is not unlimited or guaranteed to complete every request.
- Wan 2.2 5B video generation is GPU-intensive. Short clips are selected to reduce resource use.
- Model downloads and first startup may take time.
- Review the model card and license terms before commercial use.
