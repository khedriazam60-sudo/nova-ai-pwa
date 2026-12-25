import os
import random
import tempfile

import gradio as gr
import spaces
import torch
from diffusers import WanPipeline
from diffusers.utils import export_to_video

MODEL_ID = "Wan-AI/Wan2.2-TI2V-5B-Diffusers"

# Wan 2.2 TI2V 5B is a large model. ZeroGPU provides a shared GPU only
# during decorated calls; keep the pipeline on CPU between requests.
pipe = WanPipeline.from_pretrained(
    MODEL_ID,
    torch_dtype=torch.bfloat16,
)
pipe.enable_model_cpu_offload()
pipe.vae.enable_tiling()
pipe.set_progress_bar_config(disable=True)


@spaces.GPU(duration=180)
def generate_video(prompt: str, duration: int, seed: int):
    if not prompt or not prompt.strip():
        raise gr.Error("Please enter a video prompt.")

    duration = max(3, min(int(duration), 8))
    actual_seed = int(seed) if int(seed) >= 0 else random.randint(0, 2**31 - 1)
    generator = torch.Generator(device="cuda").manual_seed(actual_seed)

    # 16 fps, short clips to fit shared free GPU windows as far as possible.
    frame_count = duration * 16 + 1
    result = pipe(
        prompt=prompt.strip(),
        height=480,
        width=832,
        num_frames=frame_count,
        num_inference_steps=20,
        guidance_scale=5.0,
        generator=generator,
    )
    frames = result.frames[0]

    fd, output_path = tempfile.mkstemp(suffix=".mp4")
    os.close(fd)
    export_to_video(frames, output_path, fps=16)
    return output_path, f"Seed: {actual_seed}"


with gr.Blocks(title="NOVA AI Video Engine") as demo:
    gr.Markdown("# NOVA AI · Video Engine\nWan 2.2 TI2V-5B · Text to Video")
    prompt = gr.Textbox(
        label="Video prompt",
        placeholder="Describe the scene, camera movement, lighting and motion...",
        lines=4,
    )
    duration = gr.Radio([3, 5, 8], value=3, label="Duration (seconds)")
    seed = gr.Number(value=-1, precision=0, label="Seed (-1 = random)")
    output = gr.Video(label="Generated video")
    seed_info = gr.Textbox(label="Generation info")
    run = gr.Button("Generate video", variant="primary")
    run.click(
        generate_video,
        inputs=[prompt, duration, seed],
        outputs=[output, seed_info],
        api_name="generate_video",
    )

demo.queue(max_size=2).launch()
