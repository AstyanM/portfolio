---
title: "Nano GPT"
description: "Complete from-scratch implementation of a decoder-only GPT Transformer directly on raw PyTorch tensors under torch.no_grad(), without torch.nn, autograd, or torch.optim. Analytical manual backpropagation and manual AdamW optimizer, verified for machine-precision numerical parity against a PyTorch oracle."
cardDescription: "A GPT Transformer built from scratch on raw tensors, with fully manual backpropagation and AdamW."
tags: ["deep-learning", "llm-nlp", "recherche"]
cover: "../../../assets/images/projects/nano-gpt/cover.svg"
lang: en
draft: false
context: "personal"
teamSize: 2
year: 2026
month: 12
repoUrl: "https://github.com/AstyanM/nano-gpt"
impact:
  - value: "1.01M"
    label: "parameters trained with 100% manual backprop"
  - value: "1.7e-17"
    label: "max gradient diff vs PyTorch (float64)"
  - value: "1.55"
    label: "best validation loss on Tiny Shakespeare"
  - value: "1.64x"
    label: "CUDA latency ratio vs native PyTorch"
summary: "Deep learning frameworks like PyTorch compute gradients automatically in a single line of code, which makes the internal mechanics of an LLM feel like a black box. Nano GPT rebuilds a full GPT Transformer directly on raw tensors by hand-deriving every layer, multi-head causal attention, and the AdamW optimizer, proves numerical exactness against PyTorch, and trains a 1M-parameter model on Shakespeare."
conclusion: |
  Nano GPT demonstrates that it is possible to reconstruct the entire mathematical pipeline of a modern Transformer from scratch — from matrix multiplications all the way to decoupled weight decay in AdamW — and achieve machine-epsilon numerical parity with PyTorch.

  Beyond analytical verification, the project highlights the concrete cost of framework abstractions: despite pure-Python orchestration with unfused tensor operations, the manual implementation incurs only a 1.64x latency overhead on CUDA GPUs compared to native PyTorch while granting full visibility into training diagnostics.
appendix:
  structure:
    description: "Python package nanogpt (manual layers, GPT, optimizers, CLI), parity test suite, and study notebooks"
    tree: |
      nano-gpt/
      ├── nanogpt/
      │   ├── nn.py              # Manual layers (Linear, Embedding, 3D LayerNorm, CrossEntropy...)
      │   ├── model.py           # Head, MultiHeadAttention, FeedForward, Block, GPT + generate
      │   ├── optim.py           # Manual SGD and AdamW under torch.no_grad()
      │   ├── data.py            # Character tokenizer and Tiny Shakespeare splits
      │   ├── train.py           # Training loop, diagnostics, and checkpointing
      │   ├── sample.py          # Generation CLI (temperature, top_k)
      │   ├── reference_gpt.py   # PyTorch oracle (torch.nn + autograd)
      │   └── micrograd/         # Pedagogical scalar autograd engine
      ├── checkpoints/
      │   └── gpt_1m.pt          # Pretrained weights (1.01M parameters)
      ├── tests/
      │   ├── test_nn.py         # 5 per-layer parity tests
      │   ├── test_gpt.py        # 5 full-GPT parity tests
      │   └── test_optim.py      # 2 SGD / AdamW parity tests
      └── notebooks/
          ├── gpt_comparison.ipynb
          └── figures/training_curves_1m.png
  sources:
    - authors: "Vaswani, A., Shazeer, N., Parmar, N., et al."
      year: 2017
      title: "Attention Is All You Need"
      publisher: "NeurIPS 2017"
      url: "https://arxiv.org/abs/1706.03762"
    - authors: "Loshchilov, I., & Hutter, F."
      year: 2019
      title: "Decoupled Weight Decay Regularization (AdamW)"
      publisher: "ICLR 2019"
      url: "https://arxiv.org/abs/1711.05101"
    - authors: "Karpathy, A."
      year: 2023
      title: "Neural Networks: Zero to Hero — Let's build GPT: from scratch, in code, spelled out"
      publisher: "YouTube / GitHub"
      url: "https://github.com/karpathy/ng-video-lecture"
---

## 1. Architecture & From-Scratch Approach

**Nano GPT** removes the black box of modern deep learning frameworks through a strict constraint: the entire model, forward pass, backward pass, and parameter updates run directly on raw `torch.Tensor` operations inside `torch.no_grad()`. No `torch.nn` modules, no PyTorch autograd (`loss.backward()`), and no `torch.optim` optimizers are used during training.

Extending Andrej Karpathy's *Neural Networks: Zero to Hero* series, the project pushes analytical manual differentiation all the way through a complete Pre-Norm decoder-only GPT Transformer and the `AdamW` optimizer, then rigorously proves numerical equivalence against a native PyTorch oracle.

```text
Input Tokens (B, T)
  → Token + Positional Embedding
  → N × Pre-Norm Block [LayerNorm → Causal MHA → Residual → LayerNorm → FFN → Residual]
  → Final LayerNorm + LM Head
  → CrossEntropyLoss
  ⋯ Manual backward() + AdamW (torch.no_grad) ⋯→ Parameter updates
```

PyTorch is used strictly as a tensor linear-algebra backend (CPU and CUDA) to leverage GPU acceleration while retaining complete ownership of every analytical derivative.

## 2. Core Layers & Manual Backpropagation

All core building blocks live in `nanogpt/nn.py` with explicit `forward()` and `backward()` methods that cache only the tensors required for gradient computation:

- **`Parameter` and `Module`**: minimal wrappers holding `data` and `grad`, with recursive parameter discovery for optimizers and checkpoint serialization.
- **`Linear` (2D and 3D)**: affine projection supporting batched sequence tensors $(B, T, C)$ natively, computing gradients with respect to inputs, weights, and biases via direct matrix contractions.
- **`Embedding`**: lookup table whose backward pass accumulates gradients via `index_add_` to handle repeated token indices within a batch or sequence properly.
- **`LayerNorm` (3D)**: normalization along the last feature dimension $C$ with affine parameters $\gamma$ and $\beta$. Its backward pass explicitly derives the full mean/variance coupling across features:
  $$\frac{\partial \mathcal{L}}{\partial x} = \frac{1}{C \sigma} \left( C \, d\hat{x} - \sum d\hat{x} - \hat{x} \sum (d\hat{x} \odot \hat{x}) \right), \quad d\hat{x} = d y \odot \gamma$$
- **Activations, regularization, and containers**: `ReLU`, `Tanh`, `Dropout` (caching the inverted dropout mask during training and bypassing it at evaluation), and `Sequential`.
- **`softmax` and `CrossEntropyLoss`**: numerically stable `softmax` (row-wise max subtraction) paired with the fused cross-entropy gradient, avoiding logarithmic underflow:
  $$\frac{\partial \mathcal{L}}{\partial z} = \frac{1}{N} \left( \text{softmax}(z) - y_{\text{one-hot}} \right)$$

This implementation builds on a full pedagogical progression documented in the repository notebooks (`micrograd`, `bigrams`, `mlp`, `batch_norm`, `backprop`, `wavenet`, `gpt_dev`), tracing the path from a scalar autograd engine to a full GPT Transformer.

## 3. Causal Self-Attention & Manual AdamW

### Multi-Head Causal Attention (`nanogpt/model.py`)

Each attention head (`Head`) projects its input into queries $Q$, keys $K$, and values $V$, computes scaled dot-product scores divided by $\sqrt{d_k}$, applies a lower-triangular causal mask (`torch.tril`) so tokens cannot attend to future positions, and applies `softmax` followed by `Dropout`.

Analytical backpropagation through the attention `softmax` weights $P$ uses the vectorized Jacobian identity:

$$dS = P \odot \left( dP - \sum_{j} P \odot dP \right)$$

before propagating gradients back through $Q$, $K$, $V$, and their respective linear projections.

`MultiHeadAttention` concatenates head outputs and applies a final projection; during `backward()`, the incoming gradient is split via `torch.chunk` and routed back to each head. Transformer `Block` modules follow the **Pre-Norm** layout (`LayerNorm` before both attention and `FeedForward`), accumulating residual branch gradients explicitly. The top-level `GPT` class also provides `save`/`load` and autoregressive `generate` with `temperature` scaling and `top_k` sampling.

### Manual Optimizers (`nanogpt/optim.py`)

Both `SGD` and `AdamW` are implemented from scratch under `torch.no_grad()` with zero dependency on `torch.optim`. At each step $t$, `AdamW` updates first and second moment estimates, applies bias correction, and decouples weight decay from the adaptive gradient step:

$$m_t = \beta_1 m_{t-1} + (1 - \beta_1) g_t, \qquad v_t = \beta_2 v_{t-1} + (1 - \beta_2) g_t^2$$

$$\hat{m}_t = \frac{m_t}{1 - \beta_1^t}, \qquad \hat{v}_t = \frac{v_t}{1 - \beta_2^t}$$

$$\theta_t = \theta_{t-1} \left(1 - \eta \lambda\right) - \eta \frac{\hat{m}_t}{\sqrt{\hat{v}_t} + \epsilon}$$

## 4. Training & Results on Tiny Shakespeare

The full 1M-parameter model was trained on the *Tiny Shakespeare* dataset (character-level tokenizer, 65 tokens) with 100% manual backpropagation and manual `AdamW` on a CUDA GPU:

| Hyperparameter | Value |
| :--- | :--- |
| Parameter count | `1,014,593` |
| Architecture (`n_layer` / `n_head` / `n_embd`) | `5` blocks / `8` heads / `128` dims |
| Context & batch (`block_size` / `batch_size`) | `64` tokens / `64` sequences |
| Regularization (`dropout` / `weight_decay`) | `0.1` / `0.01` |
| Learning rate (`lr`) & steps | `1e-3` over `5,000` steps |
| **Final results** | **Train loss `1.35`** · **Best val loss `1.55`** (`1.58` final) |

To monitor training health without external instrumentation, the training loop (`nanogpt/train.py`) continuously logs the global $L_2$ gradient norm and the average update-to-data ratio $\log_{10}(\|\Delta \theta\| / \|\theta\|)$, targeting around `-3.0` to verify well-calibrated parameter updates.

![Figure 1 - Training curves for the 1M GPT model on Tiny Shakespeare](../../../assets/images/projects/nano-gpt/training_curves_1m.png)

Figure 1 - Loss (train vs val), global gradient norm, and update-to-data ratio over 5,000 steps

### Generated Sample from the 1M Checkpoint (`checkpoints/gpt_1m.pt`)

Despite using a purely character-level vocabulary and just 1 million parameters, the model learns theatrical play formatting (speaker cues, line breaks, punctuation) and Elizabethan cadence:

```text
CLIFFORD:
I did not thus discourse!

HASTINGS:
Believed;
Let me be touch'd of they, let's abseement.

DUKE OF YORK:
'Clown careter the serves and all to him,
He shall corruel pity me ground to from myself!
Four daughter to tell I here something up graze.

WARWICK:
Whose respect talk a kiss obedPard!
That them a kill unform comes of coard.

DUKE VINCENTIO:
What is thy fame, are seeming a'll fair,
See he unsul, Morta, 'tis with King What noble Oxfast;
So hope, so mighty gold of the yours,
And but what Warwicksary God's realerge Laurence.
```

## 5. Numerical Parity & CUDA Benchmark vs PyTorch

To ensure no silent mathematical bugs slip into the manual derivatives, a **12-test `pytest` suite** (`test_nn.py`: 5 tests, `test_gpt.py`: 5 tests, `test_optim.py`: 2 tests) runs continuously in GitHub Actions CI against a `ReferenceGPT` oracle built with `torch.nn`, autograd, and `torch.optim.AdamW`. Full verification and benchmarks are recorded in `notebooks/gpt_comparison.ipynb`.

### Numerical Parity (Max Absolute Difference vs PyTorch)

| Component / Check | CPU (`float64`) | CUDA (`float32`) |
| :--- | :---: | :---: |
| `Linear (3D)` | `3.553e-15` | `0.000e+00` |
| `Embedding` | `0.000e+00` | `1.192e-07` |
| `LayerNorm (3D)` | `3.553e-15` | `1.907e-06` |
| `CrossEntropyLoss (3D)` | `8.674e-19` | `6.985e-10` |
| `GPT (full)` — max gradient diff | `1.735e-17` | `1.490e-08` |
| `10-step AdamW` — max loss diff | `8.882e-16` | `4.768e-07` |
| `10-step AdamW` — max weight diff | `2.422e-14` | `2.384e-06` |

In double precision (`float64`), the full GPT gradients match PyTorch autograd to **`1.735e-17`** — right at machine epsilon.

### CUDA Performance Benchmark

Benchmarked on an **NVIDIA GeForce RTX 5070 Laptop GPU** using the 1M-parameter configuration (`batch_size=64`, `block_size=64`, `n_embd=128`, `n_head=8`, `n_layer=5`, `dropout=0.1`) across 50 timed iterations after 10 warmup steps:

| Implementation | Parameters | Time / iter | Ratio |
| :--- | :---: | :---: | :---: |
| `GPT` (manual) + `AdamW` (manual) | `1,014,593` | `66.03 ms/iter` | `1.64x` |
| `ReferenceGPT` + `torch.optim.AdamW` | `1,014,593` | `40.23 ms/iter` | `1.00x` |

The modest **`1.64x`** overhead stems from three concrete factors:

1. **Python-level orchestration**: walking `backward()` and per-parameter `AdamW` updates in Python dispatches more small CUDA kernels than PyTorch's C++ autograd engine.
2. **Unfused tensor operations**: `LayerNorm`, `softmax`, and `CrossEntropyLoss` are composed of elementary tensor ops rather than fused CUDA kernels.
3. **Per-head Python loop**: the 8 attention heads in `MultiHeadAttention` are iterated per block in Python instead of batched into a single 4D `(B, n_head, T, head_size)` tensor.

## 6. Tech Stack

| Layer | Technologies |
| :--- | :--- |
| Language & tooling | Python 3.10+, dependency management via `uv` |
| Tensor compute & GPU | PyTorch (raw `torch.Tensor` operations + CUDA acceleration under `torch.no_grad()`) |
| Analysis & visualization | NumPy, Matplotlib (loss curves, gradient norms, `update/data` ratio) |
| Testing & CI | `pytest` (12 numerical parity tests), `ReferenceGPT` oracle, GitHub Actions CI |
| Study notebooks | Jupyter notebooks (`micrograd`, `wavenet`, `gpt_dev`, `gpt_comparison.ipynb`) |
