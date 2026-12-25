import random
import gradio as gr
import spaces
import torch
from diffusers import AutoPipelineForText2Image

MODEL_ID = "stabilityai/sdxl-turbo"
pipe = AutoPipelineForText2Image.from_pretrained(
    MODEL_ID, torch_dtype=torch.float16, variant="fp16"
)

STYLE_PRESETS = {
    "Photorealistic": "photorealistic, natural skin texture, realistic lighting, high detail",
    "Cinematic": "cinematic composition, dramatic lighting, film still, rich atmosphere",
    "Fashion editorial": "high-end fashion editorial photography, studio styling, refined composition",
    "Fantasy": "fantasy concept art, intricate details, atmospheric lighting",
    "Minimalist": "minimalist composition, clean background, refined visual design",
    "Product photo": "premium commercial product photography, controlled studio lighting",
    "Anime": "high-quality anime illustration, expressive composition, detailed background",
}

@spaces.GPU(duration=60)
def generate(prompt, style, width, height, steps, seed):
    if not prompt or not prompt.strip():
        raise gr.Error("Please enter a prompt.")
    actual_seed = int(seed) if seed >= 0 else random.randint(0, 2**31 - 1)
    generator = torch.Generator(device="cuda").manual_seed(actual_seed)
    pipe.to("cuda")
    try:
        image = pipe(
            prompt=f"{prompt.strip()}, {STYLE_PRESETS[style]}",
            num_inference_steps=int(steps),
            guidance_scale=0.0,
            width=int(width),
            height=int(height),
            generator=generator,
        ).images[0]
    finally:
        pipe.to("cpu")
        if torch.cuda.is_available():
            torch.cuda.empty_cache()
    return image, f"Seed: {actual_seed}"

with gr.Blocks() as demo:
    prompt = gr.Textbox(label="Prompt")
    style = gr.Dropdown(list(STYLE_PRESETS), value="Photorealistic")
    width = gr.Number(value=512)
    height = gr.Number(value=512)
    steps = gr.Number(value=2)
    seed = gr.Number(value=-1)
    output = gr.Image()
    seed_info = gr.Textbox()
    run = gr.Button("Generate")
    run.click(generate, [prompt, style, width, height, steps, seed], [output, seed_info], api_name="generate")

demo.queue(max_size=8).launch()
