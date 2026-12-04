// Resolve against the HTML document, so both user sites and project Pages work.
export const siteUrl = path => new URL(path, new URL('./', document.baseURI)).href
