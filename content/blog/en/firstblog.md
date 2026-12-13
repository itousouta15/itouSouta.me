---
title: My Experience Building a Website for the First Time
categories:
  - Tech Sharing
tags:
  - Hexo
---
# From C++ to Frontend: My First Crossover
I started programming pretty late compared to the other wizards (電神) out there. I picked up C++ around the first semester of my first year of high school and decided to take this route to get into university through special admission. Although my goal is the cybersecurity and competitive programming field (~~mainly because I'm afraid going frontend means eating dirt~~), I decided to challenge myself and try learning web development (it's needed for applications). However, **this website wasn't built from scratch; I used the Hexo framework and applied an existing theme.** (~~my skills weren't up to it~~) Although the process was relatively simple, it still gave me a first understanding of how a website is structured (I'll rewrite everything in my second year).

# Choosing and Preparing the Hexo Framework
## Why Hexo?
![hexo](/assets/blog/originals/FB/hexo.webp)
When I first got into web development, I faced a question: where should I start? After looking at a lot of other wizards' websites, I came across the Hexo framework. Hexo is a fast, simple, and efficient static site generator, especially suited to people like me, ~~who have no skills~~. Its advantages:
> **Easy to use**: you only need to install Node.js and npm (~~relatively Linux-friendly~~) to quickly set up a website.

>**Markdown support**: for beginners unfamiliar with HTML, writing content in Markdown is very friendly.

>**Plenty of themes**: there are lots of ready-made themes to choose from, making it easy to build a good-looking website.

Besides, Hexo lets me focus on creating instead of spending too much time on technical details. For someone just starting to explore web development, that was an ideal choice.

## Applying a Theme
By the time I decided to use Hexo, I had already picked the theme I wanted. Among the countless themes out there, the Reimu theme made by D-Sketon immediately caught my attention with its style ~~(I came in just because I saw Touhou)~~. But I didn't know yet that hell was only about to begin....
![reimu](https://camo.githubusercontent.com/f64a6ac5d574730263df80812a6bb4c603a25a9563440b45c9cc37c1b228df65/68747470733a2f2f63646e2e6a7364656c6976722e6e65742f67682f442d536b65746f6e2f6865786f2d7468656d652d7265696d75406d61696e2f5f73637265656e73686f742f5265696d755f6461726b2e706e67)
# Hands-On Experience and Reflections
## Getting Badly Stuck
The first problem I ran into was: "How do I build a Hexo website on Linux?"
My computer runs Linux, and I had never pulled anything from GitHub on Linux or used Hexo before, so just setting up the environment kept me fumbling around for quite a while. Node.js, npm, the Hexo CLI, permission settings...... I had to search for and figure out all of it slowly on my own.

But the real problem came when deploying to GitHub Pages: the backend kept reporting "Reimu theme not found". I double-checked that all the files were uploaded and the paths were correct, but it just wouldn't pass. **Back then I obviously didn't know that `GitHub Pages enables the Jekyll processor by default, and what I wrote was a Hexo project.... no wonder it wouldn't run.`**

I was stuck on this for nearly a month and nothing I tried worked. Then one day my head suddenly cleared and I asked an AI, which suggested: "Put an empty file named .nojekyll in the root directory."
I still don't know why that works, but at least it passed (◉３◉)


## The Influence of `AI`
`Vibe Coding`, which has been much discussed recently, emphasizes **"fully giving in to the vibes, embracing the progress AI brings, and forgetting that the code even exists."** To some extent this style frees developers' thinking and makes creating feel more like painting or composing music than hammering out code line by line ( ´•̥̥̥ω•̥̥̥` )

Although this project wasn't quite real `vibe coding`, in practice **nearly 40% or more of the problems** were found and fixed with the help of AI. For example CSS syntax errors, YAML format errors, even small details in the Hexo config file. Plenty of bugs I hadn't even noticed were flagged by the AI in time, and it even offered fixes.

Although in many situations it can give instant and precise help, **in some complex cases or ones that need delicate judgment, it actually drifts further and further off.**

For example, a few times when I hit YAML syntax errors, the AI's suggestion looked correct but was only **"superficially correct"** — the indentation was right but the logic was wrong, so Hexo still didn't work properly. It also sometimes gives "outdated" solutions or "syntax that looks reasonable but doesn't actually exist", especially when dealing with obscure features or custom components.

Another problem is **"relying too much on AI"**. Once you get used to asking AI, you have fewer chances to look things up in docs yourself, and your debugging ability can easily decline. Especially when the AI's answer misses the problem, **if you don't know how to debug either, you'll be stuck even longer**.
(~~these days lots of people can't even use git~~)

## The Importance of English
Amid the AI wave, I often overlooked the importance of English, always feeling that as long as I wrote good code I could handle every challenge. But during this project, the `github` interface and documentation are almost entirely in English. Whenever I ran into problems, I had to spend a lot of time reading English instructions and error messages, trying to understand what they meant (~~I really couldn't understand them....~~)

These experiences made me realize that for computer science students, English is **not just a "bonus"** but **"an essential skill"**. From technical documentation to programming language keywords to exchanges in international developer communities, English is everywhere. Without basic English ability, not only will your learning slow down, you may even miss many valuable resources and opportunities.

This project taught me: I will never dare sleep in English class again~~(´◓Д◔`)

# Reflection and the Future
## Sense of Achievement and Shortcomings
Building a website with the Hexo framework and applying a theme gave me a sense of achievement I had never felt before (ego inflating). Starting from nothing, every step was full of fun (~~and pain~~). Especially with the help of LLMs, I could solve problems quickly and finish some features I had thought were very complicated.

However, this process still had many shortcomings:

>**Reliance on themes and AI**: since I mainly applied a theme and used AI assistance, my understanding of the site's underlying structure and program logic isn't deep enough.

>**Lack of independence**: although AI helped me solve many problems, some of the code was generated by AI and I haven't fully grasped its logic, which may make future maintenance difficult (~~worst case I'll just rewrite it~~).

## Future Plans
This experience got me interested in web development (~~one step closer to eating dirt~~) and pointed out some directions for my future learning. I hope to improve myself in the following areas:

>**Writing a website from scratch** :
Next time, I plan to learn HTML, CSS, and JavaScript from the beginning and try writing a simple static website from scratch (~~or a dynamic one?~~). This will help me understand the fundamentals of web development more deeply and improve my ability to develop independently.

>**Exploring backend technologies** :
Besides frontend development, I also hope to learn backend technologies (might as well learn a bit of everything), such as Node.js or Python Flask, to understand how to handle server-side logic and database operations.

>**Combining cybersecurity and competitive programming** :
As a student who is familiar with C++ and interested in cybersecurity and competitive programming, I hope to combine these skills. For example, while learning web development, I could try to understand common vulnerabilities (such as XSS and SQL injection) and how to defend against them. I could also study how to apply efficient algorithms to website features.

>**Reducing reliance on AI tools** :
Although `AI` offers great convenience, I hope to gradually reduce my reliance on it and depend more on my own abilities to finish development work.

# Conclusion

**This project let me meet many people, learn many things, and experience for the first time the process of slowly bringing an idea to life.**

From setting up the blog, learning Hexo, changing the theme, and tweaking styles, to later researching deployment, stepping on pitfalls and debugging, and learning to write Markdown, I found that making a website isn't just about writing code; it's also a way of expressing, organizing, and sharing. **Although this blog still has a lot of room for improvement, it represents my effort and growth during this time**. I'll keep updating it in the future to record my learning journey, and I also hope to **meet more like-minded friends, to write together, share together, and improve together**.

Finally, I'd like to encourage all beginners: don't be afraid to try new things. Even if you start out just applying a theme or relying on AI assistance, **every effort is part of growth**. In the future, I look forward to creating a website that is entirely my own, and combining my cybersecurity and competitive programming background to realize more possibilities.

![Home page](/assets/blog/originals/FB/主頁.webp)
Home page screenshot (taken 2025/8/21)

# Special Thanks

[![Small R](/assets/blog/originals/smallR.webp "avatar")](https://smallr-portfolio.vercel.app/en)

[**Small R**](https://smallr-portfolio.vercel.app/en) — A Full-Stack Developer


**For helping me successfully fix bugs in both the frontend and backend of the Waline comment system**
