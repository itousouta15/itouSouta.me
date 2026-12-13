/** English copy for the sample projects, keyed by slug. Missing entries fall back to the Chinese text. */
export const PROJECTS_EN_A: Record<
  string,
  {
    title: string;
    desc: string;
    content?: string;
    screenshots?: { alt: string; caption?: string }[];
  }
> = {
  "my-first-project": {
    title: "My first project",
    desc: "Replace this with a line about your own work.",
    content: `## About the project

This is a sample project. Use it to introduce what you made, why you started, and what you learned.

## Technology and challenges

Write about the making process in Markdown, and add screenshots or links as you like.`,
  },
  "creative-work": {
    title: "Creative work",
    desc: "Show off your design or creative work.",
    content:
      "## About the work\n\nShare the ideas and the process behind your creative work.",
  },
};
