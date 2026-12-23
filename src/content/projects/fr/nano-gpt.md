---
title: "Nano GPT"
description: "Implémentation complète d'un Transformer GPT décodeur from scratch sur tenseurs PyTorch bruts sous torch.no_grad(), sans torch.nn, sans autograd ni torch.optim. Rétropropagation analytique et optimiseur AdamW entièrement manuels, validés par parité numérique à précision machine face à un oracle PyTorch."
cardDescription: "Un Transformer GPT codé from scratch sur tenseurs bruts, avec rétropropagation et AdamW entièrement manuels."
tags: ["deep-learning", "llm-nlp", "recherche"]
cover: "../../../assets/images/projects/nano-gpt/cover.svg"
lang: fr
draft: false
context: "personal"
teamSize: 2
year: 2026
month: 12
repoUrl: "https://github.com/AstyanM/nano-gpt"
impact:
  - value: "1,01M"
    label: "paramètres entraînés avec backprop 100% manuelle"
  - value: "1.7e-17"
    label: "écart max de gradient vs PyTorch (float64)"
  - value: "1.55"
    label: "meilleure validation loss sur Tiny Shakespeare"
  - value: "1.64x"
    label: "ratio de latence CUDA vs PyTorch natif"
summary: "Les frameworks de deep learning comme PyTorch calculent automatiquement les gradients en une ligne de code, ce qui rend la mécanique interne d'un LLM opaque. Nano GPT recode intégralement un Transformer GPT sur des tenseurs bruts en dérivant à la main chaque couche, l'attention causale multi-têtes et l'optimiseur AdamW, puis prouve son exactitude numérique face à PyTorch avant d'entraîner un modèle de 1M de paramètres sur Shakespeare."
conclusion: |
  Nano GPT montre qu'il est possible de reconstruire de zéro toute la chaîne mathématique d'un Transformer moderne — du produit matriciel jusqu'au découplage du weight decay dans AdamW — et d'atteindre la parité numérique au niveau de l'epsilon machine face à PyTorch.

  Au-delà de la validation analytique, le projet met en lumière le coût réel des abstractions : malgré une orchestration entièrement en Python sans noyaux fusionnés, l'implémentation manuelle ne concède qu'un facteur 1,64x sur GPU CUDA par rapport à PyTorch natif, tout en offrant un contrôle total sur les diagnostics d'entraînement.
appendix:
  structure:
    description: "Package Python nanogpt (couches manuelles, GPT, optimiseurs, CLI), tests de parité et notebooks d'étude"
    tree: |
      nano-gpt/
      ├── nanogpt/
      │   ├── nn.py              # Couches manuelles (Linear, Embedding, LayerNorm 3D, CrossEntropy...)
      │   ├── model.py           # Head, MultiHeadAttention, FeedForward, Block, GPT + generate
      │   ├── optim.py           # SGD et AdamW manuels sous torch.no_grad()
      │   ├── data.py            # Tokenizer caractère et splits Tiny Shakespeare
      │   ├── train.py           # Boucle d'entraînement, diagnostics et checkpointing
      │   ├── sample.py          # CLI de génération (temperature, top_k)
      │   ├── reference_gpt.py   # Oracle PyTorch (torch.nn + autograd)
      │   └── micrograd/         # Moteur autograd scalaire pédagogique
      ├── checkpoints/
      │   └── gpt_1m.pt          # Poids pré-entraînés (1,01M paramètres)
      ├── tests/
      │   ├── test_nn.py         # 5 tests de parité par couche
      │   ├── test_gpt.py        # 5 tests de parité GPT complet
      │   └── test_optim.py      # 2 tests de parité SGD / AdamW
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

## 1. Architecture et approche *from scratch*

L'objectif de **Nano GPT** est de lever complètement la boîte noire des frameworks de deep learning en imposant une contrainte stricte : l'intégralité du modèle, de la passe avant, de la passe arrière et des mises à jour de poids s'exécute directement sur des `torch.Tensor` bruts à l'intérieur d'un contexte `torch.no_grad()`. Aucun module de `torch.nn`, aucun appel à l'autograd PyTorch (`loss.backward()`) et aucun optimiseur de `torch.optim` n'est utilisé pour l'entraînement.

Le projet prolonge la série *Neural Networks: Zero to Hero* d'Andrej Karpathy en poussant la dérivation analytique manuelle jusqu'au Transformer décodeur complet (architecture Pre-Norm) et à l'optimiseur `AdamW`, puis en prouvant rigoureusement son équivalence numérique contre un oracle PyTorch natif.

```text
Input Tokens (B, T)
  → Token + Positional Embedding
  → N × Pre-Norm Block [LayerNorm → Causal MHA → Residual → LayerNorm → FFN → Residual]
  → Final LayerNorm + LM Head
  → CrossEntropyLoss
  ⋯ Manual backward() + AdamW (torch.no_grad) ⋯→ Parameter updates
```

PyTorch n'est ici utilisé que comme bibliothèque de calcul matriciel (CPU et CUDA) afin de bénéficier de l'accélération GPU tout en gardant une maîtrise totale sur les équations différentielles de chaque couche.

## 2. Couches élémentaires et rétropropagation manuelle

L'ensemble des briques de base est implémenté dans `nanogpt/nn.py` avec des méthodes explicites `forward()` et `backward()` mettant en cache uniquement les tenseurs nécessaires au calcul des gradients :

- **`Parameter` et `Module`** : encapsulation minimale des poids (`data` et `grad`) et collecte récursive des paramètres pour l'optimiseur et la sérialisation.
- **`Linear` (2D et 3D)** : projection affine gérant nativement les tenseurs séquentiels $(B, T, C)$, avec rétropropagation vers l'entrée, les poids et le biais par contractions matricielles directes.
- **`Embedding`** : table de correspondance dont la passe arrière accumule les gradients via `index_add_` afin de traiter correctement les indices de tokens répétés au sein d'un même batch ou d'une même séquence.
- **`LayerNorm` (3D)** : normalisation sur la dernière dimension $C$ avec paramètres affines $\gamma$ et $\beta$. La passe arrière dérive intégralement le couplage entre la moyenne et la variance de chaque vecteur d'activation :
  $$\frac{\partial \mathcal{L}}{\partial x} = \frac{1}{C \sigma} \left( C \, d\hat{x} - \sum d\hat{x} - \hat{x} \sum (d\hat{x} \odot \hat{x}) \right), \quad d\hat{x} = d y \odot \gamma$$
- **Activations, régularisation et conteneurs** : `ReLU`, `Tanh`, `Dropout` (avec masque inversé mis en cache pour la passe arrière et désactivation en mode évaluation) et `Sequential`.
- **`softmax` et `CrossEntropyLoss`** : `softmax` numériquement stable (soustraction du maximum par ligne) et calcul fusionné du gradient de la perte d'entropie croisée, évitant toute instabilité numérique lors du passage par le logarithme :
  $$\frac{\partial \mathcal{L}}{\partial z} = \frac{1}{N} \left( \text{softmax}(z) - y_{\text{one-hot}} \right)$$

Ce cœur technique s'appuie sur une progression pédagogique complète documentée dans les notebooks du dépôt (`micrograd`, `bigrams`, `mlp`, `batch_norm`, `backprop`, `wavenet`, `gpt_dev`), qui retrace pas à pas le passage d'un moteur autograd scalaire jusqu'au Transformer complet.

## 3. Attention causale et optimiseur AdamW

### Attention causale multi-têtes (`nanogpt/model.py`)

Chaque tête d'attention (`Head`) projette l'entrée en requêtes $Q$, clés $K$ et valeurs $V$, calcule les scores mis à l'échelle par $1/\sqrt{d_k}$, applique le masque triangulaire inférieur causal (`torch.tril`) pour interdire l'accès aux tokens futurs, puis applique `softmax` et `Dropout`.

La rétropropagation analytique à travers la fonction `softmax` sur les poids d'attention $P$ suit l'identité vectorisée :

$$dS = P \odot \left( dP - \sum_{j} P \odot dP \right)$$

avant de propager les gradients vers $Q$, $K$, $V$ et leurs projections linéaires respectives.

`MultiHeadAttention` orchestre l'exécution des têtes en concaténant leurs sorties puis en appliquant une projection finale ; au `backward()`, le gradient est redécoupé via `torch.chunk` et distribué à chaque tête. Les blocs `Block` suivent l'architecture **Pre-Norm** (`LayerNorm` avant l'attention et avant le `FeedForward`), avec addition des gradients sur les branches résiduelles. La classe `GPT` expose également `save`/`load` et une méthode autorégressive `generate` supportant le contrôle de `temperature` et l'échantillonnage `top_k`.

### Optimiseurs manuels (`nanogpt/optim.py`)

`SGD` et `AdamW` sont codés sans aucune dépendance à `torch.optim`, entièrement sous `torch.no_grad()`. À chaque itération $t$, `AdamW` met à jour les moments d'ordre 1 et 2, applique la correction de biais et découple la décroissance de poids (*decoupled weight decay*) du terme de gradient :

$$m_t = \beta_1 m_{t-1} + (1 - \beta_1) g_t, \qquad v_t = \beta_2 v_{t-1} + (1 - \beta_2) g_t^2$$

$$\hat{m}_t = \frac{m_t}{1 - \beta_1^t}, \qquad \hat{v}_t = \frac{v_t}{1 - \beta_2^t}$$

$$\theta_t = \theta_{t-1} \left(1 - \eta \lambda\right) - \eta \frac{\hat{m}_t}{\sqrt{\hat{v}_t} + \epsilon}$$

## 4. Entraînement et résultats sur Tiny Shakespeare

Le modèle complet a été entraîné sur le corpus *Tiny Shakespeare* (tokenizer caractère, 65 tokens) avec une rétropropagation et un optimiseur `AdamW` 100% manuels sur GPU CUDA :

| Hyperparamètre | Valeur |
| :--- | :--- |
| Nombre de paramètres | `1 014 593` |
| Architecture (`n_layer` / `n_head` / `n_embd`) | `5` blocs / `8` têtes / `128` dimensions |
| Contexte & batch (`block_size` / `batch_size`) | `64` tokens / `64` séquences |
| Régularisation (`dropout` / `weight_decay`) | `0.1` / `0.01` |
| Taux d'apprentissage (`lr`) & itérations | `1e-3` sur `5 000` étapes |
| **Résultats finaux** | **Train loss `1.35`** · **Best val loss `1.55`** (`1.58` finale) |

Pour contrôler la santé numérique de l'apprentissage sans outils tiers, la boucle d'entraînement (`nanogpt/train.py`) suit en continu deux diagnostics clés : la norme $L_2$ globale des gradients (détection de dérives ou d'explosions) et le ratio moyen $\log_{10}(\|\Delta \theta\| / \|\theta\|)$, dont la cible empirique autour de `-3.0` confirme que les mises à jour de poids restent bien calibrées par rapport à leur magnitude.

![Figure 1 - Courbes d'entraînement du modèle GPT 1M sur Tiny Shakespeare](../../../assets/images/projects/nano-gpt/training_curves_1m.png)

Figure 1 - Loss (train vs val), norme globale des gradients et ratio update/data sur 5 000 étapes

### Extrait généré par le checkpoint 1M (`checkpoints/gpt_1m.pt`)

Malgré un vocabulaire purement caractère et seulement 1 million de paramètres, le modèle capture la mise en page théâtrale (noms de personnages en majuscules, répliques, ponctuation) ainsi que la prosodie élisabéthaine :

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

## 5. Validation numérique et benchmark face à PyTorch

Pour prouver l'absence de bugs silencieux dans les dérivées manuelles, une suite de **12 tests `pytest`** (`test_nn.py` : 5 tests, `test_gpt.py` : 5 tests, `test_optim.py` : 2 tests) est exécutée automatiquement en CI GitHub Actions contre un oracle `ReferenceGPT` écrit avec `torch.nn`, autograd et `torch.optim.AdamW`. Les résultats détaillés sont reproduits dans `notebooks/gpt_comparison.ipynb`.

### Parité numérique (écart maximal absolu vs PyTorch)

| Composant / Vérification | CPU (`float64`) | CUDA (`float32`) |
| :--- | :---: | :---: |
| `Linear (3D)` | `3.553e-15` | `0.000e+00` |
| `Embedding` | `0.000e+00` | `1.192e-07` |
| `LayerNorm (3D)` | `3.553e-15` | `1.907e-06` |
| `CrossEntropyLoss (3D)` | `8.674e-19` | `6.985e-10` |
| `GPT (full)` — écart max de gradient | `1.735e-17` | `1.490e-08` |
| `10-step AdamW` — écart max de loss | `8.882e-16` | `4.768e-07` |
| `10-step AdamW` — écart max de poids | `2.422e-14` | `2.384e-06` |

En double précision (`float64`), les gradients du modèle GPT complet coïncident avec l'autograd PyTorch à **`1.735e-17`** près — soit l'ordre de grandeur de l'epsilon machine.

### Benchmark de performance CUDA

Mesuré sur **NVIDIA GeForce RTX 5070 Laptop GPU** sur la configuration 1M (`batch_size=64`, `block_size=64`, `n_embd=128`, `n_head=8`, `n_layer=5`, `dropout=0.1`) sur 50 itérations chronométrées après 10 étapes de chauffe :

| Implémentation | Paramètres | Temps / itération | Ratio |
| :--- | :---: | :---: | :---: |
| `GPT` (manuel) + `AdamW` (manuel) | `1 014 593` | `66.03 ms/iter` | `1.64x` |
| `ReferenceGPT` + `torch.optim.AdamW` | `1 014 593` | `40.23 ms/iter` | `1.00x` |

Le surcoût contenu de **`1.64x`** s'explique par trois facteurs bien identifiés :

1. **Orchestration Python** : le parcours manuel de `backward()` et la boucle par paramètre dans `AdamW` lancent davantage de petits noyaux CUDA qu'un moteur C++ autograd.
2. **Opérations non fusionnées** : `LayerNorm`, `softmax` et `CrossEntropyLoss` sont composés d'opérations tenseurs élémentaires plutôt que de noyaux CUDA fusionnés.
3. **Boucle sur les têtes d'attention** : les 8 têtes de `MultiHeadAttention` sont itérées en Python par bloc au lieu d'être vectorisées en un seul tenseur 4D `(B, n_head, T, head_size)`.

## 6. Stack technique

| Couche | Technologies |
| :--- | :--- |
| Langage & environnement | Python 3.10+, gestion de dépendances via `uv` |
| Calcul matriciel & GPU | PyTorch (uniquement `torch.Tensor` bruts + accélération CUDA, sous `torch.no_grad()`) |
| Analyse & visualisation | NumPy, Matplotlib (suivi loss, normes de gradients, ratio `update/data`) |
| Validation & qualité | `pytest` (12 tests de parité numérique), oracle `ReferenceGPT`, GitHub Actions CI |
| Exploration pédagogique | Notebooks Jupyter (`micrograd`, `wavenet`, `gpt_dev`, `gpt_comparison.ipynb`) |
