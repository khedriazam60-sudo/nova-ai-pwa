# NOVA Studio Cloudflare Worker

The source of the deployed Worker is stored in `cloudflare/worker.js`.

## Image engines

- Cloudflare Workers AI: FLUX.2 Klein 4B
- Cloudflare Workers AI: FLUX.2 Klein 9B
- Cloudflare Workers AI: FLUX.2 Dev
- Cloudflare Workers AI: FLUX.1 Schnell (text-only; no reference images)
- Automatic mode: tries Klein 4B, then Klein 9B.
- Klein 4B, Klein 9B and FLUX.2 Dev accept up to four reference images. The UI resizes them to below 512×512 before upload.

## GitHub's role

GitHub is used for source control, release history and CI/CD deployment. GitHub Models was retired on July 30, 2026; it is not an available inference provider.

## Deployment setup

The workflow deploys when changes are merged/pushed to `main`. Before merging, add these repository Actions secrets:

- `CLOUDFLARE_API_TOKEN`: a Cloudflare token with permission to edit Workers.
- `CLOUDFLARE_ACCOUNT_ID`: the Cloudflare account ID.

Keep `HF_TOKEN` configured as a Worker secret in Cloudflare. Never commit tokens.

## Cost

Workers AI image inference is metered in Neurons. A limited daily free allowance may apply, but usage beyond the allowance is billable. Check current Cloudflare pricing before scaling.
