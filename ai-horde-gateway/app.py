import time
from collections import defaultdict, deque
from fastapi import FastAPI, Header, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import httpx

API="https://aihorde.net/api/v2"
app=FastAPI(title="NOVA AI Horde Gateway",version="1.0.0")
app.add_middleware(CORSMiddleware,allow_origins=["https://nova-studio.khedriazam60.workers.dev"],allow_methods=["GET","POST"],allow_headers=["Authorization","Content-Type"])
hits=defaultdict(deque)
status_cache={}
def throttle(ip,limit=120):
    now=time.time(); q=hits[ip]
    while q and now-q[0]>60:q.popleft()
    if len(q)>=limit: raise HTTPException(429,"Gateway rate limit exceeded")
    q.append(now)
class Job(BaseModel):
    prompt:str=Field(min_length=1,max_length=1800)
    width:int=Field(default=640,ge=256,le=1024)
    height:int=Field(default=640,ge=256,le=1024)
    model:str|None=None
    source_image:str|None=None
    source_processing:str="img2img"
    denoising_strength:float=Field(default=0.65,ge=0.1,le=0.95)
@app.get("/health")
async def health(): return {"ok":True,"service":"nova-ai-horde-gateway","provider":"aihorde"}
@app.post("/v2/generate")
async def generate(job:Job,request:Request):
    throttle(request.client.host if request.client else "unknown",12)
    payload={"prompt":job.prompt,"params":{"width":job.width,"height":job.height,"steps":25,"n":1,"sampler_name":"k_euler","cfg_scale":7,**({"source_image":job.source_image,"source_processing":job.source_processing,"denoising_strength":job.denoising_strength} if job.source_image else {})},"nsfw":False,"censor_nsfw":True,"models":[job.model] if job.model else []}
    headers={"apikey":"0000000000","Client-Agent":"NOVA-Studio:1.0"}
    async with httpx.AsyncClient(timeout=25) as client:
        try:
            r=await client.post(API+"/generate/async",json=payload,headers=headers)
            if r.status_code>=400: raise HTTPException(r.status_code,"AI Horde: "+r.text[:500])
            return r.json()
        except httpx.TimeoutException: raise HTTPException(504,"AI Horde submit timeout")
@app.get("/v2/status/{job_id}")
async def status(job_id:str,request:Request):
    throttle(request.client.host if request.client else "unknown",30)
    cached=status_cache.get(job_id)
    if cached and time.time()-cached[0]<15: return cached[1]
    headers={"apikey":"0000000000","Client-Agent":"NOVA-Studio:1.0"}
    async with httpx.AsyncClient(timeout=20) as client:
        try:
            s=await client.get(API+"/generate/status/"+job_id,headers=headers)
            if s.status_code==429: raise HTTPException(429,"AI Horde rate limit; retry after 15 seconds")
            if s.status_code>=500: raise HTTPException(503,"AI Horde temporarily unavailable; retry after 15 seconds")
            if s.status_code>=400: raise HTTPException(s.status_code,"AI Horde status: "+s.text[:400])
            data=s.json()
            if data.get("done") and data.get("generations"):
                g=data["generations"][0]
                data["image_url"]=g.get("img")
            status_cache[job_id]=(time.time(),data)
            if len(status_cache)>500:
                for k,v in list(status_cache.items()):
                    if time.time()-v[0]>60: status_cache.pop(k,None)
            return data
        except httpx.TimeoutException: raise HTTPException(504,"AI Horde status timeout")
