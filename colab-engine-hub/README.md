# NOVA Colab Engine Hub

A separate, user-launched Google Colab workspace for experimenting with open-source image engines used alongside NOVA.

## v0.1: ComfyUI interactive workspace

- Uses the official ComfyUI repository.
- Checks whether a GPU is actually assigned by Colab.
- Installs ComfyUI dependencies in the temporary Colab runtime.
- Starts ComfyUI on the notebook runtime and displays it inside the notebook using Colab's own port iframe.
- Does not create ngrok, Cloudflare Tunnel, public endpoints, API keys, paid API calls, or background services.
- Does not download model weights automatically. The user must supply model files they are licensed to use.

## Open in Colab

[Open the ComfyUI Engine Hub](https://colab.research.google.com/github/khedriazam60-sudo/nova-ai-pwa/blob/main/colab-engine-hub/NOVA_ComfyUI_Engine_Hub.ipynb)

## Important limitations

- Colab GPU access, session duration, and free-tier availability are controlled by Google and are not guaranteed.
- This notebook is a manual interactive research workspace, not a persistent NOVA API backend. It cannot provide a reliable always-on engine endpoint.
- Do not use Colab as a public hosting service or expose the runtime with third-party tunnels.
- Uploaded model weights and generated files are temporary unless explicitly saved to Google Drive by the user.
- Check every model's license and usage restrictions before downloading or using it.
- Never paste API tokens, passwords, or private credentials into notebook cells.

## Roadmap

1. ComfyUI base workspace (this release)
2. Separate notebooks for upscaling and background removal, after model/runtime/license checks
3. Face-swap and video notebooks only after model license and runtime feasibility checks
4. Optional NOVA-side manual handoff workflow; no persistent API integration is promised for Colab
