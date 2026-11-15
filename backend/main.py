"""HTTP API FractalForge M0–M1."""
from io import BytesIO
from typing import Literal
from fastapi import FastAPI
from fastapi.responses import Response
from pydantic import BaseModel, Field, ConfigDict
from .engine import escape_counts, render_png
from .research import box_counting

app = FastAPI(title='FractalForge', version='0.1.0')

class RenderRequest(BaseModel):
    model_config = ConfigDict(extra='forbid')
    model: Literal['mandelbrot', 'julia'] = 'mandelbrot'
    width: int = Field(800, ge=32, le=1200)
    height: int = Field(600, ge=32, le=900)
    center_x: float = Field(-0.5, ge=-1e5, le=1e5, allow_inf_nan=False)
    center_y: float = Field(0, ge=-1e5, le=1e5, allow_inf_nan=False)
    span: float = Field(3.2, gt=1e-12, le=1e5, allow_inf_nan=False)
    max_iter: int = Field(150, ge=1, le=1000)
    c_real: float = Field(-0.7, ge=-1e3, le=1e3, allow_inf_nan=False)
    c_imag: float = Field(0.27015, ge=-1e3, le=1e3, allow_inf_nan=False)
    palette: Literal['ocean', 'fire', 'mono'] = 'ocean'

@app.get('/api/health')
def health():
    return {'status': 'ok', 'version': '0.1.0'}

@app.post('/api/render')
def render(req: RenderRequest):
    counts = escape_counts(req.model, req.width, req.height, req.center_x, req.center_y, req.span, req.max_iter, req.c_real, req.c_imag)
    return Response(render_png(counts, req.max_iter, req.palette), media_type='image/png')

@app.post('/api/research/box-counting')
def analyze(req: RenderRequest):
    counts = escape_counts(req.model, req.width, req.height, req.center_x, req.center_y, req.span, req.max_iter, req.c_real, req.c_imag)
    mask = counts == req.max_iter
    try:
        return box_counting(mask)
    except ValueError as exc:
        from fastapi import HTTPException
        raise HTTPException(status_code=422, detail=str(exc)) from exc
