---
title: Building a Personal Blog with GitHub Pages + Hexo
categories:
  - Tech Sharing
tags:
  - Hexo
---
In this age of information overload, the "blog" may sound like an outdated word, but it is still a quiet corner that belongs to indie developers, researchers, and creators. Unlike the fragmented content on social platforms, a blog is better suited for organizing knowledge and sharing technical know-how in a systematic way, so that what you write can be searched, preserved, and read over and over. For people learning programming or cybersecurity especially, a technical blog of your own not only records your growth but also helps you build a personal brand down the road.

In this post I'll walk you through, from scratch (on Windows), setting up your very own blog with Hexo (a fast, minimal static blog framework) and GitHub Pages (the free static site hosting service provided by GitHub).

## Preparing the Environment
Before we start, make sure your computer has the following:

- Node.js (the LTS version is recommended; Hexo requires Node.js 14+)  
- npm (installed together with Node.js as its package manager)  
- Git (needed for GitHub version control and deployment)  
- A GitHub account (to store the project and host the Pages site)  

### Installing Node.js
Go to the official download page:  
https://nodejs.org/zh-tw/download  
![hexo](/assets/blog/originals/Hexo/hexo.webp)
If you have Docker, just copy the code shown there into your terminal. If not, click the MSI download button below it and run the installer.  
I recommend installing the latest version (at least LTS) of both Hexo and Node.js, so you get the best experience with the security fixes and optimizations the official teams have shipped.


## Hands-on with Hexo

1. Open a terminal and type:  
```bash
hexo init my-blog
```
This creates a folder named `my-blog` in the current directory, containing all the basic folders and files of a Hexo project.

2. Enter the folder:  
```bash
cd my-blog
```

3. Install the dependencies Hexo needs:  
```bash
npm install
```

That finishes initializing your Hexo project folder.

### File Overview
File overview
Here are a few of the more important files/folders, briefly introduced:

#### package.json
Hexo's content is written using template languages such as ejs, which are parsed and rendered into static HTML, so in the dependencies of package.json you can see renderer packages for ejs, stylus, and markdown.
```
"dependencies": {
    "hexo": "^5.0.0",
    "hexo-generator-archive": "^1.0.0",
    "hexo-generator-category": "^1.0.0",
    "hexo-generator-index": "^2.0.0",
    "hexo-generator-tag": "^1.0.0",
    "hexo-renderer-ejs": "^2.0.0",
    "hexo-renderer-marked": "^4.0.0",
    "hexo-renderer-stylus": "^2.0.0",
    "hexo-server": "^2.0.0",
    "hexo-theme-landscape": "^0.0.3"
  }
```
#### scaffolds/
The scaffolds folder contains three files: draft.md, page.md, and post.md.

These are file templates. Each time you run $ hexo new `<type>` `<name>` to create a new post or page, Hexo uses the templates in scaffolds to build the skeleton of the file for you.

#### source/
The source folder holds all the resources of the site. Folders prefixed with an underscore are ignored by Hexo, except for _post, because that's where the articles we want to publish live. After the build, these static files (Markdown, HTML, etc.) are processed and put into the public folder, while all other files are simply copied.

#### theme/
The theme folder holds everything related to themes. The official default theme is landscape. If you want to switch, you can go to the official theme shop to find one you like, then download it and put the whole folder under themes/.

(Try to pick a project that many people have been maintaining stably and recently.)

#### _config.yml
_config.yml is our most important configuration file. In it we can configure how the whole site is presented.

### Using a Template Directly

Next, find a Hexo theme you'd like to use (common ones include NexT, Butterfly, Reimu, etc.). Themes are usually hosted on GitHub; download one or use Git to clone it into the `themes` directory of your Hexo project.

> If you'd rather not bother, you can simply run
> ```bash
> git clone https://github.com/D-Sketon/reimu-template
> cd reimu-template
> npm install
> hexo server
> ```
> hexo, hexo-theme-reimu, and other related packages are already preinstalled. All you need to do is clone the repo, install the dependencies, and edit the configuration to get a basic blog!
> After this step you can skip straight to [Deploying to GitHub Pages](#deploying-to-github-pages)



Take reimu, the theme this blog uses, as an example. Run:  
  ```bash
  cd themes
  git clone https://github.com/D-Sketon/hexo-theme-reimu.git
  ```
and rename it to "reimu":
  ```bash
  Rename-Item -Path .\hexo-theme-reimu -NewName test 
  ```

> ⚠️ **Heads up! If you run into an error like this when renaming the theme folder:**  
> 
> ```
> 無法移除 C:\Users\...\.git 項目: 您沒有足夠的存取權限來執行此操作。
> ```
> (This is the Traditional Chinese Windows message for "Cannot remove item C:\Users\...\.git: you do not have sufficient access to perform this operation.")
>
> 
>
> Try the commands below to work around it:  
> ```bash
> robocopy .\hexo-theme-reimu .\reimu /E
> Remove-Item .\hexo-theme-reimu -Recurse -Force
> ```
> These commands copy the theme folder and then forcibly delete the original folder, including locked files such as `.git`. This is a common fix for removal failures caused by Windows permissions or file locks.

![reimu](/assets/blog/originals/Hexo/themes.webp)

Then set this in `_config.yml`:  

```yaml
theme: reimu
```

***

A complete example of the whole flow looks like this:  
```bash
hexo init my-blog
cd my-blog
npm install

cd themes
git clone https://github.com/D-Sketon/hexo-theme-reimu.git
Rename-Item -Path .\hexo-theme-reimu -NewName reimu

# Change theme: reimu in _config.yml

hexo clean
hexo g
hexo s
```

When that's done, open http://localhost:4000 in your local browser to preview what your blog looks like with the new theme.
![run](/assets/blog/originals/Hexo/run.webp)

## Deploying to GitHub Pages

Before deploying, please finish setting up an SSH key first, to avoid common permission problems:

### SSH Key Setup Steps

#### **Create the `.ssh` directory**  
   Run in PowerShell:  
   ```powershell
   mkdir $env:USERPROFILE\.ssh
   ```
   (Skip this if the directory already exists.)

#### **Generate an SSH key**  
   ```powershell
   ssh-keygen -t ed25519 -C "your_email@example.com"
   ```
   Press Enter to accept the default path and parameters.

#### **Add the public key to GitHub**  
   Run:  
   ```powershell
   cat $env:USERPROFILE\.ssh\id_ed25519.pub
   ```
   Copy what's displayed, go to GitHub → Settings → SSH and GPG keys → New SSH key, paste it in, and save.  
   Note: link → https://github.com/settings/keys

#### **Test the SSH connection**  
   ```powershell
   ssh -T git@github.com
   ```
   If you see  
   ```
   Hi <username>! You've successfully authenticated
   ```
   the setup succeeded.

#### **Back to the main topic: start deploying**

With SSH set up, let's deploy Hexo:

- Create a GitHub repository, normally named `your-account.github.io`, such as `itousouta15.github.io`.  
![](/assets/blog/originals/Hexo/創建repo.webp)
- Install the deployer plugin in the root of your Hexo project:  
  ```bash
  npm install hexo-deployer-git --save
  ```

- First, initialize git:
  ```bash
  git init
  ```

- Edit `_config.yml` and add the deploy settings:  
  ```yaml
  deploy:
    type: git
    repository: git@github.com:itousouta15/<your-repo>.git
    branch: main
  ```
![deploy](/assets/blog/originals/Hexo/deploy.webp)

- Generate the static files and deploy:  
  ```bash
  hexo clean
  hexo generate
  hexo deploy
  ```

- Make sure GitHub Pages is enabled, wait a moment, then visit `https://your-account.github.io`, and you're live.
![github](/assets/blog/originals/Hexo/github.webp)
### Common Troubleshooting
> #### SSH key permission errors and being unable to create the `.ssh` directory
> - **Error messages:**  
>   - `git@github.com: Permission denied (publickey)`  
>   - `Could not create directory '/c/Users/\xxx/.ssh'` (garbled path)  
> - **Cause:**  
>   Your Windows username contains Chinese characters or special symbols, so the system or Git produces a garbled path when parsing it, and the `.ssh` directory can't be created.  
> - **Solution:**  
>   1. Manually create the correct `.ssh` directory:  
>      ```powershell
>      mkdir $env:USERPROFILE\.ssh
>      ```
>   2. Generate an SSH key and add it to GitHub:  
>      ```powershell
>      ssh-keygen -t ed25519 -C "your_email@example.com"
>      cat $env:USERPROFILE\.ssh\id_ed25519.pub
>      ```
>      Copy and paste the public key into the GitHub SSH Keys page.  
>   3. Configure Git to load the key by absolute path; note that the path needs forward slashes as written:  
>      ```powershell
>      git config --global core.sshCommand "ssh -i C:/Users/伊藤蒼太/.ssh/id_ed25519"
>      ```
>   4. Test the SSH connection:  
>      ```powershell
>      ssh -T git@github.com
>      ```
>      It should normally show "Hi `<username>`! You've successfully authenticated".  
>   5. Try `git push` and `hexo deploy` again.
> 
> #### Git repository initialization error
> - **Error message:**  
>   `fatal: Not a git repository (or any of the parent directories): .git`  
> - **Cause:**  
>   The folder where you ran the Git command is not the root of the Hexo project, or Git hasn't been initialized in that folder yet.  
> - **Solution:**  
>   1. Switch to the root of the Hexo project (the one containing `.git`).  
>   2. If it hasn't been initialized, run:  
>      ```powershell
>      git init
>      git remote add origin git@github.com:itousouta15/`<your-repo>`.git
>      ```
>   3. Then run `hexo deploy` again.  
> 
> #### Submodule warning
> - **Details:**  
>   The `themes/reimu` folder is an independent git repository, so Git warns that it is a submodule.  
> - **Suggestion:**  
>   Manage it with Git submodules, or delete the `.git` folder in `themes/reimu`, to avoid an incomplete clone.  
> 
> #### LF and CRLF line-ending warnings
> - **Explanation:**  
>   On Windows, Git prompts about line-ending conversion. This is normal.  
> 
> #### Successful deployment output
> - You'll see something like this:  
>   ```
>   Enumerating objects... 
>   Writing objects... 
>   To github.com:itousouta15/test.github.io.git
>   INFO  Deploy done: git
>   ```
> - If you get some `known_hosts` warnings, they don't affect Git operations or Hexo deployment.  

### Everyday Use and Maintenance  
- Use the Hexo CLI to manage posts:  
  Create a new post  
  ```bash
  hexo new post "Post title"
  ```
  After editing, generate and deploy:  
  ```bash
  hexo generate
  hexo deploy
  ```
- Update Hexo, your theme, and plugins regularly to stay secure and keep everything working.  
- Customize the theme configuration as needed, such as style, menus, and comment systems.


### Advanced Optimizations  
- Add a custom domain to replace the default GitHub Pages URL.  
- Use a CDN or Cloudflare to improve global access speed and security.  
- Configure an SSL certificate to support HTTPS.  
- Integrate SEO and site analytics tools.  
- Use CI/CD tools to automate the deployment workflow.  

![page](/assets/blog/originals/Hexo/page.webp)

That's all for this post! See you next time!
