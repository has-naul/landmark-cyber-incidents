declare namespace App {
  interface Locals {
    /** Sources of the chapter that is being rendered, so that <Cite> can number them */
    sources?: import('./lib/schema').Source[];
  }
}
