---
title: "How to write a post (template)"
date: "2027-01-01"
description: "A quick guide to writing posts for this blog. Copy this file to start a new one."
tags: ["Guide"]
draft: true
---

This post is a **draft**: it shows up when you run `npm run dev`, but never on the live site. Delete the `draft: true` line (or set it to `false`) when a post is ready to publish.

## Starting a new post

1. Copy this file in `content/blog/` and give it a new name, like `learning-from-nature.md`.
2. The file name becomes the URL: `/blog/learning-from-nature`. Use lowercase letters, numbers and dashes only.
3. Fill in the block at the top: `title`, `date` (YYYY-MM-DD), a one-line `description`, and `tags`.
4. Write the rest in Markdown, commit, and push. Vercel publishes it automatically.

## What you can use

Regular paragraphs, **bold**, *italic*, and [links](https://github.com/Heeneth12).

> Quotes look like this. Good for an idea worth pausing on.

- Bullet lists
- Work as expected

Inline `code` and code blocks:

```java
public record Signature(String customerId, byte[] image) {}
```

Images go in `public/blog/` and are used like this:

`![Alt text](/blog/my-image.png)`

---

That's all. Keep it simple, and write like you talk.
