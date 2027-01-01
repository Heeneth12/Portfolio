---
title: "The Hello World of Neural Networks: Teaching a Machine to Read Digits"
date: "2027-01-01"
description: "How a small neural network looks at a handwritten number and says 'that's a 7', and what is really happening under the hood."
tags: ["Neural Networks", "Machine Learning", "AI"]
---

Every programmer's first program prints *Hello, World*. In neural networks, the first program is something else: **show a computer a handwritten digit from 0 to 9 and have it tell you which one it is.**

You and I do this without thinking. A 7 is a 7, whether it's neat, slanted, or scribbled in a hurry. But try writing rules for it in code: "a 7 has a horizontal line on top, then a diagonal..." and you quickly get lost. Everyone writes differently.

So we don't write rules. We borrow an idea from nature instead: **the brain learns from examples.** A child doesn't memorise a definition of "7". They see hundreds of them, get corrected a few times, and one day they just *know*. A neural network works the same way.

## Step 1: What the network actually sees

The classic dataset for this is **MNIST**: 70,000 handwritten digits (60,000 to learn from, 10,000 to test on). Each image is a tiny **28 × 28 grid of pixels**, in greyscale.

To a computer, an image is just numbers. Each pixel gets a value between **0** (white, no ink) and **1** (black, full ink). A 28 × 28 image is 784 pixels, so the whole digit becomes a list of **784 numbers**.

That list is all the network ever gets. No idea of "lines" or "curves": just 784 brightness values.

![A handwritten 7 flowing through a neural network with 784 input neurons, two hidden layers of 16, and 10 outputs](/blog/neural-network-digits/network.svg)

## Step 2: The neuron, a tiny decision maker

A neural network is built from **neurons**, loosely inspired by the ones in your head. A biological neuron collects signals from other neurons, and if the total is strong enough, it *fires*.

An artificial neuron does the same thing with simple arithmetic:

1. Take every input and multiply it by a **weight**: how much this neuron cares about that input.
2. Add them all up, plus a **bias**: how easily this neuron gets excited.
3. Pass the total through an **activation function**, which decides how strongly it fires.

Here's a neuron with just three pixel inputs:

| Pixel value | Weight | Pixel × Weight |
|---|---|---|
| 0.0 | 0.5 | 0.00 |
| 0.8 | −1.2 | −0.96 |
| 1.0 | 2.0 | 2.00 |
| | **Bias** | −0.30 |
| | **Total** | **0.74** |

The activation function most networks use today is **ReLU**, and it's almost embarrassingly simple: *if the total is negative, output 0; otherwise output the total.* So this neuron outputs **0.74**. It fires.

Notice the weights can be negative. A negative weight means "if this pixel has ink, I'm *less* interested". That's how a neuron can learn "ink here, but *no* ink there".

## Step 3: Layers, or how the neurons connect

One neuron can't recognise a digit. But stack them in **layers**, and something remarkable happens.

Our network has four layers:

- **Input layer (784 neurons):** one per pixel. These just hold the numbers, no maths.
- **Hidden layer 1 (16 neurons):** each one looks at *all 784 pixels*, with its own 784 weights.
- **Hidden layer 2 (16 neurons):** each one looks at *all 16 neurons* from the layer before.
- **Output layer (10 neurons):** one for each digit, 0 through 9.

Every neuron is connected to every neuron in the next layer (that's what all those lines in the diagram are). Count the weights and biases and this small network has **13,002 numbers** to tune:

- 784 × 16 + 16 = 12,560
- 16 × 16 + 16 = 272
- 16 × 10 + 10 = 170

Why hidden layers? The hope, and roughly what happens in practice, is that they **build understanding step by step**. Early neurons react to small pieces: a short edge, a bit of curve. Later neurons combine those pieces into bigger shapes: a loop at the top, a long vertical stroke. The output layer combines shapes into digits: *loop on top + stroke down the right = 9*.

Nobody programs those features. The network discovers them on its own.

## Step 4: Making a guess

When an image flows through the network (this is called the **forward pass**), each output neuron ends up with a raw score. Raw scores are hard to read, so we pass them through **softmax**, which turns them into probabilities that add up to 100%.

For our handwritten 7, the output might look like:

| Digit | Probability |
|---|---|
| **7** | **86%** |
| 1 | 7% |
| 9 | 4% |
| every other digit | under 1% each |

The network's answer is the digit with the highest probability: **7**. And notice its runners-up, 1 and 9: exactly the digits a 7 can be mistaken for. It's not guessing randomly; it's *unsure in sensible ways*.

## Step 5: How it learns

Here's the surprising part. When we first create the network, all 13,002 weights are **random**. Its first guesses are garbage: about 10% accuracy, the same as picking a digit blindfolded.

Learning is a loop of four steps, repeated tens of thousands of times:

**1. Guess.** Show it a digit and let it make a prediction.

**2. Measure how wrong it was.** We use a **loss function** called *cross-entropy*. It looks at the probability the network gave to the *correct* answer and punishes it for being low:

- Gave the right digit 86%? Loss ≈ **0.15**: pretty good.
- Gave the right digit 5%? Loss ≈ **3.0**: very wrong.

**3. Figure out who to blame.** This is **backpropagation**, the heart of it all. Starting from the output and moving backwards through the layers, it works out, for *every single weight*: "if I nudged this weight up a tiny bit, would the loss go up or down, and by how much?" That answer is called the **gradient**. It's just the chain rule from school calculus, applied layer by layer.

**4. Nudge every weight a little in the right direction.** This is **gradient descent**:

```
new weight = old weight − (learning rate × gradient)
```

The **learning rate** is a small number, like 0.001, that controls the step size. Too big and the network overshoots and never settles. Too small and learning takes forever.

Picture standing on a foggy hillside, trying to reach the valley. You can't see the bottom, but you can feel which way the ground slopes under your feet. So you take a small step downhill. Then another. Then another. That's gradient descent. The "hillside" is the loss, and the valley is where the network makes the fewest mistakes.

After going through all 60,000 training images a few times, those random weights have been shaped into something that reads handwriting. A network this small typically gets **around 95%** of digits it has *never seen before* right.

## Try it: watch a network learn

Reading about it is one thing. Watching it is better. Below is a real (tiny) neural network running right in your browser. It has **9 inputs** (a 3×3 grid of pixels), **4 hidden neurons** and **2 outputs**. Its only job is to tell a **vertical** bar from a **horizontal** one. Same ideas as the digit reader, just small enough to see every connection. (The 9 pixels are stacked into the left column row by row, exactly like the 784 pixels were.)

It starts with random weights, so it gets some of them wrong. Run a forward pass, watch the signal flow through, then hit **Backpropagate** and watch the blame flow *backwards* and the weights shift. Do that a few times, or press **Train ×20**, and watch the ✗s turn into ✓s.

<div data-widget="nn-playground"></div>

Everything you see is computed live: the dots are real signals (weight × value), the amber dots are real gradients, and the percentages come from a real softmax. The MNIST network does exactly this, just with 784 inputs instead of 9 and 13,002 weights and biases instead of 50.

## The whole thing in code

Here's the entire network in PyTorch. It's shorter than you might expect:

```python
import torch
from torch import nn
from torchvision import datasets, transforms

data = datasets.MNIST("data", train=True, download=True,
                      transform=transforms.ToTensor())
loader = torch.utils.data.DataLoader(data, batch_size=64, shuffle=True)

model = nn.Sequential(
    nn.Flatten(),          # 28x28 image -> 784 numbers
    nn.Linear(784, 16),    # hidden layer 1
    nn.ReLU(),
    nn.Linear(16, 16),     # hidden layer 2
    nn.ReLU(),
    nn.Linear(16, 10),     # one score per digit
)

loss_fn = nn.CrossEntropyLoss()   # softmax + cross-entropy in one
optimizer = torch.optim.Adam(model.parameters(), lr=1e-3)

for epoch in range(5):
    for images, labels in loader:
        scores = model(images)            # 1. guess
        loss = loss_fn(scores, labels)    # 2. how wrong?
        optimizer.zero_grad()
        loss.backward()                   # 3. backpropagation
        optimizer.step()                  # 4. nudge the weights
    print(f"epoch {epoch + 1}: loss {loss.item():.3f}")
```

Every line maps to something above: layers, ReLU, the loss, backpropagation, and the weight update.

## What I take away from this

Strip away the jargon and a neural network is just **multiply, add, and a simple on/off decision**, repeated thousands of times, with the weights slowly corrected by their mistakes.

No one told it what a 7 looks like. It was shown examples, it got things wrong, it adjusted, and it got better. That's not so different from how we learn anything.

The same core loop powers the AI you hear about every day. The networks behind large language models are vastly bigger, with billions of weights instead of thirteen thousand, and cleverer architectures. But underneath, they're still doing what this little digit reader does: **guess, measure the mistake, blame the weights, nudge, repeat.**

Nature figured out learning long before we did. We're just writing it down in code.
