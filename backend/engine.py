"""Математическое ядро FractalForge: escape-time множества."""
import numpy as np
from PIL import Image
from io import BytesIO

PALETTES = {'ocean': ((8, 18, 42), (34, 143, 201), (248, 220, 125)), 'fire': ((12, 8, 24), (217, 63, 24), (255, 230, 128)), 'mono': ((10, 10, 10), (145, 145, 145), (245, 245, 245))}

def escape_counts(model: str, width: int, height: int, center_x: float, center_y: float, span: float, max_iter: int, c_real: float = -0.7, c_imag: float = 0.27015) -> np.ndarray:
    """Возвращает число выполненных итераций до выхода; max_iter означает невыход."""
    xs = center_x + (np.arange(width) + 0.5 - width / 2) * span / width
    ys = center_y - (np.arange(height) + 0.5 - height / 2) * span / width
    coords = xs[None, :] + 1j * ys[:, None]
    if model == 'mandelbrot':
        z = np.zeros((height, width), dtype=np.complex128)
        c = coords
    elif model == 'julia':
        z = np.broadcast_to(coords, (height, width)).copy()
        c = complex(c_real, c_imag)
    else:
        raise ValueError('Неизвестное семейство фракталов')
    counts = np.full((height, width), max_iter, dtype=np.int32)
    active = np.ones((height, width), dtype=bool)
    for i in range(1, max_iter + 1):
        z[active] = z[active] * z[active] + (c[active] if isinstance(c, np.ndarray) else c)
        escaped = active & (np.abs(z) > 2)
        counts[escaped] = i
        active[escaped] = False
        if not active.any():
            break
    return counts

def render_png(counts: np.ndarray, max_iter: int, palette: str) -> bytes:
    colors = np.array(PALETTES[palette], dtype=float)
    t = np.clip(counts.astype(float) / max_iter, 0, 1)
    rgb = np.zeros((*counts.shape, 3), dtype=np.uint8)
    outside = counts < max_iter
    f = np.sqrt(t[outside]) * 2
    left = np.minimum(f.astype(int), 1)
    blend = (f - left)[:, None]
    rgb[outside] = ((1 - blend) * colors[left] + blend * colors[left + 1]).astype(np.uint8)
    out = BytesIO()
    Image.fromarray(rgb, 'RGB').save(out, format='PNG')
    return out.getvalue()
