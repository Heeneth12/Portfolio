---
title: "From Reading Digits to Reading Language: How LLMs Actually Work"
date: "2027-01-01T18:00"
description: "What really happens between typing a message and an AI answering it: tokens, attention, probabilities and the loop that writes one word at a time."
tags: ["LLM", "Neural Networks", "Generative AI", "AI"]
---

In my [last post](/blog/neural-networks-hello-world), we built a tiny neural network that looks at 784 pixels and says *"that's a 7"*. It had 13,002 weights and learned by a simple loop: **guess, measure the mistake, nudge the weights, repeat.**

Here's the surprising part: the AI models you chat with every day, the large language models (LLMs), are built from **the same ingredients**. Same multiply-and-add neurons. Same learning loop. The differences are *what goes in*, *how the neurons are wired*, and *scale*.

So let's follow a message all the way through, from the text you type to the word that comes back.

## The one job of an LLM

Strip away everything else and an LLM does exactly one thing:

> **Given some text, predict the next piece of text.**

That's it. Writing essays, answering questions and writing code are all this one trick, repeated. Type *"how are"*, and the model's entire job is to work out that the next word is probably *"you"*.

Let's see how.

![The full pipeline: text becomes tokens, then embeddings, flows through 80 Transformer blocks of attention and feed-forward layers, becomes 100,000 scores, softmax turns them into probabilities, one token is sampled, and the loop repeats. A green outline marks the neural network: embeddings, Transformer blocks and logits](/blog/how-llms-work/pipeline.svg)

## Step 1: Text becomes tokens

A neural network can't read letters. It only understands numbers. So first, text is chopped into pieces called **tokens**:

```
"how are"  →  ["how", " are"]  →  [4438, 527]
```

Tokens aren't exactly words. Common words get one token each, while rare words are split into pieces: *"tokenization"* might become *"token"* + *"ization"*. A model typically has a vocabulary of around 100,000 tokens, built by a method (Byte Pair Encoding) that starts from single characters and keeps merging the most common pairs.

A fun side effect: because the model sees *"strawberry"* as a couple of tokens rather than ten letters, counting its r's is genuinely hard for it.

## Step 2: Tokens become meaning

Each token ID is then swapped for a long list of numbers, maybe 4,096 of them, called an **embedding**. Think of it as coordinates on a huge map of meaning.

Nobody designs this map. It's learned during training, and something beautiful falls out of it: words with similar meanings end up close together. *"King"* lands near *"queen"*, *"Paris"* near *"France"*, and *"happy"* near *"glad"*.

Information about **position** is mixed in too. Otherwise *"dog bites man"* and *"man bites dog"* would look identical.

### Wait, how does it *know* what words mean?

This is the part that surprised me most. **It doesn't know meaning. It learns how words are used.** A linguist put it perfectly back in 1957: *"You shall know a word by the company it keeps."*

Here's how that turns into vectors:

1. **Everything starts random.** The embedding table is just a big grid of numbers, one row per token, filled with random values. *"Tea"* and *"coffee"* start at unrelated spots.
2. **Training shows it sentences like:**
   - *"I drank a cup of hot ___"*
   - *"She ordered an iced ___"*
   - *"The ___ was too bitter"*

   Both *"tea"* and *"coffee"* fit every one of those gaps.
3. **Backpropagation moves the embeddings too.** When the model has to predict *"tea"*, the error flows all the way back to *"tea"*'s row in the table and nudges it to wherever makes that prediction easier. *"Coffee"* shows up in nearly the same sentences, so it gets nearly the same nudges.
4. **After millions of sentences, they drift together.** One region of the space works well for both, so both end up there. Meanwhile *"car"* is being pushed somewhere else entirely by sentences like *"she parked the ___"*.

![Before training, words like tea, king, car and woman are scattered randomly. After training, drinks cluster together, vehicles cluster together, and the step from man to woman points the same way as the step from king to queen](/blog/how-llms-work/embeddings.svg)

Nobody ever labelled *"tea"* as a drink. The grouping is a side effect of getting predictions right.

With thousands of dimensions to work with, even **directions** start to mean something. In classic word-embedding models, the famous example is **king − man + woman ≈ queen**: the step from *"man"* to *"woman"* points roughly the same way as the step from *"king"* to *"queen"*. No single number means "royalty" or "gender". Meaning is spread across many numbers at once.

One more subtlety: the embedding is only a word's *starting* meaning. *"Bank"* gets the same vector in *"river bank"* and *"bank loan"*. It's the next step, attention, that pulls it towards water or money depending on its neighbours.

## Step 3: Attention, or how words look at each other

This is the heart of the modern LLM, the idea behind the famous 2017 paper *"Attention Is All You Need"* that gave us the **Transformer**.

Read this sentence: *"The cat sat on the mat because **it** was tired."* You instantly know *"it"* means the cat, not the mat. How does a machine figure that out?

Every token produces three vectors:

| Vector | Question it answers | Analogy |
|---|---|---|
| **Query** | "What am I looking for?" | A search query |
| **Key** | "What do I contain?" | A label on a folder |
| **Value** | "What do I pass on?" | The folder's contents |

To understand itself, *"it"* compares its **Query** against every earlier word's **Key**. Good matches get high scores. **Softmax**, the same function from the digit post, turns those scores into weights that add up to 1. Then *"it"* blends in each word's **Value** according to those weights.

![Attention from the word "it": a thick line connects it to "cat" with weight 0.85, thinner lines go to "mat" with 0.09 and "sat" with 0.03, and later words are masked](/blog/how-llms-work/attention.svg)

After this step, the vector for *"it"* is literally 85% made of *"cat"*. The word now *carries the meaning* of what it refers to. (The numbers here are illustrative, but real attention works exactly this way.)

Three details make it powerful:

- **Many heads at once.** Attention runs as dozens of parallel "heads". One might track grammar, another who-refers-to-whom, another tone. Nobody assigns these jobs. They emerge from training.
- **Looking backwards only.** A token may only attend to tokens *before* it. During training this stops the model from cheating by peeking at the word it's supposed to predict.
- **Everything in context counts.** Attention connects every word to every other word in the conversation. That's why an LLM can use something you said ten messages ago.

## Step 4: Thinking, then doing it 80 more times

After attention, each token passes through a **feed-forward network**. This is a plain neural network, the same kind as our digit reader, applied to each token on its own. Research suggests this is where much of a model's factual knowledge lives. Something like *"capital of France"* goes in, and a nudge towards *"Paris"* comes out.

Attention followed by a feed-forward network makes one **Transformer block**. A large model stacks **dozens of these blocks**, often 80 or more. Each one refines the meaning a little further: early blocks notice grammar and word patterns, later ones track ideas, intent and reasoning.

Two pieces of plumbing make such deep stacks trainable. **Residual connections** let each block *add* its edits to the running meaning instead of overwriting it, and **normalisation** keeps the numbers in a healthy range.

## Step 5: Scores become probabilities

After the last block, the vector at the final position (the one for *" are"*) now contains everything the model understood about your text. It gets compared against all ~100,000 tokens in the vocabulary, producing a raw score for each. These scores are called **logits**.

Softmax turns them into probabilities. For *"how are"* it might look like:

| Next token | Probability |
|---|---|
| **you** | **91%** |
| things | 3% |
| we | 2% |
| they | 1.5% |
| everything else | the rest |

It's the same move as the digit network picking between 0 and 9, just with 100,000 choices instead of 10.

## Step 6: Choosing a word (with a little randomness)

You might expect the model to always pick the top choice. It doesn't, because always choosing the most likely word makes text flat and repetitive. Instead it **samples**:

- **Temperature** is a creativity dial. Low temperature almost always picks the top token, which is precise and good for code. Higher temperature gives less likely words a chance, which means more variety and more surprise.
- **Top-p** throws away the long tail of unlikely tokens, so the randomness never picks something absurd.

So the model picks **"you"**.

## Step 7: The loop that writes everything

Here's the trick behind every long answer: the model just **adds "you" to the text and runs the whole thing again.**

![Generation as a loop: "how are" produces "you"; "how are you" produces "?"; "how are you ?" produces an end token](/blog/how-llms-work/generation-loop.svg)

One token at a time, each new prediction sees everything before it, including the words the model itself just wrote. It stops when it predicts a special **end** token. That's why answers appear word by word on your screen: you're watching the loop run.

To keep this fast, the model saves the Keys and Values it already computed (the **KV cache**), so each new step only has to process the newest token.

## So where exactly is the neural network?

Look back at the first diagram: the green outline is the neural network. Not every box is part of it:

| Step | Neural network? | What it really is |
|---|---|---|
| Tokenizer | No | Plain software, splitting text by fixed rules |
| **Embeddings** | **Yes** | The **input layer**: learned weights, one row per token |
| **Attention** | **Yes** | Learned weight matrices that produce Queries, Keys and Values |
| **Feed-forward** | **Yes** | A classic neural network: multiply, add, activate |
| **Logits** | **Yes** | The **output layer**: one score per token in the vocabulary |
| Softmax | No | A fixed formula with nothing to learn |
| Sampling | No | Plain software picking a token |

Our digit reader was **784 inputs → 16 → 16 → 10 outputs**. An LLM has exactly the same shape, just enormously bigger: **embeddings (input) → dozens of Transformer blocks (hidden layers) → about 100,000 outputs**. Every one of its billions of learned numbers lives inside that green outline.

## How does it learn all this?

Everything above describes a *trained* model. But just like our digit reader, every one of its billions of weights **starts out random**. Learning happens in two big phases.

**Phase 1: Pre-training.** The model reads an enormous amount of text (books, websites, code, papers), trillions of tokens in total. At every position, it tries to predict the next token:

- *"The"* → predict *"capital"*
- *"The capital"* → predict *"of"*
- *"The capital of France is"* → predict *"Paris"*

Each wrong guess is measured with the same **cross-entropy loss** as before. **Backpropagation** works out how every weight contributed to the mistake, and gradient descent nudges them all slightly. This runs on thousands of GPUs for weeks or months.

And here's the profound part. To predict the next word *really well*, across every kind of text humans have written, memorising isn't enough. The model is pushed to actually learn **grammar, facts, logic, and even what people mean**. Predicting the last word of a mystery novel requires understanding the whole plot.

**Phase 2: Becoming an assistant.** A pre-trained model is a brilliant text-continuer, but not yet helpful. Ask it a question and it might reply with three more questions, because on the internet questions often come in lists. So it's trained further:

1. **On example conversations** written or reviewed by people, to learn the shape of a good answer.
2. **With feedback.** It writes several answers, people (or AI judges following written principles) rank them, and the model learns to produce the preferred kind: more helpful, honest and safe.
3. **On tasks with checkable answers**, like maths and code, where it's rewarded when the solution actually works. This is a big part of how models learn to reason step by step.

## So what is it, really?

An LLM isn't a database that looks up answers, and it isn't following rules someone wrote. It's a neural network that has compressed the patterns of human language, and much of the knowledge carried in that language, into billions of numbers. When you ask it something, it generates the most plausible continuation, **one token at a time**.

That explains both its magic and its flaws:

- **It uses context brilliantly.** Give it a document and it can reason over it. This is the idea behind **RAG**, where relevant information is fetched and placed into the prompt.
- **It can be confidently wrong.** When it doesn't know, a plausible-sounding answer can still score high. We call this *hallucination*.
- **It only knows what it was trained on,** up to a cutoff date, unless you hand it fresh information.

## Back to nature

Our brains have around 86 billion neurons, each a simple cell that collects signals and decides whether to fire. No single neuron understands anything. Yet together, shaped by years of experience and correction, they produce language, memory and thought.

LLMs borrowed that idea: simple units, connected in layers, shaped by mistakes. Scale it up far enough and something that looks a lot like understanding begins to appear.

Whether it *truly* understands is still an open question. But the path from a network that reads a handwritten 7 to one that can explain itself turns out to be shorter than anyone expected. It's the same loop all the way down:

**guess, measure the mistake, adjust, repeat.**
