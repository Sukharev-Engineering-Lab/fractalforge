"""Formula Engine: safe parsing and vectorised evaluation of user formulas."""
from .evaluator import analyze, formula_field
from .parser import FUNCTIONS, FormulaError, parse, to_text

EXAMPLES = [
    {"id": "quadratic", "name": ["Квадратичная z² + c", "Quadratic z² + c"], "formula": "z^2 + c", "mode": "mandelbrot", "params": {}},
    {"id": "cubic", "name": ["Кубическая z³ + c", "Cubic z³ + c"], "formula": "z^3 + c", "mode": "mandelbrot", "params": {}},
    {"id": "julia", "name": ["Жюлиа z² + c", "Julia z² + c"], "formula": "z^2 + c", "mode": "julia", "params": {}},
    {"id": "sine", "name": ["Синус c·sin(z)", "Sine c·sin(z)"], "formula": "c*sin(z)", "mode": "julia", "params": {}, "c": [1.0, 0.1], "escape_radius": 50},
    {"id": "exp", "name": ["Экспонента exp(z) + c", "Exponential exp(z) + c"], "formula": "exp(z) + c", "mode": "mandelbrot", "params": {}, "escape_radius": 50},
    {"id": "lambda", "name": ["Логистическое λ·z(1 − z)", "Logistic λ·z(1 − z)"], "formula": "c*z*(1 - z)", "mode": "julia", "params": {}, "c": [2.9, 0.4]},
    {"id": "param", "name": ["С параметром z² + a·conj(z) + c", "Parametric z² + a·conj(z) + c"], "formula": "z^2 + a*conj(z) + c", "mode": "mandelbrot", "params": {"a": [0.25, 0.0]}},
    {"id": "magnet", "name": ["Магнитная модель I", "Magnet type I"], "formula": "((z^2 + c - 1)/(2*z + c - 2))^2", "mode": "mandelbrot", "params": {}, "escape_radius": 100},
    {"id": "quartic", "name": ["Четвёртая степень z⁴ + c", "Quartic z⁴ + c"], "formula": "z^4 + c", "mode": "mandelbrot", "params": {}},
    {"id": "cosh", "name": ["cosh(z) + c", "cosh(z) + c"], "formula": "cosh(z) + c", "mode": "mandelbrot", "params": {}, "escape_radius": 50},
]

__all__ = ["analyze", "formula_field", "FormulaError", "parse", "to_text", "FUNCTIONS", "EXAMPLES"]
