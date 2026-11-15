"""Измерение box-counting для бинарных изображений."""
import numpy as np


def box_counting(mask: np.ndarray) -> dict:
    """Оценить наклон log N(s) к log(1/s) для непустых масштабов."""
    mask = np.asarray(mask, dtype=bool)
    if mask.ndim != 2 or min(mask.shape) < 8:
        raise ValueError('Требуется двумерная маска размером не менее 8×8')
    if not mask.any() or mask.all():
        raise ValueError('Маска должна содержать и заполненные, и пустые пиксели')
    sizes = []
    counts = []
    size = 1
    while size <= min(mask.shape) // 2:
        h, w = mask.shape
        ph, pw = (-h) % size, (-w) % size
        padded = np.pad(mask, ((0, ph), (0, pw)), constant_values=False)
        occupied = padded.reshape(padded.shape[0] // size, size, padded.shape[1] // size, size).any(axis=(1, 3))
        n = int(occupied.sum())
        if n > 0:
            sizes.append(size)
            counts.append(n)
        size *= 2
    if len(sizes) < 3:
        raise ValueError('Недостаточно масштабов для оценки')
    x = np.log(1 / np.asarray(sizes, dtype=float))
    y = np.log(np.asarray(counts, dtype=float))
    slope, intercept = np.polyfit(x, y, 1)
    predicted = slope * x + intercept
    ss_total = float(((y - y.mean()) ** 2).sum())
    r2 = 1 - float(((y - predicted) ** 2).sum()) / ss_total if ss_total > 0 else 1.0
    return {'dimension_estimate': float(slope), 'r_squared': r2, 'box_sizes': sizes, 'occupied_boxes': counts, 'method': 'box-counting', 'warning': 'Оценка зависит от разрешения, бинаризации и диапазона масштабов'}
